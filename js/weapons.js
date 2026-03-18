var ZGame = ZGame || {};

ZGame.WeaponDefs = {
    pistol: {
        name: 'Pistol', type: 'pistol', damage: 25, fireRate: 400, magSize: 12,
        reloadTime: 1200, spread: 0.03, bulletSpeed: 800, bulletLife: 0.6,
        auto: false, pellets: 1, unlockLevel: 1
    },
    smg: {
        name: 'SMG', type: 'smg', damage: 12, fireRate: 80, magSize: 30,
        reloadTime: 1500, spread: 0.12, bulletSpeed: 700, bulletLife: 0.5,
        auto: true, pellets: 1, unlockLevel: 3
    },
    shotgun: {
        name: 'Shotgun', type: 'shotgun', damage: 15, fireRate: 800, magSize: 6,
        reloadTime: 2000, spread: 0.15, bulletSpeed: 600, bulletLife: 0.35,
        auto: false, pellets: 6, unlockLevel: 5
    },
    rifle: {
        name: 'Rifle', type: 'rifle', damage: 80, fireRate: 1200, magSize: 5,
        reloadTime: 2000, spread: 0.01, bulletSpeed: 1200, bulletLife: 0.8,
        auto: false, pellets: 1, unlockLevel: 7
    },
    minigun: {
        name: 'Minigun', type: 'minigun', damage: 10, fireRate: 50, magSize: 100,
        reloadTime: 3500, spread: 0.2, bulletSpeed: 750, bulletLife: 0.45,
        auto: true, pellets: 1, unlockLevel: 10
    }
};

ZGame.WeaponKeys = ['pistol', 'smg', 'shotgun', 'rifle', 'minigun'];

// Bullet class
ZGame.Bullet = function() {
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
    this.life = 0; this.damage = 0; this.alive = false;
    this.radius = 3; this.id = ZGame.Entity._nextId++;
};

ZGame.BulletPool = {
    pool: null,

    init: function() {
        this.pool = new ZGame.Pool(
            function() { return new ZGame.Bullet(); },
            function(b) { b.alive = false; b.life = 0; },
            100
        );
    },

    fire: function(x, y, angle, def) {
        for (var i = 0; i < def.pellets; i++) {
            var b = this.pool.get();
            var spread = (def.pellets > 1)
                ? ZGame.Utils.randRange(-def.spread, def.spread)
                : ZGame.Utils.randRange(-def.spread, def.spread);
            var a = angle + spread;
            b.x = x; b.y = y;
            b.vx = Math.cos(a) * def.bulletSpeed;
            b.vy = Math.sin(a) * def.bulletSpeed;
            b.life = def.bulletLife;
            b.damage = def.damage;
            b.alive = true;
            b.radius = def.type === 'rifle' ? 4 : def.type === 'shotgun' ? 2 : 3;
        }
    },

    update: function(dt) {
        this.pool.each(function(b) {
            b.life -= dt;
            if (b.life <= 0) return false;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            return true;
        });
    },

    draw: function(ctx) {
        var bullets = this.pool.active;
        for (var i = 0; i < bullets.length; i++) {
            var b = bullets[i];
            ctx.fillStyle = '#ffdd44';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fill();
            // Trail
            ctx.strokeStyle = 'rgba(255,220,60,0.4)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02);
            ctx.stroke();
        }
    },

    clear: function() {
        if (this.pool) this.pool.releaseAll();
    }
};

// Acid projectile (from Spitter zombies)
ZGame.AcidPool = {
    pool: null,

    init: function() {
        this.pool = new ZGame.Pool(
            function() { return { x: 0, y: 0, vx: 0, vy: 0, life: 0, damage: 15, radius: 5, id: ZGame.Entity._nextId++ }; },
            function(a) { a.life = 0; },
            20
        );
    },

    fire: function(x, y, angle) {
        var a = this.pool.get();
        a.x = x; a.y = y;
        var spd = 250;
        a.vx = Math.cos(angle) * spd;
        a.vy = Math.sin(angle) * spd;
        a.life = 2;
        a.damage = 15;
    },

    update: function(dt) {
        this.pool.each(function(a) {
            a.life -= dt;
            if (a.life <= 0) return false;
            a.x += a.vx * dt;
            a.y += a.vy * dt;
            return true;
        });
    },

    draw: function(ctx) {
        var acids = this.pool.active;
        for (var i = 0; i < acids.length; i++) {
            var a = acids[i];
            ctx.fillStyle = '#66ff22';
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(100,255,50,0.3)';
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.radius + 3, 0, Math.PI * 2);
            ctx.fill();
        }
    },

    clear: function() {
        if (this.pool) this.pool.releaseAll();
    }
};

// Grenade class
ZGame.Grenades = {
    list: [],
    explosionRadius: 120,
    explosionDamage: 100,

    throw_: function(x, y, targetX, targetY) {
        var a = ZGame.Utils.angle(x, y, targetX, targetY);
        var dist = Math.min(ZGame.Utils.dist(x, y, targetX, targetY), 400);
        this.list.push({
            x: x, y: y,
            targetX: x + Math.cos(a) * dist,
            targetY: y + Math.sin(a) * dist,
            timer: 2,
            progress: 0,
            startX: x, startY: y
        });
    },

    update: function(dt) {
        for (var i = this.list.length - 1; i >= 0; i--) {
            var g = this.list[i];
            g.timer -= dt;
            g.progress = Math.min(g.progress + dt * 2, 1);

            // Lerp position
            g.x = ZGame.Utils.lerp(g.startX, g.targetX, g.progress);
            g.y = ZGame.Utils.lerp(g.startY, g.targetY, g.progress);

            if (g.timer <= 0) {
                this.explode(g, i);
            }
        }
    },

    explode: function(g, idx) {
        ZGame.Particles.explosion(g.x, g.y, this.explosionRadius);
        ZGame.Audio.playExplosion();
        ZGame.Camera.shake(12, 0.3);

        // Damage zombies
        var zombies = ZGame.zombieGrid ? ZGame.zombieGrid.query(g.x, g.y, this.explosionRadius) : [];
        for (var j = 0; j < zombies.length; j++) {
            var z = zombies[j];
            var dist = ZGame.Utils.dist(g.x, g.y, z.x, z.y);
            if (dist < this.explosionRadius) {
                var falloff = 1 - (dist / this.explosionRadius);
                var dmg = Math.floor(this.explosionDamage * falloff);
                z.takeDamage(dmg);
                // Knockback
                var ka = ZGame.Utils.angle(g.x, g.y, z.x, z.y);
                z.vx += Math.cos(ka) * 300 * falloff;
                z.vy += Math.sin(ka) * 300 * falloff;
            }
        }

        this.list.splice(idx, 1);
    },

    draw: function(ctx) {
        for (var i = 0; i < this.list.length; i++) {
            var g = this.list[i];
            // Shadow
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(g.x, g.y + 5, 5, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            // Grenade body (arc up in air)
            var height = Math.sin(g.progress * Math.PI) * 20;
            ctx.fillStyle = '#556633';
            ctx.beginPath();
            ctx.arc(g.x, g.y - height, 5, 0, Math.PI * 2);
            ctx.fill();
            // Fuse flash
            if (g.timer < 0.5 && Math.floor(g.timer * 10) % 2 === 0) {
                ctx.fillStyle = '#ff4400';
                ctx.beginPath();
                ctx.arc(g.x, g.y - height - 5, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    },

    clear: function() {
        this.list = [];
    }
};
