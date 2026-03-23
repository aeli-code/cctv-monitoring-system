const express    = require('express');
const path       = require('path');
const Stream     = require('node-rtsp-stream');
const cameras    = require('./cameras');

const app  = express();
const PORT = 3000;

// Serve static files (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname, 'public')));

// API: get all cameras as JSON
app.get('/api/cameras', (req, res) => {
  const data = cameras.map(cam => ({
    id:     cam.id,
    name:   cam.name,
    gate:   cam.gate,
    ip:     cam.ip,
    wsPort: cam.wsPort
  }));
  res.json(data);
});

// Start RTSP → WebSocket streams for all cameras
const streams = {};

cameras.forEach(cam => {
  console.log(`Starting stream: ${cam.name} (${cam.ip}) on ws port ${cam.wsPort}`);
  try {
    streams[cam.id] = new Stream({
      name:         cam.name,
      streamUrl:    cam.rtspUrl,
      wsPort:       cam.wsPort,
   ffmpegOptions: {
  '-stats':          '',
  '-rtsp_transport': 'tcp',
  '-r':              '25',
  '-s':              '640x480',
  '-f':              'mpegts',
  '-codec:v':        'mpeg1video',
  '-b:v':            '1000k',
  '-bf':             '0',
  '-q:v':            '3',
  '-vsync':          'cfr'
}
    });
    console.log(`✅ Stream started: ${cam.name}`);
  } catch (err) {
    console.error(`❌ Failed to start stream for ${cam.name}:`, err.message);
  }
});

// Start web server
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   TAGUIG LAKESHORE CCTV MONITORING SYSTEM    ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║   Web App:  http://localhost:${PORT}         ║`);
  console.log(`║   Cameras:  ${cameras.length} configured     ║`);
  console.log('╚══════════════════════════════════════════════╝');
  console.log('');
  console.log('Open your browser and go to: http://localhost:3000');
});
