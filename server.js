const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const compression = require('compression');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;
const DEMO_MODE = process.env.DEMO_MODE !== 'false';

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);

// Store active connections
const activeConnections = new Map();

// Initial system status
let systemStatus = {
  timestamp: new Date(),
  cloudGateway: {
    status: 'Active',
    lastUpdated: new Date()
  },
  fireAlarmPanel: {
    status: 'Working',
    lastUpdated: new Date()
  },
  fireFightingSystem: {
    status: 'Working',
    lastUpdated: new Date()
  },
  fireHydrant: {
    mainPump: { status: 'Running', power: 'ON' },
    standbyPump: { status: 'Stopped', power: 'OFF' },
    jockeyPump: { status: 'Running', power: 'ON' },
    boosterPump: { status: 'Running', power: 'ON' },
    riserPressure: 'Healthy',
    dieselTankLevel: 'Healthy',
    lastUpdated: new Date()
  },
  fireWaterTank: {
    mainTank: 'Healthy',
    overheadTank: 'Healthy',
    lastUpdated: new Date()
  },
  fireSprinkler: {
    mainPump: { status: 'Running', power: 'ON' },
    riserPressure: 'Healthy',
    lastUpdated: new Date()
  },
  fireDetection: {
    status: 'ON',
    panelStatus: 'Working',
    batteryStatus: 'HEALTHY',
    lastUpdated: new Date()
  },
  manualCallPoints: {
    status: 'ON',
    lastUpdated: new Date()
  },
  publicAddress: {
    status: 'Working',
    lastUpdated: new Date()
  },
  airPressurization: {
    staircaseFan: 'Running',
    liftLobbyFan: 'Running',
    lastUpdated: new Date()
  },
  supplyExhaustFan: {
    basementFan: 'Running',
    lastUpdated: new Date()
  },
  alerts: []
};

// Helper function to add alert
function addAlert(severity, system, message) {
  const alert = {
    id: Date.now(),
    timestamp: new Date(),
    severity,
    system,
    message,
    resolved: false
  };
  systemStatus.alerts.unshift(alert);
  if (systemStatus.alerts.length > 100) {
    systemStatus.alerts.pop();
  }
  io.emit('alert', alert);
  return alert;
}

// Helper function to simulate status changes in DEMO_MODE
function simulateStatusChanges() {
  if (!DEMO_MODE) return;

  const systems = [
    'cloudGateway',
    'fireAlarmPanel',
    'fireDetection',
    'publicAddress'
  ];

  const randomSystem = systems[Math.floor(Math.random() * systems.length)];
  const randomStatus = Math.random() > 0.7 ? 'Failed' : 'Working';

  if (randomSystem === 'cloudGateway') {
    systemStatus.cloudGateway.status = randomStatus === 'Working' ? 'Active' : 'Failed';
    systemStatus.cloudGateway.lastUpdated = new Date();
  }

  if (randomStatus === 'Failed') {
    addAlert('CRITICAL', randomSystem, `${randomSystem} is now ${randomStatus}`);
  }

  io.emit('statusUpdate', systemStatus);
}

// Simulate status changes every 30 seconds in DEMO_MODE
if (DEMO_MODE) {
  setInterval(simulateStatusChanges, 30000);
}

// REST API Endpoints

// Get all status
app.get('/api/status', (req, res) => {
  res.json(systemStatus);
});

// Get specific system status
app.get('/api/status/:system', (req, res) => {
  const system = req.params.system;
  if (systemStatus[system]) {
    res.json(systemStatus[system]);
  } else {
    res.status(404).json({ error: 'System not found' });
  }
});

// Update system status
app.post('/api/status/:system', (req, res) => {
  const system = req.params.system;
  const { status } = req.body;

  if (!systemStatus[system]) {
    return res.status(404).json({ error: 'System not found' });
  }

  systemStatus[system] = { ...systemStatus[system], ...status, lastUpdated: new Date() };
  io.emit('statusUpdate', systemStatus);

  res.json(systemStatus[system]);
});

// Get alerts
app.get('/api/alerts', (req, res) => {
  res.json(systemStatus.alerts);
});

// Clear alerts
app.post('/api/alerts/clear', (req, res) => {
  systemStatus.alerts = [];
  io.emit('alertsCleared');
  res.json({ message: 'All alerts cleared' });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime(),
    connections: activeConnections.size,
    demoMode: DEMO_MODE
  });
});

// WebSocket Events

io.on('connection', (socket) => {
  console.log(`\n✓ Client connected: ${socket.id}`);
  activeConnections.set(socket.id, socket);

  // Send initial status
  socket.emit('statusUpdate', systemStatus);
  socket.emit('alerts', systemStatus.alerts);
  socket.emit('connectionStatus', { connected: true, clientCount: activeConnections.size });

  // Broadcast connection count update
  io.emit('connectionCount', activeConnections.size);

  // Handle status update
  socket.on('updateStatus', (data) => {
    const { system, status } = data;
    if (systemStatus[system]) {
      systemStatus[system] = { ...systemStatus[system], ...status, lastUpdated: new Date() };
      io.emit('statusUpdate', systemStatus);
    }
  });

  // Handle alert
  socket.on('createAlert', (data) => {
    const { severity, system, message } = data;
    addAlert(severity, system, message);
  });

  // Handle alert resolution
  socket.on('resolveAlert', (alertId) => {
    const alert = systemStatus.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.resolved = true;
      io.emit('alertResolved', alertId);
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`✗ Client disconnected: ${socket.id}`);
    activeConnections.delete(socket.id);
    io.emit('connectionCount', activeConnections.size);
  });
});

// Start server
server.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║  🔥 FireVue Dashboard Server Running  ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n📊 Server: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`💚 Health: http://localhost:${PORT}/health`);
  console.log(`\n🎯 Demo Mode: ${DEMO_MODE ? 'ENABLED' : 'DISABLED'}`);
  console.log(`\n⏰ Status will update every 30 seconds in demo mode`);
  console.log('\n✓ Ready to accept connections...\n');
});

module.exports = { app, io };
