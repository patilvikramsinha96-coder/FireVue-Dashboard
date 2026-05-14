# FireVue Dashboard - API Integration Guide

## 📡 API Overview

The FireVue Dashboard provides both **REST API** and **WebSocket** interfaces for real-time monitoring and control of fire safety systems.

## 🔗 Base URLs

- **REST API:** `http://localhost:3000/api`
- **WebSocket:** `ws://localhost:3000`
- **Health Check:** `http://localhost:3000/health`

## 📋 REST API Endpoints

### 1. Get All System Status

**Endpoint:** `GET /api/status`

**Description:** Retrieve the current status of all fire safety systems.

**Response:**
```json
{
  "timestamp": "2026-05-14T13:30:00Z",
  "cloudGateway": {
    "status": "Active",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "fireAlarmPanel": {
    "status": "Working",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "fireFightingSystem": {
    "status": "Working",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "fireHydrant": {
    "mainPump": { "status": "Running", "power": "ON" },
    "standbyPump": { "status": "Stopped", "power": "OFF" },
    "jockeyPump": { "status": "Running", "power": "ON" },
    "boosterPump": { "status": "Running", "power": "ON" },
    "riserPressure": "Healthy",
    "dieselTankLevel": "Healthy",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "fireWaterTank": {
    "mainTank": "Healthy",
    "overheadTank": "Healthy",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "fireSprinkler": {
    "mainPump": { "status": "Running", "power": "ON" },
    "riserPressure": "Healthy",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "fireDetection": {
    "status": "ON",
    "panelStatus": "Working",
    "batteryStatus": "HEALTHY",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "manualCallPoints": {
    "status": "ON",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "publicAddress": {
    "status": "Working",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "airPressurization": {
    "staircaseFan": "Running",
    "liftLobbyFan": "Running",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "supplyExhaustFan": {
    "basementFan": "Running",
    "lastUpdated": "2026-05-14T13:30:00Z"
  },
  "alerts": []
}
```

### 2. Get Specific System Status

**Endpoint:** `GET /api/status/:system`

**Description:** Get status of a specific fire safety system.

**Parameters:**
- `system` (string): System name (e.g., fireHydrant, fireAlarmPanel, etc.)

**Example:**
```bash
curl http://localhost:3000/api/status/fireHydrant
```

**Response:**
```json
{
  "mainPump": { "status": "Running", "power": "ON" },
  "standbyPump": { "status": "Stopped", "power": "OFF" },
  "jockeyPump": { "status": "Running", "power": "ON" },
  "boosterPump": { "status": "Running", "power": "ON" },
  "riserPressure": "Healthy",
  "dieselTankLevel": "Healthy",
  "lastUpdated": "2026-05-14T13:30:00Z"
}
```

### 3. Update System Status

**Endpoint:** `POST /api/status/:system`

**Description:** Update the status of a specific system.

**Parameters:**
- `system` (string): System name
- `body` (JSON): Updated status data

**Example:**
```bash
curl -X POST http://localhost:3000/api/status/fireHydrant \
  -H "Content-Type: application/json" \
  -d '{
    "mainPump": { "status": "Stopped", "power": "OFF" },
    "riserPressure": "LOW"
  }'
```

**Response:**
```json
{
  "mainPump": { "status": "Stopped", "power": "OFF" },
  "riserPressure": "LOW",
  "lastUpdated": "2026-05-14T13:31:00Z"
}
```

### 4. Get All Alerts

**Endpoint:** `GET /api/alerts`

**Description:** Retrieve all active and historical alerts.

**Response:**
```json
[
  {
    "id": 1715677800000,
    "timestamp": "2026-05-14T13:30:00Z",
    "severity": "CRITICAL",
    "system": "fireHydrant",
    "message": "Main pump pressure is LOW",
    "resolved": false
  },
  {
    "id": 1715677500000,
    "timestamp": "2026-05-14T13:25:00Z",
    "severity": "WARNING",
    "system": "fireAlarmPanel",
    "message": "Battery status is LOW",
    "resolved": true
  }
]
```

### 5. Clear All Alerts

**Endpoint:** `POST /api/alerts/clear`

**Description:** Clear all alerts.

**Response:**
```json
{ "message": "All alerts cleared" }
```

### 6. Health Check

**Endpoint:** `GET /health`

**Description:** Check server health and status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-05-14T13:30:00Z",
  "uptime": 3600,
  "connections": 5,
  "demoMode": true
}
```

## 🔌 WebSocket Integration

### Connection

```javascript
const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected to FireVue Dashboard');
});
```

### Events Received from Server

#### `statusUpdate` - Status has changed
```javascript
socket.on('statusUpdate', (status) => {
  console.log('Status updated:', status);
});
```

#### `alert` - New alert generated
```javascript
socket.on('alert', (alert) => {
  console.log('New alert:', alert);
  // Alert structure:
  // {
  //   id: number,
  //   timestamp: string,
  //   severity: 'CRITICAL' | 'WARNING' | 'INFO',
  //   system: string,
  //   message: string,
  //   resolved: boolean
  // }
});
```

#### `connectionCount` - Connected clients count
```javascript
socket.on('connectionCount', (count) => {
  console.log(`Connected clients: ${count}`);
});
```

#### `alertResolved` - Alert marked as resolved
```javascript
socket.on('alertResolved', (alertId) => {
  console.log(`Alert ${alertId} resolved`);
});
```

### Events Sent to Server

#### `updateStatus` - Update system status
```javascript
socket.emit('updateStatus', {
  system: 'fireHydrant',
  status: {
    mainPump: { status: 'Running', power: 'ON' },
    riserPressure: 'Healthy'
  }
});
```

#### `createAlert` - Create new alert
```javascript
socket.emit('createAlert', {
  severity: 'CRITICAL',
  system: 'fireHydrant',
  message: 'Main pump pressure is LOW'
});
```

#### `resolveAlert` - Mark alert as resolved
```javascript
socket.emit('resolveAlert', alertId);
```

## 💻 Code Examples

### JavaScript (Browser)

```javascript
// Get all status
async function getStatus() {
  const response = await fetch('/api/status');
  const data = await response.json();
  console.log('Current Status:', data);
  return data;
}

// Update status
async function updateFireHydrant() {
  const response = await fetch('/api/status/fireHydrant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mainPump: { status: 'Running', power: 'ON' },
      riserPressure: 'Healthy'
    })
  });
  return response.json();
}

// Real-time updates with WebSocket
const socket = io();

socket.on('statusUpdate', (status) => {
  console.log('Real-time update:', status);
  updateUI(status);
});

socket.on('alert', (alert) => {
  console.log('🚨 New Alert:', alert);
  showAlertNotification(alert);
});

// Monitor connection
socket.on('connect', () => console.log('✓ Connected'));
socket.on('disconnect', () => console.log('✗ Disconnected'));
```

### Python

```python
import requests
import json

# Base URL
BASE_URL = 'http://localhost:3000/api'

# Get all status
def get_all_status():
    response = requests.get(f'{BASE_URL}/status')
    return response.json()

# Get specific system status
def get_system_status(system):
    response = requests.get(f'{BASE_URL}/status/{system}')
    return response.json()

# Update system status
def update_system_status(system, status_data):
    response = requests.post(
        f'{BASE_URL}/status/{system}',
        json=status_data,
        headers={'Content-Type': 'application/json'}
    )
    return response.json()

# Get all alerts
def get_alerts():
    response = requests.get(f'{BASE_URL}/alerts')
    return response.json()

# Example usage
if __name__ == '__main__':
    # Get status
    status = get_all_status()
    print('Current Status:', json.dumps(status, indent=2))
    
    # Get fire hydrant status
    hydrant_status = get_system_status('fireHydrant')
    print('Fire Hydrant:', hydrant_status)
    
    # Update fire hydrant
    new_status = {
        'mainPump': {'status': 'Running', 'power': 'ON'},
        'riserPressure': 'Healthy'
    }
    result = update_system_status('fireHydrant', new_status)
    print('Updated:', result)
    
    # Get alerts
    alerts = get_alerts()
    print('Active Alerts:', len(alerts))
```

### cURL

```bash
# Get all status
curl http://localhost:3000/api/status

# Get specific system
curl http://localhost:3000/api/status/fireHydrant

# Update system status
curl -X POST http://localhost:3000/api/status/fireHydrant \
  -H "Content-Type: application/json" \
  -d '{
    "mainPump": { "status": "Running", "power": "ON" },
    "riserPressure": "Healthy"
  }'

# Get alerts
curl http://localhost:3000/api/alerts

# Clear alerts
curl -X POST http://localhost:3000/api/alerts/clear

# Health check
curl http://localhost:3000/health
```

### Java

```java
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.json.JSONObject;

public class FireVueClient {
    private static final String BASE_URL = "http://localhost:3000/api";
    private static final HttpClient client = HttpClient.newHttpClient();

    // Get all status
    public static String getAllStatus() throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(java.net.URI.create(BASE_URL + "/status"))
            .GET()
            .build();
        
        HttpResponse<String> response = client.send(request, 
            HttpResponse.BodyHandlers.ofString());
        return response.body();
    }

    // Get specific system status
    public static String getSystemStatus(String system) throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(java.net.URI.create(BASE_URL + "/status/" + system))
            .GET()
            .build();
        
        HttpResponse<String> response = client.send(request, 
            HttpResponse.BodyHandlers.ofString());
        return response.body();
    }

    // Update system status
    public static String updateSystemStatus(String system, JSONObject data) 
            throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
            .uri(java.net.URI.create(BASE_URL + "/status/" + system))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(data.toString()))
            .build();
        
        HttpResponse<String> response = client.send(request, 
            HttpResponse.BodyHandlers.ofString());
        return response.body();
    }

    public static void main(String[] args) throws Exception {
        // Get status
        String status = getAllStatus();
        System.out.println("Status: " + status);
        
        // Get fire hydrant status
        String hydrantStatus = getSystemStatus("fireHydrant");
        System.out.println("Hydrant: " + hydrantStatus);
    }
}
```

## 🔐 Security Best Practices

1. **Validate Input Data**
   - Check all incoming status values
   - Validate system names
   - Sanitize alert messages

2. **Use HTTPS in Production**
   - Enable SSL/TLS
   - Use valid certificates

3. **Implement Rate Limiting**
   - Already enabled in server
   - 100 requests per 15 minutes

4. **Authentication**
   - Implement JWT or API keys
   - Validate all requests

5. **Logging**
   - Log all API calls
   - Monitor for suspicious activity

## 📊 Common Workflows

### Workflow 1: Monitor Single System

```javascript
// Monitor fire hydrant in real-time
socket.on('statusUpdate', (status) => {
  if (status.fireHydrant) {
    console.log('Hydrant Status:', status.fireHydrant);
    
    if (status.fireHydrant.riserPressure === 'LOW') {
      alert('⚠️ Low pressure detected!');
    }
  }
});
```

### Workflow 2: React to Critical Alerts

```javascript
socket.on('alert', (alert) => {
  if (alert.severity === 'CRITICAL') {
    console.log('🚨 CRITICAL ALERT:', alert.message);
    playAlarmSound();
    notifyAdmin(alert);
  }
});
```

### Workflow 3: Poll Status Periodically

```javascript
// Check status every 30 seconds
setInterval(async () => {
  const status = await fetch('/api/status').then(r => r.json());
  console.log('Status check:', status);
}, 30000);
```

## ❌ Error Handling

```javascript
try {
  const response = await fetch('/api/status/invalidSystem');
  
  if (!response.ok) {
    if (response.status === 404) {
      console.error('System not found');
    } else if (response.status === 500) {
      console.error('Server error');
    }
  }
  
  const data = await response.json();
  console.log(data);
} catch (error) {
  console.error('Network error:', error);
}
```

## 📞 Support

For API questions:
- Email: api-support@mantech.com
- GitHub: Issues on repository
- Documentation: See README.md

---

**FireVue Dashboard API v1.0** | 2026
