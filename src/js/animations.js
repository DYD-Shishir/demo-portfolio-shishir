import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const mm = gsap.matchMedia();

  // Shared clean reveal animations across viewports
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const revealGroups = document.querySelectorAll('[data-reveal-group]');
    revealGroups.forEach((group) => {
      const children = Array.from(group.children);
      if (children.length === 0) return;

      gsap.from(children, {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 84%',
          once: true,
        },
      });
    });

    const staggerContainers = document.querySelectorAll('[data-stagger-cards]');
    staggerContainers.forEach((container) => {
      const items = Array.from(container.children);
      if (items.length === 0) return;

      gsap.from(items, {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: container,
          start: 'top 84%',
          once: true,
        },
      });
    });

    const projectCards = document.querySelectorAll('[data-project-card]');
    if (projectCards.length > 0) {
      gsap.from(projectCards, {
        y: 34,
        opacity: 0,
        duration: 0.82,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#projects-grid',
          start: 'top 84%',
          once: true,
        },
      });
    }

    const footerEl = document.querySelector('footer');
    if (footerEl) {
      gsap.from(footerEl.children, {
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: footerEl,
          start: 'top 92%',
          once: true,
        },
      });
    }
  });

  // Subtle editorial portrait parallax on desktop only
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const portraitImg = document.querySelector('[data-portrait-img]');
    if (portraitImg) {
      gsap.fromTo(
        portraitImg,
        { yPercent: -4, scale: 1.05 },
        {
          yPercent: 4,
          scale: 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    }
  });

  ScrollTrigger.refresh();
}
