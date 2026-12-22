const WINDOW_LABELS = {
    hourly: 'hour',
    daily: 'day',
    weekly: 'week'
};

function toBucket(bucket) {
    if (!bucket || typeof bucket.remaining_fraction !== 'number') {
        return null;
    }

    const percentUsed = Math.round((1 - bucket.remaining_fraction) * 100);
    const resetsAt = bucket.reset_time ? new Date(bucket.reset_time) : null;

    return {
        label: WINDOW_LABELS[bucket.window] || bucket.window || 'limit',
        percentUsed: Math.min(100, Math.max(0, percentUsed)),
        resetsAt: resetsAt && !isNaN(resetsAt.getTime()) ? resetsAt : null
    };
}

// Antigravity groups models (for example Gemini, or Claude and GPT), and each group has its own limits
function parseUsage(response) {
    const groups = response && response.command && response.command.data && response.command.data.groups;
    if (!Array.isArray(groups)) {
        return null;
    }

    const result = [];
    for (const group of groups) {
        const buckets = [];
        for (const bucket of Array.isArray(group.buckets) ? group.buckets : []) {
            const parsed = toBucket(bucket);
            if (parsed) {
                buckets.push(parsed);
            }
        }

        if (buckets.length > 0) {
            result.push({ name: String(group.name || 'Models'), buckets });
        }
    }

    return result.length > 0 ? result : null;
}

module.exports = { parseUsage };
