var ZGame = ZGame || {};

(function() {
    var canvas, ctx;
    var lastTime = 0;
    var game;

    function init() {
        canvas = document.getElementById('gameCanvas');
        ctx = canvas.getContext('2d');

        resize();
        window.addEventListener('resize', resize);

        ZGame.Input.init(canvas);
        ZGame.Audio.init();

        game = new ZGame.Game();
        ZGame.game = game;
        game.init();

        lastTime = performance.now();
        requestAnimationFrame(loop);
    }

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        ZGame.Camera.init(canvas.width, canvas.height);
    }

    function loop(timestamp) {
        var dt = (timestamp - lastTime) / 1000;
        lastTime = timestamp;

        // Cap delta time to prevent huge jumps
        if (dt > 0.1) dt = 0.1;

        game.update(dt);
        game.draw(ctx);

        ZGame.Input.endFrame();
        requestAnimationFrame(loop);
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
