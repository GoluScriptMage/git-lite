import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import chalk from 'chalk';
const repoPath = path.join(process.cwd(), '.git-lite');
const objectsPath = path.join(repoPath, 'objects');
function parseObject(hash) {
    const dirName = hash.slice(0, 2);
    const fileName = hash.slice(2);
    const filePath = path.join(objectsPath, dirName, fileName);
    if (!fs.existsSync(filePath)) {
        return null;
    }
    const compressedData = fs.readFileSync(filePath);
    const decompressedData = zlib.inflateSync(compressedData);
    // Find the null byte that separates the header from the content
    const nullByteIndex = decompressedData.indexOf(0x00);
    if (nullByteIndex === -1) {
        throw new Error(`Corrupted object: ${hash}`);
    }
    const header = decompressedData.subarray(0, nullByteIndex).toString('utf8');
    const [type, sizeStr] = header.split(' ');
    const size = parseInt(sizeStr, 10);
    const contentBuffer = decompressedData.subarray(nullByteIndex + 1);
    return {
        type,
        size,
        content: contentBuffer
    };
}
export function visualize() {
    if (!fs.existsSync(objectsPath)) {
        console.log(chalk.red('Error: .git-lite/objects directory not found. Run init first!'));
        return;
    }
    console.log(chalk.bold.magenta('\n🔍 --- GIT-LITE DATABASE VISUALIZER --- 🔍\n'));
    const folders = fs.readdirSync(objectsPath).filter(f => f.length === 2);
    if (folders.length === 0) {
        console.log(chalk.yellow('Your object database is currently empty. Run hash-object first!'));
        return;
    }
    let totalObjects = 0;
    folders.forEach(folder => {
        const folderPath = path.join(objectsPath, folder);
        const files = fs.readdirSync(folderPath);
        files.forEach(file => {
            const hash = folder + file;
            totalObjects++;
            try {
                const parsed = parseObject(hash);
                if (!parsed)
                    return;
                console.log(chalk.cyan(`[HASH] `) + chalk.bold(hash));
                let typeColor = chalk.white;
                if (parsed.type === 'blob')
                    typeColor = chalk.bold.green;
                else if (parsed.type === 'tree')
                    typeColor = chalk.bold.yellow;
                else if (parsed.type === 'commit')
                    typeColor = chalk.bold.magenta;
                console.log(`  └─ ${chalk.gray('Type:')} ${typeColor(parsed.type.toUpperCase())}`);
                console.log(`  └─ ${chalk.gray('Size:')} ${chalk.blue(parsed.size)} bytes`);
                // Print content preview
                let preview = '';
                if (parsed.type === 'blob') {
                    // Check if it's text-like content (simple heuristic)
                    const text = parsed.content.toString('utf8');
                    const isText = !text.split('').some(char => char.charCodeAt(0) === 65533 || char.charCodeAt(0) < 9 && char.charCodeAt(0) !== 10 && char.charCodeAt(0) !== 13);
                    if (isText) {
                        const lines = text.trim().split('\n');
                        const truncated = lines.slice(0, 3).join('\n    ');
                        preview = `\n    ${chalk.italic.gray(truncated)}${lines.length > 3 ? chalk.gray('\n    ...') : ''}`;
                    }
                    else {
                        preview = ` ${chalk.italic.gray('<binary data>')}`;
                    }
                }
                console.log(`  └─ ${chalk.gray('Content:')}${preview}\n`);
            }
            catch (err) {
                console.log(chalk.red(`  └─ [CORRUPT OBJECT ERROR] ${err.message}\n`));
            }
        });
    });
    console.log(chalk.bold.magenta(`🎉 Database check complete. Total Objects: ${totalObjects}\n`));
}
// If run directly
if (process.argv[1].endsWith('git-lite-viz.ts') || process.argv[1].endsWith('git-lite-viz.js')) {
    visualize();
}
