(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "star-trail";
  canvas.style.cssText =
    "position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:9999;";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  const stars = [];

  // Tuned for more stars, a longer tail, and vibrant multi-color sparkles
  const maxStars = 95;
  const starsPerMove = 3;
  const spawnIntervalMs = 10;
  const colors = [
    "#ffffff", // crisp white
    "#ffd6ff", // soft pink
    "#e6d8ff", // lavender
    "#c792ea", // orchid purple
    "#967bb6", // wisteria
    "#7dd3fc", // sky cyan
    "#fde047", // warm gold
    "#f9a8d4"  // bubblegum rose
  ];

  let lastSpawn = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawStar(x, y, radius, rotation, alpha, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = radius * 1.4;
    ctx.beginPath();

    for (let i = 0; i < 5; i++) {
      const outerAngle = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const innerAngle = outerAngle + Math.PI / 5;
      ctx.lineTo(Math.cos(outerAngle) * radius, Math.sin(outerAngle) * radius);
      ctx.lineTo(
        Math.cos(innerAngle) * (radius * 0.45),
        Math.sin(innerAngle) * (radius * 0.45)
      );
    }

    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function spawnStar(x, y) {
    const spread = 16;
    stars.push({
      x: x + (Math.random() - 0.5) * spread,
      y: y + (Math.random() - 0.5) * spread,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55 - 0.15,
      size: 3.5 + Math.random() * 6.5,
      life: 1,
      decay: 0.011 + Math.random() * 0.01, // slower fade = longer tail
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.11,
      twinkleOffset: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    });

    if (stars.length > maxStars) {
      stars.splice(0, stars.length - maxStars);
    }
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      const now = performance.now();
      if (now - lastSpawn < spawnIntervalMs) return;
      lastSpawn = now;

      for (let i = 0; i < starsPerMove; i++) {
        spawnStar(e.clientX, e.clientY);
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", resize);
  resize();

  function animate(time) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.angle += s.spin;
      s.life -= s.decay;

      if (s.life <= 0) {
        stars.splice(i, 1);
        continue;
      }

      const twinkle = 0.6 + 0.4 * Math.sin(time * 0.014 + s.twinkleOffset);
      drawStar(
        s.x,
        s.y,
        s.size * twinkle * (0.35 + 0.65 * s.life),
        s.angle,
        s.life * twinkle,
        s.color
      );
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();