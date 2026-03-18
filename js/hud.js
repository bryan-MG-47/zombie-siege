var ZGame = ZGame || {};

ZGame.HUD = {
    notifications: [],
    notificationTimer: 0,

    addNotification: function(text, duration) {
        this.notifications.push({ text: text, timer: duration || 3 });
    },

    update: function(dt) {
        for (var i = this.notifications.length - 1; i >= 0; i--) {
            this.notifications[i].timer -= dt;
            if (this.notifications[i].timer <= 0) {
                this.notifications.splice(i, 1);
            }
        }
    },

    draw: function(ctx, player, spawner, levelDef) {
        var W = ctx.canvas.width;
        var H = ctx.canvas.height;

        // Health bar
        var hbX = 20, hbY = H - 50, hbW = 200, hbH = 20;
        ctx.fillStyle = '#333';
        ctx.fillRect(hbX, hbY, hbW, hbH);
        var hpPct = player.hp / player.maxHp;
        var hpColor = hpPct > 0.5 ? '#4a4' : hpPct > 0.25 ? '#aa4' : '#a44';
        ctx.fillStyle = hpColor;
        ctx.fillRect(hbX, hbY, hbW * hpPct, hbH);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(hbX, hbY, hbW, hbH);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(player.hp + ' / ' + player.maxHp, hbX + hbW / 2, hbY + 15);

        // Health label
        ctx.textAlign = 'left';
        ctx.font = 'bold 11px Arial';
        ctx.fillStyle = '#ccc';
        ctx.fillText('HP', hbX, hbY - 5);

        // XP bar
        var xpX = 20, xpY = H - 75, xpW = 200, xpH = 10;
        ctx.fillStyle = '#222';
        ctx.fillRect(xpX, xpY, xpW, xpH);
        ctx.fillStyle = '#66f';
        ctx.fillRect(xpX, xpY, xpW * (player.xp / player.xpToNext), xpH);
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 1;
        ctx.strokeRect(xpX, xpY, xpW, xpH);
        ctx.fillStyle = '#aaf';
        ctx.font = '10px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('LV ' + player.level, xpX, xpY - 3);

        // Weapon info
        var wDef = player.getWeaponDef();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(wDef.name, 20, H - 90);

        // Ammo
        var ammoStr = player.ammo[wDef.type] + ' / ' + wDef.magSize;
        if (player.reloading) ammoStr = 'RELOADING...';
        ctx.font = '13px Arial';
        ctx.fillStyle = player.reloading ? '#ff4' : '#ccc';
        ctx.fillText(ammoStr, 20, H - 105);

        // Weapon slots
        for (var i = 0; i < player.weapons.length; i++) {
            var slotX = 20 + i * 45;
            var slotY = H - 140;
            ctx.fillStyle = i === player.currentWeapon ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)';
            ctx.fillRect(slotX, slotY, 40, 25);
            ctx.strokeStyle = i === player.currentWeapon ? '#fff' : '#666';
            ctx.lineWidth = 1;
            ctx.strokeRect(slotX, slotY, 40, 25);
            ctx.fillStyle = '#fff';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText((i + 1) + ':' + ZGame.WeaponDefs[player.weapons[i]].name.substring(0, 3), slotX + 20, slotY + 16);
        }

        // Grenades
        ctx.textAlign = 'left';
        ctx.font = 'bold 13px Arial';
        ctx.fillStyle = '#8a8';
        ctx.fillText('G: ' + player.grenades, 250, H - 50 + 15);

        // Score
        ctx.textAlign = 'right';
        ctx.font = 'bold 16px Arial';
        ctx.fillStyle = '#ff4';
        ctx.fillText('Score: ' + player.score, W - 20, 30);

        // Kills
        ctx.font = '13px Arial';
        ctx.fillStyle = '#ccc';
        ctx.fillText('Kills: ' + player.kills, W - 20, 50);

        // Wave info
        ctx.textAlign = 'center';
        ctx.font = 'bold 18px Arial';
        ctx.fillStyle = '#fff';
        if (spawner.waveActive) {
            ctx.fillText('Wave ' + spawner.waveNumber + ' / ' + spawner.totalWaves, W / 2, 30);
            ctx.font = '13px Arial';
            ctx.fillStyle = '#aaa';
            ctx.fillText('Zombies: ' + spawner.getAliveCount(), W / 2, 50);
        } else if (!spawner.allWavesComplete) {
            ctx.fillText('Next wave in ' + Math.ceil(spawner.betweenWaveTimer), W / 2, 30);
        }

        // Level name
        if (levelDef) {
            ctx.textAlign = 'left';
            ctx.font = '12px Arial';
            ctx.fillStyle = '#888';
            ctx.fillText(levelDef.name, 20, 25);
        }

        // Mission
        if (levelDef && levelDef.mission) {
            ctx.textAlign = 'left';
            ctx.font = '11px Arial';
            ctx.fillStyle = '#aaa';
            ctx.fillText('Mission: ' + levelDef.mission.desc, 20, 45);
        }

        // Notifications
        for (var i = 0; i < this.notifications.length; i++) {
            var n = this.notifications[i];
            var alpha = Math.min(n.timer, 1);
            ctx.globalAlpha = alpha;
            ctx.textAlign = 'center';
            ctx.font = 'bold 20px Arial';
            ctx.fillStyle = '#ff4';
            ctx.fillText(n.text, W / 2, 100 + i * 30);
        }
        ctx.globalAlpha = 1;

        // Active buffs bar
        var buffColors = {
            speed: '#44aaff', damage: '#ff6600', shield: '#44aadd',
            rapidfire: '#ffdd22', magnet: '#cc66ff', nuke: '#dd44dd'
        };
        var buffNames = {
            speed: 'SPD', damage: 'DMG', shield: 'SHD',
            rapidfire: 'RPD', magnet: 'MAG'
        };
        var bIdx = 0;
        for (var bk in player.buffs) {
            if (player.buffs.hasOwnProperty(bk) && player.buffs[bk] > 0) {
                var bx = 20 + bIdx * 55;
                var by = H - 165;
                var timeLeft = player.buffs[bk];
                var flash = timeLeft < 2 && Math.floor(timeLeft * 5) % 2 === 0;
                ctx.fillStyle = flash ? 'rgba(255,255,255,0.2)' : (buffColors[bk] || '#888');
                ctx.globalAlpha = flash ? 0.5 : 0.8;
                ctx.fillRect(bx, by, 50, 16);
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText((buffNames[bk] || bk.toUpperCase()) + ' ' + Math.ceil(timeLeft) + 's', bx + 25, by + 12);
                bIdx++;
            }
        }

        // Minimap
        this.drawMinimap(ctx, player, spawner);

        // Controls hint (first few seconds)
        if (ZGame.game && ZGame.game.gameTime < 10) {
            ctx.textAlign = 'center';
            ctx.font = '11px Arial';
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText('WASD=Move | Mouse=Aim/Shoot | R=Reload | G=Grenade | 1-5=Weapons | ESC=Pause', W / 2, H - 10);
        }
    },

    drawMinimap: function(ctx, player, spawner) {
        var W = ctx.canvas.width;
        var mmSize = 120;
        var mmX = W - mmSize - 15;
        var mmY = 60;

        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(mmX, mmY, mmSize, mmSize);
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 1;
        ctx.strokeRect(mmX, mmY, mmSize, mmSize);

        var worldW = ZGame.Camera.worldW;
        var worldH = ZGame.Camera.worldH;
        var scaleX = mmSize / worldW;
        var scaleY = mmSize / worldH;

        // Player dot
        ctx.fillStyle = '#4f4';
        ctx.beginPath();
        ctx.arc(mmX + player.x * scaleX, mmY + player.y * scaleY, 2, 0, Math.PI * 2);
        ctx.fill();

        // Zombie dots
        for (var i = 0; i < spawner.zombies.length; i++) {
            var z = spawner.zombies[i];
            if (!z.alive) continue;
            ctx.fillStyle = z.type === 'boss' ? '#f0f' : z.type === 'tank' ? '#f80' : '#f44';
            var dotSize = z.type === 'boss' ? 3 : z.type === 'tank' ? 2 : 1;
            ctx.beginPath();
            ctx.arc(mmX + z.x * scaleX, mmY + z.y * scaleY, dotSize, 0, Math.PI * 2);
            ctx.fill();
        }
    }
};
