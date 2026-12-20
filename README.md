# आपले गुरुजी

Mobile-first web app (PWA) for two kinds of people. Everybody logs in with Google and chooses a role once.

| | यजमान | गुरुजी | Admin |
|---|:-:|:-:|:-:|
| पूजा बुकिंग, रोजची देवपूजा, आरत्या, सण-उत्सव, उपाय | ✓ | | ✓ |
| रजिस्टर, रिपोर्ट, साहित्य यादी | | ✓ | ✓ |
| गुण मिलन, जन्मपत्रिका, मुहूर्त, दिशा, संपर्क, अभिप्राय | ✓ | ✓ | ✓ |
| पूजा, मुहूर्त, आरती audio, नोंदणी केलेले, icons | | | ✓ |

MongoDB, Express + TypeScript, React + Vite, Node 20+.

## Run

1. `cd backend && npm run db` starts MongoDB with this app's data in `backend/.data/db` (or set `MONGO_URI` in `backend/.env` to another server).
2. `cd backend && npm install && npm run dev` (port 3000)
3. `cd frontend && npm install && npm run dev` (port 5173)

On a new machine copy `.env.example` to `.env` in both folders, and fill in the secrets and VAPID keys in `backend/.env`.

### Google login

1. In Google Cloud Console create an OAuth client of type "Web application".
2. Add these redirect addresses to it:
   - `http://localhost:5173/api/v1/auth/google/callback`
   - `https://aapleguruji.in/api/v1/auth/google/callback`
3. Put its ID and secret in `backend/.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Never in `frontend/.env`.
4. Set the consent screen to "In production". In "Testing" only listed people can log in.

## Settings (`frontend/.env`, rebuild after changing)

| Key | Meaning |
|---|---|
| `VITE_WHATSAPP_NUMBER` | Number that receives bookings, kundali and gun milan requests, e.g. `919876543210` |
| `VITE_SAMPLE_KUNDALI_URL` | Sample PDF link. Put the file in `frontend/public/` and write `/sample-kundali.pdf` |
| `VITE_APP_NAME` | App name |

## Production

- HTTPS is required for install, notifications and the compass.
- Serve `frontend/dist` and proxy `/api` to the backend on the same domain. Send unknown paths to `index.html`.
- Set `NODE_ENV=production` and `VAPID_SUBJECT` (a real `mailto:`). Changing the VAPID keys stops existing reminders.
- Aarti recordings are stored in `backend/uploads` (or `UPLOADS_DIR`). It is not in git, so back it up together with the database. nginx must allow 16 MB for `/api/v1/aarti-audio/` (see `deploy/nginx.conf`).
- Feedback is stored in the `feedbacks` collection.
- iPhone notifications work only after Add to Home Screen.

### Updating the server

1. Push the branch, then on the server: `cd /var/www/aaple-guruji-app && bash deploy/update.sh <branch>`
2. Google keys, once, from your own computer: `bash deploy/send-google-keys.sh`
3. Only when `deploy/nginx.conf` has changed: copy it to `/etc/nginx/sites-available/aaple-guruji-app` with sudo, then `sudo nginx -t && sudo systemctl reload nginx`.

## Admin

- The admin's home screen has an Admin card: pujas, muhurts, aarti audio, registered people and icons.
- Give the role on the server: `cd backend && npm run make-admin -- <email>`. Log in to the app with that Google account once first. Any earlier admin loses the role.
