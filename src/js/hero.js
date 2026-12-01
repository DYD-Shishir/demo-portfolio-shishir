import gsap from 'gsap';

export function initHero({ particleEngine }) {
  const header = document.getElementById('site-header');
  const heroTitle = document.getElementById('hero-title');
  const heroReveals = document.querySelectorAll('[data-hero-reveal]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let heroTimeline = null;

  function showImmediate() {
    if (heroTimeline) heroTimeline.kill();
    gsap.set([header, heroTitle, ...heroReveals], {
      clearProps: 'transform,opacity,filter',
      opacity: 1,
    });
    particleEngine?.revealImmediate();
  }

  function revealHero({ immediate = false } = {}) {
    if (immediate || prefersReducedMotion) {
      showImmediate();
      return;
    }

    if (heroTimeline) heroTimeline.kill();

    particleEngine?.startFormation();

    gsap.set(header, { opacity: 0, y: -14 });
    gsap.set(heroTitle, { opacity: 0, y: 28, scale: 0.965 });
    gsap.set(heroReveals, { opacity: 0, y: 18 });

    heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTimeline
      .to(
        heroTitle,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.95,
        },
        0.05
      )
      .to(
        header,
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
        },
        0.22
      )
      .to(
        heroReveals,
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
        },
        0.34
      );
  }

  return {
    revealHero,
    showImmediate,
  };
}
