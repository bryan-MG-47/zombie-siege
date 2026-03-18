var ZGame = ZGame || {};

ZGame.CharacterDefs = {
    soldier: { name: 'Soldier', color: '#4a7c3f', hp: 120, speed: 190, special: 'reload', specialVal: 0.8, grenades: 3, desc: '+20% reload speed' },
    scout:   { name: 'Scout',   color: '#3a6cb4', hp: 80,  speed: 250, special: 'speed',  specialVal: 1.5, grenades: 3, desc: '+50% move speed' },
    heavy:   { name: 'Heavy',   color: '#8b4532', hp: 160, speed: 150, special: 'grenade', specialVal: 1.3, grenades: 5, desc: '+30% grenade capacity' },
    medic:   { name: 'Medic',   color: '#e8e8e8', hp: 100, speed: 200, special: 'regen',  specialVal: 3,   grenades: 3, desc: '3x health regen' }
};

ZGame.CharacterKeys = ['soldier', 'scout', 'heavy', 'medic'];

ZGame.Player = function(charType) {
    var def = ZGame.CharacterDefs[charType] || ZGame.CharacterDefs.soldier;
    this.charType = charType;
    this.charDef = def;

    ZGame.Entity.call(this, 0, 0, 14);

    this.maxHp = def.hp;
    this.hp = def.hp;
    this.speed = def.speed;
    this.alive = true;

    // Weapons
    this.weapons = ['pistol'];
    this.currentWeapon = 0;
    this.ammo = {};
    this.ammo.pistol = ZGame.WeaponDefs.pistol.magSize;
    this.fireTimer = 0;
    this.reloading = false;
    this.reloadTimer = 0;

    // Grenades
    this.grenades = def.grenades;
    this.maxGrenades = def.grenades;
    this.grenadeTimer = 0;

    // Combat
    this.iFrames = 0;
    this.knockbackX = 0;
    this.knockbackY = 0;
    this.regenTimer = 0;
    this.regenRate = def.special === 'regen' ? 5 * def.specialVal : 5;

    // Score/XP
    this.score = 0;
    this.xp = 0;
    this.level = 1;
    this.xpToNext = 100;
    this.kills = 0;
    this.killsNoDamage = 0;
    this.damageTaken = false;

    // Buffs (timed powerups)
    this.buffs = {}; // { type: remainingTime }

    // Visual
    this.muzzleFlashTimer = 0;
};

ZGame.Player.prototype = Object.create(ZGame.Entity.prototype);
ZGame.Player.prototype.constructor = ZGame.Player;

ZGame.Player.prototype.update = function(dt, worldW, worldH, obstacles) {
    if (!this.alive) return;

    this.frame++;

    // Movement
    var mx = 0, my = 0;
    if (ZGame.Input.isDown('KeyW') || ZGame.Input.isDown('ArrowUp')) my = -1;
    if (ZGame.Input.isDown('KeyS') || ZGame.Input.isDown('ArrowDown')) my = 1;
    if (ZGame.Input.isDown('KeyA') || ZGame.Input.isDown('ArrowLeft')) mx = -1;
    if (ZGame.Input.isDown('KeyD') || ZGame.Input.isDown('ArrowRight')) mx = 1;

    if (mx !== 0 || my !== 0) {
        var norm = ZGame.Utils.normalize(mx, my);
        var spd = this.speed * (this.hasBuff('speed') ? 1.6 : 1);
        this.vx = norm.x * spd;
        this.vy = norm.y * spd;
    } else {
        this.vx = 0;
        this.vy = 0;
    }

    // Add knockback
    this.x += (this.vx + this.knockbackX) * dt;
    this.y += (this.vy + this.knockbackY) * dt;
    this.knockbackX *= 0.9;
    this.knockbackY *= 0.9;

    // Obstacle collision
    if (obstacles) {
        for (var i = 0; i < obstacles.length; i++) {
            var ob = obstacles[i];
            if (this.collidesWithRect(ob.x, ob.y, ob.w, ob.h)) {
                this.resolveRectCollision(ob.x, ob.y, ob.w, ob.h);
            }
        }
    }

    this.clampToWorld(worldW, worldH);

    // Aim at mouse
    var world = ZGame.Camera.screenToWorld(ZGame.Input.mouse.x, ZGame.Input.mouse.y);
    this.angle = ZGame.Utils.angle(this.x, this.y, world.x, world.y);

    // I-frames
    if (this.iFrames > 0) this.iFrames -= dt;

    // Regen
    this.regenTimer += dt;
    if (this.regenTimer >= 1) {
        this.regenTimer = 0;
        if (this.hp < this.maxHp) {
            this.hp = Math.min(this.hp + this.regenRate, this.maxHp);
        }
    }

    // Update buffs
    for (var bk in this.buffs) {
        if (this.buffs.hasOwnProperty(bk)) {
            this.buffs[bk] -= dt;
            if (this.buffs[bk] <= 0) delete this.buffs[bk];
        }
    }

    // Weapon handling
    this.fireTimer -= dt * 1000;
    this.muzzleFlashTimer -= dt;

    // Reload
    if (this.reloading) {
        this.reloadTimer -= dt * 1000;
        if (this.reloadTimer <= 0) {
            this.reloading = false;
            var wDef = this.getWeaponDef();
            this.ammo[wDef.type] = wDef.magSize;
        }
    }

    // Auto-reload on empty
    var wDef = this.getWeaponDef();
    if (this.ammo[wDef.type] <= 0 && !this.reloading) {
        this.startReload();
    }

    // Shooting
    if (this.canShoot()) {
        if (wDef.auto ? ZGame.Input.mouse.down : ZGame.Input.mouse.clicked) {
            this.shoot();
        }
    }

    // Weapon switch (1-5)
    for (var k = 0; k < 5; k++) {
        if (ZGame.Input.wasPressed('Digit' + (k + 1))) {
            if (k < this.weapons.length) {
                this.switchWeapon(k);
            }
        }
    }

    // Reload key
    if (ZGame.Input.wasPressed('KeyR') && !this.reloading) {
        this.startReload();
    }

    // Grenade
    if (ZGame.Input.wasPressed('KeyG')) {
        this.throwGrenade();
    }

    this.grenadeTimer -= dt;
};

ZGame.Player.prototype.getWeaponDef = function() {
    return ZGame.WeaponDefs[this.weapons[this.currentWeapon]];
};

ZGame.Player.prototype.canShoot = function() {
    if (this.reloading) return false;
    if (this.fireTimer > 0) return false;
    var wDef = this.getWeaponDef();
    return this.ammo[wDef.type] > 0;
};

ZGame.Player.prototype.shoot = function() {
    var wDef = this.getWeaponDef();

    var muzzleX = this.x + Math.cos(this.angle) * 22;
    var muzzleY = this.y + Math.sin(this.angle) * 22;

    // Apply damage buff — modify def temporarily
    var fireDef = wDef;
    if (this.hasBuff('damage')) {
        fireDef = {};
        for (var k in wDef) fireDef[k] = wDef[k];
        fireDef.damage = Math.floor(wDef.damage * 2);
    }
    ZGame.BulletPool.fire(muzzleX, muzzleY, this.angle, fireDef);
    ZGame.Audio.playShoot(wDef.type);
    ZGame.Particles.casing(this.x, this.y, this.angle);

    this.ammo[wDef.type]--;
    var rate = wDef.fireRate * (this.hasBuff('rapidfire') ? 0.4 : 1);
    this.fireTimer = rate;
    this.muzzleFlashTimer = 0.05;

    // Screenshake for bigger weapons
    if (wDef.type === 'shotgun') ZGame.Camera.shake(4, 0.1);
    if (wDef.type === 'rifle') ZGame.Camera.shake(6, 0.15);
};

ZGame.Player.prototype.switchWeapon = function(idx) {
    if (idx !== this.currentWeapon && idx < this.weapons.length) {
        this.currentWeapon = idx;
        this.reloading = false;
        this.fireTimer = 200; // Brief swap delay
        var wDef = this.getWeaponDef();
        if (this.ammo[wDef.type] === undefined || this.ammo[wDef.type] === null) {
            this.ammo[wDef.type] = wDef.magSize;
        }
    }
};

ZGame.Player.prototype.startReload = function() {
    var wDef = this.getWeaponDef();
    if (this.ammo[wDef.type] >= wDef.magSize) return;
    this.reloading = true;
    var mult = this.charDef.special === 'reload' ? this.charDef.specialVal : 1;
    this.reloadTimer = wDef.reloadTime * mult;
    ZGame.Audio.playReload();
};

ZGame.Player.prototype.throwGrenade = function() {
    if (this.grenades <= 0 || this.grenadeTimer > 0) return;
    var world = ZGame.Camera.screenToWorld(ZGame.Input.mouse.x, ZGame.Input.mouse.y);
    ZGame.Grenades.throw_(this.x, this.y, world.x, world.y);
    this.grenades--;
    this.grenadeTimer = 0.5;
};

ZGame.Player.prototype.takeDamage = function(dmg) {
    if (this.iFrames > 0 || !this.alive) return;
    if (this.hasBuff('shield')) {
        dmg = Math.floor(dmg * 0.15); // Shield absorbs 85%
    }
    this.hp -= dmg;
    this.iFrames = 0.3;
    this.damageTaken = true;
    ZGame.Audio.playPlayerHit();
    ZGame.Camera.shake(5, 0.15);
    if (this.hp <= 0) {
        this.hp = 0;
        this.alive = false;
    }
};

ZGame.Player.prototype.applyKnockback = function(fromX, fromY, force) {
    var a = ZGame.Utils.angle(fromX, fromY, this.x, this.y);
    this.knockbackX = Math.cos(a) * force;
    this.knockbackY = Math.sin(a) * force;
};

ZGame.Player.prototype.applyBuff = function(type, duration) {
    this.buffs[type] = duration;
};

ZGame.Player.prototype.hasBuff = function(type) {
    return this.buffs[type] && this.buffs[type] > 0;
};

ZGame.Player.prototype.addXp = function(amount) {
    this.xp += amount;
    while (this.xp >= this.xpToNext) {
        this.xp -= this.xpToNext;
        this.level++;
        this.xpToNext = Math.floor(this.xpToNext * 1.5);
    }
};

ZGame.Player.prototype.unlockWeapon = function(weaponKey) {
    if (this.weapons.indexOf(weaponKey) === -1) {
        this.weapons.push(weaponKey);
        this.ammo[weaponKey] = ZGame.WeaponDefs[weaponKey].magSize;
    }
};

ZGame.Player.prototype.draw = function(ctx) {
    if (!this.alive) return;

    ctx.save();
    ctx.translate(this.x, this.y);

    // I-frame flash
    if (this.iFrames > 0 && Math.floor(this.iFrames * 20) % 2 === 0) {
        ctx.globalAlpha = 0.4;
    }

    ZGame.Assets.drawPlayer(ctx, this.charType, this.angle, this.frame);

    ctx.restore();
    ctx.globalAlpha = 1;

    // Buff visual effects
    if (this.hasBuff('shield')) {
        ctx.strokeStyle = 'rgba(100,200,255,' + (0.4 + Math.sin(this.frame * 0.15) * 0.2) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(100,200,255,0.08)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
        ctx.fill();
    }
    if (this.hasBuff('speed')) {
        ctx.fillStyle = 'rgba(50,150,255,0.15)';
        var trailA = this.angle + Math.PI;
        for (var t = 1; t <= 3; t++) {
            ctx.beginPath();
            ctx.arc(this.x + Math.cos(trailA) * t * 8, this.y + Math.sin(trailA) * t * 8, 6 - t, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    if (this.hasBuff('damage')) {
        ctx.fillStyle = 'rgba(255,100,0,' + (0.12 + Math.sin(this.frame * 0.2) * 0.08) + ')';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 18, 0, Math.PI * 2);
        ctx.fill();
    }
    if (this.hasBuff('rapidfire')) {
        ctx.strokeStyle = 'rgba(255,255,50,' + (0.3 + Math.sin(this.frame * 0.25) * 0.2) + ')';
        ctx.lineWidth = 1.5;
        var rfAngle = this.frame * 0.1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 20, rfAngle, rfAngle + Math.PI * 0.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(this.x, this.y, 20, rfAngle + Math.PI, rfAngle + Math.PI * 1.8);
        ctx.stroke();
    }
    if (this.hasBuff('magnet')) {
        ctx.strokeStyle = 'rgba(200,100,255,' + (0.2 + Math.sin(this.frame * 0.12) * 0.15) + ')';
        ctx.lineWidth = 1;
        for (var mr = 0; mr < 3; mr++) {
            var mrad = 30 + mr * 25 + Math.sin(this.frame * 0.08 + mr) * 10;
            ctx.beginPath();
            ctx.arc(this.x, this.y, mrad, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // Muzzle flash
    if (this.muzzleFlashTimer > 0) {
        var mx = this.x + Math.cos(this.angle) * 22;
        var my = this.y + Math.sin(this.angle) * 22;
        ZGame.Assets.drawMuzzleFlash(ctx, mx, my, this.angle, 12);
    }
};
