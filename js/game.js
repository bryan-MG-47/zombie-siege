var ZGame = ZGame || {};

ZGame.Game = function() {
    this.state = 'menu'; // menu, playing, paused, gameOver, levelComplete, victory
    this.player = null;
    this.currentLevel = 0;
    this.levelDef = null;
    this.obstacles = [];
    this.gameTime = 0;
    this.missionTracking = {};
    this.bossSpawned = false;
};

ZGame.Game.prototype = {
    init: function() {
        ZGame.LevelProgress.load();
        ZGame.Menu.init();
        ZGame.Particles.init();
        ZGame.BulletPool.init();
        ZGame.AcidPool.init();
        this.state = 'menu';
    },

    startLevel: function(levelIdx, charType) {
        this.currentLevel = levelIdx;
        this.levelDef = ZGame.Levels[levelIdx];
        this.state = 'playing';
        this.gameTime = 0;
        this.bossSpawned = false;

        // Setup world
        ZGame.Camera.worldW = this.levelDef.worldW;
        ZGame.Camera.worldH = this.levelDef.worldH;

        // Create player
        this.player = new ZGame.Player(charType);
        this.player.x = this.levelDef.worldW / 2;
        this.player.y = this.levelDef.worldH / 2;

        // Give unlocked weapons
        var weapons = ZGame.LevelProgress.unlockedWeapons;
        for (var i = 0; i < weapons.length; i++) {
            this.player.unlockWeapon(weapons[i]);
        }

        // Obstacles
        this.obstacles = this.levelDef.obstacles ? this.levelDef.obstacles.slice() : [];

        // Initialize spawner
        ZGame.Spawner.init(this.levelDef);
        ZGame.Particles.clear();
        ZGame.BulletPool.clear();
        ZGame.AcidPool.clear();
        ZGame.Grenades.clear();

        // Mission tracking
        this.missionTracking = {
            killsNoDamage: 0,
            killsByType: {},
            damageTaken: false,
            totalKills: 0,
            bossKilled: false
        };

        // Setup spatial grid
        ZGame.zombieGrid = new ZGame.SpatialGrid(128);

        ZGame.Audio.resume();
    },

    update: function(dt) {
        if (this.state === 'menu') {
            var action = ZGame.Menu.update(dt);
            this.handleMenuAction(action);
            return;
        }

        if (this.state === 'paused') {
            var action = ZGame.Menu.update(dt);
            this.handleMenuAction(action);
            return;
        }

        if (this.state === 'gameOver' || this.state === 'levelComplete' || this.state === 'victory') {
            var action = ZGame.Menu.update(dt);
            this.handleMenuAction(action);
            return;
        }

        if (this.state !== 'playing') return;

        // Pause check
        if (ZGame.Input.wasPressed('Escape')) {
            this.state = 'paused';
            ZGame.Menu.setState('pause');
            return;
        }

        this.gameTime += dt;

        // Update player
        this.player.update(dt, this.levelDef.worldW, this.levelDef.worldH, this.obstacles);

        // Update camera
        ZGame.Camera.follow(this.player.x, this.player.y, dt);
        ZGame.Camera.updateShake(dt);

        // Update spawner
        ZGame.Spawner.update(dt, this.player);

        // Boss spawn on last wave of boss level
        if (this.levelDef.hasBoss && !this.bossSpawned &&
            ZGame.Spawner.waveNumber >= this.levelDef.waves &&
            ZGame.Spawner.zombiesSpawned >= ZGame.Spawner.zombiesPerWave) {
            this.bossSpawned = true;
            var bx = this.player.x + (Math.random() < 0.5 ? -1 : 1) * 250;
            var by = this.player.y + (Math.random() < 0.5 ? -1 : 1) * 250;
            bx = ZGame.Utils.clamp(bx, 50, this.levelDef.worldW - 50);
            by = ZGame.Utils.clamp(by, 50, this.levelDef.worldH - 50);
            ZGame.Spawner.spawnZombie('boss', bx, by);
            ZGame.Audio.playBossRoar();
            ZGame.Camera.shake(15, 0.5);
            ZGame.HUD.addNotification('THE HIVE MIND APPEARS!', 4);
        }

        // Update bullets
        ZGame.BulletPool.update(dt);

        // Update acid
        ZGame.AcidPool.update(dt);

        // Update grenades
        ZGame.Grenades.update(dt);

        // Update particles
        ZGame.Particles.update(dt);

        // Update HUD
        ZGame.HUD.update(dt);

        // Build spatial grid for zombies
        ZGame.zombieGrid.clear();
        for (var i = 0; i < ZGame.Spawner.zombies.length; i++) {
            var z = ZGame.Spawner.zombies[i];
            if (z.alive) ZGame.zombieGrid.insert(z);
        }

        // Bullet-zombie collisions
        this.checkBulletCollisions();

        // Acid-player collisions
        this.checkAcidCollisions();

        // Track missions
        this.updateMissionTracking();

        // Check game over
        if (!this.player.alive) {
            this.state = 'gameOver';
            ZGame.Menu.setState('gameOver');
            ZGame.Audio.playGameOver();
        }

        // Check level complete
        if (ZGame.Spawner.allWavesComplete && ZGame.Spawner.getAliveCount() === 0) {
            this.onLevelComplete();
        }
    },

    checkBulletCollisions: function() {
        var self = this;
        ZGame.BulletPool.pool.each(function(b) {
            // Check against nearby zombies
            var nearby = ZGame.zombieGrid.query(b.x, b.y, 50);
            for (var j = 0; j < nearby.length; j++) {
                var z = nearby[j];
                if (!z.alive) continue;
                if (ZGame.Utils.circleCollision(b.x, b.y, b.radius, z.x, z.y, z.radius)) {
                    z.takeDamage(b.damage);
                    if (!z.alive) {
                        self.onZombieKilled(z);
                    }
                    return false; // Remove bullet
                }
            }
            // Check world bounds
            if (b.x < 0 || b.x > ZGame.Camera.worldW || b.y < 0 || b.y > ZGame.Camera.worldH) {
                return false;
            }
            // Check obstacle collision
            for (var i = 0; i < self.obstacles.length; i++) {
                var ob = self.obstacles[i];
                if (ZGame.Utils.circleRectCollision(b.x, b.y, b.radius, ob.x, ob.y, ob.w, ob.h)) {
                    return false;
                }
            }
            return true;
        });
    },

    checkAcidCollisions: function() {
        var player = this.player;
        ZGame.AcidPool.pool.each(function(a) {
            if (ZGame.Utils.circleCollision(a.x, a.y, a.radius, player.x, player.y, player.radius)) {
                player.takeDamage(a.damage);
                ZGame.Particles.acidSplash(a.x, a.y);
                return false; // Remove acid
            }
            return true;
        });
    },

    onZombieKilled: function(zombie) {
        if (!this.missionTracking.killsByType[zombie.type]) {
            this.missionTracking.killsByType[zombie.type] = 0;
        }
        this.missionTracking.killsByType[zombie.type]++;
        this.missionTracking.totalKills++;
        if (zombie.type === 'boss') {
            this.missionTracking.bossKilled = true;
        }
    },

    updateMissionTracking: function() {
        if (this.player.damageTaken) {
            this.missionTracking.damageTaken = true;
        }
    },

    checkMission: function() {
        var m = this.levelDef.mission;
        if (!m) return true;

        switch (m.type) {
            case 'killNoDamage':
                return this.player.killsNoDamage >= m.count;
            case 'killType':
                return (this.missionTracking.killsByType[m.zombieType] || 0) >= m.count;
            case 'surviveHP':
                return this.player.hp > this.player.maxHp * m.hpPercent;
            case 'totalKills':
                return this.player.kills >= m.count;
            case 'boss':
                return this.missionTracking.bossKilled;
        }
        return false;
    },

    onLevelComplete: function() {
        var missionDone = this.checkMission();
        var stars = 1; // Base star for completion
        if (missionDone) stars++;
        if (this.player.hp > this.player.maxHp * 0.5) stars++;

        ZGame.LevelProgress.completeLevel(this.currentLevel, missionDone, stars);

        if (this.currentLevel === 5 && missionDone) {
            this.state = 'victory';
            ZGame.Menu.setState('victory');
            ZGame.Audio.playLevelComplete();
        } else {
            this.state = 'levelComplete';
            ZGame.Menu.setState('levelComplete');
            ZGame.Menu.levelCompleteData = {
                score: this.player.score,
                kills: this.player.kills,
                stars: stars,
                missionDone: missionDone,
                reward: this.levelDef.reward
            };
            ZGame.Audio.playLevelComplete();
        }
    },

    handleMenuAction: function(action) {
        if (!action) return;

        if (action === 'newGame') {
            ZGame.Menu.setState('charSelect');
        } else if (action === 'continue') {
            ZGame.LevelProgress.load();
            ZGame.Menu.setState('charSelect');
            ZGame.Menu.selectedLevel = ZGame.LevelProgress.unlockedLevel;
        } else if (action === 'levelSelect') {
            ZGame.Menu.setState('levelSelect');
        } else if (action.indexOf('selectChar_') === 0) {
            ZGame.Menu.selectedChar = parseInt(action.split('_')[1]);
        } else if (action === 'startGame') {
            var charKey = ZGame.CharacterKeys[ZGame.Menu.selectedChar];
            var lvl = ZGame.LevelProgress.currentLevel || 0;
            this.startLevel(lvl, charKey);
        } else if (action.indexOf('selectLevel_') === 0) {
            var lvlIdx = parseInt(action.split('_')[1]);
            ZGame.LevelProgress.currentLevel = lvlIdx;
            ZGame.Menu.setState('charSelect');
        } else if (action === 'resume') {
            this.state = 'playing';
        } else if (action === 'retry') {
            var charKey = this.player ? this.player.charType : 'soldier';
            this.startLevel(this.currentLevel, charKey);
        } else if (action === 'nextLevel') {
            var nextLvl = Math.min(this.currentLevel + 1, ZGame.Levels.length - 1);
            ZGame.LevelProgress.currentLevel = nextLvl;
            var charKey = this.player ? this.player.charType : 'soldier';
            this.startLevel(nextLvl, charKey);
        } else if (action === 'mainMenu') {
            this.state = 'menu';
            ZGame.Menu.setState('main');
        } else if (action === 'backToMain') {
            ZGame.Menu.setState('main');
        }
    },

    draw: function(ctx) {
        var W = ctx.canvas.width;
        var H = ctx.canvas.height;

        ctx.clearRect(0, 0, W, H);

        if (this.state === 'menu') {
            ZGame.Menu.draw(ctx);
            return;
        }

        if (!this.player) return;

        // World space drawing
        ZGame.Camera.applyTransform(ctx);

        // Environment
        ZGame.Assets.drawEnvironment(ctx, this.currentLevel, ZGame.Camera,
            this.levelDef.worldW, this.levelDef.worldH);

        // Obstacles
        for (var i = 0; i < this.obstacles.length; i++) {
            ZGame.Assets.drawObstacle(ctx, this.obstacles[i]);
        }

        // Pickups
        ZGame.Spawner.drawPickups(ctx);

        // Grenades
        ZGame.Grenades.draw(ctx);

        // Zombies
        ZGame.Spawner.drawZombies(ctx);

        // Bullets
        ZGame.BulletPool.draw(ctx);

        // Acid
        ZGame.AcidPool.draw(ctx);

        // Player
        this.player.draw(ctx);

        // Particles (on top)
        ZGame.Particles.draw(ctx);

        // Reset to screen space
        ZGame.Camera.resetTransform(ctx);

        // HUD
        if (this.state === 'playing') {
            ZGame.HUD.draw(ctx, this.player, ZGame.Spawner, this.levelDef);
        }

        // Overlay menus
        if (this.state === 'paused' || this.state === 'gameOver' ||
            this.state === 'levelComplete' || this.state === 'victory') {
            ZGame.Menu.draw(ctx);
        }
    }
};
