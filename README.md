# bhuiyan

Logo-promotion marketplace website. Backend: Firebase project `bhuiyan-96435` (Spark plan).

## Structure

- `public/` — static site served by Firebase Hosting (placeholder until the app build lands)
- `src/lib/firebase.ts` — Firebase web config + app/auth/firestore initialisation
- `firebase.json` / `.firebaserc` — Firebase Hosting, Firestore and Storage configuration
- `firestore.rules` / `storage.rules` — security rules (deny-all by default; opened per feature)
- `.github/workflows/` — automated Firebase Hosting deploy on merge to `main`, preview channel on pull requests

## Automated deploy

Pushes to `main` deploy to Firebase Hosting live channel via GitHub Actions.
The workflow needs one repository secret:

- `FIREBASE_SERVICE_ACCOUNT_BHUIYAN_96435` — Firebase service-account JSON key
  (Firebase Console → Project settings → Service accounts → Generate new private key,
  then GitHub repo → Settings → Secrets and variables → Actions → New repository secret)

Until that secret exists, the deploy step is skipped instead of failing.
