# NOC-IMS — Network Operations Centre Inventory Management System
**Bangladesh Submarine Cable Company Limited (BSCCL)**

A self-hosted web application for managing NOC stationery inventory.
Login via phone number and password. Admin manages items and users.
All staff can log usage, returns, and damage with comments.

---

## Repository Structure

```
NOC-IMS/
├── frontend/     React web app (PWA — installs on mobile)
├── backend/      Flask REST API + SQLite database
└── deploy/       Nginx config, systemd service, deployment guide
```

---

## Quick Start (Development)

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Linux/Mac
pip install -r requirements.txt
cp .env.example .env         # then edit .env with your keys
python app.py
# API running at http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# UI running at http://localhost:5173
```

---

## Deployment (NOC Server)

See `deploy/DEPLOY_GUIDE.md` for full step-by-step instructions.

**Quick summary:**
1. `git clone` this repo on the server
2. Set up backend with Gunicorn
3. Build frontend → copy `dist/` to server
4. Configure Nginx to serve both

---

## Default Credentials (change immediately after first login)

| Role | Phone | Password |
|------|-------|----------|
| Admin | 01700000000 | admin123 |
| NOC User | 01800000001 | pass123 |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, PWA (installable on mobile) |
| Backend | Python 3.10+, Flask 3.0 |
| Database | SQLite (dev & production) |
| Auth | JWT tokens, bcrypt password hashing |
| Server | Gunicorn + Nginx on Ubuntu |

---

*Internal tool — BSCPLC NOC, AS132602*
