# Our Page — our couple website

An iPhone-style couple site: passcode lock, days-together counter, countdowns, daily question, moods, our story timeline, photos, bucket list, date spinner, calendar, love notes, reasons deck, time-capsule letters, "how well do you know me" quiz, love-language quiz, our song. Follows light/dark mode and can be added to the home screen like an app.

## 1. Try it on your PC
Double-clicking `index.html` works, but it's better to run a tiny server so everything behaves like the real site:
```
cd Downloads\our-page
python -m http.server 8000
```
Then open http://localhost:8000.

Without sync, data is saved **in that browser only**.

## 2. Put it online (GitHub Pages)
1. Create a new repo on GitHub, for example `our-page`.
2. Upload every file in this folder (drag and drop on github.com → "Add file → Upload files").
3. Go to the repo's **Settings → Pages → Branch: main / root → Save**.
4. Your link will be: `https://<your-username>.github.io/our-page/`
5. On the iPhone, open it in Safari → Share → **Add to Home Screen**.

> The passcode only hides the screen. The code itself is public on GitHub, so keep private photos in sync mode (below) and not as files in the repo.

## 3. Turn on sync (both phones share everything)
1. Go to https://console.firebase.google.com → **Add project** (Google Analytics: off). The free Spark plan is enough.
2. **Build → Authentication → Get started → Email/Password → Enable.** Then open the **Users** tab → **Add user** → create ONE shared email + password for you two.
3. **Build → Firestore Database → Create database** → choose region `asia-southeast1` (Singapore) → Production mode.
4. In Firestore → **Rules**, paste this and Publish:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /{document=**} { allow read, write: if request.auth != null; }
     }
   }
   ```
5. **Project settings (gear icon) → Your apps → Web (</>)** → register the app → copy the `firebaseConfig` object.
6. Paste it into `firebase-config.js` as `window.FIREBASE_CONFIG = { ... };` and upload that file to GitHub again.
7. In **Authentication → Settings → Authorized domains**, add `<your-username>.github.io`.

Photos are shrunk and saved in Firestore, so no paid plan is needed.

Moving from one-device mode to sync: before switching, use **Settings → Export backup**, then **Import backup** after signing in.

## Files
- `index.html`, `style.css`, `app.js` — the app
- `data.js` — daily questions, date ideas, quiz (edit freely; add Chinese questions here)
- `firebase-config.js` — sync settings
- `manifest.json`, `sw.js`, icons — the home screen app parts
