var ZGame = ZGame || {};

ZGame.Menu = {
    state: 'main', // main, charSelect, levelSelect, pause, gameOver, levelComplete, victory
    selectedChar: 0,
    selectedLevel: 0,
    buttons: [],
    animFrame: 0,
    titleY: 0,
    levelCompleteData: null,

    init: function() {
        this.state = 'main';
        this.selectedChar = 0;
        this.animFrame = 0;
    },

    setState: function(state) {
        this.state = state;
        this.buttons = [];
    },

    update: function(dt) {
        this.animFrame++;

        if (this.state === 'pause') {
            if (ZGame.Input.wasPressed('Escape')) {
                return 'resume';
            }
        }

        var mx = ZGame.Input.mouse.x;
        var my = ZGame.Input.mouse.y;
        var clicked = ZGame.Input.mouse.clicked;

        // Check button clicks
        for (var i = 0; i < this.buttons.length; i++) {
            var b = this.buttons[i];
            b.hover = ZGame.Utils.pointInRect(mx, my, b.x, b.y, b.w, b.h);
            if (b.hover && clicked) {
                ZGame.Audio.playMenuConfirm();
                return b.action;
            }
        }

        // Character select navigation
        if (this.state === 'charSelect') {
            if (ZGame.Input.wasPressed('ArrowLeft') || ZGame.Input.wasPressed('KeyA')) {
                this.selectedChar = (this.selectedChar - 1 + 4) % 4;
                ZGame.Audio.playMenuSelect();
            }
            if (ZGame.Input.wasPressed('ArrowRight') || ZGame.Input.wasPressed('KeyD')) {
                this.selectedChar = (this.selectedChar + 1) % 4;
                ZGame.Audio.playMenuSelect();
            }
            if (ZGame.Input.wasPressed('Enter') || ZGame.Input.wasPressed('Space')) {
                ZGame.Audio.playMenuConfirm();
                return 'startGame';
            }
        }

        return null;
    },

    draw: function(ctx) {
        var W = ctx.canvas.width;
        var H = ctx.canvas.height;
        this.buttons = [];

        switch (this.state) {
            case 'main': this.drawMainMenu(ctx, W, H); break;
            case 'charSelect': this.drawCharSelect(ctx, W, H); break;
            case 'levelSelect': this.drawLevelSelect(ctx, W, H); break;
            case 'pause': this.drawPause(ctx, W, H); break;
            case 'gameOver': this.drawGameOver(ctx, W, H); break;
            case 'levelComplete': this.drawLevelComplete(ctx, W, H); break;
            case 'victory': this.drawVictory(ctx, W, H); break;
        }
    },

    _addButton: function(x, y, w, h, text, action) {
        this.buttons.push({ x: x, y: y, w: w, h: h, text: text, action: action, hover: false });
    },

    _drawButton: function(ctx, btn) {
        ctx.fillStyle = btn.hover ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
        ctx.strokeStyle = btn.hover ? '#fff' : '#666';
        ctx.lineWidth = 2;
        ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
        ctx.fillStyle = btn.hover ? '#fff' : '#ccc';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(btn.text, btn.x + btn.w / 2, btn.y + btn.h / 2);
        ctx.textBaseline = 'alphabetic';
    },

    drawMainMenu: function(ctx, W, H) {
        // Dark background
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, W, H);

        // Animated zombie silhouettes in background
        for (var i = 0; i < 8; i++) {
            var bx = ((this.animFrame * 0.3 + i * 200) % (W + 100)) - 50;
            var by = H * 0.4 + Math.sin(i * 2 + this.animFrame * 0.02) * 50;
            ctx.fillStyle = 'rgba(50,80,50,0.15)';
            ctx.beginPath();
            ctx.ellipse(bx, by, 15, 20, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Title
        var titleBob = Math.sin(this.animFrame * 0.03) * 5;
        ctx.textAlign = 'center';
        ctx.font = 'bold 60px Arial';
        ctx.fillStyle = '#c33';
        ctx.fillText('ZOMBIE', W / 2, 120 + titleBob);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 72px Arial';
        ctx.fillText('SIEGE', W / 2, 190 + titleBob);

        // Drip effect
        ctx.fillStyle = '#900';
        for (var d = 0; d < 5; d++) {
            var dx = W / 2 - 80 + d * 40;
            var dh = 10 + Math.sin(this.animFrame * 0.05 + d) * 5;
            ctx.fillRect(dx, 190 + titleBob, 3, dh);
        }

        ctx.font = '14px Arial';
        ctx.fillStyle = '#666';
        ctx.fillText('A Top-Down Zombie Survival Game', W / 2, 230);

        // Buttons
        var bw = 220, bh = 50;
        var bx = W / 2 - bw / 2;

        this._addButton(bx, 280, bw, bh, 'NEW GAME', 'newGame');
        this._addButton(bx, 345, bw, bh, 'CONTINUE', 'continue');
        this._addButton(bx, 410, bw, bh, 'LEVEL SELECT', 'levelSelect');

        for (var i = 0; i < this.buttons.length; i++) {
            this._drawButton(ctx, this.buttons[i]);
        }

        // Version
        ctx.font = '11px Arial';
        ctx.fillStyle = '#444';
        ctx.fillText('v1.0 | Vanilla JS + Canvas', W / 2, H - 15);
    },

    drawCharSelect: function(ctx, W, H) {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, W, H);

        ctx.textAlign = 'center';
        ctx.font = 'bold 32px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText('SELECT CHARACTER', W / 2, 50);

        var keys = ZGame.CharacterKeys;
        var cardW = 160, cardH = 280, gap = 20;
        var totalW = keys.length * cardW + (keys.length - 1) * gap;
        var startX = W / 2 - totalW / 2;

        for (var i = 0; i < keys.length; i++) {
            var def = ZGame.CharacterDefs[keys[i]];
            var cx = startX + i * (cardW + gap);
            var cy = 90;
            var selected = i === this.selectedChar;

            // Card background
            ctx.fillStyle = selected ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)';
            ctx.fillRect(cx, cy, cardW, cardH);
            ctx.strokeStyle = selected ? def.color : '#444';
            ctx.lineWidth = selected ? 3 : 1;
            ctx.strokeRect(cx, cy, cardW, cardH);

            // Character preview (bigger and facing up for selection)
            ctx.save();
            ctx.translate(cx + cardW / 2, cy + 75);
            ctx.scale(3, 3);
            ZGame.Assets.drawPlayer(ctx, keys[i], -Math.PI / 2, this.animFrame);
            ctx.restore();

            // Name
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 16px Arial';
            ctx.fillText(def.name, cx + cardW / 2, cy + 130);

            // Stats
            ctx.font = '12px Arial';
            ctx.textAlign = 'left';
            var sx = cx + 15;
            var sy = cy + 155;

            ctx.fillStyle = '#aaa';
            ctx.fillText('HP:', sx, sy);
            this._drawStatBar(ctx, sx + 40, sy - 8, 90, 10, def.hp / 160, '#4a4');

            ctx.fillText('SPD:', sx, sy + 22);
            this._drawStatBar(ctx, sx + 40, sy + 14, 90, 10, def.speed / 250, '#44a');

            ctx.fillStyle = '#ff4';
            ctx.textAlign = 'center';
            ctx.font = '11px Arial';
            ctx.fillText(def.desc, cx + cardW / 2, cy + cardH - 25);

            ctx.textAlign = 'center';

            // Click area
            this._addButton(cx, cy, cardW, cardH, '', 'selectChar_' + i);
        }

        // Start button
        var bw = 200, bh = 50;
        this._addButton(W / 2 - bw / 2, 400, bw, bh, 'START', 'startGame');
        this._addButton(W / 2 - bw / 2, 465, bw, bh, 'BACK', 'backToMain');

        // Draw visible buttons (not char cards)
        for (var i = keys.length; i < this.buttons.length; i++) {
            this._drawButton(ctx, this.buttons[i]);
        }

        ctx.font = '12px Arial';
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('A/D or Arrow Keys to select, Enter to start', W / 2, H - 20);
    },

    _drawStatBar: function(ctx, x, y, w, h, pct, color) {
        ctx.fillStyle = '#333';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w * pct, h);
    },

    drawLevelSelect: function(ctx, W, H) {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, W, H);

        ctx.textAlign = 'center';
        ctx.font = 'bold 32px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText('SELECT LEVEL', W / 2, 50);

        var cardW = 140, cardH = 160, gap = 15;
        var totalW = 3 * cardW + 2 * gap;
        var startX = W / 2 - totalW / 2;

        for (var i = 0; i < ZGame.Levels.length; i++) {
            var lvl = ZGame.Levels[i];
            var col = i % 3;
            var row = Math.floor(i / 3);
            var cx = startX + col * (cardW + gap);
            var cy = 80 + row * (cardH + gap);

            var unlocked = i <= ZGame.LevelProgress.unlockedLevel;

            ctx.fillStyle = unlocked ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)';
            ctx.fillRect(cx, cy, cardW, cardH);
            ctx.strokeStyle = unlocked ? '#666' : '#333';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx, cy, cardW, cardH);

            ctx.textAlign = 'center';

            // Level number
            ctx.font = 'bold 24px Arial';
            ctx.fillStyle = unlocked ? '#fff' : '#444';
            ctx.fillText((i + 1), cx + cardW / 2, cy + 35);

            // Name
            ctx.font = '13px Arial';
            ctx.fillStyle = unlocked ? '#ccc' : '#444';
            ctx.fillText(lvl.name, cx + cardW / 2, cy + 60);

            // Waves
            ctx.font = '11px Arial';
            ctx.fillStyle = '#888';
            ctx.fillText(lvl.waves + ' waves', cx + cardW / 2, cy + 80);

            // Stars
            var stars = ZGame.LevelProgress.stars[i];
            for (var s = 0; s < 3; s++) {
                ctx.fillStyle = s < stars ? '#ff4' : '#444';
                ctx.font = '16px Arial';
                ctx.fillText(s < stars ? '\u2605' : '\u2606', cx + cardW / 2 - 20 + s * 20, cy + 110);
            }

            // Lock icon
            if (!unlocked) {
                ctx.font = '28px Arial';
                ctx.fillStyle = '#555';
                ctx.fillText('\uD83D\uDD12', cx + cardW / 2, cy + 140);
            }

            if (unlocked) {
                this._addButton(cx, cy, cardW, cardH, '', 'selectLevel_' + i);
            }
        }

        var bw = 200, bh = 50;
        this._addButton(W / 2 - bw / 2, H - 80, bw, bh, 'BACK', 'backToMain');

        for (var i = ZGame.Levels.length; i < this.buttons.length; i++) {
            this._drawButton(ctx, this.buttons[i]);
        }
    },

    drawPause: function(ctx, W, H) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, W, H);

        ctx.textAlign = 'center';
        ctx.font = 'bold 40px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText('PAUSED', W / 2, H / 2 - 80);

        var bw = 200, bh = 50;
        this._addButton(W / 2 - bw / 2, H / 2 - 25, bw, bh, 'RESUME', 'resume');
        this._addButton(W / 2 - bw / 2, H / 2 + 40, bw, bh, 'MAIN MENU', 'mainMenu');

        for (var i = 0; i < this.buttons.length; i++) {
            this._drawButton(ctx, this.buttons[i]);
        }

        ctx.font = '13px Arial';
        ctx.fillStyle = '#666';
        ctx.fillText('Press ESC to resume', W / 2, H / 2 + 120);
    },

    drawGameOver: function(ctx, W, H) {
        ctx.fillStyle = 'rgba(30,0,0,0.85)';
        ctx.fillRect(0, 0, W, H);

        ctx.textAlign = 'center';
        ctx.font = 'bold 50px Arial';
        ctx.fillStyle = '#c33';
        ctx.fillText('GAME OVER', W / 2, H / 2 - 80);

        if (ZGame.game && ZGame.game.player) {
            var p = ZGame.game.player;
            ctx.font = '16px Arial';
            ctx.fillStyle = '#aaa';
            ctx.fillText('Score: ' + p.score, W / 2, H / 2 - 30);
            ctx.fillText('Kills: ' + p.kills, W / 2, H / 2 - 5);
            ctx.fillText('Wave: ' + ZGame.Spawner.waveNumber, W / 2, H / 2 + 20);
        }

        var bw = 200, bh = 50;
        this._addButton(W / 2 - bw / 2, H / 2 + 55, bw, bh, 'RETRY', 'retry');
        this._addButton(W / 2 - bw / 2, H / 2 + 120, bw, bh, 'MAIN MENU', 'mainMenu');

        for (var i = 0; i < this.buttons.length; i++) {
            this._drawButton(ctx, this.buttons[i]);
        }
    },

    drawLevelComplete: function(ctx, W, H) {
        ctx.fillStyle = 'rgba(0,20,0,0.85)';
        ctx.fillRect(0, 0, W, H);

        ctx.textAlign = 'center';
        ctx.font = 'bold 40px Arial';
        ctx.fillStyle = '#4f4';
        ctx.fillText('LEVEL COMPLETE!', W / 2, H / 2 - 100);

        var data = this.levelCompleteData || {};
        ctx.font = '16px Arial';
        ctx.fillStyle = '#ccc';
        ctx.fillText('Score: ' + (data.score || 0), W / 2, H / 2 - 55);
        ctx.fillText('Kills: ' + (data.kills || 0), W / 2, H / 2 - 30);

        // Stars
        var stars = data.stars || 0;
        ctx.font = '32px Arial';
        for (var s = 0; s < 3; s++) {
            ctx.fillStyle = s < stars ? '#ff4' : '#444';
            ctx.fillText(s < stars ? '\u2605' : '\u2606', W / 2 - 40 + s * 40, H / 2 + 10);
        }

        // Mission result
        if (data.missionDone) {
            ctx.fillStyle = '#4f4';
            ctx.font = '14px Arial';
            ctx.fillText('Mission Complete!', W / 2, H / 2 + 35);
        }

        // Reward
        if (data.reward) {
            ctx.fillStyle = '#ff4';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('Unlocked: ' + ZGame.WeaponDefs[data.reward].name + '!', W / 2, H / 2 + 60);
        }

        var bw = 200, bh = 50;
        this._addButton(W / 2 - bw / 2, H / 2 + 85, bw, bh, 'NEXT LEVEL', 'nextLevel');
        this._addButton(W / 2 - bw / 2, H / 2 + 150, bw, bh, 'MAIN MENU', 'mainMenu');

        for (var i = 0; i < this.buttons.length; i++) {
            this._drawButton(ctx, this.buttons[i]);
        }
    },

    drawVictory: function(ctx, W, H) {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, W, H);

        // Animated particles
        for (var i = 0; i < 20; i++) {
            var px = ((this.animFrame + i * 50) * 1.3) % W;
            var py = ((this.animFrame + i * 37) * 0.8) % H;
            ctx.fillStyle = ['#ff4', '#f44', '#4ff', '#4f4'][i % 4];
            ctx.globalAlpha = 0.3 + Math.sin(this.animFrame * 0.05 + i) * 0.2;
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.textAlign = 'center';
        ctx.font = 'bold 50px Arial';
        ctx.fillStyle = '#ff4';
        ctx.fillText('VICTORY!', W / 2, H / 2 - 80);

        ctx.font = 'bold 24px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText('You defeated the Hive Mind!', W / 2, H / 2 - 35);

        ctx.font = '16px Arial';
        ctx.fillStyle = '#aaa';
        ctx.fillText('The zombie threat has been eliminated...', W / 2, H / 2 - 5);
        ctx.fillText('...for now.', W / 2, H / 2 + 20);

        var bw = 200, bh = 50;
        this._addButton(W / 2 - bw / 2, H / 2 + 60, bw, bh, 'MAIN MENU', 'mainMenu');

        for (var i = 0; i < this.buttons.length; i++) {
            this._drawButton(ctx, this.buttons[i]);
        }
    }
};
