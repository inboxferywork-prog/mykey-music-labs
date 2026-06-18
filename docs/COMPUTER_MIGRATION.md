# Computer Migration Guide

## Goal

Moving to another computer should feel like continuing work on the same machine. No configuration is tied to a specific drive path or machine.

---

## Sync Flow

```
Computer A
    │  (work, save, sync)
    ▼
Google Drive
    │  (sync to new machine)
    ▼
Computer B
    │
    ├── Open folder in VS Code + Claude Code
    ├── firebase login
    ├── firebase deploy --only hosting
    └── Continue working
```

---

## Steps to Resume on a New Computer

### 1. Get the Project Folder

Sync or download the project folder from Google Drive to any location on the new machine. The folder path does not matter.

### 2. Open in VS Code

Open the project folder in VS Code.

### 3. Install Node.js

Download and install from [nodejs.org](https://nodejs.org). LTS version is fine.

### 4. Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 5. Log In to Firebase

```bash
firebase login
```

This opens a browser. Log in with the Google account that owns the `mykey-music-labs` project.

### 6. Install Project Dependencies

```bash
npm install
```

Only needed if the project uses npm packages (check `package.json`).

### 7. Deploy

```bash
firebase deploy --only hosting
```

---

## Verification Checklist

- [ ] VS Code opens the project folder without errors
- [ ] `firebase use` shows `mykey-music-labs` as active project
- [ ] `firebase deploy --only hosting` completes without errors
- [ ] Deployed site loads correctly in browser

---

## What Travels with the Project

| File | Purpose |
|---|---|
| `firebase.json` | Hosting config |
| `.firebaserc` | Project ID |
| `package.json` | Dependency list |
| `docs/` | Project knowledge (this folder) |

---

## What Does NOT Need to Match

- Drive letter or folder path
- Original machine OS
- VS Code version (any recent version works)
