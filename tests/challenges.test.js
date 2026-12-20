/**
 * GENOME Intellectual Dojo
 * Challenge Database Validation Suite
 *
 * Validates database architecture, content structure,
 * public interfaces, and adaptive engine integration.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
    DOMAINS,
    DIFFICULTIES,
    CHALLENGES,
    getChallengesByDomain,
    getChallengesByDifficulty,
    getChallengeById,
    getChallengeCount
} from '../js/challenges.js';

import {
    selectChallenge,
    recommendDifficulty
} from '../js/ai-engine.js';

const EXPECTED_DOMAINS = [
    'science',
    'mathematics',
    'logic',
    'technology',
    'business',
    'humanities'
];

const EXPECTED_DIFFICULTIES = [
    'beginner',
    'intermediate',
    'advanced'
];

const EXPECTED_TOTAL = 90;
const EXPECTED_PER_DOMAIN = 15;
const EXPECTED_PER_LEVEL = 5;

// ============================================
// 1. DATABASE ARCHITECTURE
// ============================================

test('01 - All six required domains exist', () => {
    assert.deepEqual(
        DOMAINS.map(d => d.id).sort(),
        [...EXPECTED_DOMAINS].sort()
    );
});

test('02 - All three difficulty levels exist', () => {
    assert.deepEqual(
        DIFFICULTIES,
        EXPECTED_DIFFICULTIES
    );
});

test('03 - Database contains 90 challenges', () => {
    assert.ok(Array.isArray(CHALLENGES));
    assert.equal(CHALLENGES.length, EXPECTED_TOTAL);
});

test('04 - Challenge count interface is accurate', () => {
    assert.equal(
        getChallengeCount(),
        CHALLENGES.length
    );
});

// ============================================
// 2. DISTRIBUTION AND IDENTIFIERS
// ============================================

test('05 - Challenge identifiers are unique', () => {
    const ids = CHALLENGES.map(c => c.id);

    assert.equal(
        new Set(ids).size,
        CHALLENGES.length
    );
});

test('06 - Each domain contains 15 challenges', () => {
    for (const domain of EXPECTED_DOMAINS) {
        const count = CHALLENGES.filter(
            c => c.domain === domain
        ).length;

        assert.equal(
            count,
            EXPECTED_PER_DOMAIN,
            domain
        );
    }
});

test('07 - Each difficulty contains 30 challenges', () => {
    for (const difficulty of EXPECTED_DIFFICULTIES) {
        const count = CHALLENGES.filter(
            c => c.difficulty === difficulty
        ).length;

        assert.equal(count, 30, difficulty);
    }
});

test('08 - Each domain has five challenges per level', () => {
    for (const domain of EXPECTED_DOMAINS) {
        for (const difficulty of EXPECTED_DIFFICULTIES) {
            const count = CHALLENGES.filter(
                c => c.domain === domain &&
                     c.difficulty === difficulty
            ).length;

            assert.equal(
                count,
                EXPECTED_PER_LEVEL,
                `${domain}: ${difficulty}`
            );
        }
    }
});

// ============================================
// 3. CHALLENGE RECORD VALIDATION
// ============================================

test('09 - Challenge identifiers follow the schema', () => {
    for (const c of CHALLENGES) {
        assert.equal(typeof c.id, 'string');

        const prefix =
            `${c.domain}-${c.difficulty[0]}`;

        assert.ok(
            c.id.startsWith(prefix),
            c.id
        );

        assert.match(c.id, /-[bia]\d{2}$/);
    }
});

test('10 - Domain and difficulty values are valid', () => {
    for (const c of CHALLENGES) {
        assert.ok(
            EXPECTED_DOMAINS.includes(c.domain),
            c.id
        );

        assert.ok(
            EXPECTED_DIFFICULTIES.includes(c.difficulty),
            c.id
        );
    }
});

test('11 - Every challenge has four distinct options', () => {
    for (const c of CHALLENGES) {
        assert.ok(Array.isArray(c.options), c.id);
        assert.equal(c.options.length, 4, c.id);

        for (const option of c.options) {
            assert.equal(typeof option, 'string');
            assert.ok(option.trim().length > 0);
        }

        assert.equal(
            new Set(c.options.map(o => o.trim())).size,
            4,
            c.id
        );
    }
});

test('12 - Correct answer indices are valid', () => {
    for (const c of CHALLENGES) {
        assert.ok(
            Number.isInteger(c.correctAnswer),
            c.id
        );

        assert.ok(
            c.correctAnswer >= 0 &&
            c.correctAnswer < c.options.length,
            c.id
        );
    }
});

test('13 - Educational content and tags are valid', () => {
    const fields = [
        'question',
        'explanation',
        'concept',
        'application'
    ];

    for (const c of CHALLENGES) {
        for (const field of fields) {
            assert.equal(
                typeof c[field],
                'string',
                `${c.id}: ${field}`
            );

            assert.ok(
                c[field].trim().length > 0,
                `${c.id}: ${field}`
            );
        }

        assert.ok(Array.isArray(c.tags), c.id);

        for (const tag of c.tags) {
            assert.equal(typeof tag, 'string');
            assert.ok(tag.trim().length > 0);
        }
    }
});

// ============================================
// 4. PUBLIC DATABASE INTERFACE
// ============================================

test('14 - Domain filtering returns correct records', () => {
    for (const domain of EXPECTED_DOMAINS) {
        assert.deepEqual(
            getChallengesByDomain(domain),
            CHALLENGES.filter(c => c.domain === domain)
        );
    }

    assert.deepEqual(
        getChallengesByDomain('nonexistent'),
        []
    );
});

test('15 - Difficulty filtering returns correct records', () => {
    for (const difficulty of EXPECTED_DIFFICULTIES) {
        assert.deepEqual(
            getChallengesByDifficulty(difficulty),
            CHALLENGES.filter(
                c => c.difficulty === difficulty
            )
        );
    }

    assert.deepEqual(
        getChallengesByDifficulty('nonexistent'),
        []
    );
});

test('16 - Identifier lookup handles valid and missing IDs', () => {
    for (const c of CHALLENGES) {
        assert.equal(getChallengeById(c.id), c);
    }

    assert.equal(
        getChallengeById('nonexistent-id'),
        null
    );
});

// ============================================
// 5. DATABASE IMMUTABILITY
// ============================================

test('17 - Database structures are immutable', () => {
    assert.ok(Object.isFrozen(DOMAINS));
    assert.ok(Object.isFrozen(DIFFICULTIES));
    assert.ok(Object.isFrozen(CHALLENGES));

    for (const domain of DOMAINS) {
        assert.ok(Object.isFrozen(domain));
    }

    for (const c of CHALLENGES) {
        assert.ok(Object.isFrozen(c));
        assert.ok(Object.isFrozen(c.options));
        assert.ok(Object.isFrozen(c.tags));
    }
});

// ============================================
// 6. AI ENGINE INTEGRATION
// ============================================

test('18 - Adaptive selection respects domain and difficulty', () => {
    for (const domain of EXPECTED_DOMAINS) {
        for (const mastery of [0.30, 0.50, 0.90]) {
            const selected = selectChallenge(
                CHALLENGES,
                domain,
                mastery
            );

            assert.ok(selected);
            assert.equal(selected.domain, domain);

            assert.equal(
                selected.difficulty,
                recommendDifficulty(mastery)
            );

            assert.ok(CHALLENGES.includes(selected));
        }
    }
});

test('19 - Adaptive selection avoids completed challenges', () => {
    for (const domain of EXPECTED_DOMAINS) {
        const completed = [];

        for (let i = 0; i < EXPECTED_PER_DOMAIN; i++) {
            const selected = selectChallenge(
                CHALLENGES,
                domain,
                0.50,
                completed
            );

            assert.ok(selected);
            assert.equal(selected.domain, domain);

            assert.ok(
                !completed.includes(selected.id),
                selected.id
            );

            completed.push(selected.id);
        }

        assert.equal(
            new Set(completed).size,
            EXPECTED_PER_DOMAIN
        );
    }
});

test('20 - Adaptive selection handles exhaustion and missing domains', () => {
    for (const domain of EXPECTED_DOMAINS) {
        const completed = getChallengesByDomain(
            domain
        ).map(c => c.id);

        const selected = selectChallenge(
            CHALLENGES,
            domain,
            0.50,
            completed
        );

        assert.ok(selected);
        assert.equal(selected.domain, domain);
        assert.ok(completed.includes(selected.id));
    }

    assert.equal(
        selectChallenge(CHALLENGES, 'nonexistent', 0.50),
        null
    );

    assert.equal(
        selectChallenge([], 'science', 0.50),
        null
    );
});
