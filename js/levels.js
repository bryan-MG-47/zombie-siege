var ZGame = ZGame || {};

ZGame.Levels = [
    {
        name: 'City Streets',
        index: 0,
        waves: 5,
        worldW: 1100,
        worldH: 1100,
        zombieTypes: ['walker'],
        mission: { type: 'killNoDamage', count: 10, desc: 'Kill 10 zombies without taking damage' },
        reward: 'smg',
        obstacles: [
            { type: 'car', x: 180, y: 250, w: 80, h: 40, color: '#667' },
            { type: 'car', x: 500, y: 350, w: 80, h: 40, color: '#876' },
            { type: 'car', x: 750, y: 550, w: 40, h: 80, color: '#668' },
            { type: 'barricade', x: 300, y: 500, w: 100, h: 20 },
            { type: 'barricade', x: 600, y: 200, w: 20, h: 100 },
            { type: 'crate', x: 350, y: 130, w: 30, h: 30 },
            { type: 'crate', x: 380, y: 150, w: 30, h: 30 },
            { type: 'barrel', x: 850, y: 400, w: 24, h: 24, color: '#885533' },
            { type: 'car', x: 900, y: 700, w: 80, h: 40, color: '#797' },
            { type: 'barricade', x: 120, y: 800, w: 120, h: 20 }
        ]
    },
    {
        name: 'Cemetery',
        index: 1,
        waves: 6,
        worldW: 1200,
        worldH: 1200,
        zombieTypes: ['walker', 'runner'],
        mission: { type: 'killType', zombieType: 'runner', count: 5, desc: 'Kill 5 Runners' },
        reward: 'shotgun',
        obstacles: [
            { type: 'grave', x: 200, y: 200, w: 16, h: 24 },
            { type: 'grave', x: 280, y: 240, w: 16, h: 24 },
            { type: 'grave', x: 360, y: 190, w: 16, h: 24 },
            { type: 'grave', x: 250, y: 350, w: 16, h: 24 },
            { type: 'grave', x: 500, y: 280, w: 16, h: 24 },
            { type: 'grave', x: 580, y: 350, w: 16, h: 24 },
            { type: 'grave', x: 700, y: 420, w: 16, h: 24 },
            { type: 'grave', x: 800, y: 280, w: 16, h: 24 },
            { type: 'grave', x: 900, y: 550, w: 16, h: 24 },
            { type: 'grave', x: 420, y: 600, w: 16, h: 24 },
            { type: 'barricade', x: 600, y: 480, w: 60, h: 20 },
            { type: 'crate', x: 950, y: 350, w: 30, h: 30 },
            { type: 'pillar', x: 140, y: 550, w: 30, h: 30 },
            { type: 'pillar', x: 1000, y: 700, w: 30, h: 30 }
        ]
    },
    {
        name: 'Hospital',
        index: 2,
        waves: 6,
        worldW: 1100,
        worldH: 1100,
        zombieTypes: ['walker', 'runner', 'tank'],
        mission: { type: 'killType', zombieType: 'tank', count: 1, desc: 'Kill a Tank with grenades' },
        reward: 'rifle',
        obstacles: [
            { type: 'barricade', x: 150, y: 150, w: 150, h: 20 },
            { type: 'barricade', x: 150, y: 150, w: 20, h: 150 },
            { type: 'barricade', x: 400, y: 300, w: 120, h: 20 },
            { type: 'barricade', x: 700, y: 200, w: 20, h: 120 },
            { type: 'crate', x: 280, y: 420, w: 40, h: 40 },
            { type: 'crate', x: 550, y: 550, w: 40, h: 40 },
            { type: 'barrel', x: 800, y: 350, w: 24, h: 24, color: '#aaa' },
            { type: 'barrel', x: 200, y: 700, w: 24, h: 24, color: '#aaa' },
            { type: 'pillar', x: 600, y: 650, w: 30, h: 30 },
            { type: 'pillar', x: 350, y: 850, w: 30, h: 30 }
        ]
    },
    {
        name: 'Industrial Zone',
        index: 3,
        waves: 7,
        worldW: 1200,
        worldH: 1200,
        zombieTypes: ['walker', 'runner', 'tank', 'spitter'],
        mission: { type: 'surviveHP', hpPercent: 0.25, desc: 'Survive and stay above 25% HP' },
        reward: null,
        obstacles: [
            { type: 'crate', x: 250, y: 200, w: 50, h: 50 },
            { type: 'crate', x: 310, y: 200, w: 50, h: 50 },
            { type: 'crate', x: 250, y: 260, w: 50, h: 50 },
            { type: 'barrel', x: 550, y: 350, w: 28, h: 28, color: '#cc4' },
            { type: 'barrel', x: 590, y: 350, w: 28, h: 28, color: '#cc4' },
            { type: 'barrel', x: 570, y: 390, w: 28, h: 28, color: '#4c4' },
            { type: 'car', x: 800, y: 550, w: 80, h: 40, color: '#654' },
            { type: 'car', x: 950, y: 280, w: 40, h: 80, color: '#456' },
            { type: 'barricade', x: 200, y: 600, w: 120, h: 20 },
            { type: 'barricade', x: 700, y: 800, w: 20, h: 120 },
            { type: 'pillar', x: 400, y: 900, w: 40, h: 40 },
            { type: 'pillar', x: 1000, y: 400, w: 40, h: 40 }
        ]
    },
    {
        name: 'Military Base',
        index: 4,
        waves: 7,
        worldW: 1300,
        worldH: 1300,
        zombieTypes: ['walker', 'runner', 'tank', 'spitter'],
        mission: { type: 'totalKills', count: 100, desc: 'Get 100 total kills' },
        reward: 'minigun',
        obstacles: [
            { type: 'barricade', x: 350, y: 350, w: 160, h: 20 },
            { type: 'barricade', x: 350, y: 500, w: 160, h: 20 },
            { type: 'barricade', x: 350, y: 350, w: 20, h: 170 },
            { type: 'barricade', x: 510, y: 350, w: 20, h: 170 },
            { type: 'crate', x: 700, y: 280, w: 40, h: 40 },
            { type: 'crate', x: 750, y: 280, w: 40, h: 40 },
            { type: 'crate', x: 700, y: 330, w: 40, h: 40 },
            { type: 'car', x: 900, y: 550, w: 80, h: 40, color: '#554' },
            { type: 'car', x: 200, y: 800, w: 80, h: 40, color: '#554' },
            { type: 'barrel', x: 1050, y: 700, w: 28, h: 28, color: '#553' },
            { type: 'barrel', x: 550, y: 950, w: 28, h: 28, color: '#553' },
            { type: 'barricade', x: 800, y: 900, w: 120, h: 20 },
            { type: 'barricade', x: 1100, y: 400, w: 20, h: 150 }
        ]
    },
    {
        name: 'The Hive',
        index: 5,
        waves: 8,
        worldW: 1200,
        worldH: 1200,
        zombieTypes: ['walker', 'runner', 'tank', 'spitter', 'exploder'],
        mission: { type: 'boss', desc: 'Defeat the Hive Mind' },
        reward: null,
        hasBoss: true,
        obstacles: [
            { type: 'hive_wall', x: 150, y: 200, w: 60, h: 40 },
            { type: 'hive_wall', x: 500, y: 150, w: 40, h: 60 },
            { type: 'hive_wall', x: 850, y: 300, w: 60, h: 40 },
            { type: 'hive_wall', x: 250, y: 650, w: 50, h: 50 },
            { type: 'hive_wall', x: 750, y: 580, w: 60, h: 40 },
            { type: 'hive_wall', x: 400, y: 900, w: 40, h: 60 },
            { type: 'hive_wall', x: 950, y: 750, w: 50, h: 50 },
            { type: 'hive_wall', x: 600, y: 1000, w: 60, h: 40 }
        ]
    }
];

ZGame.LevelProgress = {
    currentLevel: 0,
    unlockedLevel: 0,
    unlockedWeapons: ['pistol'],
    stars: [0, 0, 0, 0, 0, 0],

    save: function() {
        try {
            localStorage.setItem('zombieSiege', JSON.stringify({
                currentLevel: this.currentLevel,
                unlockedLevel: this.unlockedLevel,
                unlockedWeapons: this.unlockedWeapons,
                stars: this.stars
            }));
        } catch (e) {}
    },

    load: function() {
        try {
            var data = JSON.parse(localStorage.getItem('zombieSiege'));
            if (data) {
                this.currentLevel = data.currentLevel || 0;
                this.unlockedLevel = data.unlockedLevel || 0;
                this.unlockedWeapons = data.unlockedWeapons || ['pistol'];
                this.stars = data.stars || [0, 0, 0, 0, 0, 0];
            }
        } catch (e) {}
    },

    completeLevel: function(levelIdx, missionDone, rating) {
        if (levelIdx >= this.unlockedLevel) {
            this.unlockedLevel = Math.min(levelIdx + 1, ZGame.Levels.length - 1);
        }
        if (rating > this.stars[levelIdx]) {
            this.stars[levelIdx] = rating;
        }
        // Unlock reward weapon
        var lvl = ZGame.Levels[levelIdx];
        if (lvl.reward && this.unlockedWeapons.indexOf(lvl.reward) === -1) {
            this.unlockedWeapons.push(lvl.reward);
        }
        this.save();
    },

    reset: function() {
        this.currentLevel = 0;
        this.unlockedLevel = 0;
        this.unlockedWeapons = ['pistol'];
        this.stars = [0, 0, 0, 0, 0, 0];
        this.save();
    }
};
