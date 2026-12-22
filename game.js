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
  const MAGMA_Y = 576;
  const GRAVITY = 520;

  // Basalt ledges: { x, y, w, h }
  const ledges = [
    { x: 35, y: 505, w: 205, h: 75 },   // Lower spring basin
    { x: 375, y: 365, w: 225, h: 48 },  // Mid terrace
    { x: 745, y: 228, w: 305, h: 44 }   // Upper cistern terrace
  ];

  // Archimedes screw-pumps
  const pumps = [
    {
      id: 1,
      x1: 205, y1: 492,
      x2: 405, y2: 338,
      radius: 22,
      phase: 0,
      speed: 0,
      cranking: false
    },
    {
      id: 2,
      x1: 565, y1: 352,
      x2: 765, y2: 198,
      radius: 22,
      phase: 0,
      speed: 0,
      cranking: false
    }
  ];

  // Cisterns on the upper terrace
  const createCisterns = () => [
    { x: 790, y: 148, w: 86, h: 80, water: 0, maxWater: 15, label: "A" },
    { x: 925, y: 148, w: 86, h: 80, water: 0, maxWater: 15, label: "B" }
  ];

  let cisterns = createCisterns();
  let parcels = [];
  let particles = [];
  let embers = [];
  let deliveredCount = 0;
  let evaporatedCount = 0;
  let spawnTimer = 0;
  let time = 0;
  let won = false;

  // Input state
  const keys = new Set();
  const pointer = { down: false, x: 0, y: 0 };

  function initEmbers() {
    embers = [];
    for (let i = 0; i < 36; i++) {
      embers.push({
        x: Math.random() * W,
        y: MAGMA_Y - Math.random() * 480,
        vy: 18 + Math.random() * 32,
        vx: (Math.random() - 0.5) * 18,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.3 + Math.random() * 0.6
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
    initEmbers();
    updateHUD();
  }

  function spawnParcel() {
    if (parcels.length >= 55) return;
    parcels.push({
      x: 78 + (Math.random() - 0.5) * 8,
      y: 428,
      vx: 38 + Math.random() * 18,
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

    // Update pumps
    for (const pump of pumps) {
      const targetSpeed = pump.cranking ? 7.5 : 0;
      pump.speed += (targetSpeed - pump.speed) * Math.min(1, dt * 10);
      pump.phase += pump.speed * dt;
    }

    // Spawn water parcels from the spring
    if (!won) {
      spawnTimer += dt;
      if (spawnTimer >= 0.55) {
        spawnTimer = 0;
        spawnParcel();
      }
    }

    // Update embers
    for (const e of embers) {
      e.y -= e.vy * dt;
      e.x += (e.vx + Math.sin(time * 2 + e.y * 0.02) * 10) * dt;
      if (e.y < 10) {
        e.y = MAGMA_Y - 4;
        e.x = Math.random() * W;
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update water parcels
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

      // Free-fall physics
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
          // Gentle flow toward the right on terraces
          if (parcel.vx < 32) parcel.vx += 45 * dt;
        }
      }

      // Check pump intake capture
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

      // Check cistern collection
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
            // Cistern full: bounce parcel rightward toward next cistern
            parcel.y = c.y - parcel.r;
            parcel.vy = -95;
            parcel.vx = 115;
          }
        }
      }
      if (collected) continue;

      // Magma evaporation
      if (parcel.y + parcel.r >= MAGMA_Y) {
        evaporatedCount += 1;
        spawnParticles(parcel.x, MAGMA_Y - 4, "#e2e8f0", 9, 1.1);
        parcels.splice(i, 1);
        continue;
      }

      // Out of bounds cleanup
      if (parcel.x < -30 || parcel.x > W + 30) {
        parcels.splice(i, 1);
      }
    }

    // Check victory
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

  function drawBackground() {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#120b0a");
    bgGrad.addColorStop(0.65, "#23110c");
    bgGrad.addColorStop(1, "#4a1708");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Distant volcanic silhouettes
    ctx.fillStyle = "#1a0e0c";
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.lineTo(160, 260);
    ctx.lineTo(310, 380);
    ctx.lineTo(520, 210);
    ctx.lineTo(720, 360);
    ctx.lineTo(940, 230);
    ctx.lineTo(W, 340);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Embers
    for (const e of embers) {
      ctx.fillStyle = `rgba(255, 130, 40, ${e.alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMagma() {
    const magmaGrad = ctx.createLinearGradient(0, MAGMA_Y - 12, 0, H);
    magmaGrad.addColorStop(0, "#ff8c1a");
    magmaGrad.addColorStop(0.35, "#ff4500");
    magmaGrad.addColorStop(1, "#991b1b");

    ctx.fillStyle = magmaGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const wave = Math.sin(x * 0.025 + time * 3) * 4 + Math.cos(x * 0.05 - time * 2) * 2;
      ctx.lineTo(x, MAGMA_Y + wave);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Glowing surface highlight
    ctx.strokeStyle = "rgba(253, 224, 71, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 20) {
      const wave = Math.sin(x * 0.025 + time * 3) * 4 + Math.cos(x * 0.05 - time * 2) * 2;
      if (x === 0) ctx.moveTo(x, MAGMA_Y + wave);
      else ctx.lineTo(x, MAGMA_Y + wave);
    }
    ctx.stroke();
  }

  function drawLedges() {
    for (const l of ledges) {
      const grad = ctx.createLinearGradient(0, l.y, 0, l.y + l.h);
      grad.addColorStop(0, "#443632");
      grad.addColorStop(1, "#241b18");
      ctx.fillStyle = grad;
      ctx.fillRect(l.x, l.y, l.w, l.h);

      ctx.strokeStyle = "#6b534c";
      ctx.lineWidth = 2;
      ctx.strokeRect(l.x, l.y, l.w, l.h);
    }

    // Spring pipe on lower-left
    ctx.fillStyle = "#475569";
    ctx.fillRect(20, 405, 62, 22);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(74, 400, 12, 32);
  }

  function drawCisterns() {
    for (const c of cisterns) {
      // Stone/bronze tank
      ctx.fillStyle = "rgba(22, 18, 17, 0.85)";
      ctx.fillRect(c.x, c.y, c.w, c.h);

      // Water fill level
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

      // Tank frame
      ctx.strokeStyle = fillRatio >= 1 ? "#fbbf24" : "#94a3b8";
      ctx.lineWidth = 3;
      ctx.strokeRect(c.x, c.y, c.w, c.h);

      // Label
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Cistern ${c.label}`, c.x + c.w / 2, c.y - 8);
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.fillStyle = "#bae6fd";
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

      // Outer glass/bronze cylinder
      ctx.fillStyle = pump.cranking ? "rgba(56, 189, 248, 0.14)" : "rgba(148, 163, 184, 0.12)";
      ctx.strokeStyle = pump.cranking ? "#fbbf24" : "#94a3b8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(0, -pump.radius, len, pump.radius * 2, 8);
      ctx.fill();
      ctx.stroke();

      // Central shaft
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();

      // Rotating helical screw blades
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= len; x += 4) {
        const y = Math.sin(x * 0.08 - pump.phase) * (pump.radius - 5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Crank handle at the top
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
    drawBackground();
    drawLedges();
    drawCisterns();
    drawPumps();
    drawParcels();
    drawMagma();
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

  // Event listeners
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

  initEmbers();
  updateHUD();
  requestAnimationFrame(loop);
})();
