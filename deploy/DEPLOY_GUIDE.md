# NOC-IMS Deployment Guide
**BSCPLC Network Operations Centre**

---

## Overview

```
Your Laptop  ──git push──►  GitHub (NOC-IMS)  ──git pull──►  NOC Server
             ◄─────────────  code only         ◄────────────  runs app
                             (no .db, no .env)
```

Frontend `dist/` is built on your laptop and copied to the server separately via `scp`.

---

## PART A — First Time Server Setup

### A1. SSH into your NOC server
```bash
ssh user@192.168.x.x
```

### A2. Install system dependencies
```bash
sudo apt update
sudo apt install python3 python3-pip python3-venv nginx git -y
```

### A3. Clone the repository
```bash
cd /opt
sudo git clone https://github.com/YOUR-USERNAME/NOC-IMS.git
sudo chown -R $USER:$USER /opt/NOC-IMS
```

### A4. Set up the backend
```bash
cd /opt/NOC-IMS/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env from the example template
cp .env.example .env
nano .env
```

Edit `.env` with production values:
```bash
SECRET_KEY=<generate with: python3 -c "import secrets; print(secrets.token_hex(32))">
JWT_SECRET_KEY=<generate another one>
DATABASE_URL=sqlite:////opt/NOC-IMS/backend/noc_ims.db
FLASK_ENV=production
FLASK_DEBUG=0
```

### A5. Test backend runs
```bash
source venv/bin/activate
python app.py
# Should print: Running on http://0.0.0.0:5000
# Ctrl+C to stop
```

### A6. Create log directory
```bash
sudo mkdir -p /var/log/noc-ims
sudo chown www-data:www-data /var/log/noc-ims
```

### A7. Install systemd service
```bash
sudo cp /opt/NOC-IMS/deploy/noc-ims.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable noc-ims
sudo systemctl start noc-ims
sudo systemctl status noc-ims    # should show: active (running)
```

### A8. Deploy frontend (from your laptop)
```bash
# On your LAPTOP — build React
cd NOC-IMS/frontend
npm install
npm run build
# dist/ folder created

# Copy to server
scp -r dist/* user@192.168.x.x:/opt/NOC-IMS/frontend_build/
```

Create the folder on server first if it doesn't exist:
```bash
sudo mkdir -p /opt/NOC-IMS/frontend_build
sudo chown -R $USER:$USER /opt/NOC-IMS/frontend_build
```

### A9. Configure Nginx
```bash
sudo cp /opt/NOC-IMS/deploy/nginx.conf /etc/nginx/sites-available/noc-ims
sudo ln -s /etc/nginx/sites-available/noc-ims /etc/nginx/sites-enabled/
sudo nginx -t                    # should say: ok
sudo systemctl reload nginx
```

### A10. Access the app
Open browser on any NOC LAN device:
```
http://192.168.x.x/
```

Default login — **change immediately:**
- Admin: `01700000000` / `admin123`
- User:  `01800000001` / `pass123`

---

## PART B — Daily Development Workflow

### On your laptop — make and test changes
```bash
# Start backend
cd NOC-IMS/backend
venv\Scripts\activate            # Windows
source venv/bin/activate         # Linux/Mac
python app.py                    # runs at localhost:5000

# Start frontend (separate terminal)
cd NOC-IMS/frontend
npm run dev                      # runs at localhost:5173
```

### Save and push changes to GitHub
```bash
cd NOC-IMS
git add .
git commit -m "brief description of what changed"
git push
```

---

## PART C — Updating the Server

### Backend code changed
```bash
# SSH into server
ssh user@192.168.x.x

cd /opt/NOC-IMS
git pull

sudo systemctl restart noc-ims   # apply changes
sudo systemctl status noc-ims    # confirm running
```

### Frontend changed
```bash
# On your LAPTOP — rebuild
cd NOC-IMS/frontend
npm run build

# Copy to server
scp -r dist/* user@192.168.x.x:/opt/NOC-IMS/frontend_build/

# No server restart needed — Nginx serves static files directly
```

### Both changed
Do both steps above in order: git pull + restart, then scp dist/.

---

## PART D — Database Backup

### Manual backup
```bash
cp /opt/NOC-IMS/backend/noc_ims.db \
   /opt/NOC-IMS/backend/noc_ims_backup_$(date +%Y%m%d).db
```

### Automated daily backup at 2:00 AM
```bash
crontab -e
```
Add:
```
0 2 * * * cp /opt/NOC-IMS/backend/noc_ims.db /opt/NOC-IMS/backups/noc_ims_$(date +\%Y\%m\%d).db
```

Create backups folder:
```bash
mkdir -p /opt/NOC-IMS/backups
```

---

## PART E — Useful Commands

```bash
# View live backend logs
sudo journalctl -u noc-ims -f

# View Nginx errors
sudo tail -f /var/log/nginx/error.log

# View app access log
sudo tail -f /var/log/noc-ims/access.log

# Restart backend
sudo systemctl restart noc-ims

# Reload Nginx (after config change)
sudo systemctl reload nginx

# Check what's running on port 5000
sudo ss -tlnp | grep 5000
```

---

## PART F — Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `502 Bad Gateway` | Gunicorn not running | `sudo systemctl restart noc-ims` |
| API returns 500 | Python error | `sudo journalctl -u noc-ims -f` to see error |
| Frontend shows old version | Browser cached | Hard refresh: Ctrl+Shift+R |
| `Permission denied` on .db | Wrong file owner | `sudo chown www-data /opt/NOC-IMS/backend/noc_ims.db` |
| Can't push to GitHub | Auth issue | Use SSH key or Personal Access Token |

---

*BSCPLC NOC-IMS — Internal Deployment Guide*
