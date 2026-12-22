const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vscode = require('vscode');

const TIMEOUT_MILLISECONDS = 60 * 1000;
const PROGRAM_NAME = process.platform === 'win32' ? 'agy.exe' : 'agy';

function findAgy() {
    const configuredPath = vscode.workspace.getConfiguration('geminiUsageStatus').get('agyPath');
    if (configuredPath) {
        return configuredPath;
    }

    const installedPath = path.join(os.homedir(), '.gemini', 'bin', PROGRAM_NAME);
    if (fs.existsSync(installedPath)) {
        return installedPath;
    }

    return 'agy';
}

// "/usage" is answered by the CLI itself, without a model call
function runUsageCommand() {
    return new Promise((resolve, reject) => {
        const child = execFile(
            findAgy(),
            ['-p', '/usage', '--output-format', 'json'],
            { cwd: os.tmpdir(), timeout: TIMEOUT_MILLISECONDS, windowsHide: true },
            (error, stdout) => {
                if (error) {
                    reject(error);
                    return;
                }

                try {
                    resolve(JSON.parse(stdout));
                } catch (parseError) {
                    reject(parseError);
                }
            }
        );
        child.stdin.end();
    });
}

module.exports = { runUsageCommand };
