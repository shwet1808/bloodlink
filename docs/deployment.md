# Deployment Guide

## Local Development

### Prerequisites
- Node.js 20+
- MySQL 8+
- npm 10+

### Setup
```bash
# 1. Clone and install
git clone <repo>
cd blood-donor-platform
npm install

# 2. Configure environment
cp server/.env.example server/.env
cp client/.env.example client/.env
# Edit server/.env with your MySQL credentials

# 3. Setup database
npm run db:setup

# 4. Start development servers
npm run dev
# Client: http://localhost:5173
# Server: http://localhost:5000
```

### Environment Variables

**server/.env**
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=blood_donor_db
JWT_SECRET=your_32_char_minimum_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
ADMIN_EMAIL=admin@hemolink.local
ADMIN_PASSWORD=Admin@12345
SEED_DEMO=true
```

**client/.env**
```env
VITE_API_URL=
```

## Production Deployment

### Option 1: Single Server (VPS/EC2/Droplet)

#### 1. Server Setup
```bash
# On Ubuntu 22.04+
sudo apt update
sudo apt install -y nodejs npm mysql-server nginx

# Secure MySQL
sudo mysql_secure_installation

# Create database
sudo mysql -u root -p
CREATE DATABASE blood_donor_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'hemolink'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON blood_donor_db.* TO 'hemolink'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### 2. Deploy Application
```bash
# Clone repo
git clone <repo> /var/www/hemolink
cd /var/www/hemolink

# Install dependencies
npm ci

# Configure production env
cp server/.env.example server/.env
# Edit with production values:
# - Strong JWT_SECRET (64 chars)
# - Production DB credentials
# - CLIENT_ORIGIN=https://yourdomain.com
# - SEED_DEMO=false

# Build client
npm run build

# Setup database
npm run db:setup

# Create systemd service
sudo tee /etc/systemd/system/hemolink.service > /dev/null <<EOF
[Unit]
Description=HemoLink Blood Donor Platform
After=network.target mysql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/hemolink
Environment=NODE_ENV=production
ExecStart=/usr/bin/node server/src/server.js
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

# Start service
sudo systemctl daemon-reload
sudo systemctl enable hemolink
sudo systemctl start hemolink
```

#### 3. Nginx Reverse Proxy
```nginx
# /etc/nginx/sites-available/hemolink
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/hemolink /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 4. SSL with Certbot
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### Option 2: Railway (Recommended for Simplicity)

#### 1. Prepare for Railway
```bash
# Ensure package.json has start script
# root package.json already has "start": "npm run start --workspace=server"

# Railway uses PORT env var automatically
# Ensure server/src/server.js uses process.env.PORT
```

#### 2. Deploy to Railway
1. Connect GitHub repo to Railway
2. Add MySQL service (Railway provides managed MySQL)
3. Set environment variables in Railway dashboard:
   ```
   PORT=5000
   DB_HOST=mysql.railway.internal
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=<from_mysql_service>
   DB_NAME=railway
   JWT_SECRET=<generate_64_char_secret>
   JWT_EXPIRES_IN=7d
   CLIENT_ORIGIN=https://your-app.railway.app
   ADMIN_EMAIL=admin@hemolink.local
   ADMIN_PASSWORD=Admin@12345
   SEED_DEMO=false
   ```
4. Deploy - Railway runs `npm install` then `npm run build` then `npm start`

#### 3. Run Database Setup
```bash
# In Railway shell or via CLI
railway run npm run db:setup
```

### Option 3: Docker

#### Dockerfile
```dockerfile
# Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/
RUN npm ci

COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/server ./server
COPY --from=builder /app/client/dist ./client/dist
COPY --from=builder /app/package*.json ./

ENV NODE_ENV=production
EXPOSE 5000

CMD ["node", "server/src/server.js"]
```

#### docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - PORT=5000
      - DB_HOST=db
      - DB_PORT=3306
      - DB_USER=hemolink
      - DB_PASSWORD=strong_password
      - DB_NAME=blood_donor_db
      - JWT_SECRET=your_secret
      - CLIENT_ORIGIN=http://localhost:5000
      - SEED_DEMO=false
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: mysql:8
    environment:
      - MYSQL_ROOT_PASSWORD=root_password
      - MYSQL_DATABASE=blood_donor_db
      - MYSQL_USER=hemolink
      - MYSQL_PASSWORD=strong_password
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  mysql_data:
```

```bash
docker-compose up -d
docker-compose exec app npm run db:setup
```

## Environment-Specific Configurations

### Development
```env
NODE_ENV=development
SEED_DEMO=true
CLIENT_ORIGIN=http://localhost:5173
```

### Staging
```env
NODE_ENV=staging
SEED_DEMO=false
CLIENT_ORIGIN=https://staging.hemolink.com
JWT_SECRET=staging_secret_64_chars
```

### Production
```env
NODE_ENV=production
SEED_DEMO=false
CLIENT_ORIGIN=https://hemolink.com
JWT_SECRET=production_secret_64_chars_minimum
DB_SSL=true  # If using managed DB with SSL
```

## Health Checks

```bash
# API health
curl http://localhost:5000/api/health

# Database connectivity
mysql -u hemolink -p -e "SELECT 1" blood_donor_db

# Service status
systemctl status hemolink
```

## Backup Strategy

```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u hemolink -p blood_donor_db | gzip > /backups/hemolink_$DATE.sql.gz
# Keep last 7 days
find /backups -name "hemolink_*.sql.gz" -mtime +7 -delete
```

## Monitoring

### PM2 (Alternative to systemd)
```bash
npm install -g pm2
pm2 start server/src/server.js --name hemolink
pm2 startup
pm2 save
```

### Logs
```bash
# systemd
journalctl -u hemolink -f

# PM2
pm2 logs hemolink

# Nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

## Troubleshooting

### Common Issues

1. **Port 5000 in use**
   ```bash
   sudo lsof -i :5000
   kill -9 <PID>
   ```

2. **Database connection refused**
   - Check MySQL is running: `systemctl status mysql`
   - Check credentials in `.env`
   - Check firewall: `sudo ufw allow 3306`

3. **Client not loading (SPA fallback)**
   - Ensure `server/src/server.js` has static file serving + fallback
   - Check `client/dist` exists after build

4. **CORS errors**
   - Verify `CLIENT_ORIGIN` matches frontend URL exactly
   - Check trailing slashes

5. **JWT errors**
   - Ensure `JWT_SECRET` is same across restarts
   - Check token expiry (7d default)

## Performance Tuning

### MySQL
```sql
-- Increase connection pool if needed
SET GLOBAL max_connections = 200;

-- InnoDB buffer pool (70-80% of RAM)
SET GLOBAL innodb_buffer_pool_size = 1073741824; -- 1GB
```

### Node.js
```bash
# Increase Node memory limit if needed
NODE_OPTIONS="--max-old-space-size=1024" node server/src/server.js
```

### Nginx
```nginx
# Enable gzip
gzip on;
gzip_types text/plain application/json application/javascript text/css;
gzip_min_length 1000;
```

## Rollback Procedure

```bash
# 1. Stop service
systemctl stop hemolink

# 2. Restore previous version
cd /var/www/hemolink
git checkout <previous-tag>

# 3. Rebuild
npm ci
npm run build

# 4. Restart
systemctl start hemolink
```

## Checklist Before Go-Live

- [ ] Strong JWT_SECRET (64+ chars)
- [ ] SEED_DEMO=false
- [ ] Production DB credentials
- [ ] CLIENT_ORIGIN set to production domain
- [ ] SSL certificate installed
- [ ] Database backed up
- [ ] Smoke tests pass on staging
- [ ] Monitoring/alerting configured
- [ ] Backup script scheduled
- [ ] Rollback plan documented