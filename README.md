# 🔥 FireVue Dashboard

**Real-time Fire Safety Monitoring System with Intelligent Alerts**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)
[![Status](https://img.shields.io/badge/Status-Active-brightgreen)]()

## 📋 Overview

FireVue Dashboard is a comprehensive real-time monitoring system for fire safety infrastructure in buildings. It provides instant visibility into all critical fire safety systems with color-coded status indicators, intelligent alerts, and multi-platform accessibility.

### 🎯 Key Features

✅ **Real-time Monitoring** - WebSocket-based live updates  
✅ **11+ Fire Safety Systems** - Complete coverage of all building fire systems  
✅ **Intelligent Alerts** - Automatic alerts with severity levels (Critical/Warning/Info)  
✅ **Color-Coded Status** - Green (Healthy) / Yellow (Warning) / Red (Critical)  
✅ **Responsive Design** - Works on desktop, tablet, and mobile devices  
✅ **Audio Alerts** - Sound notifications for critical events  
✅ **Demo Mode** - Test mode with simulated status changes  
✅ **REST API** - Full API for integration and automation  
✅ **Multi-system Support** - All major fire safety systems integrated  
✅ **Zero Installation** - Works in any modern web browser  

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────┐
│  FireVue Dashboard (Web-based UI)               │
│  - Real-time Status Display                     │
│  - Alert Management                             │
│  - System Monitoring                            │
└────────────────┬────────────────────────────────┘
                 │
         ┌───────┴───────┐
         │               │
    ┌────▼────┐   ┌─────▼─────┐
    │ WebSocket │  │ REST API  │
    │ (Real-time)  │ (HTTP)    │
    └────┬────┘   └─────┬─────┘
         │               │
┌────────▼───────────────▼─────────┐
│   Express.js Server              │
│   - Real-time Updates            │
│   - API Endpoints                │
│   - Alert Management             │
└────────┬────────────────────────┘
         │
    ┌────▼────────────────────────────────────┐
    │ Fire Safety Systems (Internal Network)  │
    │ - Cloud Gateway                         │
    │ - Fire Alarm Panel                      │
    │ - Fire Fighting System                  │
    │ - Pumps & Tanks                         │
    │ - Detection Systems                     │
    └─────────────────────────────────────────┘
```

## 📊 Monitored Fire Safety Systems

### 1. **Cloud Gateway** ☁️
- Status: Active / Failed
- Connection monitoring

### 2. **Fire Alarm Panel** 🔔
- Panel Status: Working / Not Working
- Real-time monitoring

### 3. **Fire Fighting System** 🚒
- System Status: Working / Not Working

### 4. **Fire Hydrant System** 💧
- Main Hydrant Pump: Running / Stopped
- Standby Diesel/Electrical Pump: Running / Stopped
- Jockey Pump: Running / Stopped
- Booster Pump: Running / Stopped
- Power Status: ON / OFF (for each pump)
- Hydrant Riser Pressure: Healthy / LOW
- Diesel Tank Level: Healthy / LOW

### 5. **Fire Water Tank** 🏊
- Underground/Above Ground Tank Level: Healthy / LOW
- Overhead Tank Level: Healthy / LOW

### 6. **Fire Sprinkler System** 🚿
- Main Sprinkler Pump: Running / Stopped
- Power Status: ON / OFF
- Sprinkler Riser Pressure: Healthy / LOW

### 7. **Fire Detection System** 🔍
- Detection Operation: ON / OFF
- Control Panel Status: Working / Non-Working
- Battery Status: HEALTHY / LOW

### 8. **Manual Call Points** 🔴
- Operation Status: ON / OFF

### 9. **Public Address System** 📢
- System Status: Working / Non-Working

### 10. **Air Pressurization** 💨
- Staircase Pressurization Fan: Running / Stopped
- Lift Lobby Pressurization Fan: Running / Stopped

### 11. **Supply & Exhaust Fan** 🌬️
- Basement Fan: Running / Stopped
- Ventilation/Exhaust System Status

## 🚀 Quick Start

### Prerequisites
- Node.js v14+ ([Download](https://nodejs.org/))
- npm v6+
- Modern web browser

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/patilvikramsinha96-coder/FireVue-Dashboard.git
cd FireVue-Dashboard
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
```

4. **Start the server**
```bash
npm start
```

5. **Open in browser**
```
http://localhost:3000
```

## 🛠️ Development

### Start with auto-reload
```bash
npm run dev
```

### Enable Demo Mode
Edit `.env` and set:
```
DEMO_MODE=true
```

This enables simulated status changes every 30 seconds for testing.

## 📡 API Documentation

### REST API Endpoints

#### Get All System Status
```bash
GET /api/status

Response:
{
  "timestamp": "2026-05-14T13:30:00Z",
  "cloudGateway": { "status": "Active", ... },
  "fireAlarmPanel": { "status": "Working", ... },
  ...
}
```

#### Get Specific System Status
```bash
GET /api/status/:system

Example:
GET /api/status/fireHydrant
```

#### Update System Status
```bash
POST /api/status/:system

Body:
{
  "status": "Running",
  "power": "ON"
}
```

#### Get Active Alerts
```bash
GET /api/alerts
```

#### Clear Alerts
```bash
POST /api/alerts/clear
```

#### Health Check
```bash
GET /health

Response:
{
  "status": "healthy",
  "uptime": 3600,
  "connections": 5,
  "demoMode": true
}
```

### WebSocket Events

**Client to Server:**
- `updateStatus` - Update system status
- `createAlert` - Create new alert
- `resolveAlert` - Mark alert as resolved

**Server to Client:**
- `statusUpdate` - Status has changed
- `alert` - New alert generated
- `alertResolved` - Alert was resolved
- `connectionCount` - Connected clients count

## 🔌 Integration Examples

### JavaScript (Fetch API)
```javascript
// Get status
fetch('/api/status')
  .then(res => res.json())
  .then(data => console.log(data));

// Update status
fetch('/api/status/fireHydrant', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status: 'Running' })
});
```

### Python
```python
import requests

# Get status
response = requests.get('http://localhost:3000/api/status')
print(response.json())

# Update status
requests.post('http://localhost:3000/api/status/fireHydrant', 
              json={'status': 'Running'})
```

### cURL
```bash
# Get status
curl http://localhost:3000/api/status

# Update status
curl -X POST http://localhost:3000/api/status/fireHydrant \
  -H "Content-Type: application/json" \
  -d '{"status": "Running"}'
```

## 📦 Deployment

### Docker

```bash
# Build image
docker build -t firevue-dashboard:1.0.0 .

# Run container
docker run -d -p 3000:3000 firevue-dashboard:1.0.0
```

### Docker Compose

```bash
docker-compose up -d
```

### PM2 (Production)

```bash
npm install -g pm2
pm2 start server.js --name "firevue-dashboard"
pm2 save
pm2 startup
```

### Cloud Platforms

- **Heroku:** See [DEPLOYMENT.md](./DEPLOYMENT.md)
- **AWS EC2:** See [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Google Cloud Run:** See [DEPLOYMENT.md](./DEPLOYMENT.md)

## 🎨 Customization

### Status Colors

Edit `public/styles.css`:

```css
.status-healthy { /* Green - Active/Working/Running */ }
.status-warning { /* Yellow - LOW/Warning */ }
.status-critical { /* Red - Failed/Stopped/OFF */ }
```

### Alert Sounds

Modify `public/dashboard.js`:

```javascript
function playAlertSound() {
  // Customize frequency, duration, volume
}
```

### Update Interval

Edit `server.js`:

```javascript
setInterval(simulateStatusChanges, 30000); // Change interval
```

## 🔒 Security

### Recommended Security Measures

1. **Enable SSL/TLS**
   ```bash
   # Use environment variables
   SSL_ENABLED=true
   SSL_CERT=/path/to/cert.pem
   SSL_KEY=/path/to/key.pem
   ```

2. **Add Authentication**
   - Implement JWT or OAuth
   - Set `AUTH_ENABLED=true` in `.env`

3. **Rate Limiting**
   - Already enabled in server.js
   - Adjust limits in configuration

4. **CORS Configuration**
   - Restrict origin in production
   - Set `CORS_ORIGIN=https://yourdomain.com`

5. **Keep Dependencies Updated**
   ```bash
   npm audit
   npm update
   ```

## 📊 Performance

- **Real-time Updates:** WebSocket for instant data
- **Compression:** Gzip enabled
- **Caching:** Static assets cached
- **Load Balancing:** Supports multiple instances
- **Scalability:** Tested up to 1000+ concurrent connections

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in .env
PORT=3001
```

### Connection Issues
```bash
# Check server health
curl http://localhost:3000/health
```

### Memory Issues
```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=2048" npm start
```

## 📚 Documentation

- [API Integration Guide](./API_INTEGRATION_GUIDE.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Configuration Guide](./.env.example)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - See LICENSE file for details

## 📞 Support

For support and issues:
- GitHub Issues: [FireVue-Dashboard Issues](https://github.com/patilvikramsinha96-coder/FireVue-Dashboard/issues)
- Email: support@mantech.com

## 🙏 Acknowledgments

- Built with Express.js and Socket.IO
- Icons from Unicode and Emoji
- Inspired by modern IoT dashboard practices

---

**FireVue Dashboard v1.0.0** | Mantech | 2026

**Stay Safe! 🔥🚒**
