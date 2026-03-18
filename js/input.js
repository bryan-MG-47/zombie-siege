var ZGame = ZGame || {};

ZGame.Input = {
    keys: {},
    keysPressed: {},
    mouse: { x: 0, y: 0, down: false, clicked: false },
    _prevKeys: {},
    _prevMouse: false,

    init: function(canvas) {
        var self = this;
        this.canvas = canvas;

        window.addEventListener('keydown', function(e) {
            self.keys[e.code] = true;
            if (!e.repeat) self.keysPressed[e.code] = true;
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) !== -1) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', function(e) {
            self.keys[e.code] = false;
        });

        canvas.addEventListener('mousemove', function(e) {
            var rect = canvas.getBoundingClientRect();
            self.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
            self.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
        });

        canvas.addEventListener('mousedown', function(e) {
            if (e.button === 0) {
                self.mouse.down = true;
                self.mouse.clicked = true;
            }
        });

        canvas.addEventListener('mouseup', function(e) {
            if (e.button === 0) {
                self.mouse.down = false;
            }
        });

        canvas.addEventListener('contextmenu', function(e) {
            e.preventDefault();
        });
    },

    isDown: function(code) {
        return !!this.keys[code];
    },

    wasPressed: function(code) {
        return !!this.keysPressed[code];
    },

    endFrame: function() {
        this.keysPressed = {};
        this.mouse.clicked = false;
    }
};
