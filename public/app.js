const wsProtocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
let ws = null;
let myClientId = null;
let myTeamId = null;
let myName = 'Player';
let roomState = null;

const screens = {
  landing: document.getElementById('landing-screen'),
  lobby: document.getElementById('lobby-screen'),
  auction: document.getElementById('auction-screen')
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

function showToast(message, variant = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${variant}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function connectWS(onOpen) {
  ws = new WebSocket(`${wsProtocol}//${location.host}`);
  let pingInterval = null;
  ws.onopen = () => {
    pingInterval = setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'PING' }));
      }
    }, 15000);
    if (onOpen) onOpen();
  };
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.type === 'PONG') return;
    if (msg.type === 'JOINED') {
      myClientId = msg.clientId;
      roomState = msg.state;
      renderAll();
    } else if (msg.type === 'STATE') {
      roomState = msg.state;
      renderAll();
    } else if (msg.type === 'TOAST') {
      showToast(msg.message, msg.variant);
    } else if (msg.type === 'ERROR') {
      showToast(msg.message, 'error');
    }
  };
  ws.onclose = () => {
    if (pingInterval) clearInterval(pingInterval);
    showToast('Connection lost. Reconnecting...', 'warning');
    if (roomState && roomState.id) {
      const savedRoomId = roomState.id;
      const savedTeamId = myTeamId;
      setTimeout(() => {
        connectWS(() => {
          ws.send(JSON.stringify({ type: 'JOIN_ROOM', name: myName, roomId: savedRoomId }));
          if (savedTeamId) {
            setTimeout(() => ws.send(JSON.stringify({ type: 'SELECT_TEAM', teamId: savedTeamId })), 300);
          }
        });
      }, 1500);
    }
  };
}

// LANDING ACTIONS
document.getElementById('btn-create').onclick = () => {
  myName = document.getElementById('player-name').value.trim() || 'Host';
  connectWS(() => ws.send(JSON.stringify({ type: 'CREATE_ROOM', name: myName })));
};

document.getElementById('btn-join').onclick = () => {
  myName = document.getElementById('player-name').value.trim() || 'Player';
  const roomId = document.getElementById('room-code-input').value.trim().toUpperCase();
  if (!roomId) return showToast('Enter a room code', 'warning');
  connectWS(() => ws.send(JSON.stringify({ type: 'JOIN_ROOM', name: myName, roomId })));
};

document.getElementById('btn-copy-code').onclick = () => {
  if (!roomState) return;
  navigator.clipboard.writeText(roomState.id);
  showToast(`Copied room code: ${roomState.id}`, 'success');
};

// HOST CONTROLS
document.getElementById('btn-fill-ai').onclick = () => {
  ws.send(JSON.stringify({ type: 'FILL_AI' }));
};

document.getElementById('btn-start-auction').onclick = () => {
  ws.send(JSON.stringify({ type: 'START_AUCTION' }));
};

document.getElementById('btn-speed').onclick = () => {
  ws.send(JSON.stringify({ type: 'TOGGLE_SPEED' }));
};

document.getElementById('btn-pause').onclick = () => {
  ws.send(JSON.stringify({ type: 'PAUSE_RESUME' }));
};

document.getElementById('btn-skip').onclick = () => {
  ws.send(JSON.stringify({ type: 'SKIP_PLAYER' }));
};

// BIDDING
document.getElementById('btn-bid-next').onclick = () => {
  if (!roomState) return;
  ws.send(JSON.stringify({ type: 'PLACE_BID', amount: roomState.nextBid }));
};

document.querySelectorAll('.btn-quick').forEach(btn => {
  btn.onclick = () => {
    if (!roomState || !roomState.currentPlayer) return;
    const inc = parseFloat(btn.dataset.inc);
    const base = roomState.highestBidder ? roomState.currentBid : roomState.currentPlayer.basePrice;
    const target = +(base + inc).toFixed(2);
    ws.send(JSON.stringify({ type: 'PLACE_BID', amount: target }));
  };
});

document.getElementById('btn-skip-vote').onclick = () => {
  if (!roomState || !roomState.currentPlayer) return;
  ws.send(JSON.stringify({ type: 'SKIP_VOTE' }));
};

// MODAL
document.getElementById('btn-close-modal').onclick = () => {
  document.getElementById('squad-modal').classList.add('hidden');
};

document.getElementById('btn-all-sets').onclick = () => {
  if (!roomState || !roomState.allSets) return;
  openAllSetsModal(0);
};

function openAllSetsModal(selectedIdx = 0) {
  const sets = roomState.allSets;
  const current = sets[selectedIdx] || sets[0];
  document.getElementById('modal-team-name').textContent = `All Auction Sets (${sets.length} Sets • 500 Players)`;
  const tabsEl = document.getElementById('modal-team-tabs');
  tabsEl.innerHTML = '';
  tabsEl.style.maxHeight = '95px';
  tabsEl.style.overflowY = 'auto';
  sets.forEach((s, idx) => {
    const btn = document.createElement('button');
    btn.className = `modal-tab-btn ${idx === selectedIdx ? 'active' : ''}`;
    btn.textContent = s.name;
    btn.onclick = () => openAllSetsModal(idx);
    tabsEl.appendChild(btn);
  });

  document.getElementById('modal-team-stats').textContent =
    `${current.name} — ${current.players.length} Players`;

  const list = document.getElementById('modal-squad-list');
  list.innerHTML = '';
  current.players.forEach(p => {
    const item = document.createElement('div');
    item.className = 'squad-item';
    let badge = `<span style="color:var(--muted);">Base ₹${p.basePrice.toFixed(2)} Cr</span>`;
    if (p.status === 'LIVE') badge = '<span style="color:var(--gold);font-weight:800;">● LIVE</span>';
    else if (p.status === 'SOLD') badge = `<span style="color:var(--green);font-weight:700;">${p.teamId} ₹${p.price.toFixed(2)} Cr</span>`;
    else if (p.status === 'UNSOLD') badge = '<span style="color:var(--red);">Unsold</span>';
    item.innerHTML = `<span><strong>${p.name}</strong> (${p.role})</span>${badge}`;
    list.appendChild(item);
  });
  document.getElementById('squad-modal').classList.remove('hidden');
}

document.getElementById('btn-browse-squads').onclick = () => {
  if (!roomState) return;
  const firstTeam = myTeamId ? roomState.teams[myTeamId] : Object.values(roomState.teams)[0];
  openSquadModal(firstTeam, true);
};

document.getElementById('btn-playing-xi').onclick = () => {
  if (!roomState || !myTeamId) {
    return showToast('Select a team first to view Auto Playing XI.', 'warning');
  }
  openPlayingXIModal(roomState.teams[myTeamId]);
};

function openPlayingXIModal(team) {
  document.getElementById('modal-team-tabs').innerHTML = '';
  document.getElementById('modal-team-name').textContent = `${team.name} — Auto Playing XI`;
  const squad = [...team.squad].sort((a, b) => b.rating - a.rating);

  const xi = [];
  let osCount = 0;
  const pick = (p) => {
    if (xi.length >= 11) return false;
    if (p.overseas && osCount >= 4) return false;
    xi.push(p);
    if (p.overseas) osCount++;
    return true;
  };

  // Ensure at least 1 WK, 3 Batters, 2 All-Rounders, 3 Bowlers first
  const wk = squad.find(p => p.role === 'Wicketkeeper');
  if (wk) pick(wk);
  squad.filter(p => p.role === 'Batter').slice(0, 3).forEach(p => { if (!xi.includes(p)) pick(p); });
  squad.filter(p => p.role === 'All-Rounder').slice(0, 2).forEach(p => { if (!xi.includes(p)) pick(p); });
  squad.filter(p => p.role === 'Bowler').slice(0, 3).forEach(p => { if (!xi.includes(p)) pick(p); });
  // Fill remaining slots by highest rating
  squad.forEach(p => { if (!xi.includes(p)) pick(p); });

  document.getElementById('modal-team-stats').textContent =
    `Selected ${xi.length}/11 players • Overseas in XI: ${osCount}/4 (Max 4 allowed)`;

  const list = document.getElementById('modal-squad-list');
  list.innerHTML = '';
  if (xi.length === 0) {
    list.innerHTML = '<div class="squad-item"><span>Buy players in the auction to auto-generate your Playing XI.</span></div>';
  } else {
    xi.forEach((p, idx) => {
      const item = document.createElement('div');
      item.className = 'squad-item';
      item.innerHTML = `
        <span><strong>${idx + 1}. ${p.name}</strong> (${p.role}${p.overseas ? ' • OS' : ''})</span>
        <span style="color:var(--green);font-weight:700;">Rating ${p.rating}</span>
      `;
      list.appendChild(item);
    });
  }
  document.getElementById('squad-modal').classList.remove('hidden');
}

function openSquadModal(team, showTabs = false) {
  const tabsEl = document.getElementById('modal-team-tabs');
  tabsEl.innerHTML = '';
  if (showTabs && roomState) {
    Object.values(roomState.teams).forEach(t => {
      const btn = document.createElement('button');
      btn.className = `modal-tab-btn ${t.id === team.id ? 'active' : ''}`;
      btn.textContent = t.short;
      btn.onclick = () => openSquadModal(t, true);
      tabsEl.appendChild(btn);
    });
  }

  document.getElementById('modal-team-name').textContent = `${team.name} (${team.short})`;
  document.getElementById('modal-team-stats').textContent =
    `Purse Remaining: ₹${team.purse.toFixed(2)} Cr • Squad: ${team.squad.length}/25 • Overseas: ${team.overseasCount}/8`;
  const list = document.getElementById('modal-squad-list');
  list.innerHTML = '';
  if (team.squad.length === 0) {
    list.innerHTML = '<div class="squad-item"><span>No players bought yet.</span></div>';
  } else {
    team.squad.forEach(p => {
      const item = document.createElement('div');
      item.className = 'squad-item';
      item.innerHTML = `
        <span><strong>${p.name}</strong> (${p.role}${p.overseas ? ' • OS' : ''})</span>
        <span style="color:var(--gold);font-weight:700;">₹${p.soldPrice.toFixed(2)} Cr</span>
      `;
      list.appendChild(item);
    });
  }
  document.getElementById('squad-modal').classList.remove('hidden');
}

function renderAll() {
  if (!roomState) return;
  const isHost = roomState.hostClientId === myClientId;

  // Determine myTeamId
  myTeamId = null;
  Object.values(roomState.teams).forEach(t => {
    if (t.owner && t.owner.type === 'human' && t.owner.clientId === myClientId) {
      myTeamId = t.id;
    }
  });

  if (roomState.status === 'LOBBY') {
    showScreen('lobby');
    document.getElementById('lobby-room-code').textContent = roomState.id;
    document.getElementById('host-lobby-controls').classList.toggle('hidden', !isHost);
    renderLobbyTeams();
  } else {
    showScreen('auction');
    document.getElementById('live-room-code').textContent = roomState.id;
    document.getElementById('host-live-controls').classList.toggle('hidden', !isHost);
    document.getElementById('btn-speed').textContent = `Speed: ${roomState.speed || 1}x`;
    document.getElementById('btn-pause').textContent = roomState.status === 'PAUSED' ? 'Resume' : 'Pause';
    document.getElementById('player-progress').textContent =
      `Player ${Math.max(0, roomState.currentIndex + 1)} / ${roomState.totalPlayers}`;
    renderAuctionStage();
    renderLiveTeams();
    renderHistory();
  }
}

function renderLobbyTeams() {
  const grid = document.getElementById('lobby-teams-grid');
  grid.innerHTML = '';
  Object.values(roomState.teams).forEach(team => {
    const isMine = team.owner && team.owner.type === 'human' && team.owner.clientId === myClientId;
    const isTaken = team.owner && !isMine;
    const card = document.createElement('div');
    card.className = `team-card ${isMine ? 'selected' : ''} ${isTaken ? 'taken' : ''}`;
    card.innerHTML = `
      <span class="team-badge" style="background:${team.color};color:${team.textColor}">${team.short}</span>
      <h4>${team.name}</h4>
      <div class="team-owner">${team.owner ? (team.owner.type === 'ai' ? '🤖 AI Bot' : `👤 ${team.owner.name}`) : 'Available'}</div>
      <div class="team-purse">Purse: ₹${team.purse.toFixed(2)} Cr</div>
    `;
    card.onclick = () => ws.send(JSON.stringify({ type: 'SELECT_TEAM', teamId: team.id }));
    grid.appendChild(card);
  });
}

function renderAuctionStage() {
  const p = roomState.currentPlayer;
  const bidBtn = document.getElementById('btn-bid-next');
  const quickBtns = document.querySelectorAll('.btn-quick');

  if (roomState.status === 'STARTING') {
    document.getElementById('p-name').textContent = `Auction Starting in ${roomState.timer}s...`;
    document.getElementById('p-country').textContent = 'Get ready!';
    document.getElementById('p-role').textContent = '10 Teams • ₹150 Cr Purse';
    document.getElementById('p-style').textContent = '';
    document.getElementById('bid-timer').textContent = roomState.timer;
    bidBtn.disabled = true;
    quickBtns.forEach(b => b.disabled = true);
    return;
  }

  if (roomState.status === 'ENDED') {
    document.getElementById('p-name').textContent = 'Auction Completed!';
    document.getElementById('p-country').textContent = 'All players processed';
    document.getElementById('p-role').textContent = 'Click any team on the right to view final squads';
    document.getElementById('p-style').textContent = '';
    bidBtn.disabled = true;
    quickBtns.forEach(b => b.disabled = true);
    return;
  }

  if (!p) {
    document.getElementById('p-name').textContent = 'Next Player Coming Up...';
    bidBtn.disabled = true;
    quickBtns.forEach(b => b.disabled = true);
    return;
  }

  document.getElementById('p-set').textContent = p.set;
  document.getElementById('p-overseas').classList.toggle('hidden', !p.overseas);
  const initials = p.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const initialsEl = document.getElementById('p-initials');
  const photoEl = document.getElementById('p-photo');
  initialsEl.textContent = initials;
  photoEl.src = p.photo || `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(p.name)}&backgroundColor=0f172a`;
  photoEl.onload = () => { photoEl.style.display = 'block'; initialsEl.style.display = 'none'; };
  photoEl.onerror = () => { photoEl.style.display = 'none'; initialsEl.style.display = 'block'; };
  document.getElementById('p-name').textContent = p.name;
  document.getElementById('p-country').textContent = p.country;
  document.getElementById('p-role').textContent = p.role;
  document.getElementById('p-style').textContent = p.style;
  document.getElementById('p-base').textContent = `₹${p.basePrice.toFixed(2)} Cr`;
  document.getElementById('p-rating').textContent = `${p.rating} / 100`;

  const statsEl = document.getElementById('p-ipl-stats');
  if (p.stats) {
    const isBowler = p.role === 'Bowler';
    statsEl.innerHTML = `
      <div class="ipl-stat-cell"><small>Matches</small><strong>${p.stats.mat}</strong></div>
      <div class="ipl-stat-cell"><small>${isBowler ? 'Wickets' : 'Runs'}</small><strong>${isBowler ? p.stats.wkts : p.stats.runs}</strong></div>
      <div class="ipl-stat-cell"><small>Avg</small><strong>${p.stats.avg}</strong></div>
      <div class="ipl-stat-cell"><small>${isBowler ? 'Econ' : 'Strike Rate'}</small><strong>${isBowler ? p.stats.econ : p.stats.sr}</strong></div>
    `;
  } else {
    statsEl.innerHTML = '';
  }

  document.getElementById('bid-timer').textContent = roomState.timer;
  document.getElementById('current-bid-amount').textContent = `₹${roomState.currentBid.toFixed(2)} Cr`;

  const bidderEl = document.getElementById('highest-bidder-badge');
  if (roomState.highestBidder) {
    const t = roomState.teams[roomState.highestBidder];
    bidderEl.textContent = `Highest Bidder: ${t.name} (${t.short})`;
    bidderEl.style.color = 'var(--gold)';
  } else {
    bidderEl.textContent = 'No Bids Yet — Opening at Base Price';
    bidderEl.style.color = 'var(--muted)';
  }

  const myTeam = myTeamId ? roomState.teams[myTeamId] : null;
  const canBid =
    roomState.status === 'LIVE' &&
    myTeam &&
    roomState.highestBidder !== myTeamId &&
    myTeam.purse >= roomState.nextBid &&
    myTeam.squad.length < 24 &&
    (!p.overseas || myTeam.overseasCount < 8);

  bidBtn.disabled = !canBid;
  bidBtn.textContent = myTeam
    ? `BID ₹${roomState.nextBid.toFixed(2)} Cr (${myTeam.short})`
    : 'Spectator Mode (No Team)';

  quickBtns.forEach(b => {
    b.disabled = !canBid;
  });

  const skipBtn = document.getElementById('btn-skip-vote');
  const hasSkipped = roomState.skipVotes && roomState.skipVotes.includes(myClientId);
  const skipCount = roomState.skipVotes ? roomState.skipVotes.length : 0;
  const totalHumans = roomState.humanCount || 1;
  skipBtn.disabled = roomState.status !== 'LIVE' || !myTeam || hasSkipped;
  skipBtn.textContent = hasSkipped
    ? `Skipped (${skipCount}/${totalHumans})`
    : `Skip (${skipCount}/${totalHumans})`;
}

function renderLiveTeams() {
  // Render Current Set & its 10 players
  const setTitle = document.getElementById('current-set-title');
  const setList = document.getElementById('current-set-list');
  if (roomState.currentPlayer && roomState.currentSetPlayers) {
    setTitle.textContent = `Current Set: ${roomState.currentPlayer.set} (${roomState.currentSetPlayers.length} Players)`;
    setList.innerHTML = '';
    roomState.currentSetPlayers.forEach(sp => {
      const item = document.createElement('div');
      item.className = 'history-item';
      if (sp.status === 'LIVE') item.style.border = '1px solid var(--gold)';
      let badge = '<span style="color:var(--muted);">Upcoming</span>';
      if (sp.status === 'LIVE') badge = '<span style="color:var(--gold);font-weight:800;">● LIVE</span>';
      else if (sp.status === 'SOLD') badge = `<span style="color:var(--green);font-weight:700;">${sp.teamId} ₹${sp.price.toFixed(2)}Cr</span>`;
      else if (sp.status === 'UNSOLD') badge = '<span style="color:var(--red);">Unsold</span>';
      item.innerHTML = `<span><strong>${sp.name}</strong> <small style="color:var(--muted);">(${sp.role})</small></span>${badge}`;
      setList.appendChild(item);
    });
  } else {
    setTitle.textContent = 'Current Set';
    setList.innerHTML = '';
  }

  // Render Next Set & its 10 players
  const nextTitle = document.getElementById('next-set-title');
  const nextList = document.getElementById('next-set-list');
  if (roomState.nextSetName && roomState.nextSetPlayers && roomState.nextSetPlayers.length > 0) {
    nextTitle.textContent = `Next Set: ${roomState.nextSetName} (${roomState.nextSetPlayers.length} Players)`;
    nextList.innerHTML = '';
    roomState.nextSetPlayers.forEach(np => {
      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `<span><strong>${np.name}</strong> <small style="color:var(--muted);">(${np.role})</small></span><span style="color:var(--muted);">Base ₹${np.basePrice.toFixed(2)}Cr</span>`;
      nextList.appendChild(item);
    });
  } else {
    nextTitle.textContent = 'Next Set: Final Set';
    nextList.innerHTML = '<div class="history-item"><span style="color:var(--muted);">No more sets after this.</span></div>';
  }

  const list = document.getElementById('live-teams-list');
  list.innerHTML = '';

  // Render My Bought Players grouped by role above Bid button
  const myTeam = myTeamId ? roomState.teams[myTeamId] : null;
  const countEl = document.getElementById('my-squad-count');
  const groupsEl = document.getElementById('my-squad-groups');
  if (myTeam) {
    countEl.textContent = `${myTeam.squad.length} / 24 (Min 18)`;
    countEl.style.color = myTeam.squad.length >= 18 ? 'var(--green)' : 'var(--gold)';
    const roleTargets = [
      { role: 'Batter', label: 'Batters', min: 6 },
      { role: 'Bowler', label: 'Bowlers', min: 6 },
      { role: 'All-Rounder', label: 'All-Rounders', min: 4 },
      { role: 'Wicketkeeper', label: 'Wicketkeepers', min: 2 }
    ];
    groupsEl.innerHTML = '';
    roleTargets.forEach(({ role, label, min }) => {
      const players = myTeam.squad.filter(p => p.role === role);
      const met = players.length >= min;
      const line = document.createElement('div');
      const countBadge = `<span style="color:${met ? 'var(--green)' : 'var(--gold)'};font-weight:700;">(${players.length}/${min})</span>`;
      const names = players.length > 0 ? players.map(p => `${p.name} (₹${p.soldPrice}Cr)`).join(', ') : '<span style="color:var(--muted);">None</span>';
      line.innerHTML = `<strong style="color:var(--text);">${label} ${countBadge}:</strong> ${names}`;
      groupsEl.appendChild(line);
    });
  } else {
    countEl.textContent = 'Spectator';
    groupsEl.innerHTML = '<div style="color:var(--muted);">No team selected.</div>';
  }
  Object.values(roomState.teams).forEach(team => {
    const isBidding = roomState.highestBidder === team.id;
    const row = document.createElement('div');
    row.className = `live-team-row ${team.id === myTeamId ? 'my-team' : ''} ${isBidding ? 'active-bidder' : ''}`;
    row.innerHTML = `
      <div class="live-team-left">
        <span class="mini-badge" style="background:${team.color};color:${team.textColor}">${team.short}</span>
        <div>
          <div style="font-weight:700;font-size:13px;">${team.name} ${isBidding ? '<span style="color:#fbbf24;font-size:11px;">🔨 BID</span>' : ''}</div>
          <div class="live-team-meta">
            ${team.owner ? (team.owner.type === 'ai' ? '🤖 AI' : `👤 ${team.owner.name}`) : 'Open'} •
            Squad: ${team.squad.length}/24 • OS: ${team.overseasCount}/8
          </div>
        </div>
      </div>
      <div class="live-team-purse">₹${team.purse.toFixed(2)} Cr</div>
    `;
    row.onclick = () => openSquadModal(team);
    list.appendChild(row);
  });
}

function renderHistory() {
  const list = document.getElementById('history-list');
  list.innerHTML = '';
  roomState.history.forEach(h => {
    const item = document.createElement('div');
    item.className = 'history-item';
    if (h.status === 'SOLD') {
      const t = roomState.teams[h.teamId];
      item.innerHTML = `
        <span><strong>${h.player.name}</strong> → ${t.short}</span>
        <span style="color:var(--green);font-weight:700;">₹${h.price.toFixed(2)} Cr</span>
      `;
    } else {
      item.innerHTML = `
        <span><strong>${h.player.name}</strong></span>
        <span style="color:var(--red);font-weight:700;">UNSOLD</span>
      `;
    }
    list.appendChild(item);
  });
}
