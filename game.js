(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const levelDisplayEl = document.getElementById("levelDisplay");
  const cisternTotalEl = document.getElementById("cisternTotal");
  const deliveredCountEl = document.getElementById("deliveredCount");
  const evaporatedCountEl = document.getElementById("evaporatedCount");
  const statusTextEl = document.getElementById("statusText");
  const pauseBtn = document.getElementById("pauseBtn");
  const resetBtn = document.getElementById("resetBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const mainMenuOverlay = document.getElementById("mainMenuOverlay");
  const menuPlayBtn = document.getElementById("menuPlayBtn");
  const menuLevelsBtn = document.getElementById("menuLevelsBtn");
  const menuSettingsBtn = document.getElementById("menuSettingsBtn");
  const menuSoundBtn = document.getElementById("menuSoundBtn");
  const menuExitBtn = document.getElementById("menuExitBtn");
  const levelSelectOverlay = document.getElementById("levelSelectOverlay");
  const levelButtonsGrid = document.getElementById("levelButtonsGrid");
  const closeLevelsBtn = document.getElementById("closeLevelsBtn");
  const settingsOverlay = document.getElementById("settingsOverlay");
  const musicVolSlider = document.getElementById("musicVolSlider");
  const sfxVolSlider = document.getElementById("sfxVolSlider");
  const difficultySelect = document.getElementById("difficultySelect");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const pauseMenuBtn = document.getElementById("pauseMenuBtn");
  const startOverlay = document.getElementById("startOverlay");
  const startGameBtn = document.getElementById("startGameBtn");
  const victoryOverlay = document.getElementById("victoryOverlay");
  const victoryTitleEl = document.getElementById("victoryTitle");
  const victoryMessageEl = document.getElementById("victoryMessage");
  const nextLevelInstructionsEl = document.getElementById("nextLevelInstructions");
  const hintTimerEl = document.getElementById("hintTimer");
  const hintListEl = document.getElementById("hintList");
  const hintBtn = document.getElementById("hintBtn");
  const activeHintBannerEl = document.getElementById("activeHintBanner");
  const hintOverlay = document.getElementById("hintOverlay");
  const hintPopupTitleEl = document.getElementById("hintPopupTitle");
  const hintPopupTextEl = document.getElementById("hintPopupText");
  const nextHintBtn = document.getElementById("nextHintBtn");
  const closeHintBtn = document.getElementById("closeHintBtn");
  const startTitleEl = startOverlay.querySelector("h2");
  const startIntroEl = startOverlay.querySelector(".start-intro");
  const startListEl = startOverlay.querySelector(".instruction-list");
  const ccwBtn = document.getElementById("ccwBtn");
  const cwBtn = document.getElementById("cwBtn");
  const alignUpBtn = document.getElementById("alignUpBtn");
  const alignDownBtn = document.getElementById("alignDownBtn");
  const highlightBtn = document.getElementById("highlightBtn");

  const W = canvas.width;
  const H = canvas.height;
  const MAGMA_Y = 574;
  const GRAVITY = 520;

  // 5 distinct levels fitting cleanly inside 1100x640
  const levels = [
    {
      spring: { x: 92, y: 405 },
      ledges: [
        { x: 45, y: 478, w: 220, h: 96 },
        { x: 535, y: 270, w: 420, h: 46 }
      ],
      obstacles: [],
      pumps: [
        { id: 1, x1: 230, y1: 466, x2: 560, y2: 254, radius: 24, angleOffset: 0.24, targetOffset: 0 }
      ],
      cisterns: [
        { x: 690, y: 190, w: 96, h: 80, maxWater: 10, label: "A" }
      ],
      hint: "1) Press Q / E (or Align buttons) to match the dashed target  2) Hold D / → / Space to lift water!"
    },
    {
      spring: { x: 82, y: 426 },
      ledges: [
        { x: 35, y: 502, w: 195, h: 76 },
        { x: 330, y: 390, w: 190, h: 46 },
        { x: 590, y: 285, w: 195, h: 44 },
        { x: 830, y: 195, w: 230, h: 42 }
      ],
      obstacles: [],
      pumps: [
        { id: 1, x1: 195, y1: 490, x2: 360, y2: 365, radius: 21 },
        { id: 2, x1: 490, y1: 378, x2: 620, y2: 260, radius: 21 },
        { id: 3, x1: 755, y1: 274, x2: 865, y2: 172, radius: 21 }
      ],
      vents: [
        { x: 455, y: 315, w: 32, h: 75, cycle: 8.0, safeEnd: 5.5, warnEnd: 6.7, offset: 0 },
        { x: 705, y: 210, w: 32, h: 75, cycle: 8.0, safeEnd: 5.5, warnEnd: 6.7, offset: 4.0 }
      ],
      cisterns: [
        { x: 885, y: 115, w: 96, h: 80, maxWater: 15, label: "A" }
      ]
    },
    {
      spring: { x: 82, y: 426 },
      ledges: [
        { x: 35, y: 502, w: 205, h: 76 },
        { x: 370, y: 372, w: 230, h: 48 },
        { x: 735, y: 238, w: 320, h: 44 }
      ],
      obstacles: [
        { x: 275, y: 455, w: 48, h: 120 },
        { x: 640, y: 320, w: 48, h: 255 }
      ],
      pumps: [
        { id: 1, x1: 205, y1: 490, x2: 400, y2: 346, radius: 22 },
        { id: 2, x1: 565, y1: 360, x2: 760, y2: 212, radius: 22 }
      ],
      cisterns: [
        { x: 775, y: 158, w: 84, h: 80, maxWater: 14, label: "A" },
        { x: 935, y: 158, w: 84, h: 80, maxWater: 14, label: "B" }
      ],
      hasFog: true
    },
    {
      spring: { x: 82, y: 426 },
      ledges: [
        { x: 35, y: 502, w: 195, h: 76 },   // Lower spring basin
        { x: 195, y: 360, w: 145, h: 44 },  // Left channel terrace -> Target A
        { x: 340, y: 360, w: 230, h: 44 },  // Central splitter terrace
        { x: 690, y: 220, w: 260, h: 42 }   // Right upper channel -> Target B
      ],
      obstacles: [],
      pumps: [
        { id: 1, x1: 195, y1: 490, x2: 375, y2: 336, radius: 22 }, // Main lift to splitter
        { id: 2, x1: 525, y1: 348, x2: 715, y2: 196, radius: 22 }  // Right channel lift (CW)
      ],
      cisterns: [
        { x: 220, y: 280, w: 90, h: 80, maxWater: 12, label: "A", glow: true },
        { x: 830, y: 140, w: 86, h: 80, maxWater: 12, label: "B" }
      ],
      splitChannels: [
        { x1: 365, y1: 340, x2: 270, y2: 310, label: "← TO TARGET A (Hold A / ←)", color: "#fbbf24" },
        { x1: 545, y1: 340, x2: 690, y2: 205, label: "→ TO TARGET B (Hold D / →)", color: "#38bdf8" }
      ]
    },
    {
      spring: { x: 82, y: 426 },
      ledges: [
        { x: 35, y: 502, w: 185, h: 76 },
        { x: 310, y: 395, w: 195, h: 44 },
        { x: 575, y: 285, w: 195, h: 44 },
        { x: 760, y: 185, w: 320, h: 44 }
      ],
      obstacles: [
        { x: 240, y: 465, w: 44, h: 110 },
        { x: 520, y: 355, w: 40, h: 220 }
      ],
      pumps: [
        { id: 1, x1: 188, y1: 490, x2: 340, y2: 372, radius: 21 },
        { id: 2, x1: 475, y1: 382, x2: 605, y2: 262, radius: 21 },
        { id: 3, x1: 725, y1: 274, x2: 810, y2: 162, radius: 21 }
      ],
      cisterns: [
        { x: 780, y: 105, w: 78, h: 80, maxWater: 10, label: "A" },
        { x: 880, y: 105, w: 78, h: 80, maxWater: 10, label: "B" },
        { x: 980, y: 105, w: 78, h: 80, maxWater: 10, label: "C" }
      ],
      hasPressureCycle: true
    }
  ];

  const levelHints = [
    [
      "Align the screw-pump with the dashed green target line using <strong>Q</strong> or <strong>E</strong> before pumping.",
      "Hold <strong>D</strong>, <strong>→</strong>, or <strong>Space</strong> to rotate clockwise and lift water upward.",
      "If water moves backward, switch from anticlockwise (<strong>A / ←</strong>) to clockwise.",
      "Keep water parcels away from the molten lava at the bottom so they don't evaporate.",
      "Watch the cistern counter—once full, the level completes automatically!"
    ],
    [
      "Watch the cycling basalt vents: they stay safe for <strong>4.5s</strong> before warning.",
      "When a vent pulses <strong>⚠ VENT</strong>, pause rotating clockwise for a moment.",
      "Rotate pumps clockwise (<strong>D / → / Space</strong>) as soon as the steam jet clears.",
      "Use anticlockwise (<strong>A / ←</strong>) if you need to pull water back from an active vent.",
      "Guide water across all 3 screw-pumps to fill <strong>TARGET A</strong> (18 parcels) at the top."
    ],
    [
      "Drifting volcanic fog will gradually obscure <strong>TARGET A</strong> and <strong>TARGET B</strong>.",
      "Watch for the <strong>⚠ DRIFTING VOLCANIC FOG</strong> warning before targets fade.",
      "Remember the upper cisterns sit on the far-right terrace—keep pumping steadily.",
      "Once <strong>Target A</strong> is full, water automatically overflows into <strong>Target B</strong>.",
      "Use clockwise rotation (<strong>D / → / Space</strong>) to lift water through both pumps."
    ],
    [
      "Use <strong>Clockwise (D / → / Space)</strong> to lift water to the central splitter and right toward <strong>TARGET B</strong>.",
      "Hold <strong>Anticlockwise (A / ←)</strong> when water reaches the splitter to route it left to <strong>TARGET A</strong>.",
      "Follow the dashed directional arrows showing each channel's path.",
      "Align pumps smoothly and alternate directions to distribute water evenly between both cisterns.",
      "Fill both <strong>TARGET A</strong> (12) and <strong>TARGET B</strong> (12) to complete Level 4!"
    ],
    [
      "Watch the <strong>Pressure-Cycle Gauge</strong> at the top: <strong>OPTIMAL</strong> boosts pump speed!",
      "Chain all 3 screw-pumps clockwise (<strong>D / → / Space</strong>) to lift water across the 4 terraces.",
      "Use <strong>Anticlockwise (A / ←)</strong> briefly if parcels bunch up near a spire.",
      "Once <strong>TARGET A</strong> (16) is full, water overflows into <strong>TARGET B</strong> (16).",
      "Fill both upper cisterns to win the entire game!"
    ]
  ];

  let currentLevelIdx = 0;
  let ledges = [];
  let obstacles = [];
  let vents = [];
  let pumps = [];
  let cisterns = [];
  let springPos = { x: 82, y: 426 };

  let parcels = [];
  let particles = [];
  let celebrationItems = [];
  let embers = [];
  let lavaBubbles = [];
  let deliveredCount = 0;
  let evaporatedCount = 0;
  let spawnTimer = 0;
  let time = 0;
  let won = false;
  let gameStarted = false;
  let isPaused = false;
  let soundEnabled = true;
  let musicVolume = 0.6;
  let sfxVolume = 0.8;
  let difficulty = "normal";

  // Lightweight Web Audio SFX
  let audioCtx = null;
  function playTone(freq, duration = 0.08, type = "sine") {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = 0.08 * sfxVolume;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function isLevelUnlocked(idx) {
    if (idx === 0) return true;
    return localStorage.getItem(`magmaArchimedes_level${idx}Completed`) === "true";
  }

  function renderLevelSelect() {
    levelButtonsGrid.innerHTML = "";
    for (let i = 0; i < levels.length; i++) {
      const unlocked = isLevelUnlocked(i);
      const completed = localStorage.getItem(`magmaArchimedes_level${i + 1}Completed`) === "true";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = unlocked ? "btn-primary" : "btn-reset";
      btn.style.marginTop = "0";
      btn.style.padding = "10px 6px";
      btn.disabled = !unlocked;
      btn.textContent = completed ? `L${i + 1} ✓` : unlocked ? `L${i + 1}` : `🔒`;
      btn.addEventListener("click", () => {
        levelSelectOverlay.classList.add("hidden");
        mainMenuOverlay.classList.add("hidden");
        loadLevel(i);
        if (i === 0) startOverlay.classList.remove("hidden");
      });
      levelButtonsGrid.appendChild(btn);
    }
  }
  let currentHintStep = 0;
  let hintActive = false;

  const keys = new Set();
  const pointer = { down: false, button: 0, x: 0, y: 0 };
  const uiButtons = { cw: false, ccw: false, alignUp: false, alignDown: false };
  let feedbackTimer = 0;
  let feedbackMessage = "";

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

  function loadLevel(idx) {
    currentLevelIdx = idx % levels.length;
    const lvl = levels[currentLevelIdx];
    springPos = { ...lvl.spring };
    ledges = lvl.ledges.map((l) => ({ ...l }));
    obstacles = lvl.obstacles.map((o) => ({ ...o }));
    vents = (lvl.vents || []).map((v) => ({ ...v, state: "safe" }));
    pumps = lvl.pumps.map((p) => ({
      ...p,
      baseX2: p.x2,
      baseY2: p.y2,
      angleOffset: p.angleOffset || 0,
      targetOffset: p.targetOffset || 0,
      phase: 0,
      speed: 0,
      dir: 0
    }));
    cisterns = lvl.cisterns.map((c) => ({ ...c, water: 0 }));

    parcels = [];
    particles = [];
    celebrationItems = [];
    deliveredCount = 0;
    evaporatedCount = 0;
    spawnTimer = 0;
    won = false;
    currentHintStep = 0;
    hintActive = false;
    activeHintBannerEl.classList.add("hidden");

    // Update 5-hint box for the current level
    const hints = levelHints[currentLevelIdx] || levelHints[0];
    hintListEl.innerHTML = hints.map((h) => `<li>${h}</li>`).join("");

    // Show pre-level instructions for Level 1 and Level 2
    if (currentLevelIdx === 1) {
      gameStarted = false;
      startTitleEl.textContent = "Level 2: Cycling Basalt Vents";
      startIntroEl.textContent = "Time your pump rotation around the cycling basalt vents to reach the top cistern.";
      startListEl.innerHTML = [
        "<li><strong>1. Watch the Vents:</strong> Vents stay safe for 4.5s, flash <strong>⚠ VENT</strong> for 1s, then block for 1.5s.</li>",
        "<li><strong>2. Rotate When Safe:</strong> Hold <strong>D / → / Space</strong> (or <strong>Left-Click</strong>) to lift water past open vents.</li>",
        "<li><strong>3. Reverse if Blocked:</strong> Hold <strong>A / ←</strong> (or <strong>Right-Click</strong>) to pull water back if needed.</li>",
        "<li><strong>4. Fill Target A:</strong> Deliver 18 water parcels to complete Level 2!</li>"
      ].join("");
      startGameBtn.textContent = "Start Level 2";
      startOverlay.classList.remove("hidden");
    } else if (currentLevelIdx === 2) {
      gameStarted = false;
      startTitleEl.textContent = "Level 3: Drifting Volcanic Fog";
      startIntroEl.textContent = "Lift water to the upper cisterns while drifting fog obscures the distant targets.";
      startListEl.innerHTML = [
        "<li><strong>1. Spot Targets Early:</strong> Locate <strong>TARGET A</strong> and <strong>TARGET B</strong> on the upper-right terrace.</li>",
        "<li><strong>2. Watch Fog Warnings:</strong> A banner warns you before fog thickens over the targets.</li>",
        "<li><strong>3. Keep Pumping:</strong> Hold <strong>D / → / Space</strong> (or <strong>Left-Click</strong>) to lift water steadily.</li>",
        "<li><strong>4. Fill Both Cisterns:</strong> Deliver 14 parcels to Target A and 14 to Target B!</li>"
      ].join("");
      startGameBtn.textContent = "Start Level 3";
      startOverlay.classList.remove("hidden");
    } else if (currentLevelIdx === 3) {
      gameStarted = false;
      startTitleEl.textContent = "Level 4: Split Water Pathways";
      startIntroEl.textContent = "Select the right or left water channel using pump rotation to fill both cisterns.";
      startListEl.innerHTML = [
        "<li><strong>1. Lift to Splitter:</strong> Hold <strong>D / → / Space</strong> to lift water to the central splitter terrace.</li>",
        "<li><strong>2. Right Channel (Target B):</strong> Keep rotating <strong>Clockwise (D / →)</strong> to send water up to Target B.</li>",
        "<li><strong>3. Left Channel (Target A):</strong> Hold <strong>Anticlockwise (A / ←)</strong> on the splitter to route water to Target A.</li>",
        "<li><strong>4. Fill Both Cisterns:</strong> Deliver 12 parcels to Target A and 12 to Target B!</li>"
      ].join("");
      startGameBtn.textContent = "Start Level 4";
      startOverlay.classList.remove("hidden");
    } else if (currentLevelIdx === 4) {
      gameStarted = false;
      startTitleEl.textContent = "Level 5: Pressure-Cycle Finale";
      startIntroEl.textContent = "Master the controlled pressure-cycle system and fill both upper cisterns to win!";
      startListEl.innerHTML = [
        "<li><strong>1. Pressure-Cycle System:</strong> Watch the top gauge—<strong>OPTIMAL</strong> pressure boosts pump lift speed.</li>",
        "<li><strong>2. Chain 3 Pumps:</strong> Hold <strong>D / → / Space</strong> (or <strong>Left-Click</strong>) to lift water across all 4 terraces.</li>",
        "<li><strong>3. Avoid Spires:</strong> Guide water cleanly past the volcanic spires into the upper terrace.</li>",
        "<li><strong>4. Fill Both Targets:</strong> Fill <strong>TARGET A</strong> (16) and <strong>TARGET B</strong> (16) to complete the game!</li>"
      ].join("");
      startGameBtn.textContent = "Start Level 5";
      startOverlay.classList.remove("hidden");
    }

    victoryOverlay.classList.add("hidden");
    nextLevelInstructionsEl.classList.add("hidden");
    playAgainBtn.textContent = currentLevelIdx < levels.length - 1 ? "Continue" : "Play Again (Level 1)";
    initEnvironment();
    updateHUD();
  }

  function spawnParcel() {
    if (parcels.length >= 55) return;
    parcels.push({
      x: springPos.x + (Math.random() - 0.5) * 6,
      y: springPos.y,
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
    const keyCW = keys.has("KeyD") || keys.has("ArrowRight") || keys.has("Space") || keys.has("KeyW") || keys.has("ArrowUp");
    const keyCCW = keys.has("KeyA") || keys.has("ArrowLeft") || keys.has("KeyS") || keys.has("ArrowDown");

    const globalCW = keyCW || uiButtons.cw;
    const globalCCW = keyCCW || uiButtons.ccw;

    cwBtn.classList.toggle("active", globalCW);
    ccwBtn.classList.toggle("active", globalCCW);

    let activeDir = 0;
    for (const pump of pumps) {
      let dir = 0;
      if (globalCW && !globalCCW) dir = 1;
      else if (globalCCW && !globalCW) dir = -1;

      if (pointer.down) {
        const d = distToSegment(pointer.x, pointer.y, pump.x1, pump.y1, pump.x2, pump.y2);
        if (d <= 60) {
          dir = pointer.button === 2 ? -1 : 1;
        }
      }
      pump.dir = dir;
      if (dir !== 0) activeDir = dir;
    }

    if (won) {
      statusTextEl.textContent = "All cisterns filled!";
    } else if (activeDir === 1) {
      statusTextEl.textContent = "Rotating Clockwise (lifting water)";
    } else if (activeDir === -1) {
      statusTextEl.textContent = "Rotating Anticlockwise (reversing)";
    } else {
      statusTextEl.textContent = "Rotate Clockwise to lift water!";
    }
  }

  function update(dt) {
    time += dt;
    if (!gameStarted || isPaused) return;
    updateInput();

    // Update cycling basalt vents
    for (const v of vents) {
      const t = (time + v.offset) % v.cycle;
      if (t < v.safeEnd) v.state = "safe";
      else if (t < v.warnEnd) v.state = "warning";
      else v.state = "blocking";
    }

    // Pump alignment (Q / E or Align Up / Down buttons)
    const alignDelta = (keys.has("KeyQ") || uiButtons.alignUp ? -1 : 0) + (keys.has("KeyE") || uiButtons.alignDown ? 1 : 0);
    for (const pump of pumps) {
      if (alignDelta !== 0) {
        pump.angleOffset = Math.max(-0.45, Math.min(0.45, pump.angleOffset + alignDelta * dt * 0.65));
      }
      const baseDx = pump.baseX2 - pump.x1;
      const baseDy = pump.baseY2 - pump.y1;
      const len = Math.hypot(baseDx, baseDy);
      const baseAngle = Math.atan2(baseDy, baseDx);
      pump.x2 = pump.x1 + Math.cos(baseAngle + pump.angleOffset) * len;
      pump.y2 = pump.y1 + Math.sin(baseAngle + pump.angleOffset) * len;
    }

    // Smooth, responsive angular velocity
    for (const pump of pumps) {
      const targetSpeed = pump.dir * 8.2;
      pump.speed += (targetSpeed - pump.speed) * Math.min(1, dt * 14);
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

    if (won && currentLevelIdx === 4) {
      for (const item of celebrationItems) {
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.rot += dt * 3;
        if (item.type === "confetti" && item.y > H + 20) item.y = -15;
        if (item.type === "balloon" && item.y < -40) item.y = H + 30;
      }
    }

    // Auto-advance interactive step-by-step hints when player completes each action
    if (hintActive && !won && currentHintStep < 4) {
      const p0 = pumps[0];
      const aligned = !p0 || Math.abs(p0.angleOffset - p0.targetOffset) <= 0.05;
      const rotatingCW = pumps.some((p) => p.dir === 1);
      const rotatingCCW = pumps.some((p) => p.dir === -1);
      const hasDelivered = deliveredCount > 0;

      if (currentHintStep === 0 && aligned && (currentLevelIdx !== 0 || p0)) {
        advanceHintStep();
      } else if (currentHintStep === 1 && rotatingCW) {
        advanceHintStep();
      } else if (currentHintStep === 2 && (hasDelivered || rotatingCCW)) {
        advanceHintStep();
      } else if (currentHintStep === 3 && deliveredCount >= 3) {
        advanceHintStep();
      }
    }

    for (let i = parcels.length - 1; i >= 0; i--) {
      const parcel = parcels[i];

      if (parcel.inPump) {
        const pump = parcel.inPump;
        if (Math.abs(pump.speed) > 0.35) {
          parcel.pumpT += (pump.speed * 0.088) * dt;
        }
        const t = Math.max(0, Math.min(1, parcel.pumpT));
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
          parcel.vx = 105;
          parcel.vy = -55;
          spawnParticles(parcel.x, parcel.y, "#7dd3fc", 6, 0.65);
        } else if (parcel.pumpT <= 0) {
          parcel.inPump = null;
          parcel.vx = -40;
          parcel.vy = 20;
        }
        continue;
      }

      parcel.vy += GRAVITY * dt;
      parcel.x += parcel.vx * dt;
      parcel.y += parcel.vy * dt;

      // Ledge top & side collision
      for (const ledge of ledges) {
        if (
          parcel.x + parcel.r > ledge.x &&
          parcel.x - parcel.r < ledge.x + ledge.w &&
          parcel.y + parcel.r >= ledge.y &&
          parcel.y - parcel.r < ledge.y + 18 &&
          parcel.vy >= 0
        ) {
          parcel.y = ledge.y - parcel.r;
          parcel.vy = -parcel.vy * 0.2;
          parcel.vx *= 0.96;
          // Level 4 split-pathway routing on central splitter terrace
          if (currentLevelIdx === 3 && ledge.x === 340 && pumps[0] && pumps[0].dir === -1) {
            parcel.vx = -115;
            parcel.vy = -45;
          } else if (parcel.vx < 44) {
            parcel.vx += 52 * dt;
          }
        }
      }

      for (const obs of obstacles) {
        if (
          parcel.x + parcel.r > obs.x &&
          parcel.x - parcel.r < obs.x + obs.w &&
          parcel.y + parcel.r > obs.y &&
          parcel.y - parcel.r < obs.y + obs.h
        ) {
          parcel.vx = -parcel.vx * 0.55;
          parcel.x += parcel.vx > 0 ? 5 : -5;
        }
      }

      // Cycling basalt vent collision when blocking
      for (const v of vents) {
        if (
          v.state === "blocking" &&
          parcel.x + parcel.r > v.x &&
          parcel.x - parcel.r < v.x + v.w &&
          parcel.y + parcel.r > v.y &&
          parcel.y - parcel.r < v.y + v.h
        ) {
          parcel.vx = -Math.abs(parcel.vx) * 0.6 - 25;
          parcel.vy = -30;
          parcel.x = v.x - parcel.r - 2;
        }
      }

      // Pump intake capture with visual ripple
      for (const pump of pumps) {
        if (pump.speed > 0.4) {
          const d = Math.hypot(parcel.x - pump.x1, parcel.y - pump.y1);
          if (d < 34) {
            parcel.inPump = pump;
            parcel.pumpT = 0.05;
            spawnParticles(pump.x1, pump.y1, "#bae6fd", 3, 0.4);
            break;
          }
        }
      }
      if (parcel.inPump) continue;

      // Cistern collection & overflow routing to next cistern
      let collected = false;
      for (const c of cisterns) {
        if (
          parcel.x > c.x + 4 &&
          parcel.x < c.x + c.w - 4 &&
          parcel.y + parcel.r >= c.y &&
          parcel.y - parcel.r <= c.y + c.h
        ) {
          if (c.water < c.maxWater) {
            c.water += 1;
            deliveredCount += 1;
            spawnParticles(parcel.x, c.y + 8, "#38bdf8", 8, 0.85);
            parcels.splice(i, 1);
            collected = true;
            break;
          } else if (currentLevelIdx === 4) {
        localStorage.setItem("magmaArchimedes_level5Completed", "true");
        const colors = ["#fbbf24", "#38bdf8", "#ff5e1a", "#4ade80", "#f472b6", "#a78bfa"];
        for (let i = 0; i < 65; i++) {
          celebrationItems.push({
            type: i < 14 ? "balloon" : "confetti",
            x: 80 + Math.random() * (W - 160),
            y: i < 14 ? H + Math.random() * 120 : -20 - Math.random() * 150,
            vx: (Math.random() - 0.5) * 60,
            vy: i < 14 ? -(75 + Math.random() * 55) : 90 + Math.random() * 90,
            size: i < 14 ? 14 + Math.random() * 8 : 5 + Math.random() * 5,
            color: colors[i % colors.length],
            rot: Math.random() * Math.PI * 2
          });
        }
        // Fireworks bursts
        for (let f = 0; f < 5; f++) {
          const fx = 180 + f * 185;
          const fy = 120 + (f % 2) * 70;
          spawnParticles(fx, fy, colors[f % colors.length], 22, 1.8);
        }
        victoryTitleEl.textContent = "YOU WIN! GAME COMPLETED! 🏆🎈";
        victoryMessageEl.textContent = "You filled Target A, Target B, and Target C across all 5 volcanic chambers!";
        nextLevelInstructionsEl.classList.add("hidden");
        playAgainBtn.textContent = "Play Again";
      } else {
            parcel.y = c.y - parcel.r;
            parcel.vy = -65;
            parcel.vx = 120;
          }
        }
      }
      if (collected) continue;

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
      if (currentLevelIdx === 0) {
        localStorage.setItem("magmaArchimedes_level1Completed", "true");
        victoryTitleEl.textContent = "Level 1 Completed! Great Job! 🎉";
        victoryMessageEl.textContent = "You aligned the screw-pump and filled the upper cistern!";
        nextLevelInstructionsEl.textContent = "Level 2 Instructions: Use 3 screw-pumps across multiple basalt terraces to lift water around the volcanic spires into the top cistern.";
        nextLevelInstructionsEl.classList.remove("hidden");
        playAgainBtn.textContent = "Continue";
      } else if (currentLevelIdx === 1) {
        localStorage.setItem("magmaArchimedes_level2Completed", "true");
        victoryTitleEl.textContent = "Level 2 Completed! Amazing Work! 🌋";
        victoryMessageEl.textContent = "You timed the cycling basalt vents and filled the top cistern!";
        nextLevelInstructionsEl.textContent = "Level 3 Instructions: Lift water past taller volcanic spires and fill both upper cisterns (Target A & Target B) while avoiding the upper rock barrier.";
        nextLevelInstructionsEl.classList.remove("hidden");
        playAgainBtn.textContent = "Continue";
      } else if (currentLevelIdx === 2) {
        localStorage.setItem("magmaArchimedes_level3Completed", "true");
        for (const c of cisterns) {
          spawnParticles(c.x + c.w / 2, c.y, "#fbbf24", 18, 1.4);
          spawnParticles(c.x + c.w / 2, c.y, "#38bdf8", 14, 1.2);
        }
        victoryTitleEl.textContent = "Level 3 Completed! Excellent Navigation!";
        victoryMessageEl.textContent = "You navigated through the volcanic fog and filled both upper cisterns!";
        nextLevelInstructionsEl.textContent = "Level 4 Challenge: Master 3 chained screw-pumps across 4 basalt terraces and navigate past taller volcanic spires to fill both top cisterns.";
        nextLevelInstructionsEl.classList.remove("hidden");
        playAgainBtn.textContent = "Continue";
      } else if (currentLevelIdx === 3) {
        localStorage.setItem("magmaArchimedes_level4Completed", "true");
        for (const c of cisterns) {
          spawnParticles(c.x + c.w / 2, c.y, "#fbbf24", 18, 1.4);
          spawnParticles(c.x + c.w / 2, c.y, "#38bdf8", 14, 1.2);
        }
        victoryTitleEl.textContent = "Level 4 Completed! Perfect Control!";
        victoryMessageEl.textContent = "You mastered the split water pathways and filled both cisterns!";
        nextLevelInstructionsEl.textContent = "Final Level 5 Challenge: Conquer the ultimate volcanic chamber—chain 3 screw-pumps past tall basalt spires to fill both top cisterns!";
        nextLevelInstructionsEl.classList.remove("hidden");
        playAgainBtn.textContent = "Continue";
      } else if (currentLevelIdx === 4) {
        localStorage.setItem("magmaArchimedes_level5Completed", "true");
        const colors = ["#fbbf24", "#38bdf8", "#ff5e1a", "#4ade80", "#f472b6", "#a78bfa"];
        for (let i = 0; i < 65; i++) {
          celebrationItems.push({
            type: i < 14 ? "balloon" : "confetti",
            x: 80 + Math.random() * (W - 160),
            y: i < 14 ? H + Math.random() * 120 : -20 - Math.random() * 150,
            vx: (Math.random() - 0.5) * 60,
            vy: i < 14 ? -(75 + Math.random() * 55) : 90 + Math.random() * 90,
            size: i < 14 ? 14 + Math.random() * 8 : 5 + Math.random() * 5,
            color: colors[i % colors.length],
            rot: Math.random() * Math.PI * 2
          });
        }
        // Fireworks bursts
        for (let f = 0; f < 5; f++) {
          const fx = 180 + f * 185;
          const fy = 120 + (f % 2) * 70;
          spawnParticles(fx, fy, colors[f % colors.length], 22, 1.8);
        }
        victoryTitleEl.textContent = "YOU WIN! GAME COMPLETED! 🏆🎈";
        victoryMessageEl.textContent = "You filled Target A, Target B, and Target C across all 5 volcanic chambers!";
        nextLevelInstructionsEl.classList.add("hidden");
        playAgainBtn.textContent = "Play Again";
      } else {
        victoryTitleEl.textContent = `Level ${currentLevelIdx + 1} Completed! 🎉`;
        victoryMessageEl.textContent = "You cooled the volcanic chamber and secured the water supply.";
        nextLevelInstructionsEl.classList.add("hidden");
        playAgainBtn.textContent = currentLevelIdx < levels.length - 1 ? "Continue" : "Play Again (Level 1)";
      }
      victoryOverlay.classList.remove("hidden");
    }

    updateHUD();
  }

  function updateHUD() {
    levelDisplayEl.textContent = `${currentLevelIdx + 1} / ${levels.length}`;
    const totalWater = cisterns.reduce((sum, c) => sum + c.water, 0);
    const totalCap = cisterns.reduce((sum, c) => sum + c.maxWater, 0);
    const pct = Math.round((totalWater / totalCap) * 100);
    cisternTotalEl.textContent = `${pct}%`;
    deliveredCountEl.textContent = String(deliveredCount);
    evaporatedCountEl.textContent = String(evaporatedCount);
  }

  function drawLavaTubeBackground() {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#0b0707");
    bgGrad.addColorStop(0.55, "#1f0f0b");
    bgGrad.addColorStop(1, "#4d1607");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.5, MAGMA_Y, 40, W * 0.5, MAGMA_Y, 520);
    glow.addColorStop(0, "rgba(255, 94, 26, 0.28)");
    glow.addColorStop(1, "rgba(255, 94, 26, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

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

    ctx.strokeStyle = "rgba(254, 240, 138, 0.75)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 18) {
      const wave = Math.sin(x * 0.025 + time * 3) * 4 + Math.cos(x * 0.05 - time * 2.2) * 2.5;
      if (x === 0) ctx.moveTo(x, MAGMA_Y + wave);
      else ctx.lineTo(x, MAGMA_Y + wave);
    }
    ctx.stroke();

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
      const grad = ctx.createLinearGradient(0, l.y, 0, l.y + l.h);
      grad.addColorStop(0, "#463834");
      grad.addColorStop(1, "#211816");
      ctx.fillStyle = grad;
      ctx.fillRect(l.x, l.y, l.w, l.h);

      ctx.strokeStyle = `rgba(255, 94, 26, ${0.35 + Math.sin(time * 2.5 + l.x) * 0.12})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.x + 18, l.y + l.h * 0.55);
      ctx.lineTo(l.x + l.w * 0.45, l.y + l.h * 0.72);
      ctx.lineTo(l.x + l.w - 22, l.y + l.h * 0.45);
      ctx.stroke();

      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(l.x + 4, l.y - 3, l.w - 8, 4);

      ctx.strokeStyle = "#78625b";
      ctx.lineWidth = 2;
      ctx.strokeRect(l.x, l.y, l.w, l.h);
    }

    // Level 4 split-channel directional arrows
    const lvl = levels[currentLevelIdx];
    if (lvl.splitChannels) {
      for (const ch of lvl.splitChannels) {
        ctx.save();
        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(ch.x1, ch.y1);
        ctx.lineTo(ch.x2, ch.y2);
        ctx.stroke();

        // Arrowhead
        const angle = Math.atan2(ch.y2 - ch.y1, ch.x2 - ch.x1);
        ctx.setLineDash([]);
        ctx.fillStyle = ch.color;
        ctx.beginPath();
        ctx.moveTo(ch.x2, ch.y2);
        ctx.lineTo(ch.x2 - 12 * Math.cos(angle - 0.4), ch.y2 - 12 * Math.sin(angle - 0.4));
        ctx.lineTo(ch.x2 - 12 * Math.cos(angle + 0.4), ch.y2 - 12 * Math.sin(angle + 0.4));
        ctx.closePath();
        ctx.fill();

        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ch.label, (ch.x1 + ch.x2) / 2, (ch.y1 + ch.y2) / 2 - 10);
        ctx.restore();
      }
    }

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

      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(obs.x + obs.w * 0.5, obs.y + 12);
      ctx.lineTo(obs.x + obs.w * 0.5, obs.y + obs.h - 10);
      ctx.stroke();
    }
  }

  function drawVents() {
    for (const v of vents) {
      // Vent base nozzle on terrace
      ctx.fillStyle = "#332623";
      ctx.strokeStyle = "#78625b";
      ctx.lineWidth = 2;
      ctx.fillRect(v.x, v.y + v.h - 14, v.w, 14);
      ctx.strokeRect(v.x, v.y + v.h - 14, v.w, 14);

      if (v.state === "warning") {
        const pulse = 0.45 + Math.sin(time * 12) * 0.35;
        ctx.fillStyle = `rgba(251, 191, 36, ${pulse})`;
        ctx.fillRect(v.x + 4, v.y, v.w - 8, v.h - 14);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.strokeRect(v.x + 4, v.y, v.w - 8, v.h - 14);
        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⚠ WARNING", v.x + v.w / 2, v.y - 6);
      } else if (v.state === "blocking") {
        const jetGrad = ctx.createLinearGradient(0, v.y + v.h - 14, 0, v.y);
        jetGrad.addColorStop(0, "rgba(255, 94, 26, 0.92)");
        jetGrad.addColorStop(1, "rgba(226, 232, 240, 0.75)");
        ctx.fillStyle = jetGrad;
        ctx.fillRect(v.x + 2, v.y, v.w - 4, v.h - 14);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(v.x + 2, v.y, v.w - 4, v.h - 14);
        ctx.fillStyle = "#fca5a5";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✖ BLOCKED", v.x + v.w / 2, v.y - 6);
      }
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

      ctx.strokeStyle = fillRatio >= 1 ? "#fbbf24" : c.glow ? "#fde047" : "#38bdf8";
      ctx.lineWidth = c.glow ? 4 : 3;
      ctx.strokeRect(c.x, c.y, c.w, c.h);

      ctx.fillStyle = fillRatio >= 1 ? "#4ade80" : "#fbbf24";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(fillRatio >= 1 ? `TARGET ${c.label} ✓` : `TARGET ${c.label}`, c.x + c.w / 2, c.y - 8);
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.fillStyle = "#e0f2fe";
      ctx.fillText(`${c.water}/${c.maxWater}`, c.x + c.w / 2, c.y + c.h / 2 + 4);
    }
  }

  function drawPumps() {
    for (const pump of pumps) {
      // Draw dashed target alignment guide if pump is misaligned
      if (Math.abs(pump.angleOffset - pump.targetOffset) > 0.03) {
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = "rgba(74, 222, 128, 0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pump.x1, pump.y1);
        ctx.lineTo(pump.baseX2, pump.baseY2);
        ctx.stroke();
        ctx.restore();
      }

      const dx = pump.x2 - pump.x1;
      const dy = pump.y2 - pump.y1;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const active = Math.abs(pump.speed) > 0.35;

      ctx.save();
      ctx.translate(pump.x1, pump.y1);
      ctx.rotate(angle);

      ctx.fillStyle = active ? "rgba(56, 189, 248, 0.16)" : "rgba(148, 163, 184, 0.12)";
      ctx.strokeStyle = pump.dir === 1 ? "#38bdf8" : pump.dir === -1 ? "#ff5e1a" : "#cbd5e1";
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

      ctx.fillStyle = active ? "#fde047" : "#f59e0b";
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

  function drawDriftingFog() {
    const lvl = levels[currentLevelIdx];
    if (!lvl.hasFog) return;

    // Gentle fog cycle (0.08 to 0.58) so Level 3 stays enjoyable & readable
    const fogCycle = (Math.sin(time * 0.22 - 1.0) + 1) * 0.5;
    const fogAlpha = 0.08 + fogCycle * 0.50;

    // Drifting fog clouds over the distant upper-right target area
    for (let i = 0; i < 5; i++) {
      const cx = 740 + ((time * 16 + i * 75) % 340);
      const cy = 120 + Math.sin(time * 0.6 + i) * 24 + (i % 2) * 35;
      const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 130);
      grad.addColorStop(0, `rgba(148, 163, 184, ${fogAlpha * 0.65})`);
      grad.addColorStop(1, "rgba(148, 163, 184, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optional target highlighting through the fog
    if (highlightTargets) {
      const pulse = 0.6 + Math.sin(time * 6) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(251, 191, 36, ${pulse})`;
      ctx.lineWidth = 3;
      for (const c of cisterns) {
        ctx.strokeRect(c.x - 4, c.y - 4, c.w + 8, c.h + 8);
      }
      ctx.restore();
    }

    // Warning indicator before targets become difficult to see
    if (fogCycle > 0.45 && !won) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 10, 9, 0.82)";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 230, 18, 460, 32, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚠ DRIFTING VOLCANIC FOG — DISTANT TARGETS OBSCURED", W / 2, 39);
      ctx.restore();
    }
  }

  function drawPressureCycle() {
    const lvl = levels[currentLevelIdx];
    if (!lvl.hasPressureCycle) return;
    const pressure = (Math.sin(time * 0.9) + 1) * 0.5;
    const isOptimal = pressure >= 0.35;

    ctx.save();
    ctx.fillStyle = "rgba(15, 10, 9, 0.82)";
    ctx.strokeStyle = isOptimal ? "#4ade80" : "#f59e0b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 170, 18, 340, 32, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isOptimal ? "#86efac" : "#fde68a";
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      isOptimal ? "⚡ PRESSURE: OPTIMAL (BOOSTED LIFT)" : "⚠ PRESSURE: SURGE (STEADY FLOW)",
      W / 2,
      39
    );
    ctx.restore();
  }

  function advanceHintStep() {
    if (currentHintStep < 4) {
      currentHintStep += 1;
      showCurrentHint();
    }
  }

  function showCurrentHint() {
    const hints = levelHints[currentLevelIdx] || levelHints[0];
    const text = hints[currentHintStep] || hints[0];
    activeHintBannerEl.innerHTML = `Step ${currentHintStep + 1}/5: ${text}`;
    activeHintBannerEl.classList.remove("hidden");
    hintPopupTitleEl.textContent = `💡 Hint ${currentHintStep + 1} of 5`;
    hintPopupTextEl.innerHTML = text;
  }

  function drawGuidedHintOverlay() {
    if (!hintActive || won) return;
    let targetX = W / 2;
    let targetY = H / 2;

    if (currentHintStep <= 1 && pumps[0]) {
      targetX = (pumps[0].x1 + pumps[0].x2) / 2;
      targetY = (pumps[0].y1 + pumps[0].y2) / 2;
    } else if (currentHintStep === 2 && pumps[1]) {
      targetX = (pumps[1].x1 + pumps[1].x2) / 2;
      targetY = (pumps[1].y1 + pumps[1].y2) / 2;
    } else if (cisterns[0]) {
      targetX = cisterns[0].x + cisterns[0].w / 2;
      targetY = cisterns[0].y + cisterns[0].h / 2;
    }

    const pulse = 28 + Math.sin(time * 6) * 8;
    ctx.save();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(targetX, targetY, pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Animated pointing arrow above target
    const arrowY = targetY - pulse - 14 + Math.sin(time * 6) * 5;
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(targetX, arrowY + 12);
    ctx.lineTo(targetX - 9, arrowY);
    ctx.lineTo(targetX + 9, arrowY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCelebration() {
    if (!won || currentLevelIdx !== 4 || !cisterns.every((c) => c.water >= c.maxWater)) return;
    for (const item of celebrationItems) {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.fillStyle = item.color;
      if (item.type === "balloon") {
        ctx.beginPath();
        ctx.ellipse(0, 0, item.size * 0.75, item.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.moveTo(0, item.size);
        ctx.lineTo(0, item.size + 18);
        ctx.stroke();
      } else {
        ctx.rotate(item.rot);
        ctx.fillRect(-item.size / 2, -item.size / 2, item.size, item.size * 0.6);
      }
      ctx.restore();
    }
  }

  function render() {
    drawLavaTubeBackground();
    drawBasaltLedgesAndChannels();
    drawObstacles();
    drawVents();
    drawCisterns();
    drawPumps();
    drawParcels();
    drawLava();
    drawParticles();
    drawDriftingFog();
    drawPressureCycle();
    drawGuidedHintOverlay();
    drawCelebration();

    const lvl = levels[currentLevelIdx];
    if (lvl.hint && !won) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 10, 9, 0.78)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 280, 18, 560, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "600 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lvl.hint, W / 2, 40);
      ctx.restore();
    }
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
    if (e.code === "KeyH") {
      e.preventDefault();
      highlightTargets = !highlightTargets;
      highlightBtn.classList.toggle("active", highlightTargets);
      return;
    }
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE"].includes(e.code)) {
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

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("mousedown", (e) => {
    pointer.down = true;
    pointer.button = e.button;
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
    pointer.button = 0;
    if (e.touches[0]) updatePointerPos(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });

  window.addEventListener("touchend", () => {
    pointer.down = false;
  });

  // Visible rotation button handlers
  const bindHoldButton = (btn, key) => {
    const start = (e) => {
      e.preventDefault();
      uiButtons[key] = true;
    };
    const end = () => {
      uiButtons[key] = false;
    };
    btn.addEventListener("mousedown", start);
    btn.addEventListener("touchstart", start, { passive: false });
    btn.addEventListener("mouseup", end);
    btn.addEventListener("mouseleave", end);
    btn.addEventListener("touchend", end);
  };

  bindHoldButton(cwBtn, "cw");
  bindHoldButton(ccwBtn, "ccw");
  bindHoldButton(alignUpBtn, "alignUp");
  bindHoldButton(alignDownBtn, "alignDown");

  highlightBtn.addEventListener("click", () => {
    highlightTargets = !highlightTargets;
    highlightBtn.classList.toggle("active", highlightTargets);
  });

  hintBtn.addEventListener("click", () => {
    hintActive = true;
    showCurrentHint();
    hintOverlay.classList.remove("hidden");
  });

  nextHintBtn.addEventListener("click", () => {
    currentHintStep = (currentHintStep + 1) % 5;
    showCurrentHint();
  });

  closeHintBtn.addEventListener("click", () => {
    hintOverlay.classList.add("hidden");
  });

  startGameBtn.addEventListener("click", () => {
    gameStarted = true;
    isPaused = false;
    startOverlay.classList.add("hidden");
    playTone(520, 0.12);
  });

  menuPlayBtn.addEventListener("click", () => {
    mainMenuOverlay.classList.add("hidden");
    let highest = 0;
    for (let i = 1; i < levels.length; i++) {
      if (isLevelUnlocked(i)) highest = i;
    }
    loadLevel(highest);
    if (highest === 0) startOverlay.classList.remove("hidden");
    playTone(440, 0.1);
  });

  menuLevelsBtn.addEventListener("click", () => {
    renderLevelSelect();
    levelSelectOverlay.classList.remove("hidden");
  });

  closeLevelsBtn.addEventListener("click", () => {
    levelSelectOverlay.classList.add("hidden");
  });

  menuSettingsBtn.addEventListener("click", () => {
    settingsOverlay.classList.remove("hidden");
  });

  closeSettingsBtn.addEventListener("click", () => {
    musicVolume = Number(musicVolSlider.value) / 100;
    sfxVolume = Number(sfxVolSlider.value) / 100;
    difficulty = difficultySelect.value;
    settingsOverlay.classList.add("hidden");
    playTone(600, 0.08);
  });

  menuSoundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    menuSoundBtn.textContent = soundEnabled ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    if (soundEnabled) playTone(520, 0.08);
  });

  menuExitBtn.addEventListener("click", () => {
    alert("Thanks for playing Magma Archimedes! You can close this tab anytime.");
  });

  pauseBtn.addEventListener("click", () => {
    if (!gameStarted || won) return;
    isPaused = true;
    pauseOverlay.classList.remove("hidden");
  });

  resumeBtn.addEventListener("click", () => {
    isPaused = false;
    pauseOverlay.classList.add("hidden");
  });

  pauseRestartBtn.addEventListener("click", () => {
    isPaused = false;
    pauseOverlay.classList.add("hidden");
    loadLevel(currentLevelIdx);
  });

  pauseMenuBtn.addEventListener("click", () => {
    isPaused = false;
    gameStarted = false;
    pauseOverlay.classList.add("hidden");
    mainMenuOverlay.classList.remove("hidden");
  });

  resetBtn.addEventListener("click", () => loadLevel(currentLevelIdx));
  playAgainBtn.addEventListener("click", () => loadLevel(currentLevelIdx + 1));

  loadLevel(0);
  requestAnimationFrame(loop);
})();
