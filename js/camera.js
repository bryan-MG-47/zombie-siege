var ZGame = ZGame || {};

ZGame.Camera = {
    x: 0,
    y: 0,
    viewW: 0,
    viewH: 0,
    worldW: 2000,
    worldH: 2000,
    shakeX: 0,
    shakeY: 0,
    shakeIntensity: 0,
    shakeDuration: 0,
    shakeTimer: 0,

    init: function(viewW, viewH) {
        this.viewW = viewW;
        this.viewH = viewH;
    },

    follow: function(targetX, targetY, dt) {
        var targetCamX = targetX - this.viewW / 2;
        var targetCamY = targetY - this.viewH / 2;

        var smoothing = 1 - Math.pow(0.01, dt);
        this.x = ZGame.Utils.lerp(this.x, targetCamX, smoothing);
        this.y = ZGame.Utils.lerp(this.y, targetCamY, smoothing);

        // Clamp to world bounds
        this.x = ZGame.Utils.clamp(this.x, 0, this.worldW - this.viewW);
        this.y = ZGame.Utils.clamp(this.y, 0, this.worldH - this.viewH);
    },

    shake: function(intensity, duration) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
        this.shakeTimer = duration;
    },

    updateShake: function(dt) {
        if (this.shakeTimer > 0) {
            this.shakeTimer -= dt;
            var t = this.shakeTimer / this.shakeDuration;
            this.shakeX = (Math.random() * 2 - 1) * this.shakeIntensity * t;
            this.shakeY = (Math.random() * 2 - 1) * this.shakeIntensity * t;
        } else {
            this.shakeX = 0;
            this.shakeY = 0;
        }
    },

    applyTransform: function(ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.translate(-this.x + this.shakeX, -this.y + this.shakeY);
    },

    resetTransform: function(ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
    },

    screenToWorld: function(sx, sy) {
        return {
            x: sx + this.x - this.shakeX,
            y: sy + this.y - this.shakeY
        };
    },

    worldToScreen: function(wx, wy) {
        return {
            x: wx - this.x + this.shakeX,
            y: wy - this.y + this.shakeY
        };
    },

    isVisible: function(x, y, radius) {
        radius = radius || 0;
        return x + radius > this.x && x - radius < this.x + this.viewW &&
               y + radius > this.y && y - radius < this.y + this.viewH;
    }
};
