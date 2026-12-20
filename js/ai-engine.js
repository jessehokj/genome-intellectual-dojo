/**
 * GENOME Intellectual Dojo
 * Core Adaptive Learning Engine
 *
 * Bayesian Knowledge Tracing (BKT)
 * with adaptive difficulty selection.
 */

export const BKT_PARAMETERS = Object.freeze({
    initialMastery: 0.30,
    learn: 0.10,
    guess: 0.20,
    slip: 0.10
});

/**
 * Validate a probability.
 */
function validateProbability(value, name) {
    if (!Number.isFinite(value) ||
        value < 0 || value > 1) {
        throw new RangeError(
            `${name} must be between 0 and 1.`
        );
    }
}

/**
 * Estimate mastery after observing an answer.
 */
export function updateMastery(
    priorMastery,
    isCorrect,
    parameters = BKT_PARAMETERS
) {
    const { learn, guess, slip } = parameters;

    validateProbability(priorMastery, "Mastery");
    validateProbability(learn, "Learn");
    validateProbability(guess, "Guess");
    validateProbability(slip, "Slip");

    if (typeof isCorrect !== "boolean") {
        throw new TypeError(
            "Answer result must be boolean."
        );
    }

    const masteredLikelihood =
        isCorrect ? 1 - slip : slip;

    const unmasteredLikelihood =
        isCorrect ? guess : 1 - guess;

    const numerator =
        priorMastery * masteredLikelihood;

    const denominator =
        numerator +
        (1 - priorMastery) *
        unmasteredLikelihood;

    if (denominator === 0) {
        throw new RangeError(
            "Observation has zero probability."
        );
    }

    const posterior = numerator / denominator;

    const updatedMastery =
        posterior + (1 - posterior) * learn;

    return Math.max(
        0,
        Math.min(1, updatedMastery)
    );
}

/**
 * Recommend a challenge difficulty.
 */
export function recommendDifficulty(mastery) {
    validateProbability(mastery, "Mastery");

    if (mastery < 0.40) {
        return "beginner";
    }

    if (mastery < 0.70) {
        return "intermediate";
    }

    return "advanced";
}

/**
 * Create an initial mastery profile.
 */
export function createMasteryProfile(domains) {
    return Object.fromEntries(
        domains.map(domain => [
            domain,
            BKT_PARAMETERS.initialMastery
        ])
    );
}

/**
 * Calculate average estimated mastery.
 */
export function calculateOverallMastery(profile) {
    const values = Object.values(profile);

    if (values.length === 0) {
        return BKT_PARAMETERS.initialMastery;
    }

    values.forEach(value =>
        validateProbability(value, "Mastery")
    );

    return values.reduce(
        (sum, value) => sum + value,
        0
    ) / values.length;
}

/**
 * Select an appropriate challenge.
 * Avoid previously completed challenges
 * whenever possible.
 */
export function selectChallenge(
    challenges,
    domain,
    mastery,
    completedIds = []
) {
    const difficulty =
        recommendDifficulty(mastery);

    const domainChallenges = challenges.filter(
        challenge => challenge.domain === domain
    );

    const unseen = domainChallenges.filter(
        challenge =>
            !completedIds.includes(challenge.id)
    );

    const pool = unseen.length > 0
        ? unseen
        : domainChallenges;

    if (pool.length === 0) {
        return null;
    }

    const levels = [
        "beginner",
        "intermediate",
        "advanced"
    ];

    const target = levels.indexOf(difficulty);

    const distance = challenge =>
        Math.abs(
            levels.indexOf(challenge.difficulty)
            - target
        );

    const nearest = Math.min(
        ...pool.map(distance)
    );

    const candidates = pool.filter(
        challenge => distance(challenge) === nearest
    );

    return candidates[
        Math.floor(Math.random() * candidates.length)
    ];
}

/**
 * Identify the domain with lowest mastery.
 */
export function identifyWeakestDomain(profile) {
    const entries = Object.entries(profile);

    if (entries.length === 0) {
        return null;
    }

    return entries.reduce(
        (weakest, current) =>
            current[1] < weakest[1]
                ? current
                : weakest
    )[0];
}
