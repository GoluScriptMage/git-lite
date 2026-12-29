# git-lite

Content-addressable version control internals implemented in TypeScript using Node built-ins (`node:crypto`, `node:zlib`, `node:fs`).

## What it implements

- **Repository layout (`.git-lite/`)**: Initializes `.git-lite/objects`, `.git-lite/refs/heads`, and `.git-lite/HEAD` (`ref: refs/heads/main`).
- **CAS object store**: Formats objects as `<type> <size>\0<payload>`, hashes with SHA-1, compresses with `zlib.deflateSync`, and shards storage under `.git-lite/objects/<2-char>/<38-char>`.
- **Object types**:
  - `blob`: Raw file contents.
  - `tree`: Recursive, alphabetically sorted directory snapshots (`100644` for files, `40000` for subdirectories) with binary 20-byte SHA-1 entries.
  - `commit`: Links a root `tree` hash, optional `parent` commit hash from the active `HEAD` ref, timestamp, author/committer lines, and commit message, then advances the branch ref.
- **Object inspector**: Standalone CLI visualizer (`src/git-lite-viz.ts`) that walks `.git-lite/objects`, inflates objects, and prints types, byte sizes, and blob text previews.

## Commands

| Command | Description |
| --- | --- |
| `init` | Initialize `.git-lite/objects`, `.git-lite/refs/heads`, and `HEAD` |
| `hash-object [-w] <file>` | Compute a file's blob SHA-1 hash (`-w` writes the compressed object) |
| `cat-file -p <hash>` | Decompress an object by hash and write its payload to stdout |
| `write-tree` | Snapshot the working directory into blob/tree objects and print the root tree hash |
| `commit -m "<message>"` | Write a tree snapshot, create a commit object, and update the current branch ref |

> Note: `write-tree` skips `.git-lite`, `.git`, `node_modules`, `dist`, and `.DS_Store`.

## Run locally

```bash
git clone https://github.com/GoluScriptMage/git-lite.git
cd git-lite
npm install
npm run build
```

Run commands against the compiled build:

```bash
node dist/index.js init
node dist/index.js hash-object -w test.txt
node dist/index.js cat-file -p <hash>
node dist/index.js write-tree
node dist/index.js commit -m "initial snapshot"
```

Development scripts from `package.json`:

```bash
npm run dev        # tsx watch src/index.ts
npm run visualize  # inspect objects in .git-lite/objects
```
