// Basit oyuncu konumu + sohbet relay sunucusu.
// Oyun mantığı içermez: sadece "state" ve "chat" mesajlarını
// bağlı diğer istemcilere aktarır.
const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

let nextId = 1;
const clients = new Map(); // id -> { ws, name }
const vehicleOccupancy = new Map(); // vehicleId -> driverId
let ballState = { x: 105, y: 0, z: -20, vx: 0, vy: 0, vz: 0 };
let ballAuthorityId = null; // top şu an kimin fizik simülasyonunda
const matchScore = { left: 0, right: 0 };

function broadcast(fromId, msg) {
  const data = JSON.stringify(msg);
  for (const [id, c] of clients) {
    if (id === fromId) continue;
    if (c.ws.readyState === WebSocket.OPEN) c.ws.send(data);
  }
}

function sendTo(toId, msg) {
  const c = clients.get(toId);
  if (c && c.ws.readyState === WebSocket.OPEN) c.ws.send(JSON.stringify(msg));
}

wss.on('connection', (ws) => {
  const id = nextId++;
  clients.set(id, { ws, name: 'Oyuncu' + id });
  ws.send(JSON.stringify({ type: 'welcome', id }));

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch (e) { return; }
    if (!msg || typeof msg.type !== 'string') return;

    if (msg.type === 'hello') {
      const name = String(msg.name || '').slice(0, 20).trim();
      clients.get(id).name = name || ('Oyuncu' + id);
      for (const [oid, c] of clients) {
        if (oid !== id) ws.send(JSON.stringify({ type: 'join', id: oid, name: c.name }));
      }
      for (const [vehicleId, driverId] of vehicleOccupancy) {
        ws.send(JSON.stringify({ type: 'mount', vehicleId, driverId }));
      }
      ws.send(JSON.stringify({
        type: 'ball-sync', score: matchScore, authority: ballAuthorityId,
        x: ballState.x, y: ballState.y, z: ballState.z,
        vx: ballState.vx, vy: ballState.vy, vz: ballState.vz
      }));
      broadcast(id, { type: 'join', id, name: clients.get(id).name });
      return;
    }

    if (msg.type === 'state') {
      broadcast(id, {
        type: 'state', id,
        x: Number(msg.x) || 0,
        z: Number(msg.z) || 0,
        heading: Number(msg.heading) || 0,
        vehicle: (typeof msg.vehicle === 'string') ? msg.vehicle.slice(0, 8) : ''
      });
      return;
    }

    if (msg.type === 'chat') {
      const text = String(msg.text || '').slice(0, 140).trim();
      if (!text) return;
      const c = clients.get(id);
      broadcast(id, { type: 'chat', id, name: c ? c.name : 'Oyuncu', text });
      return;
    }

    if (msg.type === 'mount') {
      const vehicleId = String(msg.vehicleId || '').slice(0, 12);
      if (!vehicleId) return;
      const owner = vehicleOccupancy.get(vehicleId);
      if (owner !== undefined && owner !== id) {
        sendTo(id, { type: 'mount-denied', vehicleId });
        return;
      }
      vehicleOccupancy.set(vehicleId, id);
      broadcast(id, { type: 'mount', vehicleId, driverId: id });
      return;
    }

    if (msg.type === 'unmount') {
      const vehicleId = String(msg.vehicleId || '').slice(0, 12);
      if (!vehicleId) return;
      if (vehicleOccupancy.get(vehicleId) === id) vehicleOccupancy.delete(vehicleId);
      broadcast(id, {
        type: 'unmount', vehicleId, driverId: id,
        x: Number(msg.x) || 0, z: Number(msg.z) || 0, heading: Number(msg.heading) || 0
      });
      return;
    }

    // Futbol topu: fizik istemcide simüle edilir, sunucu sadece son durumu
    // önbelleğe alıp geçidi kimin "otorite" olduğuna göre yönlendirir.
    if (msg.type === 'ball-kick') {
      ballAuthorityId = id;
      ballState = {
        x: Number(msg.x) || 0, y: Number(msg.y) || 0, z: Number(msg.z) || 0,
        vx: Number(msg.vx) || 0, vy: Number(msg.vy) || 0, vz: Number(msg.vz) || 0
      };
      broadcast(id, { type: 'ball-kick', from: id, ...ballState });
      return;
    }

    if (msg.type === 'ball-state') {
      if (ballAuthorityId !== id) return;
      ballState.x = Number(msg.x) || 0;
      ballState.y = Number(msg.y) || 0;
      ballState.z = Number(msg.z) || 0;
      ballState.vx = Number(msg.vx) || 0;
      ballState.vy = Number(msg.vy) || 0;
      ballState.vz = Number(msg.vz) || 0;
      broadcast(id, { type: 'ball-state', x: ballState.x, y: ballState.y, z: ballState.z });
      return;
    }

    if (msg.type === 'goal') {
      const side = (msg.side === 'left' || msg.side === 'right') ? msg.side : null;
      if (!side) return;
      matchScore[side] = (matchScore[side] || 0) + 1;
      ballState = { x: Number(msg.x) || 0, y: Number(msg.y) || 0, z: Number(msg.z) || 0, vx: 0, vy: 0, vz: 0 };
      ballAuthorityId = null;
      broadcast(id, { type: 'goal', side, score: matchScore, x: ballState.x, y: ballState.y, z: ballState.z });
      return;
    }

    // Sesli konuşma (WebRTC) sinyalleşmesi: sunucu yalnızca hedefe yönlendirir,
    // ses verisini görmez, sadece bağlantı kurulum mesajlarını taşır.
    if (msg.type === 'voice-offer' || msg.type === 'voice-answer' || msg.type === 'voice-ice') {
      const to = Number(msg.to);
      if (!to || !clients.has(to)) return;
      sendTo(to, { type: msg.type, from: id, sdp: msg.sdp, candidate: msg.candidate });
      return;
    }
  });

  ws.on('close', () => {
    clients.delete(id);
    for (const [vehicleId, driverId] of vehicleOccupancy) {
      if (driverId === id) vehicleOccupancy.delete(vehicleId);
    }
    if (ballAuthorityId === id) ballAuthorityId = null;
    broadcast(id, { type: 'leave', id });
  });
});

console.log('Ali Asaf sync server listening on :' + PORT);
