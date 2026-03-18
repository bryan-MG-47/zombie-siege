var ZGame = ZGame || {};

ZGame.Particles = {
    pool: null,
    damageNumbers: [],

    init: function() {
        this.pool = new ZGame.Pool(
            function() { return { x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0, size: 2, color: '#f00', type: 'default', friction: 0.98 }; },
            function(p) { p.life = 0; },
            200
        );
        this.damageNumbers = [];
    },

    spawn: function(x, y, vx, vy, life, size, color, type, friction) {
        var p = this.pool.get();
        p.x = x; p.y = y; p.vx = vx; p.vy = vy;
        p.life = life; p.maxLife = life;
        p.size = size; p.color = color;
        p.type = type || 'default';
        p.friction = friction || 0.98;
        return p;
    },

    blood: function(x, y, count, angle) {
        for (var i = 0; i < count; i++) {
            var a = angle + ZGame.Utils.randRange(-0.8, 0.8);
            var spd = ZGame.Utils.randRange(50, 200);
            this.spawn(x, y,
                Math.cos(a) * spd, Math.sin(a) * spd,
                ZGame.Utils.randRange(0.3, 0.8),
                ZGame.Utils.randRange(2, 5),
                ['#a00', '#800', '#c22', '#911'][ZGame.Utils.randInt(0, 3)],
                'blood', 0.95
            );
        }
    },

    explosion: function(x, y, radius) {
        for (var i = 0; i < 30; i++) {
            var a = Math.random() * Math.PI * 2;
            var spd = ZGame.Utils.randRange(100, 400);
            this.spawn(x, y,
                Math.cos(a) * spd, Math.sin(a) * spd,
                ZGame.Utils.randRange(0.3, 1),
                ZGame.Utils.randRange(3, 8),
                ['#ff8800', '#ffaa00', '#ff4400', '#ffcc00'][ZGame.Utils.randInt(0, 3)],
                'explosion', 0.92
            );
        }
        // Smoke
        for (var i = 0; i < 15; i++) {
            var a = Math.random() * Math.PI * 2;
            var spd = ZGame.Utils.randRange(30, 100);
            this.spawn(x, y,
                Math.cos(a) * spd, Math.sin(a) * spd,
                ZGame.Utils.randRange(0.5, 1.5),
                ZGame.Utils.randRange(5, 15),
                'rgba(80,80,80,0.5)',
                'smoke', 0.96
            );
        }
    },

    casing: function(x, y, angle) {
        var perpA = angle + Math.PI / 2 + ZGame.Utils.randRange(-0.3, 0.3);
        var spd = ZGame.Utils.randRange(40, 80);
        this.spawn(x, y,
            Math.cos(perpA) * spd, Math.sin(perpA) * spd,
            ZGame.Utils.randRange(0.3, 0.6),
            2, '#cc9900', 'casing', 0.9
        );
    },

    acidSplash: function(x, y) {
        for (var i = 0; i < 8; i++) {
            var a = Math.random() * Math.PI * 2;
            var spd = ZGame.Utils.randRange(30, 100);
            this.spawn(x, y,
                Math.cos(a) * spd, Math.sin(a) * spd,
                ZGame.Utils.randRange(0.3, 0.8),
                ZGame.Utils.randRange(2, 5),
                ['#44ff22', '#22cc00', '#66ff44'][ZGame.Utils.randInt(0, 2)],
                'acid', 0.95
            );
        }
    },

    addDamageNumber: function(x, y, damage) {
        this.damageNumbers.push({ x: x, y: y, damage: damage, age: 0 });
    },

    update: function(dt) {
        this.pool.each(function(p) {
            p.life -= dt;
            if (p.life <= 0) return false;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= p.friction;
            p.vy *= p.friction;
            return true;
        });

        for (var i = this.damageNumbers.length - 1; i >= 0; i--) {
            this.damageNumbers[i].age += dt;
            if (this.damageNumbers[i].age > 0.8) {
                this.damageNumbers.splice(i, 1);
            }
        }
    },

    draw: function(ctx) {
        var particles = this.pool.active;
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            var alpha = p.life / p.maxLife;

            if (p.type === 'smoke') {
                ctx.fillStyle = 'rgba(80,80,80,' + (alpha * 0.4) + ')';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * (2 - alpha), 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.globalAlpha = alpha;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;

        // Damage numbers
        for (var i = 0; i < this.damageNumbers.length; i++) {
            var dn = this.damageNumbers[i];
            ZGame.Assets.drawDamageNumber(ctx, dn.x, dn.y, dn.damage, dn.age);
        }
    },

    clear: function() {
        if (this.pool) this.pool.releaseAll();
        this.damageNumbers = [];
    }
};
