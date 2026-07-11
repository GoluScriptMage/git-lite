/**
 * Git-Lite Day 2 Task: Implement cat-file -p (CAS read path)
 *
 * Requirements:
 * 1. Retrieve the 40-character hex hash from arguments.
 * 2. Split it into directory (first 2 chars) and filename (remaining 38 chars).
 * 3. Construct the path: `.git-lite/objects/<dir>/<filename>`.
 * 4. Read the compressed object file and decompress using `zlib.inflateSync`.
 * 5. Parse the header (e.g. `blob <size>\0`) and output the raw payload to stdout if printFlag is true.
 */
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
export function catFile(hash, printFlag) {
    // TODO: Golu, implement the CAS read path logic here
    // Step 1: Create file path
    const folderPath = path.join(process.cwd(), ".git-lite", "objects", hash.slice(0, 2));
    const fileName = path.join(folderPath, hash.slice(2));
    if (!fs.existsSync(fileName))
        throw new Error('Error: Hashed folder or file not exist!');
    // Step 2: Get file data inflate it and then get actual paylaod
    const fileContentBuffer = fs.readFileSync(fileName);
    const inflatedBuffer = zlib.inflateSync(fileContentBuffer);
    const partitionIndex = inflatedBuffer.indexOf(0x00);
    const filePayload = inflatedBuffer.subarray(partitionIndex + 1);
    // Step 3: Print only if asked
    if (printFlag) {
        process.stdout.write(filePayload);
    }
}
