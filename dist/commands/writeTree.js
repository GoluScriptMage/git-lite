/**
 * Git-Lite Day 2 Task: Implement write-tree (Merkle Tree DFS directory serialization)
 *
 * Requirements:
 * 1. Recursively traverse the workspace directories starting from the current working directory.
 * 2. Ignore `.git-lite`, `node_modules`, `.git`, `dist`, and other non-tracked directories/files.
 * 3. Sort directory entries alphabetically.
 * 4. Generate/write blob objects for files and recursively write sub-trees for subdirectories.
 * 5. Format the tree object entries: `<mode> <name>\0<binary-sha1>`
 * 6. Concatenate entries, add the tree header: `tree <size-in-bytes>\0`, hash, compress, and store the tree object.
 * 7. Return the 40-character tree hash.
 */
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import zlib from "node:zlib";
import chalk from "chalk";
export function writeTree() {
    const excludedNames = new Set([
        ".git-lite",
        ".git",
        "node_modules",
        "dist",
        ".DS_Store",
    ]);
    const objectsDir = path.join(process.cwd(), ".git-lite", "objects");
    console.log(chalk.italic.green("Starting write Tree"));
    function storeObject(type, content) {
        const header = Buffer.from(`${type} ${content.length}\0`);
        const serialized = Buffer.concat([header, content]);
        const hash = crypto.createHash("sha1").update(serialized).digest("hex");
        const dirPath = path.join(objectsDir, hash.slice(0, 2));
        const filePath = path.join(dirPath, hash.slice(2));
        if (!fs.existsSync(filePath)) {
            fs.mkdirSync(dirPath, { recursive: true });
            fs.writeFileSync(filePath, zlib.deflateSync(serialized));
        }
        return hash;
    }
    function writeDirectory(dirPath) {
        const entries = fs
            .readdirSync(dirPath, { withFileTypes: true })
            .filter((entry) => !excludedNames.has(entry.name))
            .sort((a, b) => a.name.localeCompare(b.name));
        const treeEntries = [];
        for (const entry of entries) {
            const entryPath = path.join(dirPath, entry.name);
            if (entry.isDirectory()) {
                const treeHash = writeDirectory(entryPath);
                treeEntries.push(Buffer.concat([
                    Buffer.from(`40000 ${entry.name}\0`),
                    Buffer.from(treeHash, "hex"),
                ]));
                continue;
            }
            if (entry.isFile()) {
                const fileContent = fs.readFileSync(entryPath);
                const blobHash = storeObject("blob", fileContent);
                treeEntries.push(Buffer.concat([
                    Buffer.from(`100644 ${entry.name}\0`),
                    Buffer.from(blobHash, "hex"),
                ]));
            }
        }
        return storeObject("tree", Buffer.concat(treeEntries));
    }
    return writeDirectory(process.cwd());
}
