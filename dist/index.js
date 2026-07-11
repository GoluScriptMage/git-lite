import { init } from './commands/init.js';
import { hashObject } from './commands/hashObject.js';
import { catFile } from './commands/catFile.js';
import { writeTree } from './commands/writeTree.js';
import { commitChanges } from './commands/commit.js';
const command = process.argv[2];
const args = process.argv.slice(3);
switch (command) {
    case 'init':
        init();
        break;
    case 'hash-object': {
        // Parse arguments: git-lite hash-object [-w] <file>
        const writeFlag = args.includes('-w');
        const fileArg = args.filter(arg => arg !== '-w')[0];
        hashObject(fileArg, writeFlag);
        break;
    }
    case 'cat-file': {
        // Parse arguments: git-lite cat-file -p <hash>
        const printFlag = args.includes('-p');
        const hashArg = args.filter(arg => arg !== '-p')[0];
        catFile(hashArg, printFlag);
        break;
    }
    case 'write-tree': {
        // Command: git-lite write-tree
        console.log(writeTree());
        break;
    }
    case 'commit': {
        // Commit: git-lite commit -m msg
        const commitMsg = process.argv[4];
        if (!commitMsg)
            throw new Error("Error: No message to commit changes!");
        commitChanges(commitMsg);
        break;
    }
    default:
        console.log('Usage: git-lite <command> [<args>]');
        console.log('Available commands:');
        console.log('  init');
        console.log('  hash-object [-w] <file>');
        console.log('  cat-file -p <hash>');
        console.log('  write-tree');
}
