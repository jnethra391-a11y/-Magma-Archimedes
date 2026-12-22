(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const cisternTotalEl = document.getElementById("cisternTotal");
  const deliveredCountEl = document.getElementById("deliveredCount");
  const evaporatedCountEl = document.getElementById("evaporatedCount");
  const statusTextEl = document.getElementById("statusText");
  const resetBtn = document.getElementById("resetBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const victoryOverlay = document.getElementById("victoryOverlay");

  const W = canvas.width;
  const H = canvas.height;
  const MAGMA_Y = 574;
  const GRAVITY = 520;

  // Basalt rock terraces: { x, y, w, h }
  const ledges = [
    { x: 35, y: 502, w: 205, h: 76 },   // Lower spring basin
    { x: 375, y: 362, w: 225, h: 48 },  // Mid terrace
    { x: 745, y: 228, w: 305, h: 44 }   // Upper cistern terrace
  ];

  // Distinct volcanic rock obstacles (non-blocking to the main pump path, clearly marked)
  const obstacles = [
    { x: 282, y: 470, w: 46, h: 105, type: "spire" },   // Basalt spire between basin & mid terrace
    { x: 655, y: 335, w: 44, h: 240, type: "spire" }    // Basalt spire between mid & upper terrace
  ];

  // Archimedes screw-pumps
  const pumps = [
    {
      id: 1,
      x1: 205, y1: 490,
      x2: 405, y2: 336,
      radius: 22,
      phase: 0,
      speed: 0,
      cranking: false
    },
    {
      id: 2,
      x1: 565, y1: 350,
      x2: 765, y2: 196,
      radius: 22,
      phase: 0,
      speed: 0,
      cranking: false
    }
  ];

  // Target cisterns on the upper terrace (all fit cleanly inside 1100x640)
  const createCisterns = () => [
    { x: 790, y: 148, w: 86, h: 80, water: 0, maxWater: 15, label: "A" },
    { x: 925, y: 148, w: 86, h: 80, water: 0, maxWater: 15, label: "B" }
  ];

  let cisterns = createCisterns();
  let parcels = [];
  let particles = [];
  let embers = [];
  let lavaBubbles = [];
  let deliveredCount = 0;
  let evaporatedCount = 0;
  let spawnTimer = 0;
  let time = 0;
  let won = false;

  const keys = new Set();
  const pointer = { down: false, x: 0, y: 0 };

  function initEnvironment() {
    embers = [];
    for (let i = 0; i < 42; i++) {
      embers.push({
        x: Math.random() * W,
        y: MAGMA_Y - Math.random() * 520,
        vy: 16 + Math.random() * 34,
        vx: (Math.random() - 0.5) * 18,
        size: 1.4 + Math.random() * 2.6,
        alpha: 0.25 + Math.random() * 0.65
      });
    }

    lavaBubbles = [];
    for (let i = 0; i < 12; i++) {
      lavaBubbles.push({
        x: 30 + Math.random() * (W - 60),
        r: 4 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 1.8
      });
    }
  }

  function resetGame() {
    cisterns = createCisterns();
    parcels = [];
    particles = [];
    deliveredCount = 0;
    evaporatedCount = 0;
    spawnTimer = 0;
    won = false;
    victoryOverlay.classList.add("hidden");
    initEnvironment();
    updateHUD();
  }

  function spawnParcel() {
    if (parcels.length >= 55) return;
    parcels.push({
      x: 82 + (Math.random() - 0.5) * 6,
      y: 426,
      vx: 40 + Math.random() * 16,
      vy: 10,
      r: 7.5,
      inPump: null,
      pumpT: 0
    });
  }

  function spawnParticles(x, y, color, count, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * Math.random();
      const speed = (30 + Math.random() * 80) * speedScale;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 2 + Math.random() * 3,
        color
      });
    }
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return Math.hypot(px - projX, py - projY);
  }

  function updateInput() {
    const globalCrank = keys.has("Space") || keys.has("KeyW") || keys.has("ArrowUp");
    let anyCranking = false;

    for (const pump of pumps) {
      let active = globalCrank;
      if (pointer.down) {
        const d = distToSegment(pointer.x, pointer.y, pump.x1, pump.y1, pump.x2, pump.y2);
        if (d <= 58) active = true;
      }
      pump.cranking = active;
      if (active) anyCranking = true;
    }

    if (won) {
      statusTextEl.textContent = "All cisterns filled!";
    } else if (anyCranking) {
      statusTextEl.textContent = "Cranking Archimedes screws...";
    } else {
      statusTextEl.textContent = "Hold Space / W / ↑ or click a screw-pump";
    }
  }

  function update(dt) {
    time += dt;
    updateInput();

    for (const pump of pumps) {
      const targetSpeed = pump.cranking ? 7.5 : 0;
      pump.speed += (targetSpeed - pump.speed) * Math.min(1, dt * 10);
      pump.phase += pump.speed * dt;
    }

    if (!won) {
      spawnTimer += dt;
      if (spawnTimer >= 0.55) {
        spawnTimer = 0;
        spawnParcel();
      }
    }

    for (const e of embers) {
      e.y -= e.vy * dt;
      e.x += (e.vx + Math.sin(time * 2 + e.y * 0.02) * 10) * dt;
      if (e.y < 10) {
        e.y = MAGMA_Y - 4;
        e.x = Math.random() * W;
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = parcels.length - 1; i >= 0; i--) {
      const parcel = parcels[i];

      if (parcel.inPump) {
        const pump = parcel.inPump;
        if (pump.speed > 0.4) {
          parcel.pumpT += (pump.speed * 0.085) * dt;
        }
        const t = Math.min(1, parcel.pumpT);
        const dx = pump.x2 - pump.x1;
        const dy = pump.y2 - pump.y1;
        const len = Math.hypot(dx, dy);
        const nx = -dy / len;
        const ny = dx / len;
        const helixOffset = Math.sin(t * Math.PI * 6 - pump.phase) * 7;

        parcel.x = pump.x1 + dx * t + nx * helixOffset;
        parcel.y = pump.y1 + dy * t + ny * helixOffset;

        if (parcel.pumpT >= 1) {
          parcel.inPump = null;
          parcel.vx = 92;
          parcel.vy = -45;
          spawnParticles(parcel.x, parcel.y, "#7dd3fc", 4, 0.5);
        }
        continue;
      }

      parcel.vy += GRAVITY * dt;
      parcel.x += parcel.vx * dt;
      parcel.y += parcel.vy * dt;

      // Ledge collisions
      for (const ledge of ledges) {
        if (
          parcel.x + parcel.r > ledge.x &&
          parcel.x - parcel.r < ledge.x + ledge.w &&
          parcel.y + parcel.r >= ledge.y &&
          parcel.y - parcel.r < ledge.y + 18 &&
          parcel.vy >= 0
        ) {
          parcel.y = ledge.y - parcel.r;
          parcel.vy = -parcel.vy * 0.22;
          parcel.vx *= 0.96;
          if (parcel.vx < 34) parcel.vx += 46 * dt;
        }
      }

      // Obstacle collisions
      for (const obs of obstacles) {
        if (
          parcel.x + parcel.r > obs.x &&
          parcel.x - parcel.r < obs.x + obs.w &&
          parcel.y + parcel.r > obs.y &&
          parcel.y - parcel.r < obs.y + obs.h
        ) {
          parcel.vx = -parcel.vx * 0.5;
          parcel.x += parcel.vx > 0 ? 4 : -4;
        }
      }

      // Pump intake capture
      for (const pump of pumps) {
        if (pump.speed > 0.5) {
          const d = Math.hypot(parcel.x - pump.x1, parcel.y - pump.y1);
          if (d < 30) {
            parcel.inPump = pump;
            parcel.pumpT = 0.04;
            break;
          }
        }
      }
      if (parcel.inPump) continue;

      // Cistern collection
      let collected = false;
      for (const c of cisterns) {
        if (
          parcel.x > c.x + 6 &&
          parcel.x < c.x + c.w - 6 &&
          parcel.y + parcel.r >= c.y &&
          parcel.y - parcel.r <= c.y + c.h
        ) {
          if (c.water < c.maxWater) {
            c.water += 1;
            deliveredCount += 1;
            spawnParticles(parcel.x, c.y + 10, "#38bdf8", 7, 0.8);
            parcels.splice(i, 1);
            collected = true;
            break;
          } else {
            parcel.y = c.y - parcel.r;
            parcel.vy = -95;
            parcel.vx = 115;
          }
        }
      }
      if (collected) continue;

      // Lava evaporation
      if (parcel.y + parcel.r >= MAGMA_Y) {
        evaporatedCount += 1;
        spawnParticles(parcel.x, MAGMA_Y - 4, "#e2e8f0", 9, 1.1);
        parcels.splice(i, 1);
        continue;
      }

      if (parcel.x < -30 || parcel.x > W + 30) {
        parcels.splice(i, 1);
      }
    }

    if (!won && cisterns.every((c) => c.water >= c.maxWater)) {
      won = true;
      victoryOverlay.classList.remove("hidden");
    }

    updateHUD();
  }

  function updateHUD() {
    const totalWater = cisterns.reduce((sum, c) => sum + c.water, 0);
    const totalCap = cisterns.reduce((sum, c) => sum + c.maxWater, 0);
    const pct = Math.round((totalWater / totalCap) * 100);
    cisternTotalEl.textContent = `${pct}%`;
    deliveredCountEl.textContent = String(deliveredCount);
    evaporatedCountEl.textContent = String(evaporatedCount);
  }

  function drawLavaTubeBackground() {
    // Deep volcanic cavern gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#0b0707");
    bgGrad.addColorStop(0.55, "#1f0f0b");
    bgGrad.addColorStop(1, "#4d1607");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Ambient lava underglow
    const glow = ctx.createRadialGradient(W * 0.5, MAGMA_Y, 40, W * 0.5, MAGMA_Y, 520);
    glow.addColorStop(0, "rgba(255, 94, 26, 0.28)");
    glow.addColorStop(1, "rgba(255, 94, 26, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Distant lava-tube arch & stalactites
    ctx.fillStyle = "#140b0a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 72);
    ctx.lineTo(960, 44);
    ctx.lineTo(860, 92);
    ctx.lineTo(740, 38);
    ctx.lineTo(610, 82);
    ctx.lineTo(470, 34);
    ctx.lineTo(340, 86);
    ctx.lineTo(200, 40);
    ctx.lineTo(90, 78);
    ctx.lineTo(0, 48);
    ctx.closePath();
    ctx.fill();

    // Glowing magma fissures in background rock
    ctx.strokeStyle = `rgba(255, 95, 20, ${0.28 + Math.sin(time * 2.2) * 0.1})`;
    ctx.lineWidth = 2;
    const cracks = [
      [140, 120, 175, 165, 160, 210],
      [480, 90, 515, 145, 495, 195],
      [880, 65, 910, 110, 890, 145]
    ];
    for (const c of cracks) {
      ctx.beginPath();
      ctx.moveTo(c[0], c[1]);
      ctx.lineTo(c[2], c[3]);
      ctx.lineTo(c[4], c[5]);
      ctx.stroke();
    }

    // Floating embers
    for (const e of embers) {
      ctx.fillStyle = `rgba(255, 140, 45, ${e.alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLava() {
    const lavaGrad = ctx.createLinearGradient(0, MAGMA_Y - 12, 0, H);
    lavaGrad.addColorStop(0, "#ff9914");
    lavaGrad.addColorStop(0.35, "#ff4500");
    lavaGrad.addColorStop(1, "#7f1d1d");

    ctx.fillStyle = lavaGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const wave = Math.sin(x * 0.025 + time * 3) * 4 + Math.cos(x * 0.05 - time * 2.2) * 2.5;
      ctx.lineTo(x, MAGMA_Y + wave);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Molten surface crust highlight
    ctx.strokeStyle = "rgba(254, 240, 138, 0.75)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 18) {
      const wave = Math.sin(x * 0.025 + time * 3) * 4 + Math.cos(x * 0.05 - time * 2.2) * 2.5;
      if (x === 0) ctx.moveTo(x, MAGMA_Y + wave);
      else ctx.lineTo(x, MAGMA_Y + wave);
    }
    ctx.stroke();

    // Animated lava bubbles
    for (const b of lavaBubbles) {
      const pulse = (Math.sin(time * b.speed + b.phase) + 1) * 0.5;
      ctx.fillStyle = `rgba(253, 224, 71, ${0.25 + pulse * 0.55})`;
      ctx.beginPath();
      ctx.arc(b.x, MAGMA_Y + 10 - pulse * 6, b.r * (0.6 + pulse * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBasaltLedgesAndChannels() {
    for (const l of ledges) {
      // Basalt rock body
      const grad = ctx.createLinearGradient(0, l.y, 0, l.y + l.h);
      grad.addColorStop(0, "#463834");
      grad.addColorStop(1, "#211816");
      ctx.fillStyle = grad;
      ctx.fillRect(l.x, l.y, l.w, l.h);

      // Glowing rock vein inside each terrace
      ctx.strokeStyle = `rgba(255, 94, 26, ${0.35 + Math.sin(time * 2.5 + l.x) * 0.12})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.x + 18, l.y + l.h * 0.55);
      ctx.lineTo(l.x + l.w * 0.45, l.y + l.h * 0.72);
      ctx.lineTo(l.x + l.w - 22, l.y + l.h * 0.45);
      ctx.stroke();

      // Water channel rim along top of terrace
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(l.x + 4, l.y - 3, l.w - 8, 4);

      ctx.strokeStyle = "#78625b";
      ctx.lineWidth = 2;
      ctx.strokeRect(l.x, l.y, l.w, l.h);
    }

    // Spring pipe (iron/copper) on lower-left
    ctx.fillStyle = "#475569";
    ctx.fillRect(16, 404, 66, 22);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(74, 398, 12, 34);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(24, 411, 46, 6);
  }

  function drawObstacles() {
    for (const obs of obstacles) {
      ctx.fillStyle = "#2b1d1b";
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(obs.x, obs.y + obs.h);
      ctx.lineTo(obs.x + obs.w * 0.5, obs.y);
      ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing magma core line
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(obs.x + obs.w * 0.5, obs.y + 12);
      ctx.lineTo(obs.x + obs.w * 0.5, obs.y + obs.h - 10);
      ctx.stroke();
    }
  }

  function drawCisterns() {
    for (const c of cisterns) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(c.x, c.y, c.w, c.h);

      const fillRatio = c.water / c.maxWater;
      if (fillRatio > 0) {
        const waterH = (c.h - 8) * fillRatio;
        const wy = c.y + c.h - 4 - waterH;
        const wGrad = ctx.createLinearGradient(0, wy, 0, c.y + c.h);
        wGrad.addColorStop(0, "#38bdf8");
        wGrad.addColorStop(1, "#0284c7");
        ctx.fillStyle = wGrad;
        ctx.fillRect(c.x + 4, wy, c.w - 8, waterH);
      }

      ctx.strokeStyle = fillRatio >= 1 ? "#fbbf24" : "#38bdf8";
      ctx.lineWidth = 3;
      ctx.strokeRect(c.x, c.y, c.w, c.h);

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`TARGET ${c.label}`, c.x + c.w / 2, c.y - 8);
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.fillStyle = "#e0f2fe";
      ctx.fillText(`${c.water}/${c.maxWater}`, c.x + c.w / 2, c.y + c.h / 2 + 4);
    }
  }

  function drawPumps() {
    for (const pump of pumps) {
      const dx = pump.x2 - pump.x1;
      const dy = pump.y2 - pump.y1;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      ctx.save();
      ctx.translate(pump.x1, pump.y1);
      ctx.rotate(angle);

      ctx.fillStyle = pump.cranking ? "rgba(56, 189, 248, 0.16)" : "rgba(148, 163, 184, 0.12)";
      ctx.strokeStyle = pump.cranking ? "#fbbf24" : "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(0, -pump.radius, len, pump.radius * 2, 8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();

      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= len; x += 4) {
        const y = Math.sin(x * 0.08 - pump.phase) * (pump.radius - 5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const crankX = len + 10;
      const crankY = Math.sin(pump.phase) * 14;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(len, 0);
      ctx.lineTo(crankX, crankY);
      ctx.stroke();

      ctx.fillStyle = pump.cranking ? "#fde047" : "#f59e0b";
      ctx.beginPath();
      ctx.arc(crankX, crankY, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawParcels() {
    for (const p of parcels) {
      const grad = ctx.createRadialGradient(p.x - 2, p.y - 2, 1, p.x, p.y, p.r);
      grad.addColorStop(0, "#e0f2fe");
      grad.addColorStop(0.5, "#38bdf8");
      grad.addColorStop(1, "#0284c7");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    drawLavaTubeBackground();
    drawBasaltLedgesAndChannels();
    drawObstacles();
    drawCisterns();
    drawPumps();
    drawParcels();
    drawLava();
    drawParticles();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
      e.preventDefault();
      keys.add(e.code);
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  function updatePointerPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * W;
    pointer.y = ((clientY - rect.top) / rect.height) * H;
  }

  canvas.addEventListener("mousedown", (e) => {
    pointer.down = true;
    updatePointerPos(e.clientX, e.clientY);
  });

  window.addEventListener("mousemove", (e) => {
    if (pointer.down) updatePointerPos(e.clientX, e.clientY);
  });

  window.addEventListener("mouseup", () => {
    pointer.down = false;
  });

  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    pointer.down = true;
    if (e.touches[0]) updatePointerPos(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });

  window.addEventListener("touchend", () => {
    pointer.down = false;
  });

  resetBtn.addEventListener("click", resetGame);
  playAgainBtn.addEventListener("click", resetGame);

  initEnvironment();
  updateHUD();
  requestAnimationFrame(loop);
})();
