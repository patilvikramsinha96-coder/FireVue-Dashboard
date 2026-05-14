// Initialize Socket.IO connection
const socket = io();

let systemStatus = {};
let alerts = [];
let connectionStatus = false;

// Sound for alerts
function playAlertSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Format date
function formatDate(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
}

// Socket.IO Events

socket.on('connect', () => {
    console.log('✓ Connected to server');
    connectionStatus = true;
    updateConnectionIndicator();
});

socket.on('disconnect', () => {
    console.log('✗ Disconnected from server');
    connectionStatus = false;
    updateConnectionIndicator();
});

socket.on('statusUpdate', (status) => {
    console.log('📊 Status update received:', status);
    systemStatus = status;
    updateDashboard();
});

socket.on('alerts', (newAlerts) => {
    console.log('🚨 Alerts received:', newAlerts);
    alerts = newAlerts;
    updateAlerts();
});

socket.on('alert', (alert) => {
    console.log('🔴 New alert:', alert);
    alerts.unshift(alert);
    updateAlerts();
    playAlertSound();
    showNotification(alert);
});

socket.on('connectionCount', (count) => {
    document.getElementById('connectionCount').textContent = count;
});

socket.on('connectionStatus', (status) => {
    console.log('Connection status:', status);
    if (status.connected) {
        connectionStatus = true;
        updateConnectionIndicator();
    }
});

// Update connection indicator
function updateConnectionIndicator() {
    const indicator = document.getElementById('connectionStatus');
    if (connectionStatus) {
        indicator.className = 'status-dot connected';
    } else {
        indicator.className = 'status-dot disconnected';
    }
}

// Update dashboard display
function updateDashboard() {
    // Cloud Gateway
    const cloudStatus = systemStatus.cloudGateway?.status || 'Unknown';
    document.getElementById('cloudGatewayStatus').textContent = cloudStatus;
    document.getElementById('cloudGatewayStatus').className = `status-value ${getStatusClass(cloudStatus)}`;
    document.getElementById('cloudGatewayUpdated').textContent = formatDate(systemStatus.cloudGateway?.lastUpdated);

    // Fire Alarm Panel
    const fireAlarmStatus = systemStatus.fireAlarmPanel?.status || 'Unknown';
    document.getElementById('fireAlarmStatus').textContent = fireAlarmStatus;
    document.getElementById('fireAlarmStatus').className = `status-value ${getStatusClass(fireAlarmStatus)}`;
    document.getElementById('fireAlarmUpdated').textContent = formatDate(systemStatus.fireAlarmPanel?.lastUpdated);

    // Fire Fighting System
    const fireFightingStatus = systemStatus.fireFightingSystem?.status || 'Unknown';
    document.getElementById('fireFightingStatus').textContent = fireFightingStatus;
    document.getElementById('fireFightingStatus').className = `status-value ${getStatusClass(fireFightingStatus)}`;
    document.getElementById('fireFightingUpdated').textContent = formatDate(systemStatus.fireFightingSystem?.lastUpdated);

    // Fire Hydrant
    if (systemStatus.fireHydrant) {
        updateStatusElement('mainPumpStatus', systemStatus.fireHydrant.mainPump?.status);
        updateStatusElement('mainPumpPower', systemStatus.fireHydrant.mainPump?.power ? `🟢 ${systemStatus.fireHydrant.mainPump.power}` : 'N/A');
        updateStatusElement('standbyPumpStatus', systemStatus.fireHydrant.standbyPump?.status);
        updateStatusElement('standbyPumpPower', systemStatus.fireHydrant.standbyPump?.power ? `${systemStatus.fireHydrant.standbyPump.power === 'ON' ? '🟢' : '🔴'} ${systemStatus.fireHydrant.standbyPump.power}` : 'N/A');
        updateStatusElement('jockeyPumpStatus', systemStatus.fireHydrant.jockeyPump?.status);
        updateStatusElement('jockeyPumpPower', systemStatus.fireHydrant.jockeyPump?.power ? `🟢 ${systemStatus.fireHydrant.jockeyPump.power}` : 'N/A');
        updateStatusElement('boosterPumpStatus', systemStatus.fireHydrant.boosterPump?.status);
        updateStatusElement('boosterPumpPower', systemStatus.fireHydrant.boosterPump?.power ? `🟢 ${systemStatus.fireHydrant.boosterPump.power}` : 'N/A');
        updateStatusElement('riserPressure', systemStatus.fireHydrant.riserPressure);
        updateStatusElement('dieselTankLevel', systemStatus.fireHydrant.dieselTankLevel);
    }

    // Fire Water Tank
    if (systemStatus.fireWaterTank) {
        updateStatusElement('mainTankStatus', systemStatus.fireWaterTank.mainTank);
        updateStatusElement('overheadTankStatus', systemStatus.fireWaterTank.overheadTank);
    }

    // Fire Sprinkler
    if (systemStatus.fireSprinkler) {
        updateStatusElement('sprinklerPumpStatus', systemStatus.fireSprinkler.mainPump?.status);
        updateStatusElement('sprinklerPumpPower', systemStatus.fireSprinkler.mainPump?.power ? `🟢 ${systemStatus.fireSprinkler.mainPump.power}` : 'N/A');
        updateStatusElement('sprinklerRiserPressure', systemStatus.fireSprinkler.riserPressure);
    }

    // Fire Detection
    if (systemStatus.fireDetection) {
        updateStatusElement('detectionStatus', systemStatus.fireDetection.status);
        updateStatusElement('detectionPanelStatus', systemStatus.fireDetection.panelStatus);
        updateStatusElement('detectionBatteryStatus', systemStatus.fireDetection.batteryStatus);
    }

    // Manual Call Points
    if (systemStatus.manualCallPoints) {
        updateStatusElement('callPointsStatus', systemStatus.manualCallPoints.status);
    }

    // Public Address
    if (systemStatus.publicAddress) {
        updateStatusElement('paSystemStatus', systemStatus.publicAddress.status);
    }

    // Air Pressurization
    if (systemStatus.airPressurization) {
        updateStatusElement('staircaseFanStatus', systemStatus.airPressurization.staircaseFan);
        updateStatusElement('liftLobbyFanStatus', systemStatus.airPressurization.liftLobbyFan);
    }

    // Supply & Exhaust Fan
    if (systemStatus.supplyExhaustFan) {
        updateStatusElement('basementFanStatus', systemStatus.supplyExhaustFan.basementFan);
    }

    // Update timestamp
    document.getElementById('lastUpdate').textContent = formatDate(systemStatus.timestamp);
}

// Update individual status element
function updateStatusElement(elementId, status) {
    const element = document.getElementById(elementId);
    if (element && status) {
        element.textContent = status;
        element.className = `status-value ${getStatusClass(status)}`;
    }
}

// Get CSS class based on status
function getStatusClass(status) {
    if (!status) return 'status-healthy';
    
    const statusStr = String(status).toUpperCase();
    
    if (statusStr.includes('HEALTHY') || statusStr.includes('ACTIVE') || statusStr.includes('WORKING') || statusStr.includes('RUNNING') || statusStr.includes('ON')) {
        return 'status-healthy';
    } else if (statusStr.includes('LOW') || statusStr.includes('WARNING')) {
        return 'status-warning';
    } else if (statusStr.includes('FAILED') || statusStr.includes('STOPPED') || statusStr.includes('OFF') || statusStr.includes('NON-WORKING')) {
        return 'status-critical';
    }
    
    return 'status-healthy';
}

// Update alerts display
function updateAlerts() {
    const alertsContainer = document.getElementById('alertsContainer');
    const activeAlerts = alerts.filter(a => !a.resolved);

    document.getElementById('alertCount').textContent = activeAlerts.length;

    if (activeAlerts.length === 0) {
        alertsContainer.innerHTML = '<div class="no-alerts">✓ All systems operating normally</div>';
        return;
    }

    alertsContainer.innerHTML = activeAlerts.map(alert => `
        <div class="alert-item ${alert.severity?.toLowerCase() || 'info'}">
            <div class="alert-content">
                <div class="alert-system">${alert.system}</div>
                <div class="alert-message">${alert.message}</div>
            </div>
            <span class="alert-time">${formatDate(alert.timestamp)}</span>
        </div>
    `).join('');
}

// Clear all alerts
function clearAllAlerts() {
    socket.emit('clearAlerts');
    alerts = [];
    updateAlerts();
    console.log('Alerts cleared');
}

// Show browser notification
function showNotification(alert) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('FireVue Alert', {
            body: `${alert.system}: ${alert.message}`,
            icon: '🔥',
            tag: 'fire-alert'
        });
    }
}

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// Initialize
window.addEventListener('load', () => {
    console.log('🎯 Dashboard initialized');
    updateConnectionIndicator();
    
    // Fetch initial data
    fetch('/api/status')
        .then(res => res.json())
        .then(data => {
            systemStatus = data;
            updateDashboard();
        })
        .catch(err => console.error('Failed to fetch initial status:', err));

    fetch('/api/alerts')
        .then(res => res.json())
        .then(data => {
            alerts = data;
            updateAlerts();
        })
        .catch(err => console.error('Failed to fetch alerts:', err));

    fetch('/health')
        .then(res => res.json())
        .then(data => {
            const demoMode = data.demoMode ? 'ENABLED' : 'DISABLED';
            document.getElementById('demoModeIndicator').textContent = demoMode;
        });
});
