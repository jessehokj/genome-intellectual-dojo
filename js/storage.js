/**
 * GENOME Intellectual Dojo
 * Data Persistence and Learner State Layer
 *
 * Versioned learner state, progress tracking,
 * data validation and browser persistence.
 */

import {
    createMasteryProfile,
    updateMastery
} from './ai-engine.js';

import {
    DOMAINS,
    DIFFICULTIES,
    getChallengeById
} from './challenges.js';

// =============================================
// STORAGE CONFIGURATION
// =============================================

export const STORAGE_KEY =
    'genome-intellectual-dojo:learner-state';

export const SCHEMA_VERSION = 1;

const DOMAIN_IDS = Object.freeze(
    DOMAINS.map(domain => domain.id)
);

// =============================================
// LEARNER STATE INITIALIZATION
// =============================================

/**
 * Create a new learner state using the existing
 * AI engine's mastery initialization function.
 */
export function createInitialState() {
    const timestamp = new Date().toISOString();

    return {
        schemaVersion: SCHEMA_VERSION,
        createdAt: timestamp,
        updatedAt: timestamp,
        mastery: createMasteryProfile(DOMAIN_IDS),
        completedChallenges: [],
        history: [],
        statistics: {
            totalAttempts: 0,
            correctAttempts: 0,
            incorrectAttempts: 0
        }
    };
}

// =============================================
// SCHEMA AND DATA INTEGRITY VALIDATION
// =============================================

function isRecord(value) {
    return value !== null &&
        typeof value === 'object' &&
        !Array.isArray(value);
}

function isProbability(value) {
    return Number.isFinite(value) &&
        value >= 0 &&
        value <= 1;
}

function isTimestamp(value) {
    if (typeof value !== 'string') {
        return false;
    }

    const time = Date.parse(value);

    return Number.isFinite(time) &&
        new Date(time).toISOString() === value;
}

function isCounter(value) {
    return Number.isSafeInteger(value) &&
        value >= 0;
}

/**
 * Validate the complete learner state.
 *
 * Returns diagnostic information without
 * modifying the supplied state.
 */
export function validateState(state) {
    const errors = [];

    if (!isRecord(state)) {
        return {
            valid: false,
            errors: ['Learner state must be an object.']
        };
    }

    // Schema version
    if (state.schemaVersion !== SCHEMA_VERSION) {
        errors.push('Unsupported schema version.');
    }

    // Timestamps
    if (!isTimestamp(state.createdAt)) {
        errors.push('Invalid creation timestamp.');
    }

    if (!isTimestamp(state.updatedAt)) {
        errors.push('Invalid update timestamp.');
    }

    if (
        isTimestamp(state.createdAt) &&
        isTimestamp(state.updatedAt) &&
        Date.parse(state.updatedAt) <
            Date.parse(state.createdAt)
    ) {
        errors.push('Update precedes creation.');
    }

    // Domain mastery
    if (!isRecord(state.mastery)) {
        errors.push('Invalid mastery profile.');
    } else {
        const keys = Object.keys(state.mastery);

        if (keys.length !== DOMAIN_IDS.length) {
            errors.push('Incorrect mastery domain count.');
        }

        for (const domain of DOMAIN_IDS) {
            if (
                !Object.hasOwn(state.mastery, domain) ||
                !isProbability(state.mastery[domain])
            ) {
                errors.push(
                    `Invalid mastery for ${domain}.`
                );
            }
        }

        for (const domain of keys) {
            if (!DOMAIN_IDS.includes(domain)) {
                errors.push(
                    `Unknown mastery domain: ${domain}.`
                );
            }
        }
    }

    // Completed challenge identifiers
    if (!Array.isArray(state.completedChallenges)) {
        errors.push('Invalid completed challenges list.');
    } else {
        const seen = new Set();

        for (const id of state.completedChallenges) {
            if (
                typeof id !== 'string' ||
                !getChallengeById(id)
            ) {
                errors.push('Unknown completed challenge.');
            }

            if (seen.has(id)) {
                errors.push('Duplicate completed challenge.');
            }

            seen.add(id);
        }
    }

    // Attempt history
    let correctCount = 0;
    let incorrectCount = 0;
    const attemptedIds = new Set();

    if (!Array.isArray(state.history)) {
        errors.push('Invalid attempt history.');
    } else {
        let previousTime = Date.parse(state.createdAt);

        for (const attempt of state.history) {
            if (!isRecord(attempt)) {
                errors.push('Invalid attempt record.');
                continue;
            }

            const challenge =
                typeof attempt.challengeId === 'string'
                    ? getChallengeById(attempt.challengeId)
                    : null;

            if (!challenge) {
                errors.push('Unknown attempted challenge.');
            } else {
                attemptedIds.add(challenge.id);

                if (attempt.domain !== challenge.domain) {
                    errors.push('Attempt domain mismatch.');
                }

                if (
                    !DIFFICULTIES.includes(attempt.difficulty) ||
                    attempt.difficulty !== challenge.difficulty
                ) {
                    errors.push('Attempt difficulty mismatch.');
                }

                if (
                    !Number.isInteger(attempt.selectedAnswer) ||
                    attempt.selectedAnswer < 0 ||
                    attempt.selectedAnswer >=
                        challenge.options.length
                ) {
                    errors.push('Invalid selected answer.');
                } else if (
                    attempt.isCorrect !==
                    (attempt.selectedAnswer ===
                        challenge.correctAnswer)
                ) {
                    errors.push('Incorrect answer evaluation.');
                }
            }

            if (typeof attempt.isCorrect !== 'boolean') {
                errors.push('Invalid attempt result.');
            } else if (attempt.isCorrect) {
                correctCount++;
            } else {
                incorrectCount++;
            }

            if (!isTimestamp(attempt.timestamp)) {
                errors.push('Invalid attempt timestamp.');
            } else {
                const time = Date.parse(attempt.timestamp);

                if (
                    time < previousTime ||
                    time > Date.parse(state.updatedAt)
                ) {
                    errors.push('Invalid attempt chronology.');
                }

                previousTime = time;
            }
        }
    }

    // Completion and history consistency
    if (
        Array.isArray(state.completedChallenges) &&
        Array.isArray(state.history)
    ) {
        const completed = new Set(
            state.completedChallenges
        );

        if (
            completed.size !== attemptedIds.size ||
            [...attemptedIds].some(
                id => !completed.has(id)
            )
        ) {
            errors.push(
                'Completed challenges and history disagree.'
            );
        }
    }

    // Aggregate statistics
    if (!isRecord(state.statistics)) {
        errors.push('Invalid statistics object.');
    } else {
        const {
            totalAttempts,
            correctAttempts,
            incorrectAttempts
        } = state.statistics;

        if (
            !isCounter(totalAttempts) ||
            !isCounter(correctAttempts) ||
            !isCounter(incorrectAttempts)
        ) {
            errors.push('Invalid statistics counters.');
        } else {
            if (
                totalAttempts !==
                correctAttempts + incorrectAttempts
            ) {
                errors.push('Statistics totals disagree.');
            }

            if (
                Array.isArray(state.history) &&
                (
                    totalAttempts !== state.history.length ||
                    correctAttempts !== correctCount ||
                    incorrectAttempts !== incorrectCount
                )
            ) {
                errors.push('Statistics and history disagree.');
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Reject invalid learner state before processing.
 */
export function assertValidState(state) {
    const result = validateState(state);

    if (!result.valid) {
        throw new TypeError(
            `Invalid learner state: ${result.errors.join(' ')}`
        );
    }

    return state;
}

// =============================================
// ATTEMPT HISTORY AND LEARNER STATISTICS
// =============================================

import {
    updateMastery as calculateAttemptMastery,
    calculateOverallMastery as calculateStateMastery,
    identifyWeakestDomain as findStateWeakestDomain
} from './ai-engine.js';

/**
 * Record a learner's answer as a complete
 * state transaction.
 *
 * The original state is never modified.
 */
export function recordAttempt(
    state,
    challengeId,
    selectedAnswer,
    timestamp = new Date().toISOString()
) {
    assertValidState(state);

    if (typeof challengeId !== 'string') {
        throw new TypeError(
            'Challenge identifier must be a string.'
        );
    }

    const challenge = getChallengeById(challengeId);

    if (!challenge) {
        throw new RangeError(
            'Unknown challenge identifier.'
        );
    }

    if (
        !Number.isInteger(selectedAnswer) ||
        selectedAnswer < 0 ||
        selectedAnswer >= challenge.options.length
    ) {
        throw new RangeError(
            'Selected answer is out of range.'
        );
    }

    if (!isTimestamp(timestamp)) {
        throw new TypeError(
            'Invalid attempt timestamp.'
        );
    }

    if (
        Date.parse(timestamp) <
        Date.parse(state.updatedAt)
    ) {
        throw new RangeError(
            'Attempt precedes the latest state update.'
        );
    }

    const isCorrect =
        selectedAnswer === challenge.correctAnswer;

    const previousMastery =
        state.mastery[challenge.domain];

    const updatedMastery = calculateAttemptMastery(
        previousMastery,
        isCorrect
    );

    const attempt = {
        challengeId: challenge.id,
        domain: challenge.domain,
        difficulty: challenge.difficulty,
        selectedAnswer,
        isCorrect,
        timestamp
    };

    // Create an independent state transaction.
    const nextState = structuredClone(state);

    nextState.mastery[challenge.domain] =
        updatedMastery;

    nextState.history.push(attempt);

    if (
        !nextState.completedChallenges.includes(
            challenge.id
        )
    ) {
        nextState.completedChallenges.push(
            challenge.id
        );
    }

    nextState.statistics.totalAttempts++;

    if (isCorrect) {
        nextState.statistics.correctAttempts++;
    } else {
        nextState.statistics.incorrectAttempts++;
    }

    nextState.updatedAt = timestamp;

    // Validate the complete transaction.
    return assertValidState(nextState);
}

/**
 * Calculate a read-only summary of
 * learner performance.
 */
export function getStatistics(state) {
    assertValidState(state);

    const {
        totalAttempts,
        correctAttempts,
        incorrectAttempts
    } = state.statistics;

    const accuracy = totalAttempts === 0
        ? 0
        : correctAttempts / totalAttempts;

    return {
        totalAttempts,
        correctAttempts,
        incorrectAttempts,
        accuracy,
        completedChallenges:
            state.completedChallenges.length,
        overallMastery:
            calculateStateMastery(state.mastery),
        weakestDomain:
            findStateWeakestDomain(state.mastery)
    };
}

// =============================================
// PERSISTENCE AND RECOVERY OPERATIONS
// =============================================

/**
 * Resolve a compatible storage adapter.
 *
 * Browser localStorage is the default.
 * An explicit adapter can be injected for testing.
 */
function resolveStorage(storage) {
    const adapter = storage === undefined
        ? globalThis.localStorage
        : storage;

    if (
        !adapter ||
        typeof adapter.getItem !== 'function' ||
        typeof adapter.setItem !== 'function' ||
        typeof adapter.removeItem !== 'function'
    ) {
        throw new TypeError(
            'Compatible storage is unavailable.'
        );
    }

    return adapter;
}

/**
 * Convert an approved learner state into JSON.
 */
export function serializeState(state) {
    assertValidState(state);

    return JSON.stringify(state);
}

/**
 * Parse saved JSON and enforce the current schema.
 */
export function deserializeState(serialized) {
    if (typeof serialized !== 'string') {
        throw new TypeError(
            'Serialized state must be a string.'
        );
    }

    const state = JSON.parse(serialized);

    return assertValidState(state);
}

/**
 * Save validated learner progress.
 *
 * Storage errors propagate to the caller.
 * Invalid state never reaches the storage adapter.
 */
export function saveState(
    state,
    storage = undefined
) {
    const serialized = serializeState(state);

    const adapter = resolveStorage(storage);

    adapter.setItem(STORAGE_KEY, serialized);

    return state;
}

/**
 * Restore learner progress.
 *
 * Loading never deletes or overwrites saved data.
 * Recovery results must be acknowledged by
 * the application before saving new progress.
 */
export function loadState(storage = undefined) {
    let raw;

    try {
        const adapter = resolveStorage(storage);

        raw = adapter.getItem(STORAGE_KEY);
    } catch (error) {
        return {
            state: createInitialState(),
            status: 'unavailable',
            warning: String(
                error?.message ?? error
            )
        };
    }

    if (raw === null) {
        return {
            state: createInitialState(),
            status: 'new',
            warning: null
        };
    }

    try {
        return {
            state: deserializeState(raw),
            status: 'restored',
            warning: null
        };
    } catch (error) {
        return {
            state: createInitialState(),
            status: 'recovered',
            warning: String(
                error?.message ?? error
            )
        };
    }
}

/**
 * Explicitly remove saved learner progress.
 *
 * Only the application's own storage key
 * is removed. Unrelated data is preserved.
 */
export function resetState(
    storage = undefined
) {
    const state = createInitialState();

    const adapter = resolveStorage(storage);

    adapter.removeItem(STORAGE_KEY);

    return state;
}

/**
 * Create an isolated in-memory storage adapter.
 *
 * Implements the subset of the Web Storage
 * interface required by this module.
 */
export function createMemoryStorage() {
    const entries = new Map();

    return {
        getItem(key) {
            const normalizedKey = String(key);

            return entries.has(normalizedKey)
                ? entries.get(normalizedKey)
                : null;
        },

        setItem(key, value) {
            entries.set(
                String(key),
                String(value)
            );
        },

        removeItem(key) {
            entries.delete(String(key));
        },

        clear() {
            entries.clear();
        },

        get length() {
            return entries.size;
        }
    };
}
