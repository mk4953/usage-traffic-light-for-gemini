const vscode = require('vscode');
const { runUsageCommand } = require('./agyProgram');
const { parseUsage } = require('./usageParser');

const REFRESH_MILLISECONDS = 5 * 60 * 1000;
const WARNING_PERCENT = 75;
const MAX_PERCENT = 100;

let statusBarItem;
let refreshTimer;
let isRefreshing = false;

function activate(context) {
    statusBarItem = vscode.window.createStatusBarItem('geminiUsageStatus', vscode.StatusBarAlignment.Right, 100);
    statusBarItem.name = 'Gemini Usage';
    statusBarItem.command = 'geminiUsageStatus.refresh';
    statusBarItem.text = '$(sync~spin) Gemini';
    statusBarItem.show();

    refreshTimer = setInterval(refresh, REFRESH_MILLISECONDS);

    context.subscriptions.push(
        statusBarItem,
        vscode.commands.registerCommand('geminiUsageStatus.refresh', refresh),
        { dispose: () => clearInterval(refreshTimer) }
    );

    refresh();
    return { statusBarItem };
}

async function refresh() {
    if (isRefreshing) {
        return;
    }

    isRefreshing = true;
    try {
        const response = await runUsageCommand();

        // "/usage" is free. If this version sent it to the model instead, never ask again on a timer.
        if (response.num_turns > 0) {
            clearInterval(refreshTimer);
            showProblem('This version of the Antigravity CLI cannot report usage. Please update it.');
            return;
        }

        const groups = parseUsage(response);
        if (groups) {
            showUsage(groups);
        } else {
            showProblem('The Antigravity CLI did not report any usage limits. Check that you are signed in.');
        }
    } catch (error) {
        if (error.code === 'ENOENT') {
            showProblem('The Antigravity CLI was not found. Install it, or set geminiUsageStatus.agyPath.');
        } else {
            showProblem('Could not read usage from the Antigravity CLI. Check that you are signed in.');
        }
    } finally {
        isRefreshing = false;
    }
}

function highestPercent(group) {
    let highest = 0;
    for (const bucket of group.buckets) {
        highest = Math.max(highest, bucket.percentUsed);
    }

    return highest;
}

function showUsage(groups) {
    // The Gemini group goes in the status bar; any other group only in the tooltip
    let main = groups[0];
    for (const group of groups) {
        if (/gemini/i.test(group.name)) {
            main = group;
            break;
        }
    }

    const parts = [];
    for (const bucket of main.buckets) {
        parts.push(`${bucket.label} ${bucket.percentUsed}%`);
    }

    const percent = highestPercent(main);
    statusBarItem.text = `$(pulse) Gemini ${parts.join(' · ')}`;
    statusBarItem.backgroundColor = getBackgroundColor(percent);
    statusBarItem.color = percent >= WARNING_PERCENT ? undefined : new vscode.ThemeColor('charts.green');

    const lines = [getStatusText(percent)];
    for (const group of groups) {
        lines.push('', group.name);
        for (const bucket of group.buckets) {
            lines.push(describeBucket(bucket));
        }
    }

    lines.push('', `Updated ${formatTime(new Date())}. Click to refresh.`);
    statusBarItem.tooltip = lines.join('\n');
}

function showProblem(message) {
    statusBarItem.text = '$(warning) Gemini';
    statusBarItem.backgroundColor = undefined;
    statusBarItem.color = undefined;
    statusBarItem.tooltip = message + '\n\nClick to try again.';
}

function describeBucket(bucket) {
    const label = bucket.label.charAt(0).toUpperCase() + bucket.label.slice(1);
    const description = `${label}: ${bucket.percentUsed}% of max`;
    if (!bucket.resetsAt) {
        return description;
    }

    const resets = bucket.resetsAt.toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return `${description}, resets ${resets}`;
}

function formatTime(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getStatusText(percentUsed) {
    if (percentUsed >= MAX_PERCENT) {
        return 'Limit reached';
    }

    if (percentUsed >= WARNING_PERCENT) {
        return 'Close to the limit';
    }

    return 'Plenty left';
}

function getBackgroundColor(percentUsed) {
    if (percentUsed >= MAX_PERCENT) {
        return new vscode.ThemeColor('statusBarItem.errorBackground');
    }

    if (percentUsed >= WARNING_PERCENT) {
        return new vscode.ThemeColor('statusBarItem.warningBackground');
    }

    return undefined;
}

module.exports = { activate };
