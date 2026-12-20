/**
 * GENOME Intellectual Dojo
 * Automated AI Engine Test Suite
 *
 * Run using:
 * node --test tests/ai-engine.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
    BKT_PARAMETERS,
    updateMastery,
    recommendDifficulty,
    createMasteryProfile,
    calculateOverallMastery,
    selectChallenge,
    identifyWeakestDomain
} from '../js/ai-engine.js';

function approximatelyEqual(actual, expected) {
    assert.ok(
        Math.abs(actual - expected) < 1e-9,
        `Expected ${expected}, received ${actual}`
    );
}

// ========================================
// 1. BKT CONFIGURATION
// ========================================

test('01 - Default BKT parameters are correct', () => {
    assert.deepEqual(BKT_PARAMETERS, {
        initialMastery: 0.30,
        learn: 0.10,
        guess: 0.20,
        slip: 0.10
    });
    assert.ok(Object.isFrozen(BKT_PARAMETERS));
});

// ========================================
// 2. MATHEMATICAL ACCURACY
// ========================================

test('02 - Correct answer updates mastery accurately', () => {
    approximatelyEqual(
        updateMastery(0.30, true),
        0.6926829268292684
    );
});

test('03 - Incorrect answer updates mastery accurately', () => {
    approximatelyEqual(
        updateMastery(0.30, false),
        0.14576271186440678
    );
});

test('04 - Custom BKT parameters work correctly', () => {
    const parameters = {
        learn: 0.20,
        guess: 0.25,
        slip: 0.10
    };

    approximatelyEqual(
        updateMastery(0.50, true, parameters),
        0.8260869565217391
    );
});

// ========================================
// 3. LEARNING BEHAVIOUR
// ========================================

test('05 - Repeated correct answers increase mastery', () => {
    let mastery = 0.30;

    for (let i = 0; i < 10; i++) {
        const next = updateMastery(mastery, true);
        assert.ok(next > mastery);
        mastery = next;
    }

    assert.ok(mastery > 0.99);
});

test('06 - Repeated incorrect answers reduce initial mastery', () => {
    let mastery = 0.30;

    for (let i = 0; i < 10; i++) {
        mastery = updateMastery(mastery, false);
    }

    assert.ok(mastery < 0.30);
    assert.ok(mastery >= 0);
});

test('07 - Mastery remains within probability bounds', () => {
    for (let i = 0; i <= 100; i++) {
        const prior = i / 100;

        for (const correct of [true, false]) {
            const result = updateMastery(prior, correct);

            assert.ok(result >= 0);
            assert.ok(result <= 1);
        }
    }
});

// ========================================
// 4. ERROR HANDLING
// ========================================

test('08 - Invalid mastery probabilities are rejected', () => {
    for (const value of [-0.1, 1.1, NaN, Infinity, '0.3']) {
        assert.throws(
            () => updateMastery(value, true),
            RangeError
        );
    }
});

test('09 - Non-boolean answers are rejected', () => {
    for (const value of [1, 0, 'true', null, undefined]) {
        assert.throws(
            () => updateMastery(0.30, value),
            TypeError
        );
    }
});

test('10 - Invalid BKT parameters are rejected', () => {
    for (const parameter of ['learn', 'guess', 'slip']) {
        assert.throws(
            () => updateMastery(0.30, true, {
                ...BKT_PARAMETERS,
                [parameter]: 1.5
            }),
            RangeError
        );
    }
});

test('11 - Impossible observations are rejected', () => {
    assert.throws(
        () => updateMastery(0, true, {
            learn: 0.10,
            guess: 0,
            slip: 0.10
        }),
        RangeError
    );
});

// ========================================
// 5. ADAPTIVE DIFFICULTY
// ========================================

test('12 - Beginner difficulty is assigned correctly', () => {
    assert.equal(recommendDifficulty(0), 'beginner');
    assert.equal(recommendDifficulty(0.30), 'beginner');
    assert.equal(recommendDifficulty(0.399), 'beginner');
});

test('13 - Intermediate difficulty boundaries are correct', () => {
    assert.equal(recommendDifficulty(0.40), 'intermediate');
    assert.equal(recommendDifficulty(0.50), 'intermediate');
    assert.equal(recommendDifficulty(0.699), 'intermediate');
});

test('14 - Advanced difficulty boundaries are correct', () => {
    assert.equal(recommendDifficulty(0.70), 'advanced');
    assert.equal(recommendDifficulty(0.90), 'advanced');
    assert.equal(recommendDifficulty(1), 'advanced');

    assert.throws(
        () => recommendDifficulty(1.5),
        RangeError
    );
});

// ========================================
// 6. MASTERY PROFILES
// ========================================

test('15 - Mastery profiles initialize correctly', () => {
    const profile = createMasteryProfile([
        'science',
        'logic',
        'technology'
    ]);

    assert.deepEqual(profile, {
        science: 0.30,
        logic: 0.30,
        technology: 0.30
    });
});

test('16 - Empty mastery profiles are supported', () => {
    assert.deepEqual(createMasteryProfile([]), {});
    assert.equal(calculateOverallMastery({}), 0.30);
});

test('17 - Overall mastery is calculated correctly', () => {
    approximatelyEqual(
        calculateOverallMastery({
            science: 0.30,
            logic: 0.60,
            technology: 0.90
        }),
        0.60
    );
});

test('18 - Invalid profile probabilities are rejected', () => {
    assert.throws(
        () => calculateOverallMastery({
            science: 0.30,
            logic: 1.50
        }),
        RangeError
    );
});

// ========================================
// 7. CHALLENGE SELECTION
// ========================================

const challenges = [
    {
        id: 's1',
        domain: 'science',
        difficulty: 'beginner'
    },
    {
        id: 's2',
        domain: 'science',
        difficulty: 'intermediate'
    },
    {
        id: 's3',
        domain: 'science',
        difficulty: 'advanced'
    },
    {
        id: 'l1',
        domain: 'logic',
        difficulty: 'beginner'
    }
];

test('19 - Challenge selection respects domain', () => {
    const selected = selectChallenge(
        challenges, 'logic', 0.30
    );

    assert.equal(selected.id, 'l1');
});

test('20 - Challenge selection respects difficulty', () => {
    assert.equal(
        selectChallenge(challenges, 'science', 0.30).id,
        's1'
    );

    assert.equal(
        selectChallenge(challenges, 'science', 0.50).id,
        's2'
    );

    assert.equal(
        selectChallenge(challenges, 'science', 0.90).id,
        's3'
    );
});

test('21 - Completed challenges are avoided', () => {
    const selected = selectChallenge(
        challenges, 'science', 0.30, ['s1']
    );

    assert.notEqual(selected.id, 's1');
});

test('22 - Nearest available difficulty is selected', () => {
    const selected = selectChallenge(
        challenges, 'science', 0.30, ['s1']
    );

    assert.equal(selected.id, 's2');
});

test('23 - Completed challenges can be reused if necessary', () => {
    const selected = selectChallenge(
        challenges,
        'science',
        0.30,
        ['s1', 's2', 's3']
    );

    assert.equal(selected.id, 's1');
});

test('24 - Missing domains and empty banks return null', () => {
    assert.equal(
        selectChallenge(challenges, 'history', 0.30),
        null
    );

    assert.equal(
        selectChallenge([], 'science', 0.30),
        null
    );
});

// ========================================
// 8. WEAKNESS IDENTIFICATION
// ========================================

test('25 - Weakest domain is identified correctly', () => {
    assert.equal(
        identifyWeakestDomain({
            science: 0.80,
            logic: 0.25,
            technology: 0.60
        }),
        'logic'
    );
});

test('26 - Empty profiles and tied mastery are handled', () => {
    assert.equal(identifyWeakestDomain({}), null);

    assert.equal(
        identifyWeakestDomain({
            science: 0.30,
            logic: 0.30
        }),
        'science'
    );
});
