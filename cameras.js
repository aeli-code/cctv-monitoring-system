// ─────────────────────────────────────────────
//  CAMERAS CONFIGURATION
//  Add / edit your cameras here
//  Format: { name, gate, ip, rtspPort, channel, username, password }
// ─────────────────────────────────────────────

const cameras = [

  // ── GATE 1 ──────────────────────────────────
  { id: 1,  name: "Gate 1 - Cam 01", gate: "Gate 1", ip: "192.168.1.101", rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },
  { id: 2,  name: "Gate 1 - Cam 02", gate: "Gate 1", ip: "192.168.1.102", rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },

  // ── GATE 2 ──────────────────────────────────
  { id: 3,  name: "Gate 2 - Cam 01", gate: "Gate 2", ip: "192.168.1.103", rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },

  // ── GATE 3 ──────────────────────────────────
  { id: 4,  name: "Gate 3 - Cam 01", gate: "Gate 3", ip: "192.168.1.104", rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },

  // ── GATE 4 ──────────────────────────────────
  { id: 5,  name: "Gate 4 - Cam 01", gate: "Gate 4", ip: "192.168.1.105", rtspPort: 554, channel: 1, username: "admin", password: "admin" },

  // ── GATE 5 ──────────────────────────────────
  { id: 6,  name: "Gate 5 - Cam 01", gate: "Gate 5", ip: "192.168.1.106", rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },

  // ── GATE 6 ──────────────────────────────────
  { id: 7,  name: "Gate 6 - Sample Camera",        gate: "Gate 6", ip: "192.168.16.57",  rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },
  { id: 8,  name: "Gate 6 - Main Satellite Office", gate: "Gate 6", ip: "192.168.15.181", rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },

  // ── GATE 7 ──────────────────────────────────
  { id: 9,  name: "Gate 7 - TLC Park",             gate: "Gate 7", ip: "192.168.15.180", rtspPort: 554, channel: 1, username: "admin", password: "admin1234" },

];

// Build RTSP URL for each camera
cameras.forEach(cam => {
cam.rtspUrl = `rtsp://${cam.username}:${cam.password}@${cam.ip}:${cam.rtspPort}/cam/realmonitor?channel=${cam.channel}&subtype=1`;
  cam.wsPort  = 9000 + cam.id; // Each camera gets its own WebSocket port
});

module.exports = cameras;
