# Money Tracker

A personal expense tracker — log transactions, see charts, track goals. Built with React + Vite. Data lives in your browser's localStorage (nothing sent to any server).

## Quick deploy (15 minutes, free)

This guide assumes you're not a developer. Follow these steps exactly.

### Step 1: Create a GitHub account

1. Go to **https://github.com**
2. Click **Sign up** in the top right
3. Use your email, pick a username and password
4. Verify your email

### Step 2: Create a new repository

1. Once logged in, click the **+** icon top-right → **New repository**
2. Repository name: `money-tracker` (or anything you like)
3. Set it to **Public** (free Vercel deploys need this) or **Private** (works too)
4. **Don't** check "Add a README" or any other option
5. Click **Create repository**

### Step 3: Upload these files

You're now on an empty repo page. There's a link that says **"uploading an existing file"** — click it.

1. **Unzip the project zip** I gave you onto your computer first
2. Open the unzipped folder
3. Select ALL files and folders **inside** the folder (not the folder itself):
   - `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`
   - `index.html`, `.gitignore`, `README.md`
   - The `src` folder
4. Drag them all onto the GitHub upload page
5. Wait for the upload to finish (a few seconds)
6. Scroll down → click the green **Commit changes** button

You should now see all the files in your repo.

### Step 4: Deploy with Vercel

1. Go to **https://vercel.com**
2. Click **Sign Up** → **Continue with GitHub** (this links the two accounts)
3. Allow Vercel to access your GitHub repos
4. On the Vercel dashboard, click **Add New** → **Project**
5. Find `money-tracker` in the list → click **Import**
6. On the next screen, **don't change anything** — Vercel auto-detects this is a Vite project
7. Click **Deploy**
8. Wait ~1 minute. When done, you'll see "Congratulations!" and a URL like `money-tracker-abc123.vercel.app`

### Step 5: Open on your phone

1. Open the Vercel URL on your phone (any browser — Chrome, Safari, etc.)
2. **iPhone (Safari):** Tap the Share button (square with up arrow) → **Add to Home Screen** → Add
3. **Android (Chrome):** Tap the three-dot menu → **Add to Home screen** → Add
4. The app icon now lives on your home screen — tap it to open like any app

Done. You have a real personal expense tracker app, hosted free, no Claude account needed.

## Important to know

- **Data is stored in your phone's browser**, not on a server. Nothing is sent anywhere.
- **If you clear your browser data, everything is lost.** So:
  - Open the app → tap **More** → **Export as CSV** every couple of weeks
  - Save the CSV in your email or Google Drive as a backup
- **Different browser = different data.** If you use the app in Chrome and then in Safari, they each have their own database. Pick one and stick with it.
- **Switching phones?** The data doesn't follow. Export CSV before switching, then on the new phone you'll start fresh (no auto-import yet — possible to add).

## Updating the app later

If you (or I) make changes to the code:
1. Edit the relevant file in the `src` folder on GitHub (click the file → pencil icon → edit → commit)
2. Vercel detects the change and **auto-redeploys** in about a minute
3. Refresh the app on your phone — new version is live

## Local development (optional, for tinkering)

If you ever want to run it on your laptop to make changes:

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

## Tech

- React 18 + Vite (build tool)
- Tailwind CSS (styling)
- Recharts (charts)
- Lucide (icons)
- Browser localStorage (data persistence)

---

If something goes wrong during setup, the most common issue is uploading the **outer folder** to GitHub instead of its **contents**. The repo's root should have `package.json` directly visible — not inside another folder.
