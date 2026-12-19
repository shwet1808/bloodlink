# Deploy Runbook Skill

## Purpose
Step-by-step production deployment for HemoLink.

## Pre-Deployment Checklist
- [ ] All smoke tests pass (`npm run smoke`)
- [ ] Production `.env` configured
- [ ] Strong JWT_SECRET (64+ chars)
- [ ] SEED_DEMO=false
- [ ] CLIENT_ORIGIN = production domain
- [ ] Database backed up
- [ ] SSL certificate ready

## Environment Variables (Production)

### Server
```env
PORT=5000
DB_HOST=<managed-db-host>
DB_PORT=3306
DB_USER=<db-user>
DB_PASSWORD=<strong-password>
DB_NAME=blood_donor_db
JWT_SECRET=<64-char-random>
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=https://yourdomain.com
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<strong-password>
SEED_DEMO=false
```

### Client
```env
VITE_API_URL=
```

## Deployment Targets

### Railway (Recommended)
```bash
# 1. Push to GitHub
git push origin main

# 2. Railway Dashboard
# - New Project → GitHub Repo
# - Add MySQL Service
# - Set Environment Variables (from above)
# - Deploy

# 3. Post-deploy
railway run npm run db:setup
railway logs
```

### Docker Compose
```bash
# 1. Build
docker-compose build

# 2. Start
docker-compose up -d

# 3. Setup DB
docker-compose exec app npm run db:setup

# 4. Verify
curl http://localhost:5000/api/health
```

### VPS (Ubuntu + systemd + Nginx)
```bash
# 1. Server prep
sudo apt update && sudo apt install -y nodejs npm mysql-server nginx certbot python3-certbot-nginx

# 2. MySQL
sudo mysql_secure_installation
sudo mysql -u root -p -e "CREATE DATABASE blood_donor_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER 'hemolink'@'localhost' IDENTIFIED BY 'strong_pass'; GRANT ALL ON blood_donor_db.* TO 'hemolink'@'localhost'; FLUSH PRIVILEGES;"

# 3. App
git clone <repo> /var/www/hemolink
cd /var/www/hemolink
npm ci
cp server/.env.example server/.env
# Edit server/.env with production values
npm run build
npm run db:setup

# 4. Systemd
sudo cp deploy/hemolink.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable hemolink
sudo systemctl start hemolink

# 5. Nginx
sudo cp deploy/hemolink.nginx /etc/nginx/sites-available/hemolink
sudo ln -s /etc/nginx/sites-available/hemolink /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 6. SSL
sudo certbot --nginx -d yourdomain.com
```

## Post-Deployment Verification

```bash
# 1. Health check
curl https://yourdomain.com/api/health

# 2. Login test
curl -X POST https://yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@yourdomain.com","password":"<password>"}'

# 3. SPA loads
curl -I https://yourdomain.com/

# 4. API proxy works
curl https://yourdomain.com/api/blood-banks

# 5. Smoke tests (if Railway)
railway run npm run smoke
```

## Rollback Procedure

### Railway
```bash
# 1. View deployments
railway deployments

# 2. Rollback to previous
railway rollback <deployment-id>
```

### Docker
```bash
# 1. Tag current as backup
docker tag hemolink_app:latest hemolink_app:backup

# 2. Deploy previous image
docker-compose down
docker tag hemolink_app:previous hemolink_app:latest
docker-compose up -d
```

### VPS
```bash
# 1. Stop service
systemctl stop hemolink

# 2. Restore previous version
cd /var/www/hemolink
git checkout <previous-tag>
npm ci
npm run build

# 3. Restart
systemctl start hemolink
```

## Monitoring Commands

```bash
# Logs
journalctl -u hemolink -f          # systemd
docker-compose logs -f app         # Docker
railway logs                       # Railway

# Database
mysql -u hemolink -p blood_donor_db -e "SELECT COUNT(*) FROM users;"

# Disk space
df -h

# Memory
free -h

# Process
ps aux | grep node
```

## Backup Schedule

```bash
# Add to crontab (daily 2 AM)
0 2 * * * /usr/bin/mysqldump -u hemolink -p'strong_pass' blood_donor_db | gzip > /backups/hemolink_$(date +\%Y\%m\%d_\%H\%M\%S).sql.gz
0 3 * * * find /backups -name "hemolink_*.sql.gz" -mtime +7 -delete
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| 502 Bad Gateway | Check Node process running, port 5000 |
| CORS Error | Verify CLIENT_ORIGIN matches frontend URL exactly |
| JWT Invalid | Check JWT_SECRET same across restarts |
| DB Connection | Check credentials, firewall, MySQL running |
| Build Fails | Clear node_modules, npm ci, check Node 20+ |
| SPA 404 on Refresh | Verify Express fallback `app.get('*')` serves index.html |

## Emergency Contacts
- Database: Railway/MySQL provider support
- DNS/SSL: Domain registrar / Certbot docs
- Application: Check logs first, then GitHub issues