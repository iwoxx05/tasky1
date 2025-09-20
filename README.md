# Tasky1 - Minimal Full-stack Skeleton

This repository contains a minimal full-stack skeleton implementing the requested features: daily task logging, history, streaks/badges, and a secure admin panel (code-based access). It's intentionally simple and file-based to make it easy to run.

Features implemented (core):
- User login/register using a shared access code `IWOXX_4` (enter any username).
- Admin login using admin code `IWOXX_28A`.
- JWT-based auth for endpoints.
- Routes: `/login`, `/admin/login`, `/tasks`, `/history`, `/me`, `/admin/users`, `/admin/reports`, `/content`.
- File-based JSON store `data.json` (users, tasks, badges).
- Frontend static pages in `/public`: `index.html`, `dashboard.html`, `admin.html` (Bootstrap 5).
- Simple streak calculation and two badges (7-day and 30-day streak).

Not implemented / placeholders:
- Email/SMS notifications (placeholder in backend comments).
- Production-ready security (use secure secrets, hashed credentials, real DB).
- Advanced reports and analytics.

Quick start (Windows PowerShell):

```powershell
cd e:/tasky1
npm install
npm start
```

Open `http://localhost:3000` in your browser.

Admin: click "Admin Login" and enter the admin code `IWOXX_28A` when prompted.

Extending:
- Replace file-based store with a real DB (Postgres, MongoDB)
- Add email/SMS delivery with services (SendGrid, Twilio)
- Add tests and CI pipeline
- Improve UI/UX and add scheduling for reminders

Security note: This skeleton stores secrets in code and uses a shared access code — do not use as-is in production.
