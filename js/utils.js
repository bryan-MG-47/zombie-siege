var ZGame = ZGame || {};

ZGame.Utils = {
    TAU: Math.PI * 2,

    clamp: function(v, min, max) {
        return v < min ? min : v > max ? max : v;
    },

    lerp: function(a, b, t) {
        return a + (b - a) * t;
    },

    dist: function(x1, y1, x2, y2) {
        var dx = x2 - x1, dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },

    distSq: function(x1, y1, x2, y2) {
        var dx = x2 - x1, dy = y2 - y1;
        return dx * dx + dy * dy;
    },

    angle: function(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    },

    normalize: function(x, y) {
        var len = Math.sqrt(x * x + y * y);
        if (len === 0) return { x: 0, y: 0 };
        return { x: x / len, y: y / len };
    },

    randRange: function(min, max) {
        return min + Math.random() * (max - min);
    },

    randInt: function(min, max) {
        return Math.floor(min + Math.random() * (max - min + 1));
    },

    randSign: function() {
        return Math.random() < 0.5 ? -1 : 1;
    },

    circleCollision: function(x1, y1, r1, x2, y2, r2) {
        var dx = x2 - x1, dy = y2 - y1;
        var distSq = dx * dx + dy * dy;
        var rSum = r1 + r2;
        return distSq <= rSum * rSum;
    },

    pointInRect: function(px, py, rx, ry, rw, rh) {
        return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
    },

    circleRectCollision: function(cx, cy, cr, rx, ry, rw, rh) {
        var nearX = ZGame.Utils.clamp(cx, rx, rx + rw);
        var nearY = ZGame.Utils.clamp(cy, ry, ry + rh);
        var dx = cx - nearX, dy = cy - nearY;
        return (dx * dx + dy * dy) <= cr * cr;
    },

    wrapAngle: function(a) {
        while (a > Math.PI) a -= ZGame.Utils.TAU;
        while (a < -Math.PI) a += ZGame.Utils.TAU;
        return a;
    }
};

// Spatial hash grid for efficient collision detection
ZGame.SpatialGrid = function(cellSize) {
    this.cellSize = cellSize || 128;
    this.cells = {};
};

ZGame.SpatialGrid.prototype = {
    clear: function() {
        this.cells = {};
    },

    _key: function(cx, cy) {
        return cx + ',' + cy;
    },

    _cellCoords: function(x, y) {
        return {
            cx: Math.floor(x / this.cellSize),
            cy: Math.floor(y / this.cellSize)
        };
    },

    insert: function(entity) {
        var r = entity.radius || 0;
        var minC = this._cellCoords(entity.x - r, entity.y - r);
        var maxC = this._cellCoords(entity.x + r, entity.y + r);
        for (var cx = minC.cx; cx <= maxC.cx; cx++) {
            for (var cy = minC.cy; cy <= maxC.cy; cy++) {
                var key = this._key(cx, cy);
                if (!this.cells[key]) this.cells[key] = [];
                this.cells[key].push(entity);
            }
        }
    },

    query: function(x, y, radius) {
        var results = [];
        var seen = {};
        var minC = this._cellCoords(x - radius, y - radius);
        var maxC = this._cellCoords(x + radius, y + radius);
        for (var cx = minC.cx; cx <= maxC.cx; cx++) {
            for (var cy = minC.cy; cy <= maxC.cy; cy++) {
                var cell = this.cells[this._key(cx, cy)];
                if (!cell) continue;
                for (var i = 0; i < cell.length; i++) {
                    var e = cell[i];
                    if (!seen[e.id]) {
                        seen[e.id] = true;
                        results.push(e);
                    }
                }
            }
        }
        return results;
    }
};

// Object pool
ZGame.Pool = function(factory, reset, initialSize) {
    this.factory = factory;
    this.reset = reset;
    this.pool = [];
    this.active = [];
    for (var i = 0; i < (initialSize || 0); i++) {
        this.pool.push(this.factory());
    }
};

ZGame.Pool.prototype = {
    get: function() {
        var obj = this.pool.length > 0 ? this.pool.pop() : this.factory();
        this.active.push(obj);
        return obj;
    },

    release: function(obj) {
        var idx = this.active.indexOf(obj);
        if (idx !== -1) {
            this.active.splice(idx, 1);
            this.reset(obj);
            this.pool.push(obj);
        }
    },

    releaseAll: function() {
        while (this.active.length > 0) {
            var obj = this.active.pop();
            this.reset(obj);
            this.pool.push(obj);
        }
    },

    each: function(fn) {
        for (var i = this.active.length - 1; i >= 0; i--) {
            if (fn(this.active[i]) === false) {
                var obj = this.active.splice(i, 1)[0];
                this.reset(obj);
                this.pool.push(obj);
            }
        }
    },

    count: function() {
        return this.active.length;
    }
};
