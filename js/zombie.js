var ZGame = ZGame || {};

ZGame.ZombieTypes = {
    walker:   { name: 'Walker',   hp: 50,  speed: 60,  radius: 12, damage: 10, xp: 10, score: 10 },
    runner:   { name: 'Runner',   hp: 30,  speed: 180, radius: 10, damage: 8,  xp: 15, score: 15 },
    tank:     { name: 'Tank',     hp: 300, speed: 40,  radius: 22, damage: 25, xp: 50, score: 50 },
    spitter:  { name: 'Spitter',  hp: 60,  speed: 70,  radius: 11, damage: 5,  xp: 20, score: 20 },
    exploder: { name: 'Exploder', hp: 80,  speed: 100, radius: 13, damage: 40, xp: 30, score: 30 },
    boss:     { name: 'Hive Mind',hp: 3000,speed: 50,  radius: 40, damage: 30, xp: 500,score: 500 }
};

ZGame.Zombie = function(type, x, y) {
    var def = ZGame.ZombieTypes[type];
    ZGame.Entity.call(this, x, y, def.radius);

    this.type = type;
    this.maxHp = def.hp;
    this.hp = def.hp;
    this.speed = def.speed;
    this.damage = def.damage;
    this.xpValue = def.xp;
    this.scoreValue = def.score;

    this.attackTimer = 0;
    this.attackCooldown = 1;
    this.stateTimer = 0;

    // Runner zigzag
    this.zigzagTimer = 0;
    this.zigzagDir = 1;

    // Spitter
    this.spitTimer = 0;
    this.spitCooldown = 2.5;
    this.preferredRange = 200;

    // Exploder
    this.exploding = false;
    this.explodeTimer = 0;

    // Boss
    this.bossPhase = 0;
    this.bossActionTimer = 0;
    this.bossSpawnTimer = 0;

    // Knockback
    this.kbX = 0;
    this.kbY = 0;
};

ZGame.Zombie.prototype = Object.create(ZGame.Entity.prototype);
ZGame.Zombie.prototype.constructor = ZGame.Zombie;

ZGame.Zombie.prototype.update = function(dt, player, obstacles) {
    if (!this.alive) return;
    this.frame++;
    this.stateTimer += dt;
    this.attackTimer -= dt;

    var dx = player.x - this.x;
    var dy = player.y - this.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var toPlayerAngle = Math.atan2(dy, dx);

    // Apply knockback
    this.x += this.kbX * dt;
    this.y += this.kbY * dt;
    this.kbX *= 0.9;
    this.kbY *= 0.9;

    switch (this.type) {
        case 'walker':
            this.angle = toPlayerAngle;
            this.x += Math.cos(this.angle) * this.speed * dt;
            this.y += Math.sin(this.angle) * this.speed * dt;
            break;

        case 'runner':
            this.zigzagTimer += dt;
            if (this.zigzagTimer > 0.3) {
                this.zigzagTimer = 0;
                this.zigzagDir *= -1;
            }
            var runAngle = toPlayerAngle + this.zigzagDir * 0.5;
            this.angle = toPlayerAngle;
            this.x += Math.cos(runAngle) * this.speed * dt;
            this.y += Math.sin(runAngle) * this.speed * dt;
            break;

        case 'tank':
            this.angle = toPlayerAngle;
            this.x += Math.cos(this.angle) * this.speed * dt;
            this.y += Math.sin(this.angle) * this.speed * dt;
            break;

        case 'spitter':
            this.angle = toPlayerAngle;
            this.spitTimer -= dt;
            if (dist > this.preferredRange) {
                this.x += Math.cos(this.angle) * this.speed * dt;
                this.y += Math.sin(this.angle) * this.speed * dt;
            } else if (dist < this.preferredRange * 0.6) {
                this.x -= Math.cos(this.angle) * this.speed * 0.5 * dt;
                this.y -= Math.sin(this.angle) * this.speed * 0.5 * dt;
            }
            if (this.spitTimer <= 0 && dist < 400) {
                this.spitTimer = this.spitCooldown;
                ZGame.AcidPool.fire(this.x, this.y, toPlayerAngle);
                ZGame.Audio.playSpitterAttack();
            }
            break;

        case 'exploder':
            this.angle = toPlayerAngle;
            if (!this.exploding) {
                this.x += Math.cos(this.angle) * this.speed * dt;
                this.y += Math.sin(this.angle) * this.speed * dt;
                if (dist < 40) {
                    this.exploding = true;
                    this.explodeTimer = 0.8;
                    ZGame.Audio.playExploderWarning();
                }
            } else {
                this.explodeTimer -= dt;
                if (this.explodeTimer <= 0) {
                    this.doExplode(player);
                }
            }
            break;

        case 'boss':
            this.updateBoss(dt, player, toPlayerAngle, dist);
            break;
    }

    // Obstacle collision
    if (obstacles) {
        for (var i = 0; i < obstacles.length; i++) {
            var ob = obstacles[i];
            if (this.collidesWithRect(ob.x, ob.y, ob.w, ob.h)) {
                this.resolveRectCollision(ob.x, ob.y, ob.w, ob.h);
            }
        }
    }

    this.clampToWorld(ZGame.Camera.worldW, ZGame.Camera.worldH);
};

ZGame.Zombie.prototype.updateBoss = function(dt, player, angle, dist) {
    this.angle = angle;
    this.bossActionTimer -= dt;
    this.bossSpawnTimer -= dt;

    // Determine phase based on HP percentage
    var hpPct = this.hp / this.maxHp;
    this.bossPhase = hpPct > 0.66 ? 0 : hpPct > 0.33 ? 1 : 2;

    // Movement — faster in later phases
    var spd = this.speed * (1 + this.bossPhase * 0.3);
    this.x += Math.cos(angle) * spd * dt;
    this.y += Math.sin(angle) * spd * dt;

    // Spawn minions periodically
    var spawnInterval = [5, 3.5, 2][this.bossPhase];
    if (this.bossSpawnTimer <= 0) {
        this.bossSpawnTimer = spawnInterval;
        // Spawn walkers around boss
        var types = ['walker', 'walker', 'runner'];
        if (this.bossPhase >= 1) types.push('runner', 'spitter');
        if (this.bossPhase >= 2) types.push('exploder');
        for (var i = 0; i < 2 + this.bossPhase; i++) {
            var sa = Math.random() * Math.PI * 2;
            var sr = 60 + Math.random() * 40;
            var st = types[ZGame.Utils.randInt(0, types.length - 1)];
            ZGame.Spawner.spawnZombie(st, this.x + Math.cos(sa) * sr, this.y + Math.sin(sa) * sr);
        }
    }

    // Acid spray in phases 1+
    if (this.bossPhase >= 1 && this.bossActionTimer <= 0) {
        this.bossActionTimer = 1.5;
        var count = 3 + this.bossPhase * 2;
        for (var i = 0; i < count; i++) {
            var sa = angle + ZGame.Utils.randRange(-0.6, 0.6);
            ZGame.AcidPool.fire(this.x, this.y, sa);
        }
        ZGame.Audio.playSpitterAttack();
    }
};

ZGame.Zombie.prototype.doExplode = function(player) {
    if (!this.alive) return;
    ZGame.Particles.explosion(this.x, this.y, 80);
    ZGame.Audio.playExplosion();
    ZGame.Camera.shake(10, 0.25);
    var dist = ZGame.Utils.dist(this.x, this.y, player.x, player.y);
    if (dist < 100) {
        var falloff = 1 - dist / 100;
        player.takeDamage(Math.floor(this.damage * falloff));
        player.applyKnockback(this.x, this.y, 400 * falloff);
    }
    this.alive = false;
};

ZGame.Zombie.prototype.takeDamage = function(dmg) {
    this.hp -= dmg;
    ZGame.Audio.playZombieHit();
    ZGame.Particles.addDamageNumber(this.x, this.y - 15, dmg);

    // Blood
    var bloodAngle = this.angle + Math.PI;
    ZGame.Particles.blood(this.x, this.y, 3, bloodAngle);

    if (this.hp <= 0) {
        this.die();
    }
};

ZGame.Zombie.prototype.die = function() {
    this.alive = false;
    ZGame.Audio.playZombieDeath();
    ZGame.Particles.blood(this.x, this.y, 8, Math.random() * Math.PI * 2);

    if (this.type === 'exploder' && !this.exploding) {
        this.doExplode(ZGame.game ? ZGame.game.player : { x: 0, y: 0, takeDamage: function() {}, applyKnockback: function() {} });
    }
};

ZGame.Zombie.prototype.draw = function(ctx) {
    if (!this.alive) return;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Exploder flash
    if (this.exploding && Math.floor(this.explodeTimer * 10) % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 100, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.fill();
    }

    ZGame.Assets.drawZombie(ctx, this.type, this.angle, this.frame, this.hp, this.maxHp);
    ctx.restore();

    // Boss health bar
    if (this.type === 'boss') {
        var barW = 80;
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - barW / 2, this.y - 55, barW, 6);
        ctx.fillStyle = '#c0f';
        ctx.fillRect(this.x - barW / 2, this.y - 55, barW * (this.hp / this.maxHp), 6);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x - barW / 2, this.y - 55, barW, 6);
    }
};
