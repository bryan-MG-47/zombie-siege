var ZGame = ZGame || {};

ZGame.Spawner = {
    zombies: [],
    waveNumber: 0,
    totalWaves: 5,
    zombiesRemaining: 0,
    zombiesSpawned: 0,
    zombiesPerWave: 0,
    spawnTimer: 0,
    spawnInterval: 1.5,
    waveActive: false,
    waveComplete: false,
    allWavesComplete: false,
    betweenWaveTimer: 0,
    betweenWaveDuration: 5,
    waveTypes: ['walker'],
    pickupDropChance: 0.25,
    allPickupTypes: ['health', 'ammo', 'grenade', 'speed', 'damage', 'shield', 'rapidfire', 'nuke', 'magnet'],

    init: function(levelDef) {
        this.zombies = [];
        this.waveNumber = 0;
        this.totalWaves = levelDef.waves;
        this.waveTypes = levelDef.zombieTypes || ['walker'];
        this.waveActive = false;
        this.waveComplete = false;
        this.allWavesComplete = false;
        this.betweenWaveTimer = 3;
        this.pickups = [];
    },

    startWave: function() {
        this.waveNumber++;
        this.waveActive = true;
        this.waveComplete = false;
        this.zombiesSpawned = 0;
        this.spawnTimer = 0;

        // Scale difficulty
        var base = 5 + this.waveNumber * 3;
        this.zombiesPerWave = base;
        this.zombiesRemaining = this.zombiesPerWave;
        this.spawnInterval = Math.max(0.3, 1.5 - this.waveNumber * 0.1);

        ZGame.Audio.playWaveStart();
    },

    update: function(dt, player) {
        if (this.allWavesComplete) return;

        if (!this.waveActive) {
            this.betweenWaveTimer -= dt;
            if (this.betweenWaveTimer <= 0) {
                this.startWave();
            }
            // Still update existing zombies
            this.updateZombies(dt, player);
            return;
        }

        // Spawn zombies
        if (this.zombiesSpawned < this.zombiesPerWave) {
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0) {
                this.spawnTimer = this.spawnInterval;
                this.spawnWaveZombie(player);
                this.zombiesSpawned++;
            }
        }

        this.updateZombies(dt, player);

        // Check wave completion
        if (this.zombiesSpawned >= this.zombiesPerWave) {
            var aliveCount = 0;
            for (var i = 0; i < this.zombies.length; i++) {
                if (this.zombies[i].alive) aliveCount++;
            }
            if (aliveCount === 0) {
                this.waveActive = false;
                this.waveComplete = true;
                if (this.waveNumber >= this.totalWaves) {
                    this.allWavesComplete = true;
                } else {
                    this.betweenWaveTimer = this.betweenWaveDuration;
                }
            }
        }
    },

    spawnWaveZombie: function(player) {
        // Pick type based on available types + wave progress
        var types = this.waveTypes.slice();
        // Weight toward basic types in early waves
        if (this.waveNumber <= 2) {
            types = types.filter(function(t) { return t === 'walker' || t === 'runner'; });
            if (types.length === 0) types = ['walker'];
        }
        var type = types[ZGame.Utils.randInt(0, types.length - 1)];

        // Later waves have more special types
        if (this.waveNumber >= 3 && Math.random() < 0.3 && this.waveTypes.length > 2) {
            type = this.waveTypes[ZGame.Utils.randInt(2, this.waveTypes.length - 1)];
        }

        // Spawn from edges
        var edge = ZGame.Utils.randInt(0, 3);
        var x, y;
        var w = ZGame.Camera.worldW, h = ZGame.Camera.worldH;
        switch (edge) {
            case 0: x = ZGame.Utils.randRange(0, w); y = -20; break;
            case 1: x = w + 20; y = ZGame.Utils.randRange(0, h); break;
            case 2: x = ZGame.Utils.randRange(0, w); y = h + 20; break;
            case 3: x = -20; y = ZGame.Utils.randRange(0, h); break;
        }

        // Don't spawn too close to player
        if (ZGame.Utils.dist(x, y, player.x, player.y) < 150) {
            x = player.x + (Math.random() < 0.5 ? -1 : 1) * ZGame.Utils.randRange(200, 400);
            y = player.y + (Math.random() < 0.5 ? -1 : 1) * ZGame.Utils.randRange(200, 400);
        }
        // Clamp to world
        x = ZGame.Utils.clamp(x, 10, w - 10);
        y = ZGame.Utils.clamp(y, 10, h - 10);

        this.spawnZombie(type, x, y);
    },

    spawnZombie: function(type, x, y) {
        var z = new ZGame.Zombie(type, x, y);
        this.zombies.push(z);
        return z;
    },

    updateZombies: function(dt, player) {
        var obstacles = ZGame.game ? ZGame.game.obstacles : [];
        for (var i = this.zombies.length - 1; i >= 0; i--) {
            var z = this.zombies[i];
            if (!z.alive) {
                // Drop pickup chance — weighted rarity
                if (Math.random() < this.pickupDropChance) {
                    var roll = Math.random();
                    var pt;
                    if (roll < 0.25) pt = 'health';
                    else if (roll < 0.45) pt = 'ammo';
                    else if (roll < 0.55) pt = 'grenade';
                    else if (roll < 0.65) pt = 'speed';
                    else if (roll < 0.75) pt = 'damage';
                    else if (roll < 0.83) pt = 'shield';
                    else if (roll < 0.90) pt = 'rapidfire';
                    else if (roll < 0.96) pt = 'magnet';
                    else pt = 'nuke';
                    this.pickups.push({ x: z.x, y: z.y, type: pt, frame: 0 });
                }
                player.score += z.scoreValue;
                player.addXp(z.xpValue);
                player.kills++;
                if (!player.damageTaken) player.killsNoDamage++;
                this.zombies.splice(i, 1);
                continue;
            }

            z.update(dt, player, obstacles);

            // Zombie-player collision (melee damage)
            if (z.type !== 'spitter' && z.alive && player.alive) {
                if (z.collidesWith(player) && z.attackTimer <= 0) {
                    player.takeDamage(z.damage);
                    player.applyKnockback(z.x, z.y, 200);
                    z.attackTimer = z.attackCooldown;
                    if (z.type === 'exploder') {
                        z.doExplode(player);
                    }
                }
            }
        }

        // Update pickups
        var magnetRange = player.hasBuff('magnet') ? 250 : 0;
        for (var i = this.pickups.length - 1; i >= 0; i--) {
            var p = this.pickups[i];
            p.frame++;
            var dist = ZGame.Utils.dist(p.x, p.y, player.x, player.y);
            // Magnet effect — pull pickups toward player
            if (magnetRange > 0 && dist < magnetRange && dist > 30) {
                var pullAngle = ZGame.Utils.angle(p.x, p.y, player.x, player.y);
                var pullSpeed = 300 * (1 - dist / magnetRange);
                p.x += Math.cos(pullAngle) * pullSpeed * dt;
                p.y += Math.sin(pullAngle) * pullSpeed * dt;
            }
            if (dist < 30) {
                this.collectPickup(p, player);
                this.pickups.splice(i, 1);
            }
        }
    },

    collectPickup: function(pickup, player) {
        ZGame.Audio.playPickup();
        switch (pickup.type) {
            case 'health':
                player.hp = Math.min(player.hp + 40, player.maxHp);
                ZGame.HUD.addNotification('+40 HP', 1.5);
                break;
            case 'ammo':
                // Refill ALL weapons
                for (var i = 0; i < player.weapons.length; i++) {
                    var wk = player.weapons[i];
                    player.ammo[wk] = ZGame.WeaponDefs[wk].magSize;
                }
                player.reloading = false;
                ZGame.HUD.addNotification('AMMO FULL', 1.5);
                break;
            case 'grenade':
                player.grenades = Math.min(player.grenades + 2, player.maxGrenades + 2);
                ZGame.HUD.addNotification('+2 GRENADES', 1.5);
                break;
            case 'speed':
                player.applyBuff('speed', 8);
                ZGame.HUD.addNotification('SPEED BOOST! (8s)', 2);
                break;
            case 'damage':
                player.applyBuff('damage', 8);
                ZGame.HUD.addNotification('DAMAGE x2! (8s)', 2);
                break;
            case 'shield':
                player.applyBuff('shield', 10);
                ZGame.HUD.addNotification('SHIELD! (10s)', 2);
                break;
            case 'rapidfire':
                player.applyBuff('rapidfire', 6);
                ZGame.HUD.addNotification('RAPID FIRE! (6s)', 2);
                break;
            case 'nuke':
                // Kill all zombies on screen
                var killed = 0;
                for (var i = 0; i < ZGame.Spawner.zombies.length; i++) {
                    var z = ZGame.Spawner.zombies[i];
                    if (z.alive && z.type !== 'boss') {
                        z.takeDamage(9999);
                        killed++;
                    }
                }
                ZGame.Camera.shake(20, 0.5);
                ZGame.Audio.playExplosion();
                ZGame.Particles.explosion(player.x, player.y, 200);
                ZGame.HUD.addNotification('NUKE! ' + killed + ' KILLS!', 3);
                break;
            case 'magnet':
                player.applyBuff('magnet', 12);
                ZGame.HUD.addNotification('MAGNET! (12s)', 2);
                break;
        }
    },

    drawPickups: function(ctx) {
        for (var i = 0; i < this.pickups.length; i++) {
            var p = this.pickups[i];
            ctx.save();
            ctx.translate(p.x, p.y);
            ZGame.Assets.drawPickup(ctx, p.type, p.frame);
            ctx.restore();
        }
    },

    drawZombies: function(ctx) {
        for (var i = 0; i < this.zombies.length; i++) {
            this.zombies[i].draw(ctx);
        }
    },

    getAliveCount: function() {
        var c = 0;
        for (var i = 0; i < this.zombies.length; i++) {
            if (this.zombies[i].alive) c++;
        }
        return c;
    },

    clear: function() {
        this.zombies = [];
        this.pickups = [];
    }
};
