import './styles/main.css';

import portraitUrl from '../assets/profile-portrait.jpg';
import cvPdfUrl from '../assets/Shishir_CV.pdf?url';

import { createParticleEngine } from './js/particles.js';
import { initIntro } from './js/intro.js';
import { initHero } from './js/hero.js';
import { renderProjects } from './js/projects.js';
import { initNavigation } from './js/navigation.js';
import { initInteractions } from './js/interactions.js';
import { initAnimations } from './js/animations.js';

function bindBundledAssets() {
  document.querySelectorAll('[data-portrait-img]').forEach((img) => {
    img.setAttribute('src', portraitUrl);
  });

  document.querySelectorAll('[data-cv-link]').forEach((link) => {
    link.setAttribute('href', cvPdfUrl);
  });
}

async function bootstrap() {
  bindBundledAssets();
  renderProjects('projects-grid');
  initNavigation();
  initInteractions();

  const heroSection = document.getElementById('home');
  const particleCanvas = document.getElementById('hero-particles');

  const particleEngine = createParticleEngine({
    canvas: particleCanvas,
    container: heroSection,
    imageSrc: portraitUrl,
  });

  const heroController = initHero({ particleEngine });

  // Begin loading and sampling portrait immediately so particles are ready during intro handoff
  const particlesReady = particleEngine.init();

  let animationsInitialized = false;

  initIntro({
    onStartHero: ({ immediate }) => {
      particlesReady.then(() => {
        heroController.revealHero({ immediate });
      });
    },
    onComplete: () => {
      if (!animationsInitialized) {
        animationsInitialized = true;
        initAnimations();
      }
    },
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
