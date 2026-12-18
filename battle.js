console.log("battle.js loaded!");

const ENEMIES = ["enemy_bat", "enemy_eagle", "enemy_bee", "enemy_alien", "enemy_dino", "enemy_shark"];
const SHOT_LEAD_FACTOR = 0.35;
const TURBO_OWL_LEAD_FACTOR = 0.65;
const CRITICAL_DAMAGE_MULTIPLIER = 2;
const BOSS_LEVEL_INTERVAL = 5;
const BOSS_POWER_MULTIPLIER = 1.3;
const FINAL_BOSS_LEVEL = window.MAX_GAME_LEVEL || 100;

class SkyBattle {
  constructor() {
    this.running = false;
    this.isBoss = false;
    this.isFinalBoss = false;
    this.rafId = null;
    this.pressing = false;
    this.shakeTime = 0;
    this.flashAlpha = 0;
    this.elapsed = 0;
    this.finalStormCooldown = 0;
    this.finalStormAttack = null;
    this._x2TotalReward = 0;
    this.pendingDefeatAd = false;
    this.particles = [];
    this.bgClouds = [];
    this.trailAccumulator = 0;
    this.bossPatternLevel = 0;
    this.fanShotCooldown = 3.2;
    this.stormWallCooldown = 4;
    this._initDOM();
    this._initEvents();
  }

  _initDOM() {
    const el = document.createElement("div");
    el.id = "battle-arena-overlay";
    el.className = "battle-overlay hidden";
    el.innerHTML =
      '<div class="battle-hud">' +
        '<div class="hp-box"><span id="b-you">Вы</span><div class="hp-bar"><div class="hp-fill player-hp" id="b-p-hp"></div></div></div>' +
        '<div class="timer-pill">' + window.GameSprites.getSVG("timer") + ' <span id="b-time">15.0</span><span id="b-time-unit"></span></div>' +
        '<div class="hp-box"><span id="b-en">Соперник</span><div class="hp-bar"><div class="hp-fill enemy-hp" id="b-e-hp"></div></div></div>' +
      '</div>' +
      '<canvas id="battle-canvas"></canvas>' +
      '<div class="battle-location" id="b-location"></div>' +
      '<div class="battle-hint" id="b-hint"></div>' +
      '<div class="battle-result hidden" id="b-res">' +
        '<div class="res-emoji" id="b-r-ico"></div>' +
        '<h2 id="b-r-title"></h2>' +
        '<p class="res-reward" id="b-r-rew"></p>' +
        '<div class="res-pet hidden" id="b-r-pet"></div>' +
        '<button type="button" class="btn-continue" id="b-r-btn"></button>' +
      '</div>';
    document.body.appendChild(el);
    this.overlay = el;
    this.canvas = el.querySelector("#battle-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.elPHp = el.querySelector("#b-p-hp");
    this.elEHp = el.querySelector("#b-e-hp");
    this.elTime = el.querySelector("#b-time");
    this.elRes = el.querySelector("#b-res");
  }

  _initEvents() {
    const setP = (v) => { this.pressing = v; };
    this.canvas.addEventListener("mousedown", () => setP(true));
    window.addEventListener("mouseup", () => setP(false));
    this.canvas.addEventListener("touchstart", (e) => { e.preventDefault(); setP(true); }, { passive: false });
    window.addEventListener("touchend", () => setP(false));
    window.addEventListener("keydown", (e) => {
      if (this.running && !e.repeat && (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW")) {
        e.preventDefault(); setP(true);
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") setP(false);
    });
    this.overlay.querySelector("#b-r-btn").addEventListener("click", () => this.close());
    window.addEventListener("resize", () => { if (this.running) this._resize(); });
  }

  _resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  start(game) {
    if (game.campaignCompleted) return;
    this.game = game;
    this.overlay.classList.remove("hidden");
    this.overlay.style.display = "flex";
    this.elRes.classList.add("hidden");
    this._resize();

    const w = this.canvas.width, h = this.canvas.height;
    const lvl = Math.max(1, Math.min(FINAL_BOSS_LEVEL, game.level || 1));
    this.isFinalBoss = lvl >= FINAL_BOSS_LEVEL;
    this.isBoss = this.isFinalBoss || lvl % BOSS_LEVEL_INTERVAL === 0;
    this.bossPatternLevel = this.isBoss && !this.isFinalBoss ? lvl % 15 : 0;
    this.fanShotCooldown = 3.2;
    this.stormWallCooldown = 4;
    this.particles = [];
    this.trailAccumulator = 0;
    this.bgClouds = [];
    for (let i = 0; i < 7; i++) {
      const size = 60 + Math.random() * 80;
      this.bgClouds.push({
        x: Math.random() * (w + 200),
        y: 90 + Math.random() * Math.max(120, h - 180),
        size,
        alpha: 0.15 + Math.random() * 0.2,
        vx: -(40 + Math.random() * 70)
      });
    }
    this.overlay.classList.toggle("boss-fight", this.isBoss);
    this.overlay.classList.toggle("final-boss-fight", this.isFinalBoss);
    this.overlay.querySelector("#b-you").textContent = window.t("you");
    this.overlay.querySelector("#b-en").textContent = this.isFinalBoss ? window.t("final_boss_name") :
      this.isBoss ? window.t("boss") : window.t("enemy");
    this.overlay.querySelector("#b-hint").textContent = this.isFinalBoss ?
      window.t("final_boss_hint") : window.t("hint");
    this.overlay.querySelector("#b-location").textContent = this.isFinalBoss ?
      window.t("final_boss_location") : "";
    this.overlay.querySelector("#b-r-btn").textContent = window.t("continue_btn");
    this.overlay.querySelector("#b-time-unit").textContent = window.t("time_seconds");
    const sp = game.drone.speed || 1, ar = game.drone.armor || 1, wp = game.drone.weapon || 1;
    const pet = (typeof PETS_DB !== "undefined" && PETS_DB[game.activePetId]) || { icon: "cloud_cat" };
    const petUpgrade = typeof game.getPetUpgradeInfo === "function" ?
      game.getPetUpgradeInfo(game.activePetId) : { level: 1, bonusPercent: 0 };
    const petPowerMultiplier = 1 + petUpgrade.bonusPercent / 100;

    this.player = { x: Math.max(70, w * 0.16), y: h * 0.5, vy: 0, hp: 80 + ar * 30, maxHp: 80 + ar * 30, lift: 500 + sp * 45, dmg: 10 + wp * 6, rate: Math.max(0.32, 0.72 - sp * 0.025), icon: pet.icon };
    const enemyHp = lvl <= 20 ? 70 + lvl * 28 : 630 + (lvl - 20) * 12;
    const enemyDamage = lvl <= 10 ? 7 + lvl * 3.5 : Math.min(42 + (lvl - 10) * 0.4, 80);
    const enemyRate = Math.max(0.55, 1.15 - lvl * 0.03);
    this.enemy = {
      x: w - Math.max(70, w * 0.16),
      y: h * 0.5,
      phase: 0,
      hp: this.isBoss ? enemyHp * BOSS_POWER_MULTIPLIER : enemyHp,
      maxHp: this.isBoss ? enemyHp * BOSS_POWER_MULTIPLIER : enemyHp,
      dmg: this.isBoss ? enemyDamage * BOSS_POWER_MULTIPLIER : enemyDamage,
      rate: this.isFinalBoss ? Math.max(0.75, enemyRate / BOSS_POWER_MULTIPLIER) :
        this.isBoss ? Math.max(0.55, enemyRate / BOSS_POWER_MULTIPLIER) : enemyRate,
      icon: this.isFinalBoss ? "storm_eater" : this.isBoss ? "boss_dragon" : ENEMIES[(lvl - 1) % ENEMIES.length],
      flashAlpha: 0
    };

    const regularBattleTime = 15 + Math.floor((lvl - 1) / 20) * 2;
    this.time = this.isFinalBoss ? 40 : this.isBoss ? 20 : regularBattleTime;
    this.feedGot = 0; this.pressing = false;
    this.shots = []; this.clouds = []; this.foods = [];
    this.particles = [];
    this.trailAccumulator = 0;
    this.playerShootTimer = 0.2; this.enemyShootTimer = 0.6; this.tSpawn = 0.5;
    this.running = true; this.lastT = performance.now();
    this.elapsed = 0;
    this.finalStormCooldown = 3.5;
    this.finalStormAttack = null;
    this.shakeTime = 0;
    this.flashAlpha = 0;
    this.petBonuses = {
      damageMultiplier: 1,
      feedPointsMultiplier: 1,
      attackSpeed: 0,
      criticalChance: 0
    };
    window.SoundFX.resume();

    if (Object.prototype.hasOwnProperty.call(this.petBonuses, pet.bonusStat)) {
      this.petBonuses[pet.bonusStat] = pet.bonusValue * petPowerMultiplier;
    }
    this.player.dmg = Math.max(1, (10 + wp * 6) * this.petBonuses.damageMultiplier);
    const baseRate = Math.max(0.32, 0.72 - sp * 0.025);
    this.player.rate = baseRate / (1 + this.petBonuses.attackSpeed);
    this.player.critChance = Math.min(1, this.petBonuses.criticalChance);
    this.player.leadFactor = this.petBonuses.attackSpeed > 0 ? TURBO_OWL_LEAD_FACTOR : SHOT_LEAD_FACTOR;
    this.player.petLevel = petUpgrade.level;
    this._hud();
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    window.PokiBridge.gameplayStart();
  }

  close() {
    window.PokiBridge.gameplayStop();
    const showDefeatAd = this.pendingDefeatAd;
    this.pendingDefeatAd = false;
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.overlay.classList.add("hidden");
    this.overlay.style.display = "none";
    if (typeof window.refreshHangarUI === "function") window.refreshHangarUI();
    if (showDefeatAd && window.PokiBridge) {
      window.PokiBridge.showFullscreen(function () {});
    }
  }

  _loop(now) {
    if (!this.running) return;
    const dt = Math.min(0.05, (now - this.lastT) / 1000);
    this.lastT = now;
    this._update(dt);
    this._draw();
    if (this.running) this.rafId = requestAnimationFrame((t) => this._loop(t));
  }
  _update(dt) {
    const w = this.canvas.width, h = this.canvas.height;
    this.elapsed += dt;
    this.time -= dt;
    this._updateParticles(dt);
    this._updateBgClouds(dt, w);
    this.trailAccumulator += dt;
    if (this.trailAccumulator >= 0.05) {
      this.trailAccumulator = 0;
      this.particles.push({
        x: this.player.x - 34,
        y: this.player.y + 16 + (Math.random() - 0.5) * 8,
        vx: -55 - Math.random() * 35,
        vy: (Math.random() - 0.5) * 18,
        radius: 3 + Math.random() * 2,
        life: 0.34,
        maxLife: 0.34,
        color: Math.random() > 0.5 ? "#7dd3fc" : "#bae6fd",
        trail: true
      });
    }
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt);
    }
    if (this.enemy.flashAlpha > 0) {
      this.enemy.flashAlpha = Math.max(0, this.enemy.flashAlpha - dt / 0.12);
    }
    if (this.time <= 0) {
      this.time = 0;
      const playerWinsByTime = (this.player.hp / this.player.maxHp) >= (this.enemy.hp / this.enemy.maxHp);

      // Visually zero the losing side's HP.
      if (playerWinsByTime) {
        this.enemy.hp = 0;
      } else {
        this.player.hp = 0;
      }

      this._hud();
      this._end(playerWinsByTime, true);
      return;
    }

    this.player.vy += (this.pressing ? -this.player.lift * 2.1 : 460) * dt;
    this.player.vy = Math.max(-420, Math.min(420, this.player.vy));
    this.player.y = Math.max(85, Math.min(h - 65, this.player.y + this.player.vy * dt));

    const rageActive = this.isBoss && !this.isFinalBoss &&
      this.bossPatternLevel === 0 && this.enemy.hp < this.enemy.maxHp * 0.5;
    this.enemy.phase += dt * 2.2 * (rageActive ? 1.35 : 1);
    this.enemy.y = h * 0.5 + Math.sin(this.enemy.phase) * (h * 0.28);

    if (this.isFinalBoss) {
      if (this.finalStormAttack) {
        this.finalStormAttack.timer -= dt;
        if (this.finalStormAttack.phase === "warning" && this.finalStormAttack.timer <= 0) {
          this.finalStormAttack.phase = "strike";
          this.finalStormAttack.timer = 0.28;
          const playerLane = Math.min(2, Math.floor(this.player.y / (h / 3)));
          if (playerLane !== this.finalStormAttack.safeLane) {
            this.player.hp -= 25;
            this.shakeTime = 0.3;
            this.flashAlpha = 0.35;
            window.SoundFX.playThunder();
            if (this.player.hp <= 0) {
              this.player.hp = 0;
              this._hud();
              this._end(false);
              return;
            }
          }
        } else if (this.finalStormAttack.phase === "strike" && this.finalStormAttack.timer <= 0) {
          this.finalStormAttack = null;
          this.finalStormCooldown = 4.5;
          this.overlay.querySelector("#b-hint").textContent = window.t("final_boss_hint");
        }
      } else {
        this.finalStormCooldown -= dt;
        if (this.finalStormCooldown <= 0) {
          this.finalStormAttack = {
            safeLane: Math.floor(Math.random() * 3),
            phase: "warning",
            timer: 1.35
          };
          this.overlay.querySelector("#b-hint").textContent = window.t("final_boss_warning");
        }
      }
    }

    if (this.isBoss && !this.isFinalBoss) {
      if (this.bossPatternLevel === 5) {
        this.fanShotCooldown -= dt;
        if (this.fanShotCooldown <= 0) {
          this.fanShotCooldown = 3.2;
          [-18, 0, 18].forEach((angle) => {
            const radians = angle * Math.PI / 180;
            this.shots.push({
              p: false,
              x: this.enemy.x - 28,
              y: this.enemy.y,
              vx: -480 * Math.cos(radians),
              vy: -480 * Math.sin(radians),
              dmg: this.enemy.dmg,
              c: "#dc2626",
              critical: false
            });
          });
        }
      } else if (this.bossPatternLevel === 10) {
        this.stormWallCooldown -= dt;
        if (this.stormWallCooldown <= 0) {
          this.stormWallCooldown = 4;
          const freeLane = Math.floor(Math.random() * 3);
          for (let lane = 0; lane < 3; lane++) {
            this.clouds.push({
              x: w + 40,
              y: h / 6 + lane * h / 3,
              vx: -(220 + Math.random() * 40),
              safe: lane === freeLane,
              wall: true
            });
          }
        }
      }
    }

    if ((this.playerShootTimer -= dt) <= 0) {
      this.playerShootTimer = this.player.rate;
      window.SoundFX.playShoot();
      const x = this.player.x + 28;
      const vx = 620;
      const flightTime = (this.enemy.x - x) / vx;
      const predictedY = h * 0.5 + Math.sin(this.enemy.phase + flightTime * 2.2) * (h * 0.28);
      const targetY = this.enemy.y + (predictedY - this.enemy.y) * this.player.leadFactor;
      const critical = Math.random() < this.player.critChance;
      this.shots.push({
        p: true,
        x,
        y: this.player.y,
        vx,
        vy: (targetY - this.player.y) / flightTime,
        dmg: this.player.dmg * (critical ? CRITICAL_DAMAGE_MULTIPLIER : 1),
        c: critical ? "#f59e0b" : "#0284c7",
         critical: critical
      });
    }
    if ((this.enemyShootTimer -= dt) <= 0) {
      const rageActive = this.isBoss && !this.isFinalBoss &&
        this.bossPatternLevel === 0 && this.enemy.hp < this.enemy.maxHp * 0.5;
      this.enemyShootTimer = rageActive ? this.enemy.rate * 0.65 : this.enemy.rate;
      const x = this.enemy.x - 28;
      const vx = -480;
      const flightTime = (this.player.x - x) / vx;
      const predictedY = Math.max(85, Math.min(h - 65, this.player.y + this.player.vy * flightTime));
      const targetY = this.player.y + (predictedY - this.player.y) * SHOT_LEAD_FACTOR;
      this.shots.push({ p: false, x, y: this.enemy.y, vx, vy: (targetY - this.enemy.y) / flightTime, dmg: this.enemy.dmg, c: "#dc2626" });
    }
    if ((this.tSpawn -= dt) <= 0) {
      this.tSpawn = 1.15 + Math.random() * 0.3;
      const sy = 115 + Math.random() * Math.max(60, h - 210);
      const speedBase = Math.min(200 + this.game.level * 15, 500);
      const speedVar = 40 + Math.random() * 40;
      if (Math.random() < 0.58) this.clouds.push({ x: w + 40, y: sy, vx: -(speedBase + speedVar) });
      else this.foods.push({ x: w + 40, y: sy, vx: -230 - Math.random() * 30 });
    }

    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.p && Math.hypot(s.x - this.enemy.x, s.y - this.enemy.y) < 36) {
        this.enemy.hp -= s.dmg; this.shots.splice(i, 1);
        this.enemy.flashAlpha = 1;
        this.shakeTime = 0.25;
        this._spawnHitParticles(s.x, s.y, ["#fef08a", "#fbbf24", "#fb923c"]);
        window.SoundFX.playHit();
        if (s.critical) window.SoundFX.playCritical();
        if (this.enemy.hp <= 0) { this.enemy.hp = 0; this._hud(); this._end(true); return; }
      } else if (!s.p && Math.hypot(s.x - this.player.x, s.y - this.player.y) < 32) {
        this.player.hp -= s.dmg; this.shots.splice(i, 1);
        this.shakeTime = 0.25;
        this.flashAlpha = 0.35;
        this._spawnHitParticles(s.x, s.y, ["#bae6fd", "#7dd3fc", "#38bdf8"]);
        window.SoundFX.playHit();
        if (this.player.hp <= 0) { this.player.hp = 0; this._hud(); this._end(false); return; }
      } else if (s.x < -50 || s.x > w + 50) {
        this.shots.splice(i, 1);
      }
    }

    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i]; c.x += c.vx * dt;
      if (c.safe) {
        if (c.x < -60) this.clouds.splice(i, 1);
        continue;
      }
      if (Math.hypot(c.x - this.player.x, c.y - this.player.y) < 42) {
        this.player.hp -= 14; this.clouds.splice(i, 1);
        // Screen shake on cloud collision
        this.shakeTime = 0.25;
        this.flashAlpha = 0.35;
        this._spawnHitParticles(c.x, c.y, ["#bae6fd", "#67e8f9", "#38bdf8"]);
        window.SoundFX.playThunder();
        if (this.player.hp <= 0) { this.player.hp = 0; this._hud(); this._end(false); return; }
      } else if (c.x < -60) this.clouds.splice(i, 1);
    }

    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i]; f.x += f.vx * dt;
      if (Math.hypot(f.x - this.player.x, f.y - this.player.y) < 42) {
        this.feedGot += 2 + Math.floor(this.game.level * 0.5); window.SoundFX.playPickup(); this.foods.splice(i, 1);
      } else if (f.x < -60) this.foods.splice(i, 1);
    }
    this._hud();
  }

  _spawnHitParticles(x, y, colors) {
    for (let i = 0; i < 7; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 170;
      const life = 0.3;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3 + Math.random() * 3,
        life,
        maxLife: life,
        color: colors[Math.floor(Math.random() * colors.length)],
        trail: false
      });
    }
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.life -= dt;
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      if (!particle.trail) particle.vy += 90 * dt;
      particle.radius *= particle.trail ? 0.985 : 0.995;
    }
  }

  _updateBgClouds(dt, width) {
    this.bgClouds.forEach((cloud) => {
      cloud.x += cloud.vx * dt;
      if (cloud.x + cloud.size / 2 < 0) {
        cloud.x = width + cloud.size / 2 + Math.random() * 160;
      }
    });
  }

  _drawParticles(ctx) {
    this.particles.forEach((particle) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife) *
        (particle.trail ? 0.42 : 0.92);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, Math.max(1, particle.radius), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  _hud() {
    this.elTime.textContent = this.time.toFixed(1);
    this.elPHp.style.width = Math.max(0, (this.player.hp / this.player.maxHp) * 100) + "%";
    this.elEHp.style.width = Math.max(0, (this.enemy.hp / this.enemy.maxHp) * 100) + "%";
  }

  _draw() {
    const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (this.isFinalBoss) {
      g.addColorStop(0, "#0f172a"); g.addColorStop(0.55, "#312e81"); g.addColorStop(1, "#164e63");
    } else {
      g.addColorStop(0, "#0284c7"); g.addColorStop(0.6, "#38bdf8"); g.addColorStop(1, "#bae6fd");
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (this.isFinalBoss) {
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = "#67e8f9";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.72, h * 0.5, 95 + i * 34, 42 + i * 18,
          Math.sin(this.elapsed * 0.25 + i) * 0.2, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
    // Screen shake - apply translation that persists through all drawing
    const shakeX = this.shakeTime > 0 ? (Math.random() - 0.5) * this.shakeTime * 18 : 0;
    const shakeY = this.shakeTime > 0 ? (Math.random() - 0.5) * this.shakeTime * 18 : 0;

    // Flash overlay (draw first, before shake transforms)
    if (this.flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(239, 68, 68, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Apply shake translation - will affect ALL subsequent drawing
    if (this.shakeTime > 0) {
      ctx.save();
      ctx.translate(shakeX, shakeY);
    }

    this.bgClouds.forEach((cloud) => {
      ctx.save();
      ctx.globalAlpha = cloud.alpha;
      window.GameSprites.drawOnCanvas(ctx, "cloud_bg", cloud.x, cloud.y, cloud.size);
      ctx.restore();
    });

    this.foods.forEach((f) => window.GameSprites.drawOnCanvas(ctx, "meat", f.x, f.y, 30));
    this.clouds.forEach((c) => {
      if (!c.safe) window.GameSprites.drawOnCanvas(ctx, "storm_cloud", c.x, c.y, 50);
    });
    this._drawFinalStormAttack(ctx, w, h);
    this._drawParticles(ctx);

    this.shots.forEach((s) => {
      const sprite = s.critical ? "bullet_crit" : s.p ? "bullet_player" : "bullet_enemy";
      window.GameSprites.drawOnCanvas(ctx, sprite, s.x, s.y, s.critical ? 20 : 16);
    });

    const tilt = Math.max(-0.35, Math.min(0.35, this.player.vy / 900));
    ctx.save();
    ctx.translate(this.player.x, this.player.y + 14);
    ctx.rotate(tilt);
    window.GameSprites.drawOnCanvas(ctx, "ufo_player", 0, 0, 60);
    ctx.restore();

    if (!this.isFinalBoss) window.GameSprites.drawOnCanvas(ctx, "ufo_enemy", this.enemy.x, this.enemy.y + 14, 60);
    if (this.isBoss && !this.isFinalBoss) {
      ctx.beginPath();
      ctx.arc(this.enemy.x, this.enemy.y + 4, 39, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.9)";
      ctx.lineWidth = 5;
      ctx.stroke();

      const rageActive = this.bossPatternLevel === 0 && this.enemy.hp < this.enemy.maxHp * 0.5;
      if (rageActive) {
        ctx.save();
        ctx.globalAlpha = 0.55 + Math.sin(this.elapsed * 5) * 0.18;
        ctx.beginPath();
        ctx.arc(this.enemy.x, this.enemy.y + 4, 48 + Math.sin(this.elapsed * 6) * 5, 0, Math.PI * 2);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 8;
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 20;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.save();
    ctx.translate(this.player.x, this.player.y - 20);
    ctx.rotate(tilt);
    window.GameSprites.drawOnCanvas(ctx, this.player.icon, 0, 0, 30);
    ctx.restore();
    if (this.isFinalBoss) {
      this._drawFinalBoss(ctx);
    } else {
      const enemySize = this.isBoss ? 80 : 50;
      const enemyScale = this.enemy.flashAlpha > 0 ? 1.12 : 1;
      window.GameSprites.drawOnCanvas(ctx, this.enemy.icon, this.enemy.x, this.enemy.y - 12,
        enemySize * enemyScale);
    }
    if (this.shakeTime > 0) ctx.restore();
  }

  _drawFinalBoss(ctx) {
    ctx.save();
    ctx.translate(this.enemy.x, this.enemy.y - 12);
    const pulse = 1 + Math.sin(this.elapsed * 3) * 0.04;
    const hitScale = this.enemy.flashAlpha > 0 ? 1.12 : 1;
    ctx.scale(pulse * hitScale, pulse * hitScale);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(this.elapsed * (i % 2 === 0 ? 0.55 : -0.4) + i * 2.1);
      ctx.beginPath();
      ctx.ellipse(0, 0, 48 + i * 8, 29 + i * 5, 0, 0.3, Math.PI * 1.8);
      ctx.strokeStyle = i === 1 ? "#67e8f9" : "#c4b5fd";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }
    ctx.shadowColor = "#67e8f9";
    ctx.shadowBlur = 20;
    window.GameSprites.drawOnCanvas(ctx, "storm_eater", 0, 0, 110);
    ctx.restore();
  }

  _drawFinalStormAttack(ctx, width, height) {
    const attack = this.finalStormAttack;
    if (!this.isFinalBoss || !attack) return;

    const laneHeight = height / 3;
    const isStrike = attack.phase === "strike";
    for (let lane = 0; lane < 3; lane++) {
      const top = lane * laneHeight;
      const safe = lane === attack.safeLane;
      ctx.fillStyle = safe ? "rgba(34, 211, 238, 0.22)" :
        "rgba(248, 113, 113, " + (isStrike ? "0.3" : "0.1") + ")";
      ctx.fillRect(0, top, width, laneHeight);
      ctx.strokeStyle = safe ? "#67e8f9" : "rgba(252, 165, 165, 0.7)";
      ctx.lineWidth = safe ? 4 : 2;
      ctx.strokeRect(2, top + 2, width - 4, laneHeight - 4);

      if (isStrike && !safe) {
        ctx.beginPath();
        ctx.moveTo(0, top + laneHeight * 0.5);
        for (let x = 0; x <= width; x += 45) {
          ctx.lineTo(x, top + laneHeight * (0.25 + Math.random() * 0.5));
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
  }

  _end(win, isTimeout = false) {
    window.PokiBridge.gameplayStop();
    this.running = false;
    this.elRes.classList.remove("hidden");
    const elIco = this.overlay.querySelector("#b-r-ico");
    const elTitle = this.overlay.querySelector("#b-r-title");
    const elRew = this.overlay.querySelector("#b-r-rew");
    const elPet = this.overlay.querySelector("#b-r-pet");
    elPet.classList.add("hidden");

    const base = 12 + this.game.level * 6;
    let reward = 0;

    if (win) {
      this.game.consecutiveLosses = 0;
      window.SoundFX.playWin();
      reward = Math.floor((base + this.feedGot) * this.petBonuses.feedPointsMultiplier);
      this.game.feedPoints += reward;
      if (this.isFinalBoss) {
        this.game.level = FINAL_BOSS_LEVEL;
        this.game.campaignCompleted = true;
      } else {
        this.game.level = Math.min(FINAL_BOSS_LEVEL, this.game.level + 1);
      }
      const unlocked = this.game.unlockRandomPet();
      if (unlocked) {
         if (unlocked.isNewPet) {
          window.SoundFX.playNewPet();
        } else if (unlocked.leveledUp) {
          window.SoundFX.playLevelUp();
        } else if (unlocked.rarity === "legendary") {
          window.SoundFX.playLegendary();
        } else {
          window.SoundFX.playDuplicate();
        }
        elPet.classList.remove("hidden");
        const pet = PETS_DB[unlocked.id];
        const title = unlocked.isNewPet ? window.t("newPet") :
          unlocked.leveledUp ? window.t("pet_level_up") : unlocked.maxed ? window.t("pet_max_level") : window.t("pet_duplicate");
        const rarityName = window.t(unlocked.rarityNameKey);
        const levelText = window.t("pet_level").replace("{level}", unlocked.level);
        const powerText = window.t("pet_power_bonus").replace("{percent}", unlocked.bonusPercent);
        const progressText = unlocked.maxed ? window.t("pet_max_level") :
          window.t("pet_duplicate_progress").replace("{count}", unlocked.duplicateCount)
            .replace("{required}", unlocked.duplicatesRequired);
        const guaranteedText = unlocked.guaranteed ? "\n" + window.t("pity_reward") : "";
        elPet.style.borderColor = unlocked.rarityColor;
        elPet.style.color = unlocked.rarityColor;
        elPet.style.backgroundColor = unlocked.rarityColor + "22";
        elPet.innerHTML = window.GameSprites.getSVG(pet ? pet.id : "cloud_cat", "svg-icon-large") +
          '<span class="res-pet-text"></span>';
        elPet.querySelector(".res-pet-text").textContent = [
          title,
          window.t(unlocked.nameKey),
          rarityName + " · " + levelText + " · " + powerText,
          progressText
        ].join("\n") + guaranteedText;
      }
      elIco.innerHTML = window.GameSprites.getSVG("trophy");
      elTitle.textContent = isTimeout ? window.t("victory_by_time") :
        this.isFinalBoss ? window.t("campaign_victory") :
        this.isBoss ? window.t("bossDefeated") : window.t("victory");
    } else {
      this.game.consecutiveLosses = (this.game.consecutiveLosses || 0) + 1;
      this.pendingDefeatAd = this.game.consecutiveLosses % 2 === 0;
      window.SoundFX.playLose();
      const minLossReward = 3 + Math.floor(this.game.level * 1.5);
      reward = Math.max(minLossReward, Math.floor((this.feedGot / 2) * this.petBonuses.feedPointsMultiplier));
      this.game.feedPoints += reward;
      elIco.innerHTML = window.GameSprites.getSVG("explosion");
      elTitle.textContent = isTimeout ? window.t("defeat_by_time") : window.t("defeat");
    }

    elRew.innerHTML = window.t("reward") + ": +" + reward + " " + window.GameSprites.getSVG("meat");
    // ×2 reward button
    this._x2TotalReward = reward;
    var previousX2Btn = this.overlay.querySelector("#b-r-x2-btn");
    if (previousX2Btn) previousX2Btn.remove();
    if (reward > 0) {
      var x2Btn = document.createElement("button");
      x2Btn.type = "button";
      x2Btn.className = "btn-x2";
      x2Btn.id = "b-r-x2-btn";
      x2Btn.addEventListener("click", () => this._onX2RewardClick());
      var x2Text = window.t("x2_ad_reward").replace("{total}", reward);
      x2Btn.innerHTML = window.GameSprites.getSVG("meat") + " " + x2Text;
      var continueBtn = this.overlay.querySelector("#b-r-btn");
      this.elRes.insertBefore(x2Btn, continueBtn);
    }
    this.game.save();
    if (typeof window.refreshHangarUI === "function") window.refreshHangarUI();
  }

  _onX2RewardClick() {
    var btn = this.overlay.querySelector("#b-r-x2-btn");
    if (!btn || btn.disabled) return;
    btn.disabled = true;

    var total = this._x2TotalReward;
    if (total <= 0) {
      btn.remove();
      return;
    }

    window.PokiBridge.showRewarded(
      function() {
        this.game.feedPoints += total;
        this.game.save();
        if (typeof window.refreshHangarUI === "function") window.refreshHangarUI();

        var elRew = this.overlay.querySelector("#b-r-rew");
        if (elRew) {
          elRew.innerHTML = window.t("reward") + ": ×2! +" + (total * 2) + " " +
            window.GameSprites.getSVG("meat");
        }

        if (window.SoundFX) {
          window.SoundFX.playUpgrade();
        }

        btn.remove();
      }.bind(this),
      function() {
        if (btn.isConnected) btn.remove();
      }
    );
  }
}

window.SkyBattle = new SkyBattle();
console.log("SkyBattle ready:", !!window.SkyBattle);