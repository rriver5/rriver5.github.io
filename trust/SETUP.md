# Trust Tracker: one-time setup

The tracker at `https://rriver5.github.io/trust/` is a shared app: people on your invite list sign in with a one-time link emailed to them (or with Google), and every check-off, comment, decision and added task is saved for everyone and shows up live.

**This repository is public.** The app code here contains no client information. The plan itself (steps, properties, values, findings, schematic) lives only in your private Firebase database, loaded from the `trust-plan-data.json` file you keep on your own computer. **Never commit that file.**

Setup takes about 15 minutes, and Firebase's free plan is plenty for this.

## 1. Create the Firebase project
1. Go to https://console.firebase.google.com and sign in with your Google account.
2. **Create a project** (any name, for example `trust-tracker`). You can turn Google Analytics off.

## 2. Register the web app and paste its settings
1. On the project home page, click the **Web** icon (`</>`), give it a nickname, and click **Register app**. You don't need Firebase Hosting.
2. Firebase shows a `firebaseConfig` block. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `trust/firebase-config.js`, replacing the `PASTE_…` values, and commit.
   These values identify the project; they aren't passwords. Access is enforced by the security rules in step 5.

## 3. Turn on sign-in
1. **Build → Authentication → Get started.**
2. **Sign-in method → Email/Password → Enable**, then also enable **Email link (passwordless sign-in)**. Save.
3. Optional: **Add new provider → Google → Enable**, so Gmail users can sign in with one click.
4. **Settings → Authorized domains → Add domain:** `rriver5.github.io`.
5. Optional: **Templates → Email address sign-in** to change the sender name to something recognizable, which helps keep the link out of spam.

## 4. Create the database
**Build → Firestore Database → Create database →** choose a location near you (for example `nam5 (United States)`) **→ Start in production mode.**

## 5. Install the security rules
**Firestore Database → Rules**, delete what's there, paste the contents of `trust/firestore.rules`, and click **Publish**.
The rules say: only signed-in, verified email addresses on the invite list can read anything; only editors can write; the activity log can't be edited or deleted; comments can't be rewritten.

## 6. Create the invite list (once, by hand)
**Firestore Database → Data → Start collection**
- Collection ID: `config`
- Document ID: `access`
- Add three fields, each of type **array**:
  - `admins`: one string, **your own email address in lowercase**
  - `editors`: leave empty for now
  - `viewers`: leave empty for now

After this, you manage the list inside the app (**Access & data** tab).

## 7. Publish the site
Merge the branch with the `trust/` folder into the branch GitHub Pages serves (usually `main`). The app is then at `https://rriver5.github.io/trust/`. The page asks search engines not to index it.

## 8. First sign-in and loading the plan
1. Open `https://rriver5.github.io/trust/`, enter your email, and open the sign-in link from your inbox **on the same device and browser**.
2. You'll see **Load the plan**: choose `trust-plan-data.json`.
3. Enter the name others should see.

## 9. Invite people
In **Access & data**, add one email per line:
- **Admins**: manage access and load plan data; can also edit.
- **Editors**: check off, comment, add tasks (your advisors and attorneys).
- **Viewers**: read only (for example family members who shouldn't edit).

Then send them the link. They need no account: they enter the email you listed and click the link Firebase emails them.

## Good to know
- **Updating the plan.** Loading a new plan file replaces the steps, properties and findings for everyone. Check-offs, comments and added tasks are kept because they're stored by item ID; an item whose ID disappears from the new file just stops showing.
- **Backups.** **Access & data → Download a backup** saves everything as JSON. Firebase also lets you schedule exports on paid plans.
- **Removing someone.** Delete their email from the list. They lose access on their next page load; their past comments and history stay.
- **Free-plan limits.** 50,000 reads and 20,000 writes a day, far above what this team needs.
- **The audit trail.** Every change records who made it (their sign-in account), and the activity log is append-only under the rules. It's a coordination record, not a substitute for signed legal documents.
