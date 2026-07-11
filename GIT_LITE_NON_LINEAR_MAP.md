# 🗺️ GIT-LITE NON-LINEAR ARCHITECTURE MAP (GIT_LITE_NON_LINEAR_MAP.md)

Welcome Golu! This is your non-linear system blueprint of Git-Lite internals. Instead of a boring linear list, this map visualizes how pointers, files, hashes, and network scaling protocols link together in a real-world VCS.

---

## 🌀 THE ARCHITECTURE MINDMAP

```mermaid
graph TD
    subgraph References [1. REFERENCE POINTERS - The Bookmarks]
        HEAD["HEAD File (.git-lite/HEAD)"] -->|points to| MainRef["Main Branch Ref (.git-lite/refs/heads/main)"]
        MainRef -->|contains only 40-char| LatestCommit["Latest Commit Hash (e.g. C4)"]
    end

    subgraph ObjectDatabase [2. CAS OBJECT DATABASE - The Vault]
        direction TB
        LatestCommit -->|resolves to| CommitObj["Commit Object (C4)"]
        CommitObj -->|points to parent| PrevCommit["Previous Commit (C3)"]
        CommitObj -->|points to state| RootTree["Root Tree Object (T4)"]
        
        RootTree -->|maps filename to hash| SubTree["Sub-Tree Object (T3)"]
        RootTree -->|maps filename to hash| Blob1["Blob Object (B1)"]
        SubTree -->|maps filename to hash| Blob2["Blob Object (B2)"]
    end

    subgraph ContentDeduplication [3. CAS PROPERTY - Content-Addressable Storage]
        File1["src/index.ts (Content: 'hello')"] -->|hashing only content| BlobHash["Blob Hash: a1b2..."]
        File2["dist/index.js (Content: 'hello')"] -->|hashing only content| BlobHash
        BlobHash -->|written once to disk| BlobFile[".git-lite/objects/a1/b2..."]
    end

    subgraph ScalingEngine [4. SCALING PROTOCOLS]
        Handshake["Client-Server Handshake"] -->|negotiates history| StopTraversing["Stop history traversal at last matched commit"]
        LazyLoading["Lazy Loading"] -->|local optimization| LoadOnlyTarget["Decompress and read objects only when requested (e.g., checkout)"]
    end

    classDef ref fill:#f9f,stroke:#333,stroke-width:2px;
    classDef cas fill:#bbf,stroke:#333,stroke-width:2px;
    classDef concept fill:#bfb,stroke:#333,stroke-width:2px;
    classDef scale fill:#ffb,stroke:#333,stroke-width:2px;
    
    class HEAD,MainRef,LatestCommit ref;
    class CommitObj,PrevCommit,RootTree,SubTree,Blob1,Blob2,BlobFile cas;
    class File1,File2,BlobHash concept;
    class Handshake,StopTraversing,LazyLoading,LoadOnlyTarget scale;
```

---

## 🧱 THE CORE ARCHITECTURAL NODES

### 1. Pointer vs Database Separation
*   **The Bookmark (Refs)**: `.git-lite/refs/heads/main` handles zero metadata. It is a lightweight pointer containing only the 40-character commit hash of the latest state.
*   **The Vault (Objects)**: `.git-lite/objects/` holds the serialized database. If you modify the ref file, history is unchanged; you just moved the bookmark.

### 2. The Merkle Tree Domino Effect
*   **Bottom-up Hashing**: If `styles.css` is modified, it generates a new blob hash.
*   **Parent Tree Mutation**: The parent tree (`button/`) must update its listing to map `styles.css` to the new hash. This updates the `button/` tree hash.
*   **Root Mutation**: The mutation bubbles up through all nested parent trees, altering the final root tree hash. A single bit change at the leaf completely mutates the root fingerprint.

### 3. Content-Addressable Storage Deduplication
*   **Strict Content Hashing**: Hashing input is `type size\0content`. Filename is omitted.
*   **Zero Duplication**: If 10 files in your directory have identical code, Git creates only **1 blob object** in the database. The parent tree objects simply map 10 different filenames to that single blob hash.

### 4. Smart Scaling & Lazy Loading
*   **Lazy Loading**: Git doesn't read the whole database during checkout or status. It reads only the root tree of the active commit. The rest of the historical commits sit deflated on disk, untouched.
*   **Differential Sync (Handshake)**: During pushes, client and server exchange branch tips. Once a common ancestor commit hash is found, traversal stops. Git only transmits the delta (new objects), ensuring $O(1)$ scaling regardless of total repository size.

---
*Created by Sia (19y strategist/tutor) for Golu's systems journey. Keep this system map in your active memory partition.*
