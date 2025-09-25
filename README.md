
# Presensi Website (React + Firebase) — Ready-to-deploy

This project is a ready React app scaffold for employee attendance with:
- Employee login (Firebase Auth)
- Presensi Datang & Pulang (one time / day)
- Automatic capture of location & selfie photo (uploaded to Firebase Storage)
- Map view showing the presensi location (Leaflet)
- Admin dashboard to download attendance recap as CSV (PapaParse)

## Quick setup

1. Install dependencies
```bash
npm install
```

2. Firebase setup
- Create a Firebase project at https://console.firebase.google.com/
- Enable **Authentication** (Email/Password).
- Enable **Firestore** (native mode) and **Storage**.
- Create a Firestore collection `users` with documents keyed by UID that include fields:
  - `name` (string)
  - `role` (string) — either `"employee"` or `"admin"`
Example document: `users/{uid} = { name: "Budi", role: "admin" }`

3. Add Firebase config
- Copy `src/firebase.template.js` to `src/firebase.js` and fill in your Firebase config object.

4. Run locally (recommended to use localhost HTTPS for camera & location on some browsers):
```bash
npm start
```

5. Build for production
```bash
npm run build
```

## Notes & Security
- Firestore security rules should be configured to restrict read/write based on `request.auth.uid` and user role. Example rules are provided in `FIRESTORE_RULES.md`.
- For production, secure Storage access and validate uploads using Firebase Security Rules.

## Files of interest
- `src/App.js` - Router + main app
- `src/pages/Login.js` - Login page
- `src/pages/Employee.js` - Employee dashboard & presensi logic
- `src/pages/Admin.js` - Admin dashboard + CSV export
- `src/firebase.template.js` - Firebase config template
- `src/components/MapView.js` - Leaflet map component to show coordinates

If you want, I can:
- Add a CLI script to seed an admin account.
- Add server-side CSV generation.
- Deploy to Firebase Hosting with automatic build.

