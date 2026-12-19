# आपले गुरुजी

पुरोहितांसाठी mobile-first web app (PWA): रजिस्टर + रिपोर्ट, साहित्य यादी, गुण मिलन, जन्मपत्रिका, रोजची देवपूजा, दिशा यंत्र, जप, अभिप्राय.

MongoDB, Express + TypeScript, React + Vite, Node 20+.

## Run

1. `cd backend && npm run db` starts MongoDB with this app's data in `backend/.data/db` (or set `MONGO_URI` in `backend/.env` to another server).
2. `cd backend && npm install && npm run dev` (port 3000)
3. `cd frontend && npm install && npm run dev` (port 5173)

On a new machine copy `.env.example` to `.env` in both folders, and fill in the secrets and VAPID keys in `backend/.env`.

## Settings (`frontend/.env`, rebuild after changing)

| Key | Meaning |
|---|---|
| `VITE_WHATSAPP_NUMBER` | Number that receives kundali and gun milan requests, e.g. `919876543210` |
| `VITE_SAMPLE_KUNDALI_URL` | Sample PDF link. Put the file in `frontend/public/` and write `/sample-kundali.pdf` |
| `VITE_APP_NAME` | App name |

## Production

- HTTPS is required for install, notifications and the compass.
- Serve `frontend/dist` and proxy `/api` to the backend on the same domain. Send unknown paths to `index.html`.
- Set `NODE_ENV=production` and `VAPID_SUBJECT` (a real `mailto:`). Changing the VAPID keys stops existing reminders.
- Feedback is stored in the `feedbacks` collection.
- iPhone notifications work only after Add to Home Screen.

## Admin

- Only the admin can change the icons, for everyone: माझे खाते → Icons बदला.
- Give the role on the server: `cd backend && npm run make-admin -- <email>`. The account must exist; any earlier admin loses the role.
