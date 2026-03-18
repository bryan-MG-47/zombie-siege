var ZGame = ZGame || {};

ZGame.Entity = function(x, y, radius) {
    this.id = ZGame.Entity._nextId++;
    this.x = x || 0;
    this.y = y || 0;
    this.vx = 0;
    this.vy = 0;
    this.radius = radius || 10;
    this.angle = 0;
    this.alive = true;
    this.frame = 0;
};

ZGame.Entity._nextId = 1;

ZGame.Entity.prototype = {
    update: function(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.frame++;
    },

    clampToWorld: function(worldW, worldH) {
        this.x = ZGame.Utils.clamp(this.x, this.radius, worldW - this.radius);
        this.y = ZGame.Utils.clamp(this.y, this.radius, worldH - this.radius);
    },

    distTo: function(other) {
        return ZGame.Utils.dist(this.x, this.y, other.x, other.y);
    },

    angleTo: function(other) {
        return ZGame.Utils.angle(this.x, this.y, other.x, other.y);
    },

    collidesWith: function(other) {
        return ZGame.Utils.circleCollision(
            this.x, this.y, this.radius,
            other.x, other.y, other.radius
        );
    },

    collidesWithRect: function(rx, ry, rw, rh) {
        return ZGame.Utils.circleRectCollision(this.x, this.y, this.radius, rx, ry, rw, rh);
    },

    resolveRectCollision: function(rx, ry, rw, rh) {
        var nearX = ZGame.Utils.clamp(this.x, rx, rx + rw);
        var nearY = ZGame.Utils.clamp(this.y, ry, ry + rh);
        var dx = this.x - nearX;
        var dy = this.y - nearY;
        var distSq = dx * dx + dy * dy;
        if (distSq > 0 && distSq < this.radius * this.radius) {
            var dist = Math.sqrt(distSq);
            var overlap = this.radius - dist;
            this.x += (dx / dist) * overlap;
            this.y += (dy / dist) * overlap;
        }
    }
};
