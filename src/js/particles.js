/**
 * Canvas 2D Particle Portrait & Ambient Starfield Engine
 * Samples pixels from the user's portrait image using luminance + edge contrast
 * to reconstruct a recognizable monochrome metallic portrait with smooth spring physics.
 */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function createParticleEngine({ canvas, container, imageSrc }) {
  if (!canvas || !container) {
    return {
      init: () => Promise.resolve(),
      startFormation: () => {},
      revealImmediate: () => {},
      destroy: () => {},
    };
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isDestroyed = false;
  let isTabVisible = !document.hidden;
  let isHeroVisible = true;
  let hasFormed = false;
  let formationProgress = prefersReducedMotion ? 1 : 0;
  let formationStartTime = 0;

  // Source image data kept in memory for crisp responsive re-layout on resize
  let loadedImage = null;
  let sampledPoints = [];
  let particles = [];
  let stars = [];

  const pointer = {
    x: -9999,
    y: -9999,
    active: false,
    isCoarse: window.matchMedia('(pointer: coarse)').matches,
  };

  let resizeTimer = null;
  let intersectionObserver = null;

  function getQualityProfile() {
    if (width < 640) {
      return {
        maxParticles: 2700,
        starCount: 95,
        baseSize: 1.05,
      };
    }
    if (width < 1024) {
      return {
        maxParticles: 4400,
        starCount: 150,
        baseSize: 1.15,
      };
    }
    return {
      maxParticles: 7000,
      starCount: 230,
      baseSize: 1.24,
    };
  }

  function resizeCanvas() {
    const rect = container.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width));
    height = Math.max(480, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildStars() {
    const { starCount } = getQualityProfile();
    stars = Array.from({ length: starCount }, () => {
      const tonePick = Math.random();
      const color =
        tonePick > 0.82 ? '255, 255, 255' : tonePick > 0.45 ? '174, 181, 192' : '125, 145, 169';

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.45 + Math.random() * 1.15,
        baseAlpha: 0.08 + Math.random() * 0.34,
        twinkleSpeed: 0.4 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.04,
        vy: -0.02 - Math.random() * 0.05,
        color,
      };
    });
  }

  /**
   * Samples portrait pixels with 4x4 Bayer ordered dithering + Sobel rim detection
   * so facial tonal gradients (eyes, brows, nose, cheeks, beard) and rim-lit suit
   * contours reconstruct with high photographic recognizability.
   */
  function samplePortraitPoints(img) {
    const sampleW = 190;
    const sampleH = Math.round((img.height / img.width) * sampleW) || 240;

    const offscreen = document.createElement('canvas');
    offscreen.width = sampleW;
    offscreen.height = sampleH;
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    offCtx.drawImage(img, 0, 0, sampleW, sampleH);

    const { data } = offCtx.getImageData(0, 0, sampleW, sampleH);
    const luma = new Float32Array(sampleW * sampleH);

    for (let i = 0; i < sampleW * sampleH; i++) {
      const idx = i * 4;
      luma[i] = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    }

    // 4x4 Bayer ordered dither matrix normalized to [0..1)
    const bayer4 = [
      [0 / 16, 8 / 16, 2 / 16, 10 / 16],
      [12 / 16, 4 / 16, 14 / 16, 6 / 16],
      [3 / 16, 11 / 16, 1 / 16, 9 / 16],
      [15 / 16, 7 / 16, 13 / 16, 5 / 16],
    ];

    const candidates = [];

    for (let y = 2; y < sampleH - 2; y += 1) {
      for (let x = 2; x < sampleW - 2; x += 1) {
        const i = y * sampleW + x;
        const lum = luma[i];

        const gx =
          -luma[(y - 1) * sampleW + (x - 1)] +
          luma[(y - 1) * sampleW + (x + 1)] -
          2 * luma[y * sampleW + (x - 1)] +
          2 * luma[y * sampleW + (x + 1)] -
          luma[(y + 1) * sampleW + (x - 1)] +
          luma[(y + 1) * sampleW + (x + 1)];

        const gy =
          -luma[(y - 1) * sampleW + (x - 1)] -
          2 * luma[(y - 1) * sampleW + x] -
          luma[(y - 1) * sampleW + (x + 1)] +
          luma[(y + 1) * sampleW + (x - 1)] +
          2 * luma[(y + 1) * sampleW + x] +
          luma[(y + 1) * sampleW + (x + 1)];

        const edge = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.42);
        const nx = x / sampleW;
        const ny = y / sampleH;

        const bottomFade = ny > 0.84 ? Math.max(0, 1 - (ny - 0.84) / 0.16) : 1;
        if (bottomFade <= 0.04) continue;

        const dxHead = (nx - 0.5) / 0.22;
        const dyHead = (ny - 0.34) / 0.22;
        const headDist = Math.sqrt(dxHead * dxHead + dyHead * dyHead);

        const inTorso = ny >= 0.49 && Math.abs(nx - 0.5) <= 0.16 + (ny - 0.49) * 0.82;
        const inHeadZone = headDist <= 1.12;

        // Exclude uniform dark/grey studio backdrop outside head & suit silhouette
        if (!inHeadZone && !inTorso && edge < 36) continue;
        if (ny < 0.5 && headDist > 1.0 && lum < 85 && edge < 30) continue;

        // Build tonal density [0..1] that preserves facial negative space (eyes/brows/hair)
        let tone = 0;
        if (inHeadZone) {
          // Contrast-stretch skin tones cleanly while keeping dark eyes/brows sparse
          const normLum = Math.max(0, (lum - 22) / 210);
          const rimBoost = headDist > 0.78 ? (edge / 255) * 0.65 : (edge / 255) * 0.22;
          tone = Math.min(1, Math.pow(normLum, 1.05) * 0.92 + rimBoost);
        } else if (inTorso) {
          // Suit silhouette: sharp rim/lapel edges + gentle muted-silver fabric fill
          const edgeDensity = (edge / 255) * 0.95;
          const fabricFill = lum > 16 ? 0.16 + (lum / 255) * 0.28 : 0.1;
          tone = Math.min(0.95, Math.max(fabricFill, edgeDensity));
        } else {
          tone = (edge / 255) * 0.72;
        }

        tone *= bottomFade;
        const threshold = bayer4[y % 4][x % 4];
        if (tone <= threshold + 0.03) continue;

        candidates.push({
          nx,
          ny,
          lum,
          edge,
          tone,
          bottomFade,
        });
      }
    }

    return { candidates, aspect: sampleW / sampleH };
  }

  /**
   * Temporary geometric fallback if the portrait asset is missing or fails to load.
   * Never generates a fake personal portrait — uses a minimalist orbital SS emblem.
   */
  function sampleFallbackPoints() {
    const candidates = [];
    const total = 1800;
    for (let i = 0; i < total; i++) {
      const t = (i / total) * Math.PI * 2;
      const ring = i % 3;
      const r = 0.18 + ring * 0.08 + (Math.random() - 0.5) * 0.02;
      const nx = 0.5 + Math.cos(t * (ring + 1)) * r;
      const ny = 0.42 + Math.sin(t * (ring + 1)) * r * 1.1;
      candidates.push({
        nx,
        ny,
        lum: 185,
        edge: 90,
        tone: 0.75,
        bottomFade: 1,
      });
    }
    return { candidates, aspect: 0.8 };
  }

  function layoutParticles(sampled) {
    const { candidates, aspect } = sampled;
    const { maxParticles, baseSize } = getQualityProfile();

    // Spatial uniform subsampling (never sort-biased!) preserves tonal halftone balance
    const chosen = [];
    if (candidates.length <= maxParticles) {
      chosen.push(...candidates);
    } else {
      const step = candidates.length / maxParticles;
      for (let idx = 0; idx < candidates.length && chosen.length < maxParticles; idx += step) {
        chosen.push(candidates[Math.floor(idx)]);
      }
    }

    // Position portrait centered above & behind the massive PORTFOLIO headline
    const isMobile = width < 640;
    const targetHeight = isMobile
      ? Math.min(height * 0.58, 430)
      : Math.min(height * 0.80, 750);
    const targetWidth = targetHeight * aspect;

    const originX = (width - targetWidth) * 0.5;
    const originY = isMobile ? height * 0.105 : Math.max(72, height * 0.095);

    particles = chosen.map((pt) => {
      const tx = originX + pt.nx * targetWidth + (Math.random() - 0.5) * 1.1;
      const ty = originY + pt.ny * targetHeight + (Math.random() - 0.5) * 1.1;

      const angle = Math.random() * Math.PI * 2;
      const scatterRadius = (0.12 + Math.random() * 0.52) * Math.max(width, height);
      const startX = width * 0.5 + Math.cos(angle) * scatterRadius;
      const startY = height * 0.44 + Math.sin(angle) * scatterRadius * 0.75;

      const intensity = Math.min(1, pt.tone);
      let rgb = '174, 181, 192';
      if (pt.lum > 145 || pt.edge > 85) {
        rgb = '255, 255, 255';
      } else if (pt.lum < 58 && pt.edge < 50) {
        rgb = '125, 145, 169';
      }

      const distFromFaceCenter = Math.hypot(pt.nx - 0.5, pt.ny - 0.35);

      return {
        tx,
        ty,
        x: prefersReducedMotion || hasFormed ? tx : startX,
        y: prefersReducedMotion || hasFormed ? ty : startY,
        vx: 0,
        vy: 0,
        size: baseSize * (0.62 + intensity * 0.82),
        alpha: Math.min(0.95, (0.28 + intensity * 0.68) * pt.bottomFade),
        rgb,
        phase: Math.random() * Math.PI * 2,
        driftSpeed: 0.6 + Math.random() * 1.1,
        driftAmp: 0.32 + Math.random() * 0.65,
        delay: Math.min(0.38, distFromFaceCenter * 0.45 + Math.random() * 0.14),
      };
    });
  }

  function renderFrame(now) {
    if (isDestroyed) return;
    if (!isTabVisible || !isHeroVisible) {
      rafId = null;
      return;
    }

    const timeSec = now * 0.001;
    ctx.clearRect(0, 0, width, height);

    // 1. Ambient starfield
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!prefersReducedMotion) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -4) s.y = height + 4;
        if (s.x < -4) s.x = width + 4;
        if (s.x > width + 4) s.x = -4;
      }

      const twinkle = prefersReducedMotion
        ? 1
        : 0.65 + 0.35 * Math.sin(timeSec * s.twinkleSpeed + s.phase);
      ctx.fillStyle = `rgba(${s.color}, ${(s.baseAlpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Portrait particles
    if (hasFormed && !prefersReducedMotion && formationProgress < 1) {
      const elapsed = Math.max(0, (now - formationStartTime) * 0.001);
      formationProgress = Math.min(1, elapsed / 1.45);
    }

    const pointerRadius = 96;
    const pointerRadiusSq = pointerRadius * pointerRadius;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (prefersReducedMotion) {
        ctx.fillStyle = `rgba(${p.rgb}, ${p.alpha.toFixed(3)})`;
        ctx.fillRect(p.tx, p.ty, p.size, p.size);
        continue;
      }

      // Organic micro-floating around target coordinates
      const floatX = Math.sin(timeSec * p.driftSpeed + p.phase) * p.driftAmp;
      const floatY = Math.cos(timeSec * p.driftSpeed * 0.9 + p.phase) * p.driftAmp;
      const goalX = p.tx + floatX;
      const goalY = p.ty + floatY;

      // Smooth spring convergence after intro hands off
      if (hasFormed) {
        const localProgress = Math.max(0, Math.min(1, (formationProgress - p.delay * 0.55) / 0.72));
        const springK = 0.045 + localProgress * 0.095;
        p.vx += (goalX - p.x) * springK;
        p.vy += (goalY - p.y) * springK;
      } else {
        // Gentle idle star-swirl before formation triggers
        p.vx += (Math.cos(timeSec * 0.4 + p.phase) * 0.02);
        p.vy += (Math.sin(timeSec * 0.4 + p.phase) * 0.02);
      }

      // Gentle desktop pointer repulsion
      if (!pointer.isCoarse && pointer.active && hasFormed) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0.01 && distSq < pointerRadiusSq) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / pointerRadius) * 2.1;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }

      p.vx *= 0.82;
      p.vy *= 0.82;
      p.x += p.vx;
      p.y += p.vy;

      const fadeVisibility = hasFormed ? Math.min(1, 0.25 + formationProgress * 0.85) : 0.14;
      const shimmer = 0.86 + 0.14 * Math.sin(timeSec * 1.4 + p.phase);
      const alpha = p.alpha * fadeVisibility * shimmer;

      ctx.fillStyle = `rgba(${p.rgb}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function startLoop() {
    if (isDestroyed || rafId !== null) return;
    if (prefersReducedMotion) {
      renderFrame(performance.now());
      return;
    }
    if (isTabVisible && isHeroVisible) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handlePointerMove(event) {
    if (pointer.isCoarse) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  }

  function handlePointerLeave() {
    pointer.active = false;
  }

  function handleVisibilityChange() {
    isTabVisible = !document.hidden;
    if (isTabVisible && isHeroVisible) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  function handleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (isDestroyed) return;
      resizeCanvas();
      buildStars();
      if (sampledPoints.candidates?.length) {
        layoutParticles(sampledPoints);
      }
      if (prefersReducedMotion) {
        renderFrame(performance.now());
      }
    }, 160);
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  async function init() {
    resizeCanvas();
    buildStars();

    try {
      loadedImage = await loadImage(imageSrc);
      sampledPoints = samplePortraitPoints(loadedImage);
    } catch (error) {
      console.warn('[particles] Portrait image failed to load; using geometric fallback.', error);
      sampledPoints = sampleFallbackPoints();
    }

    layoutParticles(sampledPoints);

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', handleResize, { passive: true });

    if ('IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isHeroVisible = entry ? entry.isIntersecting : true;
          if (isHeroVisible && isTabVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(container);
    }

    startLoop();
  }

  function startFormation() {
    hasFormed = true;
    formationProgress = prefersReducedMotion ? 1 : 0;
    formationStartTime = performance.now();
    startLoop();
  }

  function revealImmediate() {
    hasFormed = true;
    formationProgress = 1;
    for (let i = 0; i < particles.length; i++) {
      particles[i].x = particles[i].tx;
      particles[i].y = particles[i].ty;
      particles[i].vx = 0;
      particles[i].vy = 0;
    }
    startLoop();
  }

  function destroy() {
    isDestroyed = true;
    stopLoop();
    clearTimeout(resizeTimer);
    container.removeEventListener('pointermove', handlePointerMove);
    container.removeEventListener('pointerleave', handlePointerLeave);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('resize', handleResize);
    if (intersectionObserver) {
      intersectionObserver.disconnect();
    }
  }

  return {
    init,
    startFormation,
    revealImmediate,
    destroy,
  };
}
