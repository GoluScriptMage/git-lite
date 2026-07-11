/**
 * Git-Lite Day 1 Task: Initialize repository (.git-lite/objects, /refs)
 *
 * Requirements:
 * 1. Create a `.git-lite` directory in the current working directory if it doesn't exist.
 * 2. Create subdirectories: `.git-lite/objects` and `.git-lite/refs/heads`.
 * 3. Create a `.git-lite/HEAD` file containing the default reference: `ref: refs/heads/main\n`.
 * 4. Output a success message (e.g. "Initialized empty Git-Lite repository in ...").
 *
 * Feel free to import `fs` or `fs/promises` and `path` built-in modules.
 */
import chalk from "chalk";
import fs from "node:fs";
import path from "node:path";
export function init() {
    // TODO: Write repository initialization logic here
    const workingDir = process.cwd(); // Gives working DIR
    const repoPath = path.join(workingDir, '.git-lite');
    if (!fs.existsSync(repoPath)) {
        fs.mkdirSync(repoPath);
    }
    const objectPath = path.join(repoPath, "objects");
    const refsPath = path.join(repoPath, "refs", "heads");
    const headPath = path.join(repoPath, "HEAD");
    const isSetupComplete = fs.existsSync(repoPath) && fs.existsSync(objectPath) && fs.existsSync(refsPath) && fs.existsSync(headPath);
    if (isSetupComplete) {
        console.log(chalk.blue("Git-Lite repo already Initialized."));
        return;
    }
    fs.mkdirSync(objectPath, { recursive: true });
    fs.mkdirSync(refsPath, { recursive: true });
    if (!fs.existsSync(headPath)) {
        fs.writeFileSync(headPath, "ref: refs/heads/main\n");
    }
    console.log('init: Initialized empty git repository.');
}
