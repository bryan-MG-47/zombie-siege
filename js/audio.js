var ZGame = ZGame || {};

ZGame.Audio = {
    ctx: null,
    masterGain: null,
    muted: false,

    init: function() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.3;
            this.masterGain.connect(this.ctx.destination);
        } catch (e) {
            console.warn('Web Audio not supported');
        }
    },

    resume: function() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    toggle: function() {
        this.muted = !this.muted;
        if (this.masterGain) {
            this.masterGain.gain.value = this.muted ? 0 : 0.3;
        }
    },

    _noise: function(duration, volume, filterFreq) {
        if (!this.ctx) return;
        var sr = this.ctx.sampleRate;
        var len = sr * duration;
        var buf = this.ctx.createBuffer(1, len, sr);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * volume;
        }
        var src = this.ctx.createBufferSource();
        src.buffer = buf;

        var gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        if (filterFreq) {
            var filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = filterFreq;
            src.connect(filter);
            filter.connect(gain);
        } else {
            src.connect(gain);
        }
        gain.connect(this.masterGain);
        src.start();
    },

    _tone: function(freq, duration, type, volume) {
        if (!this.ctx) return;
        var osc = this.ctx.createOscillator();
        osc.type = type || 'square';
        osc.frequency.value = freq;

        var gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume || 0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    },

    playShoot: function(weaponType) {
        switch (weaponType) {
            case 'pistol':
                this._noise(0.1, 0.4, 3000);
                this._tone(150, 0.08, 'square', 0.3);
                break;
            case 'smg':
                this._noise(0.06, 0.3, 4000);
                this._tone(200, 0.04, 'square', 0.2);
                break;
            case 'shotgun':
                this._noise(0.2, 0.6, 2000);
                this._tone(80, 0.15, 'sawtooth', 0.4);
                break;
            case 'rifle':
                this._noise(0.15, 0.5, 1500);
                this._tone(60, 0.2, 'sawtooth', 0.5);
                break;
            case 'minigun':
                this._noise(0.04, 0.2, 5000);
                this._tone(300, 0.03, 'square', 0.15);
                break;
        }
    },

    playExplosion: function() {
        this._noise(0.4, 0.7, 800);
        this._tone(40, 0.3, 'sawtooth', 0.5);
        this._tone(60, 0.2, 'sine', 0.3);
    },

    playZombieHit: function() {
        this._noise(0.08, 0.2, 2000);
    },

    playZombieDeath: function() {
        this._tone(80, 0.3, 'sawtooth', 0.2);
        this._noise(0.15, 0.25, 1500);
    },

    playPlayerHit: function() {
        this._tone(200, 0.15, 'square', 0.3);
        this._tone(100, 0.2, 'square', 0.2);
    },

    playReload: function() {
        this._tone(800, 0.05, 'square', 0.1);
        setTimeout(function() {
            ZGame.Audio._tone(1200, 0.05, 'square', 0.1);
        }, 100);
    },

    playPickup: function() {
        this._tone(600, 0.08, 'sine', 0.2);
        setTimeout(function() {
            ZGame.Audio._tone(900, 0.08, 'sine', 0.2);
        }, 80);
    },

    playWaveStart: function() {
        this._tone(400, 0.15, 'square', 0.15);
        setTimeout(function() {
            ZGame.Audio._tone(500, 0.15, 'square', 0.15);
        }, 150);
        setTimeout(function() {
            ZGame.Audio._tone(600, 0.2, 'square', 0.15);
        }, 300);
    },

    playLevelComplete: function() {
        var notes = [523, 659, 784, 1047];
        for (var i = 0; i < notes.length; i++) {
            (function(n, delay) {
                setTimeout(function() {
                    ZGame.Audio._tone(n, 0.25, 'sine', 0.2);
                }, delay);
            })(notes[i], i * 150);
        }
    },

    playGameOver: function() {
        this._tone(300, 0.3, 'sawtooth', 0.2);
        setTimeout(function() {
            ZGame.Audio._tone(200, 0.3, 'sawtooth', 0.2);
        }, 300);
        setTimeout(function() {
            ZGame.Audio._tone(100, 0.5, 'sawtooth', 0.3);
        }, 600);
    },

    playMenuSelect: function() {
        this._tone(500, 0.08, 'sine', 0.15);
    },

    playMenuConfirm: function() {
        this._tone(700, 0.06, 'sine', 0.15);
        setTimeout(function() {
            ZGame.Audio._tone(900, 0.1, 'sine', 0.15);
        }, 60);
    },

    playSpitterAttack: function() {
        this._tone(300, 0.15, 'sawtooth', 0.15);
        this._tone(250, 0.2, 'sine', 0.1);
    },

    playExploderWarning: function() {
        this._tone(600, 0.1, 'square', 0.2);
        setTimeout(function() {
            ZGame.Audio._tone(800, 0.1, 'square', 0.2);
        }, 120);
    },

    playBossRoar: function() {
        this._tone(50, 0.5, 'sawtooth', 0.4);
        this._noise(0.3, 0.3, 500);
    }
};
