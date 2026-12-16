(() => {
  const pageCanvas = document.querySelector('#page-fireworks');
  const dialogCanvas = document.querySelector('#dialog-fireworks');
  const dialog = document.querySelector('#love-dialog');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const palettes = [
    ['210,75,111', '255,164,177', '255,215,151'],
    ['186,98,186', '243,151,206', '255,211,169'],
    ['212,139,55', '255,196,98', '255,230,174'],
    ['181,79,119', '247,121,158', '255,191,202']
  ];
  let canvas = pageCanvas;
  let context;
  let frame;
  let lastTime = 0;
  let started = 0;
  let launches = [];
  let rockets = [];
  let sparks = [];
  let width = 0;
  let height = 0;
  let hasLaunched = false;
  const random = (min, max) => min + Math.random() * (max - min);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context = canvas.getContext('2d');
    if (context) context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function stop() {
    cancelAnimationFrame(frame);
    for (const surface of [pageCanvas, dialogCanvas]) {
      const ctx = surface.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, surface.width, surface.height);
        ctx.restore();
      }
    }
    launches = [];
    rockets = [];
    sparks = [];
    lastTime = 0;
  }

  function explode(rocket) {
    const scale = Math.min(1, Math.max(.48, width / 850));
    const count = rocket.ring ? 64 : 88;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i / count) + random(-.035, .035);
      const speed = (rocket.ring ? random(3.2, 3.7) : random(1.2, 5.3)) * scale;
      const life = random(48, 95);
      sparks.push({
        x: rocket.x, y: rocket.y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life, maxLife: life, size: random(1.3, 2.6) * scale,
        color: rocket.palette[Math.floor(Math.random() * rocket.palette.length)],
        glitter: Math.random() < .27
      });
    }
  }

  function drawTrail(x, y, oldX, oldY, color, alpha, size) {
    context.strokeStyle = `rgba(${color},${alpha})`;
    context.lineWidth = size;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(oldX, oldY);
    context.lineTo(x, y);
    context.stroke();
  }

  function tick(time) {
    if (!context) return;
    if (!started) started = time;
    const step = lastTime ? Math.min((time - lastTime) / 16.667, 2.5) : 1;
    lastTime = time;
    context.clearRect(0, 0, width, height);
    while (launches.length && time - started >= launches[0].at) {
      const item = launches.shift();
      const targetX = width * item.x;
      const targetY = height * item.y;
      rockets.push({
        x: Math.max(0, Math.min(width, targetX + random(-width * .12, width * .12))),
        y: height + 12, targetX, targetY, age: 0, duration: random(32, 48),
        palette: item.palette, ring: item.ring
      });
    }
    rockets = rockets.filter(rocket => {
      const oldX = rocket.x;
      const oldY = rocket.y;
      rocket.age += step;
      const fraction = Math.min(1, rocket.age / rocket.duration);
      rocket.x += (rocket.targetX - rocket.x) * Math.min(1, step / Math.max(1, rocket.duration - rocket.age));
      rocket.y = height + 12 + (rocket.targetY - height - 12) * (1 - Math.pow(1 - fraction, 1.5));
      drawTrail(rocket.x, rocket.y, oldX, oldY + 9, rocket.palette[1], .85, 2.5);
      if (fraction >= 1) { rocket.y = rocket.targetY; explode(rocket); return false; }
      return true;
    });
    sparks = sparks.filter(spark => {
      const oldX = spark.x;
      const oldY = spark.y;
      spark.x += spark.vx * step;
      spark.y += spark.vy * step;
      spark.vx *= Math.pow(.985, step);
      spark.vy = spark.vy * Math.pow(.985, step) + .065 * step;
      spark.life -= step;
      if (spark.life <= 0) return false;
      const alpha = Math.min(1, spark.life / (spark.maxLife * .55)) * (spark.glitter ? random(.45, 1) : 1);
      drawTrail(spark.x, spark.y, oldX - spark.vx * 1.5, oldY - spark.vy * 1.5, spark.color, alpha * .8, spark.size);
      if (spark.glitter && alpha > .6) {
        context.fillStyle = `rgba(255,224,166,${alpha})`;
        context.fillRect(spark.x - 1, spark.y - 1, 2, 2);
      }
      return true;
    });
    if (launches.length || rockets.length || sparks.length) frame = requestAnimationFrame(tick);
    else { context.clearRect(0, 0, width, height); lastTime = 0; }
  }

  function launch(kind) {
    hasLaunched = true;
    stop();
    if (reducedMotion.matches || document.hidden) return;
    canvas = dialog.open ? dialogCanvas : pageCanvas;
    resize();
    if (!context) return;
    const points = kind === 'finale'
      ? [[.15,.22],[.83,.2],[.48,.13],[.27,.3],[.72,.32],[.1,.4],[.9,.4],[.38,.2],[.62,.19],[.5,.3],[.78,.16]]
      : kind === 'click'
        ? [[.15,.22],[.84,.2],[.27,.31],[.73,.3],[.48,.15]]
        : [[.18,.24],[.78,.2],[.43,.15],[.9,.35],[.1,.4],[.62,.24],[.3,.31]];
    const spacing = kind === 'finale' ? 170 : 260;
    launches = points.map(([x, y], i) => ({
      x, y, at: i * spacing, palette: palettes[i % palettes.length], ring: i % 3 === 1
    }));
    started = 0;
    frame = requestAnimationFrame(tick);
  }

  window.fireworks = { launch, stop };
  window.addEventListener('load', () => { if (!hasLaunched) launch('intro'); }, { once: true });
  window.addEventListener('resize', () => { if (lastTime) resize(); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
