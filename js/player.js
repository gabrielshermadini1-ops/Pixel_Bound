Game.Player = class {
  constructor(world) {
    this.world = world; this.cfg = Game.Config.PLAYER; this.w = this.cfg.W; this.h = this.cfg.H;
    this.maxHealth = this.cfg.MAX_HP; this.health = this.maxHealth; this.hurt = 0; this.invuln = 0; this.lavaT = 0; this.poison = 0; this.poisonT = 0;
    this.stepOff = 0; this.landT = 0; this.phase = 0; this.dustT = 0; this.bubT = 0; this.swing = -1; this.held = null; this.dx = 0; this.dy = 0;
    this.maxHunger = 100; this.hunger = 100; this.regenT = 0; this.starveT = 0; this.atk = null; this.eatT = 0; this.eatIcon = null; this.eatCol = '#d8a060';
    this.respawn();
  }
  respawn() { this.teleport(0); }
  teleport(tx) {
    const p = this.world.spawnPoint(tx, this.w, this.h);
    this.x = p.x; this.y = p.y; this.px = this.x; this.py = this.y; this.vx = 0; this.vy = 0;
    this.air = 15; this.drownT = 0; this.onGround = false; this.facing = 1; this.coyote = 0; this.buffer = 0; this.animT = 0; this.state = 'idle'; this.stepOff = 0; this.landT = 0;
    this.peakY = this.y; this.safe = true;      // no fall damage on the first landing after a spawn or teleport
  }
  damage(n, fromX, force, cause) {
    if (this.dead || (this.invuln > 0 && !force)) return;
    if (!force && !cause) { n *= Game.diff.dmg * (1 - (this.inv?.defense() || 0)); if (n <= 0) return; }
    this.cause = cause || (force ? 'You burned in lava' : 'You were slain');
    this.health = Math.max(0, this.health - n); this.hurt = .4;
    if (!force && Game.dmg) Game.dmg.add(this.x + this.w / 2, this.y, '-' + Math.round(n), { color: '#ff5a5a', big: n >= 15 });
    if (!force) { this.invuln = .8; if (Game.shake) Game.shake(1.8, .15);
      if (fromX !== undefined) { this.vx = (this.x + this.w / 2 < fromX ? -1 : 1) * 130; this.vy = -160; this.onGround = false; } }
  }
  heal(n) {
    if (this.dead) return;
    const before = this.health; this.health = Math.min(this.maxHealth, this.health + n);
    if (Game.dmg && this.health > before) Game.dmg.add(this.x + this.w / 2, this.y, '+' + Math.round(this.health - before), { color: '#7aff7a' });
    if (Game.parts && this.health > before) for (let i = 0; i < 6; i++) Game.parts.emit({ x: this.x + Math.random() * this.w, y: this.y + this.h * .7, vy: -26, life: .7, size: 1, color: '#b6ff9a', glow: true });
  }
  canEat(it) { return this.hunger < this.maxHunger - 1 || !!(it.cure && this.poison > 0); }
  eat(it) {
    this.hunger = Math.min(this.maxHunger, this.hunger + (it.hunger || 0)); if (it.heal) this.heal(it.heal);
    if (it.cure) this.poison = 0;
    if (it.risk && Math.random() < it.risk) this.poison = Math.min(12, this.poison + 6);      // raw food can make you sick
    this.eatT = .5; this.eatIcon = it.icon; this.eatCol = it.crumb || '#d8a060';
  }
  groundColor() { const T = Game.Config.TILE; return Game.Blocks.color(this.world.tileAt(Math.floor((this.x + this.w / 2) / T), Math.floor((this.y + this.h + 1) / T))); }
  overlapsSolid(x, y) {
    const T = Game.Config.TILE, W = this.world;
    for (let ty = Math.floor(y / T), y1 = Math.floor((y + this.h - 1e-4) / T); ty <= y1; ty++)
      for (let tx = Math.floor(x / T), x1 = Math.floor((x + this.w - 1e-4) / T); tx <= x1; tx++) if (W.isSolid(tx, ty)) return true;
    return false;
  }
  tryStep() {      // auto step-up: walk smoothly over one-block ledges (needs headroom)
    for (let s = 1; s <= Game.Config.TILE; s++) if (!this.overlapsSolid(this.x, this.y - s)) { this.y -= s; this.stepOff += s; return true; }
    return false;
  }
  update(dt, input) {
    this.px = this.x; this.py = this.y;
    const C = this.cfg, T = Game.Config.TILE, B = Game.B, P = Game.parts;
    const mid = this.world.tileAt(Math.floor((this.x + this.w / 2) / T), Math.floor((this.y + this.h / 2) / T));
    const wet = mid === B.WATER || mid === B.LAVA, speed = C.SPEED * (wet ? .6 : 1) * (this.hunger <= 25 ? .9 : 1);
    const dir = (input.isDown('KeyD', 'ArrowRight') ? 1 : 0) - (input.isDown('KeyA', 'ArrowLeft') ? 1 : 0);
    const air = this.onGround ? 1 : C.AIR_CONTROL, fx = this.x + this.w / 2, fy = this.y + this.h;
    this.dustT -= dt;
    if (dir) {
      const turn = Math.sign(this.vx) === -dir ? 2 : 1;
      if (turn === 2 && this.onGround && Math.abs(this.vx) > 55 && P && this.dustT <= 0) { P.dust(fx, fy, -Math.sign(this.vx), 3, this.groundColor()); this.dustT = .1; }   // skid
      this.vx = Game.Util.clamp(this.vx + dir * C.ACCEL * air * turn * dt, -speed, speed); this.facing = dir;
    } else {
      const f = C.FRICTION * (this.onGround ? 1 : .3) * dt;
      this.vx = Math.abs(this.vx) <= f ? 0 : this.vx - Math.sign(this.vx) * f;
    }
    this.vx = Game.Util.clamp(this.vx, -speed, speed);
    if (this.onGround && this.state === 'walk' && Math.abs(this.vx) > 70 && P && this.dustT <= 0) { P.dust(fx, fy, Math.sign(this.vx), 1, this.groundColor()); this.dustT = .11; }   // run dust
    this.coyote = this.onGround ? C.COYOTE : this.coyote - dt;
    this.buffer = input.wasPressed('Space', 'KeyW', 'ArrowUp') ? C.BUFFER : this.buffer - dt;
    if (this.buffer > 0 && this.coyote > 0) {
      this.vy = -C.JUMP; this.buffer = 0; this.coyote = 0; this.onGround = false;
      if (P) P.dust(fx, fy, 0, 4, this.groundColor());
    }
    const held = input.isDown('Space', 'KeyW', 'ArrowUp');
    if (wet) { this.vy += C.GRAVITY * .35 * dt; if (held) this.vy = Math.max(this.vy - 1100 * dt, -110); this.vy = Math.min(this.vy, 90); }
    else this.vy = Math.min(this.vy + C.GRAVITY * (this.vy < 0 && !held ? 2.2 : 1) * dt, C.MAX_FALL);

    const wasGround = this.onGround;
    this.x += this.vx * dt; this.collide('x', wasGround);
    this.onGround = false; const fallV = this.vy; this.y += this.vy * dt; this.collide('y');
    if (this.onGround && !wasGround && fallV > 140) {      // landing: squash + dust (+ thud for big falls)
      this.landT = .14; if (P) P.dust(this.x + this.w / 2, this.y + this.h, 0, Math.min(9, fallV / 50 | 0), this.groundColor());
      if (fallV > 380 && Game.shake) Game.shake(1.5, .12);
    }
    // fall damage: the first 4 blocks are free (a jump is about 3), then 7 HP per block. Water and lava break a fall.
    if (this.onGround) {
      const blocks = (this.y - this.peakY) / T;
      if (!wasGround && !this.safe && !wet && blocks > 4.5) this.damage(Math.round((blocks - 4) * 7), undefined, false, 'You fell from too high');
      this.safe = false; this.peakY = this.y;
    } else this.peakY = wet ? this.y : Math.min(this.peakY, this.y);
    this.landT = Math.max(0, this.landT - dt); this.stepOff = Math.max(0, this.stepOff - 120 * dt);

    if (this.y > this.world.h * T + 64) this.respawn();
    // drowning: 15s of air while your head is under water, then 8 HP each second. Air refills quickly above water.
    if (this.world.tileAt(Math.floor((this.x + this.w / 2) / T), Math.floor((this.y + 3) / T)) === B.WATER) {
      this.air = Math.max(0, this.air - dt);
      if (P && Math.random() < dt * 3) P.emit({ x: this.x + this.w / 2 + this.facing * 3, y: this.y + 3, vy: -30, life: .6, size: 1, color: '#d8f0ff' });
      if (this.air <= 0 && (this.drownT += dt) >= 1) { this.drownT = 0; this.damage(8, undefined, false, 'You drowned'); }
    } else { this.air = Math.min(15, this.air + dt * 6); this.drownT = 0; }
    if (mid === B.LAVA) { this.lavaT += dt; if (this.lavaT > .25) { this.lavaT = 0; this.damage(5, undefined, true); } }
    if (this.poison > 0) {      // poison ticks 2 HP/s but never kills
      this.poison -= dt; this.poisonT += dt; this.bubT -= dt;
      if (P && this.bubT <= 0) { this.bubT = .3; P.emit({ x: this.x + Math.random() * this.w, y: this.y + 3, vy: -18, g: -6, life: .8, size: 2, color: '#7aff7a', shrink: true }); }
      if (this.poisonT >= 1) { this.poisonT = 0; if (this.health > 1) { this.health = Math.max(1, this.health - 2); this.hurt = .2; if (Game.dmg) Game.dmg.add(this.x + this.w / 2, this.y, '-2', { color: '#8aff5a' }); } }
    }
    if (this.health <= 0) return;      // death is handled by menu.js
    if (this.hurt > 0) this.hurt -= dt;
    if (this.invuln > 0) this.invuln -= dt;

    // hunger: drains faster with activity; well-fed = health regen; starving hurts (but never below 10 HP)
    const act = this.swing >= 0 || this.atk, moving = this.onGround && Math.abs(this.vx) > 60;
    this.hunger = Math.max(0, this.hunger - .13 * (act ? 2.2 : moving ? 1.8 : !this.onGround ? 1.4 : 1) * (this.poison > 0 ? 1.6 : 1) * (wet ? 1.3 : 1) * Game.diff.hunger * dt);
    if (this.hunger >= 70 && this.health < this.maxHealth && !(this.poison > 0)) {
      this.regenT += dt; if (this.regenT >= (this.hunger >= 90 ? 1.8 : 2.8)) { this.regenT = 0; this.health = Math.min(this.maxHealth, this.health + 1); }
    } else this.regenT = 0;
    if (this.hunger <= 0) { this.starveT += dt; if (this.starveT >= 2.2) { this.starveT = 0; if (this.health > Game.diff.starve) { this.health -= 1; this.hurt = .2; if (Game.dmg) Game.dmg.add(this.x + this.w / 2, this.y, '-1', { color: '#ffb060' }); } } } else this.starveT = 0;
    if (this.atk) { this.atk.t += dt / this.atk.dur; if (this.atk.t >= 1) this.atk = null; }
    if (this.eatT > 0) { const before = this.eatT; this.eatT -= dt;
      if (P && Math.floor(before * 12) !== Math.floor(this.eatT * 12)) P.emit({ x: this.x + this.w / 2 + this.facing * 3, y: this.y + 5, vx: this.facing * 12 + (Math.random() - .5) * 30, vy: -20, g: 160, life: .4, size: 1, color: this.eatCol }); }
    this.state = !this.onGround ? 'air' : Math.abs(this.vx) > 8 ? 'walk' : 'idle';
    if (this.state === 'walk') this.phase += dt * Math.abs(this.vx) * .14;      // stride speed follows ground speed
    this.animT += dt;
  }
  collide(axis, canStep) {
    const T = Game.Config.TILE, W = this.world;
    const x0 = Math.floor(this.x / T), x1 = Math.floor((this.x + this.w - 1e-4) / T);
    const y0 = Math.floor(this.y / T), y1 = Math.floor((this.y + this.h - 1e-4) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (!W.isSolid(tx, ty)) continue;
      if (axis === 'x') {
        if (canStep && this.vy >= -5 && this.tryStep()) return;
        if (this.vx > 0) this.x = tx * T - this.w; else if (this.vx < 0) this.x = (tx + 1) * T;
        this.vx = 0;
      } else {
        if (this.vy > 0) { this.y = ty * T - this.h; this.onGround = true; } else if (this.vy < 0) this.y = (ty + 1) * T;
        this.vy = 0;
      }
    }
  }
  draw(ctx, cam, alpha = 1) {
    const f = this.facing, ix = this.px + (this.x - this.px) * alpha, iy = this.py + (this.y - this.py) * alpha + this.stepOff;
    this.dx = ix; this.dy = iy;
    if (this.hurt > 0 && this.hurt < .3 && Math.floor(this.hurt * 20) % 2) return;
    const at = this.atk, FL = this.hurt > .32, sy = Math.round(iy) - 2 - cam.ry;
    const lunge = at ? Math.round(Math.sin(Math.min(1, at.t) * Math.PI) * (at.style === 'stab' ? 3 : at.style === 'punch' ? 2 : 1.5)) : 0;      // body steps into the attack
    const sx = Math.round(ix) - 1 - cam.rx + f * lunge;
    const r = (x, y, w, h, c) => { ctx.fillStyle = FL ? '#fff' : c; ctx.fillRect(sx + (f > 0 ? x : 12 - x - w), sy + y, w, h); };
    const walk = this.state === 'walk', air = this.state === 'air', s = Math.sin(this.phase), c = Math.cos(this.phase);
    const rising = air && this.vy < -40, falling = air && this.vy > 40;
    let bob = 0, aX = 3, bX = 6, aLift = 0, bLift = 0, arm = 0, lean = 0;
    if (this.landT > 0) bob = 2;                                   // landing squash
    else if (walk) {                                               // smooth 2-leg stride
      aX = 3 + Math.round(s * 2.4); bX = 6 - Math.round(s * 2.4); aLift = c > .35 ? 1 : 0; bLift = c < -.35 ? 1 : 0;
      bob = Math.abs(s) > .72 ? 1 : 0; arm = Math.round(s * 2); lean = Math.abs(this.vx) > 60 ? 1 : 0;
    } else if (rising) { aX = 3; bX = 7; aLift = 2; bLift = 1; }
    else if (falling) { aX = 2; bX = 7; }
    else if (!air) bob = Math.floor(this.animT * 1.8) % 2;          // idle breathing
    if (at && at.t > .25 && at.t < .75) lean = 1;
    const blink = !air && this.animT % 3.4 < .12;
    const [helm, chest, legs, boots] = [0, 1, 2, 3].map(i => this.inv?.wearing(i));
    const SK = '#f2c29b', SKD = '#d99a73', HR = '#4a2c1a', SH = chest?.col || '#3f7fd0', SHD = chest?.col || '#2c5ea3', PT = legs?.col || '#3b3f66', SO = boots?.col || '#1f1826';
    const legY = 12 + bob, legH = 4 - bob;
    // back arm
    if (air) { r(1, 3 + bob, 2, 4, SHD); r(1, 2 + bob, 2, 1, SKD); } else { r(2 - arm, 7 + bob, 2, 5, SHD); r(2 - arm, 12 + bob, 2, 1, SKD); }
    // back leg, body, front leg
    r(aX, legY, 3, Math.max(1, legH - aLift), PT); r(aX, 15 - aLift, 3, 1, SO);
    r(3, 7 + bob, 6, 5, SH); r(3, 11 + bob, 6, 1, SHD); r(3, 7 + bob, 6, 1, chest?.hl || '#5b9be6');
    r(bX, legY, 3, Math.max(1, legH - bLift), PT); r(bX, 15 - bLift, 3, 1, SO);
    // head (leans into the run)
    r(3 + lean, 2 + bob, 6, 5, SK); r(3 + lean, 6 + bob, 6, 1, SKD);
    r(3 + lean, bob, 6, 2, HR); r(2 + lean, 1 + bob, 2, 4, HR); r(8 + lean, 1 + bob, 1, 1, HR);
    if (helm) { r(2 + lean, bob - 1, 8, 3, helm.col); r(2 + lean, bob + 2, 2, 3, helm.col); r(3 + lean, bob - 1, 6, 1, helm.hl); }
    if (blink) r(7 + lean, 4 + bob, 1, 1, SKD); else r(7 + lean, 3 + bob, 1, 2, '#1a1020');
    // front arm + held item. Poses: attack styles (slash1 / slash2 / stab / chop / punch), mining swing, eating, rest.
    const L = (a, b, u) => a + (b - a) * u, ease = u => u * u * (3 - 2 * u), chop = t => t < .5 ? [L(10, 12, t * 2), L(3, 8, t * 2), L(-1.15, -.15, t * 2)] : [L(12, 10, t * 2 - 1), L(8, 12, t * 2 - 1), L(-.15, .9, t * 2 - 1)];
    let hx, hy, ang, show = true;
    if (this.eatT > 0) { hx = 9; hy = 5 + bob + (Math.floor(this.eatT * 16) % 2); ang = -.3; }
    else if (at) {
      const t = at.t, u = ease(Math.min(1, t * 1.15));
      if (at.style === 'slash1') { hx = L(7, 11, u); hy = L(1.5, 12, u); ang = L(-1.7, 1.0, u); }                  // overhead cut, down and across
      else if (at.style === 'slash2') { hx = L(10, 11.5, u); hy = L(12.5, 2, u); ang = L(1.0, -1.2, u); }         // backhand rising cut
      else if (at.style === 'stab') { if (t < .35) { hx = L(8.5, 6, t / .35); hy = 8 + bob; } else { hx = L(6, 13.5, ease(Math.min(1, (t - .35) / .25))); hy = 8.5 + bob; } ang = t < .35 ? .6 : .785; }   // draw back, thrust
      else if (at.style === 'chop') [hx, hy, ang] = chop(t);
      else { hx = t < .3 ? L(8.5, 6.5, t / .3) : L(6.5, 13, ease(Math.min(1, (t - .3) / .3))); hy = 8 + bob; ang = 0; show = false; }   // punch
    }
    else if (this.swing >= 0) [hx, hy, ang] = chop(this.swing);
    else if (air) { hx = 10; hy = 3 + bob; ang = -.4; }
    else { hx = 9 + arm; hy = 12 + bob; ang = .5; }
    const sh = 8 + bob;                                              // arm = short chain from the shoulder to the hand
    for (let k = 0; k <= 4; k++) r(Math.round(L(9, hx, k / 4)) - 1, Math.round(L(sh, hy, k / 4)) - 1, 2, 2, k === 4 ? SK : SH);
    const icon = this.eatT > 0 ? this.eatIcon : this.held && show ? this.held.icon : null, tool = this.eatT <= 0 && this.held && this.held.tool;
    if (icon) {
      ctx.save(); ctx.translate(sx + (f > 0 ? hx : 12 - hx), sy + hy); ctx.scale(f, 1); ctx.rotate(ang);
      if (tool) ctx.drawImage(icon, -2, -9, 11, 11); else ctx.drawImage(icon, -3, -4, 7, 7);
      ctx.restore();
    }
  }
};
