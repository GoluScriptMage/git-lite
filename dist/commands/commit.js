import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { writeTree } from "./writeTree.js";
export function commitChanges(commitMsg) {
    // Step 1: Write current workspace state to tree objects and get root tree hash
    const treeHash = writeTree();
    const repoPath = path.join(process.cwd(), ".git-lite");
    const headFilePath = path.join(repoPath, "HEAD");
    if (!fs.existsSync(headFilePath)) {
        throw new Error("Error: Git HEAD file does not exist!");
    }
    // Step 2: Resolve target branch ref path from HEAD (e.g., ref: refs/heads/main)
    const headContent = fs.readFileSync(headFilePath, "utf8").trim();
    const refRelativePath = headContent.replace(/^ref:\s*/, "");
    const refFilePath = path.join(repoPath, refRelativePath);
    // Ensure branch parent directory exists
    fs.mkdirSync(path.dirname(refFilePath), { recursive: true });
    // Step 3: Read parent commit hash if this is not the first commit
    let parentHash = "";
    if (fs.existsSync(refFilePath)) {
        parentHash = fs.readFileSync(refFilePath, "utf8").trim();
    }
    // Step 4: Construct the commit object content
    const timestamp = Math.floor(Date.now() / 1000);
    const timezone = "+0530"; // Indian Standard Time Offset
    let commitContent = `tree ${treeHash}\n`;
    if (parentHash) {
        commitContent += `parent ${parentHash}\n`;
    }
    commitContent += `author Golu <golu@gmail.com> ${timestamp} ${timezone}\n`;
    commitContent += `committer Golu <golu@gmail.com> ${timestamp} ${timezone}\n`;
    commitContent += `\n`;
    commitContent += `${commitMsg}\n`;
    const contentBuffer = Buffer.from(commitContent);
    // Step 5: Format as CAS object (header + content)
    const header = Buffer.from(`commit ${contentBuffer.length}\0`);
    const combinedBuffer = Buffer.concat([header, contentBuffer]);
    // Step 6: Compute SHA-1 hash of the commit
    const commitHash = crypto.createHash("sha1").update(combinedBuffer).digest("hex");
    // Step 7: Compress and write the commit object to CAS database (.git-lite/objects)
    const dirPath = path.join(repoPath, "objects", commitHash.slice(0, 2));
    const filePath = path.join(dirPath, commitHash.slice(2));
    fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(filePath, zlib.deflateSync(combinedBuffer));
    // Step 8: Update ref branch file to point to the new commit hash
    fs.writeFileSync(refFilePath, `${commitHash}\n`);
    console.log(`[main ${commitHash.slice(0, 7)}] ${commitMsg}`);
}
