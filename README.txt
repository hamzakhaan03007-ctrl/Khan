FaceAttend Pro — HTML / CSS / JavaScript front-end starter

Files:
- index.html: website structure
- style.css: responsive styling
- app.js: dashboard, employee list, attendance, reports, CSV export, camera permission preview

Run:
1. Keep all three files in the same folder.
2. Open index.html in Chrome.
3. For camera preview, use HTTPS or localhost. Browsers block camera access from many file:// and insecure HTTP pages.

Important:
- This package is a FRONT-END starter, not the complete production face-recognition system.
- Demo data is stored in browser localStorage on this device only.
- The camera preview only checks permission; there is no face recognition or liveness detection.
- For real deployment, connect a Python API and persistent database, implement admin authentication, employee consent, secure biometric handling, retention/deletion controls, and a manual alternative.
