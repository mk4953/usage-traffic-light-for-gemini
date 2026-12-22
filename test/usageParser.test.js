const assert = require('node:assert');
const test = require('node:test');
const { parseUsage } = require('../src/usageParser');

const response = {
    num_turns: 0,
    command: {
        name: 'usage',
        data: {
            groups: [
                {
                    name: 'Gemini Models',
                    buckets: [{ id: 'gemini-weekly', window: 'weekly', remaining_fraction: 0.6, reset_time: '2026-12-29T18:10:59Z' }]
                },
                {
                    name: 'Claude and GPT Models',
                    buckets: [{ window: 'weekly', remaining_fraction: 0 }]
                }
            ]
        }
    }
};

test('turns the remaining fraction into percent used', () => {
    const groups = parseUsage(response);

    assert.strictEqual(groups.length, 2);
    assert.strictEqual(groups[0].buckets[0].label, 'week');
    assert.strictEqual(groups[0].buckets[0].percentUsed, 40);
    assert.strictEqual(groups[0].buckets[0].resetsAt.toISOString(), '2026-12-29T18:10:59.000Z');
    assert.strictEqual(groups[1].buckets[0].percentUsed, 100);
});

test('skips buckets without a fraction', () => {
    const groups = parseUsage({ command: { data: { groups: [{ name: 'Gemini Models', buckets: [{ window: 'weekly' }] }] } } });

    assert.strictEqual(groups, null);
});

test('returns null when there is no usage data', () => {
    assert.strictEqual(parseUsage({ response: 'Not signed in' }), null);
    assert.strictEqual(parseUsage(null), null);
});
