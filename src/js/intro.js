import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

const INTRO_SESSION_KEY = 'shishir_intro_seen';

/**
 * Splits text into accessible visual spans while keeping the original string
 * available to assistive technology and preserving metallic gradient fills on each glyph.
 */
function splitMetallicCharacters(element) {
  const originalText = element.textContent?.trim() || 'SHIDRATUL SHISHIR';

  try {
    const split = new SplitText(element, {
      type: 'chars,words',
      charsClass: 'intro-char text-metallic',
      wordsClass: 'inline-block whitespace-nowrap',
    });

    if (split.chars && split.chars.length > 0) {
      return {
        chars: split.chars,
        cleanup: () => split.revert(),
      };
    }
  } catch {
    // Fallback below if SplitText cannot split in constrained environments
  }

  element.setAttribute('aria-label', originalText);
  element.textContent = '';

  const chars = [];
  const words = originalText.split(' ');
  words.forEach((word, wordIdx) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'inline-block whitespace-nowrap';
    wordSpan.setAttribute('aria-hidden', 'true');

    for (const ch of word) {
      const charSpan = document.createElement('span');
      charSpan.className = 'intro-char text-metallic';
      charSpan.textContent = ch;
      wordSpan.appendChild(charSpan);
      chars.push(charSpan);
    }

    element.appendChild(wordSpan);
    if (wordIdx < words.length - 1) {
      const spaceSpan = document.createElement('span');
      spaceSpan.className = 'intro-space';
      spaceSpan.innerHTML = '&nbsp;';
      element.appendChild(spaceSpan);
    }
  });

  return {
    chars,
    cleanup: () => {
      element.textContent = originalText;
    },
  };
}

export function initIntro({ onStartHero, onComplete }) {
  const overlay = document.getElementById('intro-overlay');
  const glow = document.getElementById('intro-glow');
  const dot = document.getElementById('intro-dot');
  const nameWrap = document.getElementById('intro-name-wrap');
  const nameEl = document.getElementById('intro-name');
  const subtitleEl = document.getElementById('intro-subtitle');
  const portfolioWrap = document.getElementById('intro-portfolio-wrap');
  const skipBtn = document.getElementById('skip-intro-btn');
  const replayBtn = document.getElementById('replay-intro-btn');

  if (!overlay || !dot || !nameWrap || !nameEl || !portfolioWrap) {
    onStartHero?.({ immediate: true });
    onComplete?.({ skipped: true });
    return { replay: () => {} };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alreadySeen = (() => {
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  })();

  let activeTimeline = null;
  let splitHandle = null;
  let finished = false;

  function markSessionSeen() {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in private contexts
    }
  }

  function hideOverlayImmediate() {
    overlay.style.display = 'none';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function finishIntro({ skipped = false } = {}) {
    if (finished) return;
    finished = true;

    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }
    if (splitHandle) {
      splitHandle.cleanup();
      splitHandle = null;
    }

    markSessionSeen();

    if (skipped) {
      hideOverlayImmediate();
      onStartHero?.({ immediate: true });
      onComplete?.({ skipped: true });
      return;
    }

    gsap.to(overlay, {
      opacity: 0,
      duration: 0.48,
      ease: 'power2.out',
      onComplete: () => {
        hideOverlayImmediate();
        onComplete?.({ skipped: false });
      },
    });
  }

  function playIntro() {
    finished = false;
    if (activeTimeline) {
      activeTimeline.kill();
    }
    if (splitHandle) {
      splitHandle.cleanup();
    }

    overlay.style.display = 'flex';
    overlay.style.opacity = '1';
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    gsap.set([glow, dot, nameWrap, subtitleEl, portfolioWrap, skipBtn], { clearProps: 'all' });
    gsap.set(glow, { opacity: 0, scale: 0.7 });
    gsap.set(dot, { opacity: 0, scale: 0.2 });
    gsap.set(nameWrap, { opacity: 1 });
    gsap.set(subtitleEl, { opacity: 0, y: 10 });
    gsap.set(portfolioWrap, { opacity: 0, scale: 0.88 });

    splitHandle = splitMetallicCharacters(nameEl);
    const chars = splitHandle.chars;
    const isMobile = window.innerWidth < 640;
    const spreadX = isMobile ? 48 : 95;
    const spreadY = isMobile ? 38 : 68;

    gsap.set(chars, {
      opacity: 0,
      x: () => (Math.random() - 0.5) * spreadX * 2,
      y: () => (Math.random() - 0.5) * spreadY * 2,
      rotation: () => (Math.random() - 0.5) * 42,
      scale: () => 0.55 + Math.random() * 0.75,
      filter: 'blur(7px)',
    });

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
    });
    activeTimeline = tl;

    // Stage 1: Black screen & luminous center dot
    tl.to(glow, { opacity: 0.9, scale: 1, duration: 0.55 }, 0)
      .to(dot, { opacity: 1, scale: 1.15, duration: 0.38, ease: 'power2.out' }, 0.05)
      .to(dot, { scale: 0.4, opacity: 0, duration: 0.28, ease: 'power2.in' }, 0.44);

    // Stage 2: Scattered metallic letters converge into SHIDRATUL SHISHIR
    tl.to(
      chars,
      {
        opacity: 1,
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.82,
        stagger: { each: 0.024, from: 'center' },
        ease: 'power3.out',
      },
      0.48
    ).to(
      subtitleEl,
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: 'power2.out',
      },
      1.15
    );

    // Stage 3: Name dissolves cleanly as Hero PORTFOLIO & particle portrait emerge underneath
    tl.to(
      [nameWrap, subtitleEl, skipBtn],
      {
        opacity: 0,
        scale: 1.04,
        filter: 'blur(6px)',
        duration: 0.42,
        ease: 'power2.inOut',
      },
      1.78
    )
      .add(() => {
        onStartHero?.({ immediate: false });
        finishIntro({ skipped: false });
      }, 1.98);
  }

  skipBtn?.addEventListener('click', () => {
    finishIntro({ skipped: true });
  });

  replayBtn?.addEventListener('click', () => {
    if (prefersReducedMotion) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    playIntro();
  });

  if (prefersReducedMotion || alreadySeen) {
    hideOverlayImmediate();
    onStartHero?.({ immediate: true });
    onComplete?.({ skipped: true });
  } else {
    playIntro();
  }

  return {
    replay: () => {
      if (!prefersReducedMotion) playIntro();
    },
  };
}
