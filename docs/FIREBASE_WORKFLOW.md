# Firebase Workflow

## Project

**Firebase project:** `mykey-music-labs`

---

## Required Files

- `firebase.json` — hosting configuration
- `.firebaserc` — project ID mapping

---

## Deployment

```bash
firebase deploy --only hosting
```

Run from the project root. No build step required for a static site.

---

## First-Time Setup on a New Machine

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Log in:
   ```bash
   firebase login
   ```

3. Confirm project is linked:
   ```bash
   firebase use
   ```
   Should show `mykey-music-labs` as active.

4. Deploy:
   ```bash
   firebase deploy --only hosting
   ```

---

## Notes

- The project does not depend on any local path. Any folder location works.
- `firebase.json` and `.firebaserc` travel with the project folder.
- No environment variables required for basic hosting deployment.

---

## What Gets Deployed

Everything specified in `firebase.json` under `hosting.public`. Typically the project root or a `public/` subfolder. Check `firebase.json` for the current config.

---

## Cross-Computer Workflow

Project source is synchronized through Google Drive. The folder location is not fixed — any path on any machine works.

Deployment only requires:
- Project files (synced from Drive)
- `firebase.json`
- `.firebaserc`
- `firebase login` completed on the current machine

Typical command after syncing:

```bash
firebase deploy --only hosting
```

Deployment must remain independent from local drive paths. Never hardcode a path into `firebase.json` or any config file.

See [COMPUTER_MIGRATION.md](COMPUTER_MIGRATION.md) for the full step-by-step setup on a new machine.
