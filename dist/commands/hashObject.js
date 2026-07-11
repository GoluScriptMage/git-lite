/**
 * Git-Lite Day 1 Task: Implement the hash-object command (blob serialization, SHA-1, zlib compression)
 *
 * Requirements:
 * 1. Read the contents of the file at `filePath`.
 * 2. Serialize the content as a blob object:
 *    Format: "blob <size-in-bytes>\0<file-contents>"
 *    Note: The separator is a null byte (`\0`). Use Buffer for binary safety.
 * 3. Compute the SHA-1 hash (40-character hex string) of this serialized buffer.
 * 4. Print the computed hash to stdout.
 * 5. If `writeFlag` (representing `-w`) is true:
 *    - Compress the serialized buffer using `zlib.deflateSync`.
 *    - Store the compressed buffer in `.git-lite/objects`.
 *    - The storage path should use the first 2 characters of the hash as the directory name,
 *      and the remaining 38 characters as the filename.
 *      (e.g., `.git-lite/objects/2a/3b4c5d...`)
 *    - Ensure parent directory is created before writing.
 *
 * Hint: Use built-in modules `crypto` (for sha1) and `zlib` (for deflateSync).
 */
import fs from "node:fs";
import crypto from "node:crypto";
import zlib from "node:zlib";
import path from "node:path";
export function hashObject(filePath, writeFlag) {
    // TODO: Write blob hashing, serialization, and compression logic here
    if (!fs.existsSync(filePath))
        throw new Error(`Error: Invalid file path!`);
    const filecContent = fs.readFileSync(filePath);
    const headerBuff = Buffer.from(`blob ${filecContent.length}\0`);
    const combinedBuffer = Buffer.concat([headerBuff, filecContent]); // Combined buff with header
    const hash = crypto.createHash('sha1').update(combinedBuffer).digest('hex');
    console.log(hash);
    if (writeFlag) {
        // Step 1: Compress
        const compressedBuff = zlib.deflateSync(combinedBuffer);
        // Step 2: Filenames
        const folderName = path.join(process.cwd(), ".git-lite", "objects", hash.slice(0, 2));
        const fileName = path.join(folderName, hash.slice(2)); // gives char from 2nd to end
        // Step final: Create files and save data
        fs.mkdirSync(folderName, { recursive: true }); // First two char of sha like ("2a", "3c");
        fs.writeFileSync(fileName, compressedBuff);
    }
}
