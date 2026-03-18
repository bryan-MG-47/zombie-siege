var ZGame = ZGame || {};

ZGame.Assets = {
    // Metal Slug-inspired chunky character drawing
    // Characters have: boots, legs, torso, arms, head with helmet/hat, weapon
    drawPlayer: function(ctx, character, angle, frame) {
        ctx.save();
        ctx.rotate(angle);

        var walk = Math.sin(frame * 0.25) * 3; // leg bob
        var armKick = Math.sin(frame * 0.12) * 1.5; // idle arm sway
        var breathe = Math.sin(frame * 0.06) * 0.5;

        switch (character) {
            case 'soldier':
                this._drawSoldier(ctx, walk, armKick, breathe, frame);
                break;
            case 'scout':
                this._drawScout(ctx, walk, armKick, breathe, frame);
                break;
            case 'heavy':
                this._drawHeavy(ctx, walk, armKick, breathe, frame);
                break;
            case 'medic':
                this._drawMedic(ctx, walk, armKick, breathe, frame);
                break;
            default:
                this._drawSoldier(ctx, walk, armKick, breathe, frame);
        }

        ctx.restore();
    },

    _drawSoldier: function(ctx, walk, armKick, breathe, frame) {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Boots (dark brown, thick)
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(-6, 6 + walk, 5, 5);
        ctx.fillRect(2, 6 - walk, 5, 5);
        // Boot soles
        ctx.fillStyle = '#2a1a0a';
        ctx.fillRect(-6, 10 + walk, 5, 2);
        ctx.fillRect(2, 10 - walk, 5, 2);

        // Pants (camo green)
        ctx.fillStyle = '#4a6a3a';
        ctx.fillRect(-6, 1 + walk, 5, 7);
        ctx.fillRect(2, 1 - walk, 5, 7);
        // Knee pads
        ctx.fillStyle = '#3a5a2a';
        ctx.fillRect(-5, 4 + walk, 3, 3);
        ctx.fillRect(3, 4 - walk, 3, 3);

        // Torso (military vest)
        ctx.fillStyle = '#5a7a4a';
        ctx.fillRect(-7, -8 + breathe, 15, 12);
        // Vest details
        ctx.fillStyle = '#4a6a3a';
        ctx.fillRect(-6, -6 + breathe, 4, 4); // pocket
        ctx.fillRect(3, -6 + breathe, 4, 4);   // pocket
        ctx.strokeStyle = '#3a5a2a';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(-6, -6 + breathe, 4, 4);
        ctx.strokeRect(3, -6 + breathe, 4, 4);
        // Belt
        ctx.fillStyle = '#5a4a2a';
        ctx.fillRect(-7, 1 + breathe, 15, 2);
        ctx.fillStyle = '#aa8a3a';
        ctx.fillRect(-1, 1 + breathe, 3, 2); // buckle

        // Back arm
        ctx.fillStyle = '#5a7a4a';
        ctx.fillRect(5, -5 + armKick + breathe, 4, 8);
        // Glove
        ctx.fillStyle = '#4a4a3a';
        ctx.fillRect(5, 2 + armKick + breathe, 4, 3);

        // Weapon (assault rifle)
        ctx.fillStyle = '#333';
        ctx.fillRect(8, -4 + breathe, 16, 3); // barrel
        ctx.fillStyle = '#444';
        ctx.fillRect(6, -5 + breathe, 8, 5);  // body
        ctx.fillStyle = '#5a4a2a';
        ctx.fillRect(6, -1 + breathe, 3, 4);  // grip
        ctx.fillStyle = '#555';
        ctx.fillRect(8, -6 + breathe, 2, 2);  // sight
        // Magazine
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(9, 0 + breathe, 3, 4);

        // Front arm
        ctx.fillStyle = '#5a7a4a';
        ctx.fillRect(5, -5 - armKick + breathe, 4, 8);
        ctx.fillStyle = '#4a4a3a';
        ctx.fillRect(5, 2 - armKick + breathe, 4, 3);

        // Head
        ctx.fillStyle = '#e8c090';
        ctx.beginPath();
        ctx.arc(1, -12 + breathe, 6, 0, Math.PI * 2);
        ctx.fill();
        // Helmet (military)
        ctx.fillStyle = '#4a6a3a';
        ctx.beginPath();
        ctx.arc(1, -14 + breathe, 7, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(-6, -14 + breathe, 14, 3);
        // Helmet band
        ctx.fillStyle = '#5a4a2a';
        ctx.fillRect(-6, -12 + breathe, 14, 1.5);
        // Eye
        ctx.fillStyle = '#222';
        ctx.fillRect(4, -13 + breathe, 2, 2);
        // Chin/jaw
        ctx.fillStyle = '#d4a878';
        ctx.fillRect(3, -8 + breathe, 4, 2);

        // Dog tags
        ctx.strokeStyle = '#aaa';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, -6 + breathe);
        ctx.lineTo(-2, -3 + breathe);
        ctx.stroke();
        ctx.fillStyle = '#bbb';
        ctx.fillRect(-3, -3 + breathe, 2, 3);
    },

    _drawScout: function(ctx, walk, armKick, breathe, frame) {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 11, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Running boots (lighter)
        ctx.fillStyle = '#445566';
        ctx.fillRect(-5, 7 + walk * 1.3, 4, 4);
        ctx.fillRect(2, 7 - walk * 1.3, 4, 4);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-5, 9 + walk * 1.3, 4, 1); // stripe
        ctx.fillRect(2, 9 - walk * 1.3, 4, 1);

        // Slim pants (dark blue tactical)
        ctx.fillStyle = '#2a3a5a';
        ctx.fillRect(-5, 1 + walk * 1.3, 4, 7);
        ctx.fillRect(2, 1 - walk * 1.3, 4, 7);

        // Slim torso (blue jacket)
        ctx.fillStyle = '#3a6cb4';
        ctx.fillRect(-6, -7 + breathe, 13, 10);
        // Zipper
        ctx.fillStyle = '#aaa';
        ctx.fillRect(0, -7 + breathe, 1, 10);
        // Collar
        ctx.fillStyle = '#2a5ca4';
        ctx.fillRect(-5, -8 + breathe, 11, 2);

        // Belt with pouches
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(-6, 1 + breathe, 13, 2);
        ctx.fillStyle = '#4a4a4a';
        ctx.fillRect(-6, -1 + breathe, 3, 3); // pouch
        ctx.fillRect(5, -1 + breathe, 3, 3);

        // Arms (lean)
        ctx.fillStyle = '#3a6cb4';
        ctx.fillRect(4, -4 + armKick * 1.5 + breathe, 3, 7);
        ctx.fillStyle = '#e8c090';
        ctx.fillRect(4, 2 + armKick * 1.5 + breathe, 3, 2); // bare hand

        // Weapon (dual SMGs vibes - compact)
        ctx.fillStyle = '#333';
        ctx.fillRect(7, -3 + breathe, 12, 2.5);
        ctx.fillStyle = '#444';
        ctx.fillRect(5, -4 + breathe, 7, 4);
        ctx.fillStyle = '#555';
        ctx.fillRect(7, -5 + breathe, 1.5, 1.5); // red dot sight

        // Head
        ctx.fillStyle = '#d4a070';
        ctx.beginPath();
        ctx.arc(1, -11 + breathe, 5.5, 0, Math.PI * 2);
        ctx.fill();
        // Beret (angled)
        ctx.fillStyle = '#2a3a8a';
        ctx.beginPath();
        ctx.moveTo(-5, -14 + breathe);
        ctx.lineTo(7, -14 + breathe);
        ctx.lineTo(8, -17 + breathe);
        ctx.lineTo(-3, -16 + breathe);
        ctx.closePath();
        ctx.fill();
        // Goggles on forehead
        ctx.fillStyle = '#ff8800';
        ctx.fillRect(-3, -14 + breathe, 8, 2);
        ctx.fillStyle = '#ffaa33';
        ctx.fillRect(-2, -14 + breathe, 3, 2);
        ctx.fillRect(3, -14 + breathe, 3, 2);
        // Eye
        ctx.fillStyle = '#222';
        ctx.fillRect(4, -12 + breathe, 2, 1.5);
        // Smirk
        ctx.fillStyle = '#c0886a';
        ctx.fillRect(4, -9 + breathe, 2, 1);

        // Scarf (flowing)
        var scarfWave = Math.sin(frame * 0.15) * 2;
        ctx.fillStyle = '#cc3333';
        ctx.fillRect(-7, -6 + breathe, 3, 5);
        ctx.fillRect(-9, -4 + breathe + scarfWave, 3, 6);
    },

    _drawHeavy: function(ctx, walk, armKick, breathe, frame) {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(0, 3, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Big boots
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(-8, 8 + walk * 0.6, 6, 6);
        ctx.fillRect(3, 8 - walk * 0.6, 6, 6);
        ctx.fillStyle = '#555';
        ctx.fillRect(-8, 8 + walk * 0.6, 6, 1); // steel toe
        ctx.fillRect(3, 8 - walk * 0.6, 6, 1);

        // Thick pants
        ctx.fillStyle = '#5a3a2a';
        ctx.fillRect(-8, 1 + walk * 0.6, 7, 9);
        ctx.fillRect(2, 1 - walk * 0.6, 7, 9);

        // Big torso (armored vest)
        ctx.fillStyle = '#7a4a32';
        ctx.fillRect(-10, -10 + breathe, 21, 14);
        // Armor plates
        ctx.fillStyle = '#6a3a22';
        ctx.fillRect(-9, -9 + breathe, 9, 5);
        ctx.fillRect(1, -9 + breathe, 9, 5);
        ctx.strokeStyle = '#5a2a12';
        ctx.lineWidth = 0.7;
        ctx.strokeRect(-9, -9 + breathe, 9, 5);
        ctx.strokeRect(1, -9 + breathe, 9, 5);
        // Ammo belt across chest
        ctx.fillStyle = '#aa8a3a';
        for (var b = 0; b < 5; b++) {
            ctx.fillRect(-8 + b * 4, -3 + breathe, 3, 4);
        }
        ctx.fillStyle = '#887020';
        for (var b = 0; b < 5; b++) {
            ctx.fillRect(-8 + b * 4, -3 + breathe, 3, 1.5);
        }

        // Belt
        ctx.fillStyle = '#5a4a2a';
        ctx.fillRect(-10, 2 + breathe, 21, 2);
        // Grenade on belt
        ctx.fillStyle = '#556633';
        ctx.beginPath();
        ctx.arc(-8, 3 + breathe, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(9, 3 + breathe, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Big arms
        ctx.fillStyle = '#7a4a32';
        ctx.fillRect(7, -7 + breathe, 6, 10);
        ctx.fillStyle = '#4a4a3a';
        ctx.fillRect(7, 2 + breathe, 6, 4); // gloves

        // Weapon (heavy minigun/LMG)
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(10, -6 + breathe, 18, 4); // barrels
        ctx.fillRect(10, -3 + breathe, 18, 4);
        ctx.fillStyle = '#444';
        ctx.fillRect(8, -8 + breathe, 10, 10); // body
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(28, -3 + breathe, 3, 0, Math.PI * 2); // barrel end
        ctx.fill();
        // Ammo box
        ctx.fillStyle = '#5a5a3a';
        ctx.fillRect(8, 2 + breathe, 7, 6);
        ctx.fillStyle = '#aa8a3a';
        ctx.fillRect(9, 3 + breathe, 5, 2); // ammo showing

        // Head (smaller relative to body)
        ctx.fillStyle = '#c89878';
        ctx.beginPath();
        ctx.arc(1, -15 + breathe, 6, 0, Math.PI * 2);
        ctx.fill();
        // Bandana
        ctx.fillStyle = '#8a2222';
        ctx.fillRect(-5, -18 + breathe, 12, 4);
        ctx.fillStyle = '#6a1212';
        ctx.fillRect(-5, -15 + breathe, 12, 1.5);
        // Bandana tail
        ctx.fillStyle = '#8a2222';
        ctx.fillRect(-7, -17 + breathe, 3, 7);
        // Cigar
        ctx.fillStyle = '#aa7744';
        ctx.fillRect(5, -12 + breathe, 6, 2);
        ctx.fillStyle = '#ff6600';
        ctx.fillRect(10, -12 + breathe, 2, 2); // ember
        // Stubble/jaw
        ctx.fillStyle = '#b08060';
        ctx.fillRect(3, -11 + breathe, 4, 3);
        // Eye (angry)
        ctx.fillStyle = '#222';
        ctx.fillRect(4, -16 + breathe, 2.5, 1.5);
        // Scar
        ctx.strokeStyle = '#a07060';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-1, -18 + breathe);
        ctx.lineTo(2, -12 + breathe);
        ctx.stroke();
    },

    _drawMedic: function(ctx, walk, armKick, breathe, frame) {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // White boots
        ctx.fillStyle = '#ddd';
        ctx.fillRect(-5, 7 + walk, 4, 4);
        ctx.fillRect(2, 7 - walk, 4, 4);
        ctx.fillStyle = '#cc3333';
        ctx.fillRect(-5, 7 + walk, 4, 1); // red trim
        ctx.fillRect(2, 7 - walk, 4, 1);

        // White pants
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(-5, 1 + walk, 4, 7);
        ctx.fillRect(2, 1 - walk, 4, 7);

        // White coat/torso
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(-7, -8 + breathe, 15, 12);
        // Coat flaps
        ctx.fillStyle = '#e0e0e0';
        ctx.fillRect(-7, 0 + breathe, 6, 5);
        ctx.fillRect(2, 0 + breathe, 6, 5);
        // Red cross on chest
        ctx.fillStyle = '#cc3333';
        ctx.fillRect(-2, -6 + breathe, 5, 2);
        ctx.fillRect(0, -8 + breathe, 1.5, 6);
        // Pockets
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(-6, -2 + breathe, 4, 3);
        ctx.strokeRect(3, -2 + breathe, 4, 3);
        // Stethoscope
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-2, -6 + breathe);
        ctx.quadraticCurveTo(-5, -2 + breathe, -4, 1 + breathe);
        ctx.stroke();
        ctx.fillStyle = '#888';
        ctx.beginPath();
        ctx.arc(-4, 1 + breathe, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Arms
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(5, -4 + armKick + breathe, 3, 7);
        // Rubber gloves (blue)
        ctx.fillStyle = '#6699cc';
        ctx.fillRect(5, 2 + armKick + breathe, 3, 3);

        // Weapon (compact pistol - medics carry light)
        ctx.fillStyle = '#444';
        ctx.fillRect(8, -3 + breathe, 10, 2.5);
        ctx.fillStyle = '#555';
        ctx.fillRect(6, -4 + breathe, 6, 4);
        // Syringe on back
        ctx.fillStyle = '#88ccff';
        ctx.fillRect(-9, -5 + breathe, 2, 8);
        ctx.fillStyle = '#aaddff';
        ctx.fillRect(-9, -5 + breathe, 2, 3);
        ctx.fillStyle = '#ccc';
        ctx.fillRect(-9, 2 + breathe, 2, 2); // needle

        // Head
        ctx.fillStyle = '#e8c090';
        ctx.beginPath();
        ctx.arc(1, -12 + breathe, 5.5, 0, Math.PI * 2);
        ctx.fill();
        // Medical cap
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(1, -14 + breathe, 6, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(-5, -14 + breathe, 12, 2);
        // Red cross on cap
        ctx.fillStyle = '#cc3333';
        ctx.fillRect(-1, -17 + breathe, 4, 1.5);
        ctx.fillRect(0, -18 + breathe, 1.5, 4);
        // Glasses
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(2, -13 + breathe, 4, 3);
        ctx.strokeRect(-3, -13 + breathe, 4, 3);
        ctx.beginPath();
        ctx.moveTo(1, -12 + breathe);
        ctx.lineTo(2, -12 + breathe);
        ctx.stroke();
        // Lens shine
        ctx.fillStyle = 'rgba(180,220,255,0.4)';
        ctx.fillRect(3, -13 + breathe, 2, 1.5);
        // Gentle expression
        ctx.fillStyle = '#222';
        ctx.fillRect(3, -12 + breathe, 1.5, 1.5);
        ctx.fillRect(-2, -12 + breathe, 1.5, 1.5);

        // Medkit backpack
        ctx.fillStyle = '#eee';
        ctx.fillRect(-9, -8 + breathe, 5, 8);
        ctx.strokeStyle = '#cc3333';
        ctx.lineWidth = 1;
        ctx.strokeRect(-9, -8 + breathe, 5, 8);
        ctx.fillStyle = '#cc3333';
        ctx.fillRect(-8, -6 + breathe, 3, 1);
        ctx.fillRect(-7, -7 + breathe, 1, 3);
    },

    // Zombie drawing - also upgraded
    drawZombie: function(ctx, type, angle, frame, health, maxHealth) {
        ctx.save();
        ctx.rotate(angle);

        var wobble = Math.sin(frame * 0.1) * 0.06;
        ctx.rotate(wobble);
        var walk = Math.sin(frame * 0.12) * 2;

        switch (type) {
            case 'walker':
                this._drawZombieWalker(ctx, walk, frame);
                break;
            case 'runner':
                this._drawZombieRunner(ctx, walk, frame);
                break;
            case 'tank':
                this._drawZombieTank(ctx, walk, frame);
                break;
            case 'spitter':
                this._drawZombieSpitter(ctx, walk, frame);
                break;
            case 'exploder':
                this._drawZombieExploder(ctx, walk, frame);
                break;
            case 'boss':
                this._drawBoss(ctx, walk, frame);
                break;
            default:
                this._drawZombieWalker(ctx, walk, frame);
        }

        ctx.restore();

        // Health bar
        if (health < maxHealth && type !== 'boss') {
            var barW = type === 'tank' ? 34 : 22;
            ctx.fillStyle = '#222';
            ctx.fillRect(-barW / 2, -22, barW, 4);
            ctx.fillStyle = health / maxHealth > 0.5 ? '#e33' : '#f80';
            ctx.fillRect(-barW / 2 + 0.5, -21.5, (barW - 1) * (health / maxHealth), 3);
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 0.5;
            ctx.strokeRect(-barW / 2, -22, barW, 4);
        }
    },

    _drawZombieWalker: function(ctx, walk, frame) {
        // Shambling corpse in torn clothes
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 11, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs (torn pants)
        ctx.fillStyle = '#4a5a3a';
        ctx.fillRect(-5, 3 + walk, 4, 7);
        ctx.fillRect(2, 3 - walk, 4, 7);
        // Torn edges
        ctx.fillStyle = '#3a4a2a';
        ctx.fillRect(-5, 8 + walk, 2, 2);
        ctx.fillRect(4, 8 - walk, 2, 2);

        // Body (ripped shirt)
        ctx.fillStyle = '#5a7a4a';
        ctx.fillRect(-6, -6, 13, 11);
        // Exposed ribs/flesh
        ctx.fillStyle = '#8a4a3a';
        ctx.fillRect(-4, -3, 3, 4);
        // Torn shirt detail
        ctx.fillStyle = '#4a6a3a';
        ctx.fillRect(2, -5, 4, 3);

        // Arms (reaching out)
        var armReach = Math.sin(frame * 0.08) * 2;
        ctx.fillStyle = '#5a8a4a';
        ctx.fillRect(6, -6 + armReach, 9, 3);
        ctx.fillRect(6, 2 - armReach, 9, 3);
        // Zombie hands (bony)
        ctx.fillStyle = '#6a9a5a';
        ctx.fillRect(14, -6 + armReach, 3, 4);
        ctx.fillRect(14, 1 - armReach, 3, 4);

        // Head
        ctx.fillStyle = '#5a8a4a';
        ctx.beginPath();
        ctx.arc(2, -10, 5.5, 0, Math.PI * 2);
        ctx.fill();
        // Sunken eye
        ctx.fillStyle = '#ff4';
        ctx.fillRect(5, -11, 2, 2);
        // Open mouth
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(4, -8, 3, 2);
        // Wound on head
        ctx.fillStyle = '#8a3a2a';
        ctx.fillRect(-1, -12, 3, 2);
    },

    _drawZombieRunner: function(ctx, walk, frame) {
        var runLean = 0.15; // leaning forward
        ctx.rotate(runLean);
        var fastWalk = Math.sin(frame * 0.3) * 4;

        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 9, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Thin legs (fast)
        ctx.fillStyle = '#6a5a4a';
        ctx.fillRect(-4, 3 + fastWalk, 3, 7);
        ctx.fillRect(2, 3 - fastWalk, 3, 7);

        // Lean body
        ctx.fillStyle = '#7a6a5a';
        ctx.fillRect(-5, -5, 11, 10);
        // Torn/exposed
        ctx.fillStyle = '#9a5a4a';
        ctx.fillRect(-3, -2, 4, 3); // wound

        // Long gangly arms
        var armSwing = Math.sin(frame * 0.3) * 5;
        ctx.fillStyle = '#7a6a5a';
        ctx.save();
        ctx.translate(5, -3);
        ctx.rotate(armSwing * 0.05);
        ctx.fillRect(0, 0, 12, 2.5);
        ctx.fillStyle = '#8a7a6a';
        ctx.fillRect(11, -1, 3, 4); // claws
        ctx.restore();

        ctx.save();
        ctx.translate(5, 2);
        ctx.rotate(-armSwing * 0.05);
        ctx.fillRect(0, 0, 12, 2.5);
        ctx.fillStyle = '#8a7a6a';
        ctx.fillRect(11, -1, 3, 4);
        ctx.restore();

        // Head (crazed)
        ctx.fillStyle = '#7a6a5a';
        ctx.beginPath();
        ctx.arc(2, -9, 5, 0, Math.PI * 2);
        ctx.fill();
        // Wild eyes
        ctx.fillStyle = '#ff2200';
        ctx.fillRect(4, -10, 2.5, 2.5);
        // Screaming mouth
        ctx.fillStyle = '#2a1a0a';
        ctx.beginPath();
        ctx.ellipse(5, -6, 2.5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Teeth
        ctx.fillStyle = '#ddd';
        ctx.fillRect(3, -7, 1, 1);
        ctx.fillRect(6, -7, 1, 1);
        // Stringy hair
        ctx.strokeStyle = '#5a4a3a';
        ctx.lineWidth = 1;
        for (var h = 0; h < 4; h++) {
            ctx.beginPath();
            ctx.moveTo(-1 + h * 2, -13);
            ctx.lineTo(-3 + h * 2 + Math.sin(frame * 0.2 + h) * 2, -17);
            ctx.stroke();
        }
    },

    _drawZombieTank: function(ctx, walk, frame) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 4, 20, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Massive legs
        ctx.fillStyle = '#4a2a2a';
        ctx.fillRect(-10, 5 + walk * 0.4, 8, 9);
        ctx.fillRect(3, 5 - walk * 0.4, 8, 9);
        // Feet
        ctx.fillStyle = '#3a1a1a';
        ctx.fillRect(-11, 12 + walk * 0.4, 9, 3);
        ctx.fillRect(3, 12 - walk * 0.4, 9, 3);

        // Huge torso
        ctx.fillStyle = '#5a3a3a';
        ctx.beginPath();
        ctx.ellipse(0, -2, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3a2020';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Muscle lines
        ctx.strokeStyle = '#4a2a2a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-6, -8);
        ctx.lineTo(-4, 2);
        ctx.moveTo(6, -8);
        ctx.lineTo(4, 2);
        ctx.stroke();
        // Wounds/stitches
        ctx.strokeStyle = '#7a4a4a';
        ctx.lineWidth = 0.8;
        for (var s = 0; s < 3; s++) {
            var sx = -5 + s * 5;
            ctx.beginPath();
            ctx.moveTo(sx, -4);
            ctx.lineTo(sx + 1, 0);
            ctx.moveTo(sx - 1, -3);
            ctx.lineTo(sx + 2, -1);
            ctx.stroke();
        }

        // Huge arms
        ctx.fillStyle = '#5a3a3a';
        ctx.fillRect(12, -8, 7, 14);
        ctx.fillRect(12, -10, 7, 4);
        // Fists
        ctx.fillStyle = '#4a2a2a';
        ctx.fillRect(12, 5, 8, 6);
        ctx.fillRect(12, -12, 8, 4);

        // Small head (on huge body)
        ctx.fillStyle = '#5a3a3a';
        ctx.beginPath();
        ctx.arc(2, -16, 6, 0, Math.PI * 2);
        ctx.fill();
        // Tiny angry eyes
        ctx.fillStyle = '#ff0';
        ctx.fillRect(4, -17, 3, 2);
        // Heavy brow
        ctx.fillStyle = '#4a2a2a';
        ctx.fillRect(2, -19, 6, 2);
        // Jaw
        ctx.fillStyle = '#4a2a2a';
        ctx.fillRect(2, -12, 5, 3);
    },

    _drawZombieSpitter: function(ctx, walk, frame) {
        var pulse = Math.sin(frame * 0.12) * 0.5;

        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs
        ctx.fillStyle = '#3a6a2a';
        ctx.fillRect(-4, 3 + walk, 3, 6);
        ctx.fillRect(2, 3 - walk, 3, 6);

        // Bloated body
        ctx.fillStyle = '#4a8a3a';
        ctx.beginPath();
        ctx.ellipse(0, -2, 10, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Acid sacs (glowing bumps)
        ctx.fillStyle = 'rgba(100,255,50,0.5)';
        ctx.beginPath();
        ctx.arc(-4, -4, 3 + pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(3, 0, 2.5 + pulse, 0, Math.PI * 2);
        ctx.fill();
        // Acid dripping
        ctx.fillStyle = '#7aff3a';
        var dripLen = 2 + Math.sin(frame * 0.1) * 2;
        ctx.fillRect(-5, 4, 1.5, dripLen);
        ctx.fillRect(4, 3, 1.5, dripLen + 1);

        // Thin arms
        ctx.fillStyle = '#4a8a3a';
        ctx.fillRect(6, -4, 6, 2.5);
        ctx.fillRect(6, 1, 6, 2.5);

        // Head with huge mouth
        ctx.fillStyle = '#4a8a3a';
        ctx.beginPath();
        ctx.arc(2, -10, 5, 0, Math.PI * 2);
        ctx.fill();
        // Glowing eyes
        ctx.fillStyle = '#aff';
        ctx.fillRect(4, -11, 2, 2);
        // Giant acid mouth (stretches when spitting)
        ctx.fillStyle = '#7aff3a';
        ctx.beginPath();
        ctx.ellipse(6, -7, 4, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3a5a2a';
        ctx.beginPath();
        ctx.ellipse(6, -7, 2.5, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Acid glow aura
        ctx.fillStyle = 'rgba(100,255,50,' + (0.06 + pulse * 0.04) + ')';
        ctx.beginPath();
        ctx.arc(0, -2, 16, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawZombieExploder: function(ctx, walk, frame) {
        var pulse = 1 + Math.sin(frame * 0.18) * 0.1;
        var glowAlpha = 0.15 + Math.sin(frame * 0.18) * 0.1;
        ctx.scale(pulse, pulse);

        // Warning glow
        ctx.fillStyle = 'rgba(255,100,0,' + glowAlpha + ')';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(0, 3, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Short stumpy legs
        ctx.fillStyle = '#6a3a1a';
        ctx.fillRect(-5, 5 + walk * 0.5, 4, 5);
        ctx.fillRect(2, 5 - walk * 0.5, 4, 5);

        // Bloated round body (about to pop)
        ctx.fillStyle = '#8a4a2a';
        ctx.beginPath();
        ctx.arc(0, -1, 12, 0, Math.PI * 2);
        ctx.fill();
        // Glowing cracks
        ctx.strokeStyle = 'rgba(255,150,0,' + (0.5 + Math.sin(frame * 0.2) * 0.3) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-3, -8);
        ctx.lineTo(-1, 2);
        ctx.moveTo(4, -6);
        ctx.lineTo(2, 4);
        ctx.moveTo(-6, -2);
        ctx.lineTo(1, 1);
        ctx.stroke();
        // Internal glow
        ctx.fillStyle = 'rgba(255,120,20,' + (0.2 + Math.sin(frame * 0.15) * 0.15) + ')';
        ctx.beginPath();
        ctx.arc(0, -1, 8, 0, Math.PI * 2);
        ctx.fill();

        // Tiny arms
        ctx.fillStyle = '#8a4a2a';
        ctx.fillRect(8, -3, 5, 3);
        ctx.fillRect(8, 1, 5, 3);

        // Small head
        ctx.fillStyle = '#8a4a2a';
        ctx.beginPath();
        ctx.arc(1, -12, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Panicked eyes
        ctx.fillStyle = '#ff8800';
        ctx.fillRect(3, -13, 2, 2);
        // Open mouth (screaming)
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(4, -10, 2, 0, Math.PI * 2);
        ctx.fill();
    },

    _drawBoss: function(ctx, walk, frame) {
        var bPulse = 1 + Math.sin(frame * 0.06) * 0.04;
        ctx.scale(bPulse, bPulse);

        // Huge shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(0, 8, 38, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tentacle base (8 tentacles)
        for (var t = 0; t < 8; t++) {
            var ta = (t / 8) * Math.PI * 2 + frame * 0.015;
            var tWave = Math.sin(frame * 0.04 + t * 1.2) * 8;
            ctx.strokeStyle = '#5a2a5a';
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(Math.cos(ta) * 25, Math.sin(ta) * 20);
            ctx.quadraticCurveTo(
                Math.cos(ta + 0.3) * 45 + tWave, Math.sin(ta + 0.3) * 40 + tWave,
                Math.cos(ta + 0.6) * 40, Math.sin(ta + 0.6) * 35
            );
            ctx.stroke();
            // Tentacle suckers
            ctx.fillStyle = '#7a4a7a';
            ctx.beginPath();
            ctx.arc(Math.cos(ta + 0.6) * 40, Math.sin(ta + 0.6) * 35, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Main body (pulsating mass)
        ctx.fillStyle = '#3a1a3a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 35, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5a2a5a';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Organic texture
        ctx.fillStyle = '#4a2a4a';
        for (var i = 0; i < 6; i++) {
            var ox = Math.sin(i * 1.8 + frame * 0.01) * 15;
            var oy = Math.cos(i * 2.3 + frame * 0.01) * 12;
            ctx.beginPath();
            ctx.arc(ox, oy, 5 + Math.sin(frame * 0.05 + i) * 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Central eye cluster
        var eyePositions = [
            { x: 8, y: -8, r: 6 },
            { x: 14, y: 0, r: 5 },
            { x: 8, y: 8, r: 6 },
            { x: 0, y: 0, r: 4 }
        ];
        for (var e = 0; e < eyePositions.length; e++) {
            var ep = eyePositions[e];
            // Eye socket
            ctx.fillStyle = '#1a0a1a';
            ctx.beginPath();
            ctx.arc(ep.x, ep.y, ep.r + 1, 0, Math.PI * 2);
            ctx.fill();
            // Iris
            ctx.fillStyle = '#cc0000';
            ctx.beginPath();
            ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
            ctx.fill();
            // Pupil
            ctx.fillStyle = '#220000';
            ctx.beginPath();
            ctx.arc(ep.x + 1, ep.y, ep.r * 0.5, 0, Math.PI * 2);
            ctx.fill();
            // Shine
            ctx.fillStyle = 'rgba(255,150,150,0.3)';
            ctx.beginPath();
            ctx.arc(ep.x - 1, ep.y - 1, ep.r * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Mouth (underneath eyes)
        ctx.fillStyle = '#1a0a1a';
        ctx.beginPath();
        ctx.ellipse(18, 0, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        // Teeth/mandibles
        ctx.fillStyle = '#8a7a6a';
        for (var t = 0; t < 5; t++) {
            var ty = -7 + t * 3.5;
            ctx.fillRect(16, ty, 5, 1.5);
        }

        // Aura
        ctx.fillStyle = 'rgba(100,0,150,' + (0.04 + Math.sin(frame * 0.05) * 0.03) + ')';
        ctx.beginPath();
        ctx.arc(0, 0, 50, 0, Math.PI * 2);
        ctx.fill();
    },

    // Environment backgrounds - more atmospheric
    drawEnvironment: function(ctx, levelIndex, camera, worldW, worldH) {
        var envStyles = [
            { ground: '#2e2e2e', line: '#383838', accent: '#444' },   // City
            { ground: '#1e2e1e', line: '#283828', accent: '#2a3a2a' }, // Cemetery
            { ground: '#363636', line: '#404040', accent: '#4a4a4a' }, // Hospital
            { ground: '#2e2e1e', line: '#383828', accent: '#3a3a2a' }, // Industrial
            { ground: '#2a2a2a', line: '#343434', accent: '#3a3a3a' }, // Military
            { ground: '#1e0e1e', line: '#281828', accent: '#2a1a2a' }  // Hive
        ];

        var env = envStyles[levelIndex] || envStyles[0];

        ctx.fillStyle = env.ground;
        ctx.fillRect(0, 0, worldW, worldH);

        // Subtle grid
        ctx.strokeStyle = env.line;
        ctx.lineWidth = 0.5;
        var gridSize = 48;
        var startX = Math.floor(camera.x / gridSize) * gridSize;
        var startY = Math.floor(camera.y / gridSize) * gridSize;
        var endX = startX + camera.viewW + gridSize * 2;
        var endY = startY + camera.viewH + gridSize * 2;

        ctx.beginPath();
        for (var x = startX; x < endX; x += gridSize) {
            ctx.moveTo(x, startY);
            ctx.lineTo(x, endY);
        }
        for (var y = startY; y < endY; y += gridSize) {
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
        }
        ctx.stroke();

        // World border
        ctx.strokeStyle = '#f44';
        ctx.lineWidth = 3;
        ctx.strokeRect(2, 2, worldW - 4, worldH - 4);
    },

    // Obstacles
    drawObstacle: function(ctx, obstacle) {
        ctx.save();
        ctx.translate(obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2);

        switch (obstacle.type) {
            case 'car':
                // Shadow
                ctx.fillStyle = 'rgba(0,0,0,0.3)';
                ctx.fillRect(-obstacle.w / 2 + 3, -obstacle.h / 2 + 3, obstacle.w, obstacle.h);
                ctx.fillStyle = obstacle.color || '#556';
                ctx.fillRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
                ctx.fillStyle = '#334';
                ctx.fillRect(-obstacle.w / 2 + 3, -obstacle.h / 2 + 3, obstacle.w - 6, obstacle.h - 6);
                ctx.fillStyle = '#88a';
                ctx.fillRect(-obstacle.w / 4, -obstacle.h / 2 + 2, obstacle.w / 2, obstacle.h / 4);
                // Headlights
                ctx.fillStyle = '#cc9';
                ctx.fillRect(obstacle.w / 2 - 4, -obstacle.h / 2 + 3, 3, 4);
                ctx.fillRect(obstacle.w / 2 - 4, obstacle.h / 2 - 7, 3, 4);
                break;

            case 'barricade':
                ctx.fillStyle = 'rgba(0,0,0,0.2)';
                ctx.fillRect(-obstacle.w / 2 + 2, -obstacle.h / 2 + 2, obstacle.w, obstacle.h);
                ctx.fillStyle = '#8a7a5a';
                ctx.fillRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
                ctx.strokeStyle = '#6a5a3a';
                ctx.lineWidth = 2;
                ctx.strokeRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
                ctx.strokeStyle = '#7a6a4a';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-obstacle.w / 2, -obstacle.h / 2);
                ctx.lineTo(obstacle.w / 2, obstacle.h / 2);
                ctx.moveTo(obstacle.w / 2, -obstacle.h / 2);
                ctx.lineTo(-obstacle.w / 2, obstacle.h / 2);
                ctx.stroke();
                break;

            case 'crate':
                ctx.fillStyle = 'rgba(0,0,0,0.2)';
                ctx.fillRect(-obstacle.w / 2 + 2, -obstacle.h / 2 + 2, obstacle.w, obstacle.h);
                ctx.fillStyle = '#9a8a6a';
                ctx.fillRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
                ctx.strokeStyle = '#7a6a4a';
                ctx.lineWidth = 2;
                ctx.strokeRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
                ctx.beginPath();
                ctx.moveTo(0, -obstacle.h / 2);
                ctx.lineTo(0, obstacle.h / 2);
                ctx.moveTo(-obstacle.w / 2, 0);
                ctx.lineTo(obstacle.w / 2, 0);
                ctx.stroke();
                break;

            case 'grave':
                ctx.fillStyle = '#666';
                ctx.fillRect(-6, -12, 12, 20);
                ctx.fillRect(-8, -12, 16, 3);
                ctx.fillStyle = '#555';
                ctx.fillRect(-3, -9, 6, 2);
                ctx.strokeStyle = '#777';
                ctx.lineWidth = 0.5;
                ctx.strokeRect(-6, -12, 12, 20);
                break;

            case 'pillar':
                ctx.fillStyle = 'rgba(0,0,0,0.2)';
                ctx.beginPath();
                ctx.arc(2, 2, obstacle.w / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#888';
                ctx.beginPath();
                ctx.arc(0, 0, obstacle.w / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#666';
                ctx.lineWidth = 2;
                ctx.stroke();
                break;

            case 'barrel':
                ctx.fillStyle = 'rgba(0,0,0,0.2)';
                ctx.beginPath();
                ctx.arc(2, 2, obstacle.w / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = obstacle.color || '#885533';
                ctx.beginPath();
                ctx.arc(0, 0, obstacle.w / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#553311';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.strokeStyle = '#776633';
                ctx.beginPath();
                ctx.arc(0, 0, obstacle.w / 2 - 4, 0, Math.PI * 2);
                ctx.stroke();
                break;

            case 'hive_wall':
                ctx.fillStyle = '#3a1a3a';
                ctx.fillRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
                ctx.fillStyle = '#5a3a5a';
                for (var i = 0; i < 5; i++) {
                    var bx = (Math.sin(i * 2.3) * 0.3) * obstacle.w;
                    var by = (Math.cos(i * 1.7) * 0.3) * obstacle.h;
                    ctx.beginPath();
                    ctx.arc(bx, by, 6, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.strokeStyle = '#6a3a6a';
                ctx.lineWidth = 1;
                ctx.strokeRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
                break;

            default:
                ctx.fillStyle = '#777';
                ctx.fillRect(-obstacle.w / 2, -obstacle.h / 2, obstacle.w, obstacle.h);
        }

        ctx.restore();
    },

    // Pickup items - more variety now
    drawPickup: function(ctx, type, frame) {
        var bob = Math.sin(frame * 0.08) * 3;
        ctx.save();
        ctx.translate(0, bob);

        // Glow ring
        var glowAlpha = 0.15 + Math.sin(frame * 0.1) * 0.08;
        var glowColor = {
            health: 'rgba(255,60,60,',
            ammo: 'rgba(255,200,50,',
            grenade: 'rgba(100,200,50,',
            speed: 'rgba(50,150,255,',
            damage: 'rgba(255,100,0,',
            shield: 'rgba(100,200,255,',
            rapidfire: 'rgba(255,255,50,',
            nuke: 'rgba(255,50,255,',
            magnet: 'rgba(200,100,255,'
        }[type] || 'rgba(255,255,100,';

        ctx.fillStyle = glowColor + glowAlpha + ')';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        // Spinning ring
        var spinAngle = frame * 0.05;
        ctx.strokeStyle = glowColor + '0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 14, spinAngle, spinAngle + Math.PI * 1.2);
        ctx.stroke();

        switch (type) {
            case 'health':
                // Red cross in white box
                ctx.fillStyle = '#fff';
                ctx.fillRect(-7, -7, 14, 14);
                ctx.fillStyle = '#dd2222';
                ctx.fillRect(-5, -2, 10, 4);
                ctx.fillRect(-2, -5, 4, 10);
                break;

            case 'ammo':
                // Ammo box
                ctx.fillStyle = '#aa8833';
                ctx.fillRect(-6, -5, 12, 10);
                ctx.fillStyle = '#886622';
                ctx.fillRect(-6, -5, 12, 3);
                ctx.strokeStyle = '#664411';
                ctx.lineWidth = 1;
                ctx.strokeRect(-6, -5, 12, 10);
                // Bullets inside
                ctx.fillStyle = '#cc9944';
                ctx.fillRect(-4, 0, 2, 4);
                ctx.fillRect(-1, 0, 2, 4);
                ctx.fillRect(2, 0, 2, 4);
                break;

            case 'grenade':
                ctx.fillStyle = '#556633';
                ctx.beginPath();
                ctx.arc(0, 2, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#445522';
                ctx.fillRect(-2, -6, 4, 8);
                ctx.fillStyle = '#aa8833';
                ctx.fillRect(-1, -6, 2, 2); // pin ring
                ctx.strokeStyle = '#334411';
                ctx.lineWidth = 1;
                ctx.stroke();
                break;

            case 'speed':
                // Lightning bolt
                ctx.fillStyle = '#44aaff';
                ctx.beginPath();
                ctx.moveTo(2, -8);
                ctx.lineTo(-3, 0);
                ctx.lineTo(1, 0);
                ctx.lineTo(-2, 8);
                ctx.lineTo(5, -1);
                ctx.lineTo(1, -1);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#2288dd';
                ctx.lineWidth = 1;
                ctx.stroke();
                break;

            case 'damage':
                // Fist/explosion icon
                ctx.fillStyle = '#ff6600';
                ctx.beginPath();
                ctx.moveTo(0, -7);
                for (var i = 0; i < 8; i++) {
                    var a = (i / 8) * Math.PI * 2 - Math.PI / 2;
                    var r = i % 2 === 0 ? 8 : 4;
                    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                }
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#ffaa00';
                ctx.beginPath();
                ctx.arc(0, 0, 3, 0, Math.PI * 2);
                ctx.fill();
                break;

            case 'shield':
                // Shield shape
                ctx.fillStyle = '#44aadd';
                ctx.beginPath();
                ctx.moveTo(0, -8);
                ctx.lineTo(7, -4);
                ctx.lineTo(7, 2);
                ctx.lineTo(0, 8);
                ctx.lineTo(-7, 2);
                ctx.lineTo(-7, -4);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#88ccff';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                // Inner shield
                ctx.fillStyle = '#66ccff';
                ctx.beginPath();
                ctx.moveTo(0, -5);
                ctx.lineTo(4, -2);
                ctx.lineTo(4, 1);
                ctx.lineTo(0, 5);
                ctx.lineTo(-4, 1);
                ctx.lineTo(-4, -2);
                ctx.closePath();
                ctx.fill();
                break;

            case 'rapidfire':
                // Triple bullet
                ctx.fillStyle = '#ffdd22';
                for (var i = -1; i <= 1; i++) {
                    ctx.fillRect(-2, -6 + i * 5, 7, 3);
                    ctx.fillStyle = '#ddaa00';
                    ctx.fillRect(-2, -6 + i * 5, 3, 3);
                    ctx.fillStyle = '#ffdd22';
                }
                // Speed lines
                ctx.strokeStyle = '#ffee66';
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(7, -5); ctx.lineTo(10, -5);
                ctx.moveTo(8, 0); ctx.lineTo(11, 0);
                ctx.moveTo(7, 5); ctx.lineTo(10, 5);
                ctx.stroke();
                break;

            case 'nuke':
                // Radiation symbol
                ctx.fillStyle = '#dd44dd';
                ctx.beginPath();
                ctx.arc(0, 0, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#111';
                ctx.beginPath();
                ctx.arc(0, 0, 3, 0, Math.PI * 2);
                ctx.fill();
                // Segments
                for (var i = 0; i < 3; i++) {
                    var sa = (i / 3) * Math.PI * 2;
                    ctx.fillStyle = '#111';
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.arc(0, 0, 7, sa + 0.3, sa + Math.PI * 2 / 3 - 0.3);
                    ctx.closePath();
                    ctx.fill();
                }
                break;

            case 'magnet':
                // U-shape magnet
                ctx.fillStyle = '#cc3333';
                ctx.fillRect(-6, -6, 4, 12);
                ctx.fillStyle = '#3333cc';
                ctx.fillRect(2, -6, 4, 12);
                ctx.fillStyle = '#888';
                ctx.fillRect(-6, -8, 12, 4);
                // Field lines
                ctx.strokeStyle = 'rgba(200,100,255,0.4)';
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.arc(-2, 8, 3, Math.PI, 0);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(-2, 10, 5, Math.PI, 0);
                ctx.stroke();
                break;
        }

        ctx.restore();
    },

    // Muzzle flash
    drawMuzzleFlash: function(ctx, x, y, angle, size) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        // Core flash
        ctx.fillStyle = 'rgba(255, 255, 200, 0.95)';
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.4);
        ctx.lineTo(size * 1.2, 0);
        ctx.lineTo(0, size * 0.4);
        ctx.closePath();
        ctx.fill();
        // Outer glow
        ctx.fillStyle = 'rgba(255, 180, 50, 0.5)';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.8, 0, Math.PI * 2);
        ctx.fill();
        // Sparks
        ctx.fillStyle = 'rgba(255, 255, 100, 0.7)';
        ctx.fillRect(size * 0.5, -size * 0.6, 2, 2);
        ctx.fillRect(size * 0.7, size * 0.3, 2, 2);
        ctx.restore();
    },

    // Damage number
    drawDamageNumber: function(ctx, x, y, damage, age) {
        var alpha = 1 - age;
        var scale = 1 + age * 0.3;
        ctx.save();
        ctx.translate(x, y - age * 35);
        ctx.scale(scale, scale);
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,' + (alpha * 0.5) + ')';
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('-' + damage, 1, 1);
        // Number
        ctx.fillStyle = damage >= 50 ? 'rgba(255,100,50,' + alpha + ')' : 'rgba(255,255,50,' + alpha + ')';
        ctx.fillText('-' + damage, 0, 0);
        ctx.restore();
    }
};
