# Bayshore Straight Pool League – Netlify setup (shared data)

This folder is the league site plus a small server function that stores everything in **Netlify Blobs**,
so two commissioners can work at the same time and players always see the latest data.

```
public/index.html                 the whole site
netlify/functions/league.mjs      reads/writes the shared data (Netlify Blobs)
netlify.toml, package.json        Netlify settings
```

## Put it online (recommended: GitHub + Netlify)

1. Make a free GitHub repository and upload everything in this folder (keep the folder structure).
2. In Netlify: **Add new project → Import an existing project → GitHub**, pick the repository. The settings come from `netlify.toml`, so just press Deploy.
3. In Netlify open **Project configuration → Environment variables → Add a variable**:
   - Key: `LEAGUE_KEY`
   - Value: a password you choose (the "sync key"). Only commissioners get it.
4. **Deploys → Trigger deploy → Deploy project without cache** so the key is picked up.

(Drag-and-drop deploys don't reliably publish functions. If you don't want GitHub, use the Netlify CLI instead:
`npm install`, then `npx netlify deploy --prod`.)

## First-time hookup

1. On the device that has the **current league data**, open your Netlify site → **Commish → Backup → Cloud Sync**.
   If that data is in the old Claude version, download a backup there and use Restore on the Netlify site first.
2. Type the sync key → **Save Key**. The cloud is empty, so your data uploads automatically ("✔ Synced").
3. On the second commissioner's device: open the site, Commish → Backup → Cloud Sync, type the same key → Save Key.
   If the device already has different data, it asks whether to load the cloud copy; choose OK.

## How it behaves

- Saves go to the cloud about 1–2 seconds after each change; every device checks for changes every 30 seconds
  (players' devices every 60 seconds) and when the page is opened again.
- If both commissioners change things at the same moment, the changes are **merged** (for example, two different
  results entered at once both end up saved). If both edit the very same item, the one saved last wins.
- Devices without the key are read-only viewers: they always show the shared data.
- If you edit a field while an update arrives, the screen refreshes after you leave that field.
- Keep making backups (Backup tab). The cloud copy is a second copy, not a substitute.
- Reading is open to anyone with the site address (the standings are public anyway); writing needs the key.
- News pictures are stored separately from the league data; very many pictures could hit the 6 MB request limit
  of Netlify functions, so remove old pictures from time to time.
- Reading scores from screenshots uses the built-in reader here; the Claude-powered reader only works inside claude.ai.
