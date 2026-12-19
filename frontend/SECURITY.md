# Security notes

- Login is optional. The access token lives only in memory (`src/config/api.js`); the refresh token is an httpOnly, `sameSite=strict` cookie that JavaScript can't read. Never put tokens in `localStorage`.
- Entries and lists are kept in `localStorage` on purpose, so the app works offline and without login (`src/shared/data/localStore.js`). Anyone who can open the unlocked phone can read them. Logging out removes synced records from the phone.
- The frontend and the API must share one origin (`/api` is proxied). There is no CORS.
- The production build has a Content-Security-Policy. Add new third-party origins in `vite.config.js` deliberately.
- `VITE_*` values are public. Secrets belong in `backend/.env`.
- Kundali and gun milan details go to WhatsApp only when the user presses Send. They are not stored on the server.
- Reminder title, yajman name and time are sent to the server, also without login, so it can push the notification. They are deleted a week after the reminder.
