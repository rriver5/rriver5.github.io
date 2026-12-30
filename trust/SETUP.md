# Trust Tracker: one-time setup

The tracker at `https://rriver5.github.io/trust/` is a shared app. **Anyone with an invite link (or its invite code) can join:** they type their name once and they're in, with no account or password. Every check-off, comment, decision and added task is saved for everyone and shows up live.

There are three invite codes, one per role:
- **Editor:** check off, comment, add tasks.
- **Viewer:** read only.
- **Admin:** everything, plus the **Access & data** page.

**This repository is public.** The app code here contains no client information. The plan itself (steps, properties, values, findings, schematic) lives only in your private Firebase database, loaded from the `trust-plan-data.json` file you keep on your own computer. The optional app screens load the same way from `trust-app-pack.json`. **Never commit either file.**

Setup takes about 15 minutes, and Firebase's free plan is plenty for this.

## 1. Create the Firebase project
1. Go to https://console.firebase.google.com and sign in with your Google account.
2. **Create a project** (any name, for example `trust-tracker`). You can turn Google Analytics off.

## 2. Register the web app and paste its settings
1. On the project home page, click the **Web** icon (`</>`), give it a nickname, and click **Register app**. You don't need Firebase Hosting.
2. Firebase shows a `firebaseConfig` block. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `trust/firebase-config.js`, replacing the `PASTE_…` values, and commit.
   These values identify the project; they aren't passwords. Access is enforced by the security rules in step 5.

## 3. Turn on anonymous sign-in
1. **Build → Authentication → Get started.**
2. **Sign-in method → Anonymous → Enable → Save.** Each browser gets a private ID automatically, and the invite code decides what it can do.
3. **Settings → Authorized domains → Add domain:** `rriver5.github.io`.

## 4. Create the database
**Build → Firestore Database → Create database →** choose a location near you (for example `nam5 (United States)`) **→ Start in production mode.**

## 5. Install the security rules
**Firestore Database → Rules**, delete what's there, paste the contents of `trust/firestore.rules`, and click **Publish**.
The rules say:
- A browser can read nothing until it joins with a correct code.
- Codes are checked on Google's servers and are never sent to joiners.
- Only editors and admins can write.
- The activity log can't be edited or deleted, and comments can't be rewritten.

## 6. Create the first codes (once, by hand)
**Firestore Database → Data → Start collection**
- Collection ID: `config`
- Document ID: `codes`
- Add three **string** fields. Make them hard to guess, uppercase letters and digits, at least 12 characters, for example `K7QF-X2MA-9RPD`:
  - `admin`
  - `editor`
  - `viewer`

After this you can replace any code inside the app (**Access & data → Replace code**), which generates a strong random one.

## 7. Publish the site
Merge the branch with the `trust/` folder into the branch GitHub Pages serves (usually `main`). The app is then at `https://rriver5.github.io/trust/`. The page asks search engines not to index it.

## 8. Join as admin and load the plan
1. Open `https://rriver5.github.io/trust/`, enter your name and your **admin** code.
2. You'll see **Load the plan**: choose `trust-plan-data.json`.

## 8b. Load the app screens (optional)
The tracker can also host extra private screens (for example Home, Properties, Taxes and Cash). They come in a second file, `trust-app-pack.json`, which you also keep on your own computer and **never commit**.
1. Open **Access & data** (in the menu at the bottom right on a phone).
2. Under **Plan data**, choose `trust-app-pack.json`.

The screens appear for everyone right away and become the first tabs. They run in a sandboxed frame: they can't read anything else on this site, and what people type there (numbers, check-offs) is saved through the same invite-code rules as the rest of the tracker. To update the screens, load a newer file the same way.

## 9. Invite people
In **Access & data**, copy the **editor** or **viewer** invite link and send it. The link carries the code, so people only type their name. You can also send the bare code; they'd open `https://rriver5.github.io/trust/` and type it in.

## Good to know
- **One join per browser.** The app remembers each browser it joined from. On a new device, or after clearing browser data, open the invite link again; that device shows up as a separate entry in the members list.
- **Removing someone.** In **Access & data → People who joined**, click **Remove**. Their access ends right away; their past comments and history stay.
- **If a link leaks.** Click **Replace code** for that role, so the old link stops working for new joiners. Then remove anyone on the list you don't recognize.
- **Changing roles.** Use the role menu next to each person.
- **What's verified and what isn't.** Every change is tied to the browser that made it, and the activity log is append-only. Names, though, are whatever people typed, so this is weaker than personal sign-ins. Treat the invite links like passwords.
- **Updating the plan.** Loading a new plan file replaces the steps, properties and findings for everyone. Check-offs, comments and added tasks are kept, because they're stored by item ID.
- **Backups.** **Access & data → Download a backup** saves everything as JSON.
- **Free-plan limits.** 50,000 reads and 20,000 writes a day, far above what this team needs.
