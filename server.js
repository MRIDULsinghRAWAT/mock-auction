const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const { IPL_TEAMS, PLAYERS } = require('./data/iplData');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
const MAX_SQUAD = 24;
const MAX_OVERSEAS = 8;

const rooms = new Map();

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildAuctionPool() {
  const sets = [...new Set(PLAYERS.map(p => p.set))];
  let pool = [];
  for (const s of sets) {
    pool = pool.concat(shuffle(PLAYERS.filter(p => p.set === s)));
  }
  return pool;
}

function createRoom(roomId, hostName) {
  const teams = {};
  IPL_TEAMS.forEach(t => {
    teams[t.id] = {
      ...t,
      purse: 150.0,
      squad: [],
      overseasCount: 0,
      owner: null // { type: 'human', name, clientId } | { type: 'ai' }
    };
  });

  const room = {
    id: roomId,
    hostClientId: null,
    hostName,
    status: 'LOBBY', // LOBBY, LIVE, PAUSED, ENDED
    teams,
    pool: buildAuctionPool(),
    currentIndex: -1,
    currentPlayer: null,
    currentBid: 0,
    highestBidder: null, // teamId
    skipVotes: new Set(), // clientIds who voted to skip
    timer: 0,
    speed: 1, // 1 or 1.5
    timerInterval: null,
    aiTimeout: null,
    unsoldPlayers: [],
    history: [], // { player, teamId, price, status: 'SOLD'|'UNSOLD' }
    clients: new Map() // clientId -> { ws, name, teamId }
  };
  rooms.set(roomId, room);
  return room;
}

function getNextBidAmount(currentBid, basePrice, hasBidder) {
  if (!hasBidder) return basePrice;
  if (currentBid < 5) return +(currentBid + 0.25).toFixed(2);
  if (currentBid < 10) return +(currentBid + 0.5).toFixed(2);
  return +(currentBid + 1.0).toFixed(2);
}

function canTeamBid(team, player, amount) {
  if (!team || !player) return false;
  if (team.squad.length >= MAX_SQUAD) return false;
  if (player.overseas && team.overseasCount >= MAX_OVERSEAS) return false;
  if (team.purse < amount) return false;
  return true;
}

function serializeRoom(room) {
  return {
    id: room.id,
    hostClientId: room.hostClientId,
    status: room.status,
    teams: room.teams,
    currentIndex: room.currentIndex,
    totalPlayers: room.pool.length,
    currentPlayer: room.currentPlayer,
    currentSetPlayers: room.currentPlayer
      ? room.pool
          .filter(p => p.set === room.currentPlayer.set)
          .map(p => {
            const hist = room.history.find(h => h.player.id === p.id);
            return {
              id: p.id,
              name: p.name,
              role: p.role,
              basePrice: p.basePrice,
              status: p.id === room.currentPlayer.id ? 'LIVE' : hist ? hist.status : 'UPCOMING',
              teamId: hist ? hist.teamId : null,
              price: hist ? hist.price : 0
            };
          })
      : [],
    nextSetName: (() => {
      if (!room.currentPlayer) return null;
      const sets = [...new Set(room.pool.map(p => p.set))];
      const idx = sets.indexOf(room.currentPlayer.set);
      return idx >= 0 && idx + 1 < sets.length ? sets[idx + 1] : null;
    })(),
    nextSetPlayers: (() => {
      if (!room.currentPlayer) return [];
      const sets = [...new Set(room.pool.map(p => p.set))];
      const idx = sets.indexOf(room.currentPlayer.set);
      if (idx < 0 || idx + 1 >= sets.length) return [];
      const nextSet = sets[idx + 1];
      return room.pool
        .filter(p => p.set === nextSet)
        .map(p => ({ id: p.id, name: p.name, role: p.role, basePrice: p.basePrice }));
    })(),
    allSets: (() => {
      const sets = [...new Set(room.pool.map(p => p.set))];
      return sets.map(setName => ({
        name: setName,
        players: room.pool
          .filter(p => p.set === setName)
          .map(p => {
            const hist = room.history.find(h => h.player.id === p.id);
            return {
              id: p.id,
              name: p.name,
              role: p.role,
              basePrice: p.basePrice,
              status: room.currentPlayer && p.id === room.currentPlayer.id ? 'LIVE' : hist ? hist.status : 'UPCOMING',
              teamId: hist ? hist.teamId : null,
              price: hist ? hist.price : 0
            };
          })
      }));
    })(),
    currentBid: room.currentBid,
    highestBidder: room.highestBidder,
    skipVotes: Array.from(room.skipVotes),
    humanCount: Array.from(room.clients.values()).filter(c => c.teamId).length,
    nextBid: room.currentPlayer
      ? getNextBidAmount(room.currentBid, room.currentPlayer.basePrice, !!room.highestBidder)
      : 0,
    timer: room.timer,
    speed: room.speed,
    history: room.history.slice(-20).reverse(),
    unsoldCount: room.unsoldPlayers.length,
    playersCount: Array.from(room.clients.values()).map(c => ({
      name: c.name,
      teamId: c.teamId
    }))
  };
}

function broadcast(room, type = 'STATE') {
  const payload = JSON.stringify({ type, state: serializeRoom(room) });
  for (const client of room.clients.values()) {
    if (client.ws.readyState === WebSocket.OPEN) {
      try { client.ws.send(payload); } catch {}
    }
  }
}

function sendToast(room, message, variant = 'info') {
  const payload = JSON.stringify({ type: 'TOAST', message, variant });
  for (const client of room.clients.values()) {
    if (client.ws.readyState === WebSocket.OPEN) {
      try { client.ws.send(payload); } catch {}
    }
  }
}

function clearTimers(room) {
  if (room.timerInterval) {
    clearInterval(room.timerInterval);
    room.timerInterval = null;
  }
  if (room.aiTimeout) {
    clearTimeout(room.aiTimeout);
    room.aiTimeout = null;
  }
  if (room.nextPlayerTimeout) {
    clearTimeout(room.nextPlayerTimeout);
    room.nextPlayerTimeout = null;
  }
}

function scheduleAIBid(room) {
  if (room.aiTimeout) clearTimeout(room.aiTimeout);
  if (room.status !== 'LIVE' || !room.currentPlayer) return;

  const delay = 1400 + Math.floor(Math.random() * 1800);
  room.aiTimeout = setTimeout(() => {
    if (room.status !== 'LIVE' || !room.currentPlayer) return;

    const player = room.currentPlayer;
    const nextBid = getNextBidAmount(room.currentBid, player.basePrice, !!room.highestBidder);

    // Find eligible AI teams
    const aiTeams = Object.values(room.teams).filter(t => {
      if (!t.owner || t.owner.type !== 'ai') return false;
      if (room.highestBidder === t.id) return false;
      if (!canTeamBid(t, player, nextBid)) return false;

      // AI valuation based on rating & basePrice
      const maxWilling = Math.min(
        t.purse * 0.35,
        player.basePrice + ((player.rating - 75) * 0.65) + (Math.random() * 2.5)
      );
      return nextBid <= maxWilling;
    });

    if (aiTeams.length > 0) {
      const chosen = aiTeams[Math.floor(Math.random() * aiTeams.length)];
      placeBid(room, chosen.id, nextBid);
    }
  }, delay);
}

function placeBid(room, teamId, amount) {
  if (room.status !== 'LIVE' || !room.currentPlayer) return false;
  const team = room.teams[teamId];
  const player = room.currentPlayer;

  if (room.highestBidder === teamId) return false;
  const minRequired = getNextBidAmount(room.currentBid, player.basePrice, !!room.highestBidder);
  const bidAmount = Math.max(amount, minRequired);

  if (!canTeamBid(team, player, bidAmount)) return false;

  room.currentBid = +bidAmount.toFixed(2);
  room.highestBidder = teamId;
  room.timer = Math.max(room.timer, 8); // Reset timer to at least 8s on bid
  broadcast(room);
  scheduleAIBid(room);
  return true;
}

function finalizeCurrentPlayer(room) {
  clearTimers(room);
  const player = room.currentPlayer;
  if (!player) return;

  if (room.highestBidder) {
    const team = room.teams[room.highestBidder];
    team.purse = +(team.purse - room.currentBid).toFixed(2);
    team.squad.push({ ...player, soldPrice: room.currentBid });
    if (player.overseas) team.overseasCount += 1;

    room.history.push({
      player,
      teamId: team.id,
      price: room.currentBid,
      status: 'SOLD'
    });
    sendToast(room, `SOLD! ${player.name} to ${team.short} for ₹${room.currentBid} Cr`, 'success');
  } else {
    room.unsoldPlayers.push(player);
    room.history.push({
      player,
      teamId: null,
      price: 0,
      status: 'UNSOLD'
    });
    sendToast(room, `UNSOLD: ${player.name}`, 'warning');
  }

  room.currentPlayer = null;
  room.highestBidder = null;
  room.currentBid = 0;
  room.skipVotes.clear();
  broadcast(room);

  room.nextPlayerTimeout = setTimeout(() => {
    room.nextPlayerTimeout = null;
    if (room.status === 'LIVE') {
      nextPlayer(room);
    }
  }, 1500);
}

function nextPlayer(room) {
  clearTimers(room);
  room.currentIndex += 1;
  if (room.currentIndex >= room.pool.length) {
    room.status = 'ENDED';
    room.currentPlayer = null;
    broadcast(room);
    sendToast(room, 'Auction Completed!', 'info');
    return;
  }

  room.currentPlayer = room.pool[room.currentIndex];
  room.currentBid = room.currentPlayer.basePrice;
  room.highestBidder = null;
  room.skipVotes.clear();
  room.timer = 12;

  broadcast(room);
  startTimer(room);
  scheduleAIBid(room);
}

function startTimer(room) {
  clearTimers(room);
  const tickMs = room.speed === 1.5 ? 667 : 1000;
  room.timerInterval = setInterval(() => {
    if (room.status !== 'LIVE') return;
    room.timer -= 1;
    if (room.timer === 5) {
      sendToast(room, '⚠️ Going Once, Going Twice! 5 seconds left!', 'warning');
    }
    if (room.timer <= 0) {
      finalizeCurrentPlayer(room);
    } else {
      broadcast(room);
    }
  }, tickMs);
}

wss.on('connection', (ws) => {
  const clientId = Math.random().toString(36).substring(2, 10);
  let currentRoomId = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (msg.type === 'PING') {
      ws.send(JSON.stringify({ type: 'PONG' }));
      return;
    }

    if (msg.type === 'CREATE_ROOM') {
      const roomId = Math.random().toString(36).substring(2, 7).toUpperCase();
      const room = createRoom(roomId, msg.name || 'Host');
      room.hostClientId = clientId;
      room.clients.set(clientId, { ws, name: msg.name || 'Host', teamId: null });
      currentRoomId = roomId;
      ws.send(JSON.stringify({ type: 'JOINED', clientId, roomId, state: serializeRoom(room) }));
      return;
    }

    if (msg.type === 'JOIN_ROOM') {
      const roomId = (msg.roomId || '').toUpperCase().trim();
      const room = rooms.get(roomId);
      if (!room) {
        ws.send(JSON.stringify({ type: 'ERROR', message: 'Room not found. Check the room code.' }));
        return;
      }
      room.clients.set(clientId, { ws, name: msg.name || 'Player', teamId: null });
      currentRoomId = roomId;
      ws.send(JSON.stringify({ type: 'JOINED', clientId, roomId, state: serializeRoom(room) }));
      broadcast(room);
      return;
    }

    const room = rooms.get(currentRoomId);
    if (!room) return;
    const client = room.clients.get(clientId);
    if (!client) return;

    if (msg.type === 'SELECT_TEAM') {
      const team = room.teams[msg.teamId];
      if (!team) return;
      if (team.owner && team.owner.type === 'human' && team.owner.clientId !== clientId) {
        ws.send(JSON.stringify({ type: 'ERROR', message: 'Team already claimed by another player!' }));
        return;
      }
      // Release previous team
      if (client.teamId && room.teams[client.teamId]) {
        room.teams[client.teamId].owner = null;
      }
      client.teamId = msg.teamId;
      team.owner = { type: 'human', name: client.name, clientId };
      broadcast(room);
      return;
    }

    if (msg.type === 'FILL_AI') {
      if (room.hostClientId !== clientId) return;
      Object.values(room.teams).forEach(t => {
        if (!t.owner) {
          t.owner = { type: 'ai', name: 'AI Bot' };
        }
      });
      broadcast(room);
      sendToast(room, 'Empty teams filled with AI Bots!', 'info');
      return;
    }

    if (msg.type === 'START_AUCTION') {
      if (room.hostClientId !== clientId) return;
      clearTimers(room);
      room.status = 'STARTING';
      room.timer = 10;
      broadcast(room);
      sendToast(room, 'Auction starting in 10 seconds! Get ready!', 'info');
      room.timerInterval = setInterval(() => {
        if (room.status !== 'STARTING') return;
        room.timer -= 1;
        if (room.timer <= 0) {
          clearTimers(room);
          room.status = 'LIVE';
          nextPlayer(room);
        } else {
          broadcast(room);
        }
      }, 1000);
      return;
    }

    if (msg.type === 'TOGGLE_SPEED') {
      if (room.hostClientId !== clientId) return;
      room.speed = room.speed === 1 ? 1.5 : 1;
      if (room.status === 'LIVE') {
        startTimer(room);
      }
      broadcast(room);
      sendToast(room, `Auction speed set to ${room.speed}x`, 'info');
      return;
    }

    if (msg.type === 'PAUSE_RESUME') {
      if (room.hostClientId !== clientId) return;
      if (room.status === 'LIVE') {
        room.status = 'PAUSED';
        clearTimers(room);
      } else if (room.status === 'PAUSED') {
        room.status = 'LIVE';
        startTimer(room);
        scheduleAIBid(room);
      }
      broadcast(room);
      return;
    }

    if (msg.type === 'SKIP_PLAYER') {
      if (room.hostClientId !== clientId) return;
      if (room.status === 'LIVE' && room.currentPlayer) {
        finalizeCurrentPlayer(room);
      }
      return;
    }

    if (msg.type === 'PLACE_BID') {
      if (!client.teamId) return;
      const ok = placeBid(room, client.teamId, msg.amount || 0);
      if (!ok) {
        ws.send(JSON.stringify({ type: 'ERROR', message: 'Cannot place bid (check purse, squad limit, or overseas limit).' }));
      }
      return;
    }

    if (msg.type === 'SKIP_VOTE') {
      if (room.status !== 'LIVE' || !room.currentPlayer || !client.teamId) return;
      room.skipVotes.add(clientId);
      const humanClients = Array.from(room.clients.entries()).filter(([, c]) => c.teamId);
      const allHumansSkipped = humanClients.length > 0 && humanClients.every(([id]) => room.skipVotes.has(id));

      if (allHumansSkipped) {
        const player = room.currentPlayer;
        const targetVal = +(player.basePrice + Math.max(0, (player.rating - 72) * 0.65) + Math.random() * 3.0).toFixed(2);
        const aiTeams = Object.values(room.teams).filter(
          t => t.owner && t.owner.type === 'ai' && canTeamBid(t, player, Math.max(player.basePrice, room.currentBid))
        );
        if (aiTeams.length > 0) {
          const chosen = aiTeams[Math.floor(Math.random() * aiTeams.length)];
          const realisticPrice = Math.max(
            room.highestBidder ? room.currentBid + 0.5 : player.basePrice,
            Math.min(targetVal, +(chosen.purse * 0.35).toFixed(2))
          );
          room.highestBidder = chosen.id;
          room.currentBid = +realisticPrice.toFixed(2);
        }
        finalizeCurrentPlayer(room);
      } else {
        broadcast(room);
      }
      return;
    }
  });

  ws.on('close', () => {
    if (!currentRoomId) return;
    const room = rooms.get(currentRoomId);
    if (!room) return;
    const client = room.clients.get(clientId);
    if (client && client.teamId && room.teams[client.teamId]) {
      room.teams[client.teamId].owner = null;
    }
    room.clients.delete(clientId);
    if (room.hostClientId === clientId && room.clients.size > 0) {
      room.hostClientId = room.clients.keys().next().value;
    }
    if (room.clients.size === 0) {
      setTimeout(() => {
        if (room.clients.size === 0) {
          clearTimers(room);
          rooms.delete(currentRoomId);
        }
      }, 60000);
    } else {
      broadcast(room);
    }
  });
});

server.listen(PORT, () => {
  console.log(`IPL Mock Auction server running at http://localhost:${PORT}`);
});
