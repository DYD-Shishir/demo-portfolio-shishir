/**
 * Selected Works data and editorial project card renderer.
 * Uses bespoke monochrome typographic & geometric presentations
 * since real project screenshots are not supplied in assets/.
 */

export const PROJECTS = [
  {
    index: '01',
    title: 'ElevateX Agency Website',
    category: 'Agency Web Experience',
    description:
      'A modern and responsive single-page website built for a digital marketing and IT agency.',
    url: 'https://elevatexcbd.netlify.app/',
    domain: 'elevatexcbd.netlify.app',
    tags: ['Single-Page Web', 'Responsive UI', 'Agency Brand'],
    motif: 'agency',
  },
  {
    index: '02',
    title: 'TrustFixBD Service Platform',
    category: 'Service & Paperwork Tool',
    description: 'A professional service website and digital paperwork platform designed to support an on-demand home service business.',
    url: 'https://trufixbd.com/',
    domain: 'trufixbd.com',
    tags: ['Service Platform', 'Digital Paperwork', 'Web System'],
    motif: 'platform',
  },
  {
    index: '03',
    title: 'NungKhuji',
    category: 'Community Profile Platform',
    description: 'A community platform that allows friends to register, manage profiles, and explore member information.',
    url: 'https://nungkhuji.netlify.app/',
    domain: 'nungkhuji.netlify.app',
    tags: ['Registration Flow', 'Profile System', 'Web Application'],
    motif: 'profile',
  },
  {
    index: '04',
    title: 'School Management System',
    category: 'Education Management Platform',
    description: 'A web-based school management platform for educational administration.',
    url: 'https://aabkc.netlify.app/',
    domain: 'aabkc.netlify.app',
    tags: ['Education', 'Management', 'Web Application'],
    motif: 'school',
  },
  {
    index: '05',
    title: 'E-Commerce Shopping Platform',
    category: 'E-Commerce Web Application',
    description: 'A web-based e-commerce platform for online shopping.',
    url: 'https://boroshop01.netlify.app/',
    domain: 'boroshop01.netlify.app',
    tags: ['E-Commerce', 'Online Shopping', 'Web Application'],
    motif: 'shop',
  },
];

function renderArchitecturalPreview(project) {
  const layouts = {
    agency: `
      <div class="relative flex h-full flex-col justify-between p-5">
        <div class="flex items-center justify-between border-b border-[#F2F3F5]/10 pb-3">
          <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7D91A9]">01 // Single-Page</span>
          <span class="flex gap-1.5" aria-hidden="true">
            <span class="h-1.5 w-1.5 rounded-full bg-[#AEB5C0]/45"></span>
            <span class="h-1.5 w-1.5 rounded-full bg-[#AEB5C0]/25"></span>
          </span>
        </div>
        <div class="my-auto py-4">
          <div class="grid grid-cols-12 gap-2">
            <div class="col-span-8 h-3 rounded-sm bg-[#F2F3F5]/15"></div>
            <div class="col-span-4 h-3 rounded-sm bg-[#7D91A9]/25"></div>
            <div class="col-span-5 h-2 rounded-sm bg-[#AEB5C0]/10"></div>
            <div class="col-span-7 h-2 rounded-sm bg-[#AEB5C0]/10"></div>
          </div>
          <p class="mt-5 font-display text-2xl font-extrabold uppercase tracking-tight text-metallic-soft">
            ElevateX
          </p>
        </div>
        <div class="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9299A5]">
          <span class="shrink-0 text-[#7D91A9]">Agency Web</span>
          <span class="truncate text-right">${project.domain}</span>
        </div>
      </div>
    `,
    platform: `
      <div class="relative flex h-full flex-col justify-between p-5">
        <div class="flex items-center justify-between border-b border-[#F2F3F5]/10 pb-3">
          <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7D91A9]">02 // Digital Workflow</span>
          <span class="h-2 w-10 rounded-full border border-[#AEB5C0]/30" aria-hidden="true"></span>
        </div>
        <div class="my-auto py-4">
          <div class="space-y-2 rounded-lg border border-[#F2F3F5]/10 bg-[#090A0D]/70 p-3">
            <div class="flex items-center justify-between">
              <span class="h-2 w-16 rounded-sm bg-[#F2F3F5]/20"></span>
              <span class="h-2 w-8 rounded-sm bg-[#7D91A9]/40"></span>
            </div>
            <div class="h-1.5 w-full rounded-sm bg-[#AEB5C0]/10"></div>
            <div class="h-1.5 w-4/5 rounded-sm bg-[#AEB5C0]/10"></div>
          </div>
          <p class="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-metallic-soft">
            TrustFixBD
          </p>
        </div>
        <div class="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9299A5]">
          <span class="shrink-0 text-[#7D91A9]">Service Tool</span>
          <span class="truncate text-right">${project.domain}</span>
        </div>
      </div>
    `,
    profile: `
      <div class="relative flex h-full flex-col justify-between p-5">
        <div class="flex items-center justify-between border-b border-[#F2F3F5]/10 pb-3">
          <span class="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7D91A9]">03 // Profiles</span>
          <span class="h-2 w-2 rounded-full border border-[#AEB5C0]/50" aria-hidden="true"></span>
        </div>
        <div class="my-auto py-4">
          <div class="flex items-center gap-3">
            <div class="h-10 w-10 rounded-full border border-[#AEB5C0]/30 bg-[#090A0D]/80"></div>
            <div class="flex-1 space-y-2">
              <div class="h-2.5 w-24 rounded-sm bg-[#F2F3F5]/20"></div>
              <div class="h-1.5 w-32 rounded-sm bg-[#7D91A9]/25"></div>
            </div>
          </div>
          <p class="mt-5 font-display text-2xl font-extrabold uppercase tracking-tight text-metallic-soft">
            NungKhuji
          </p>
        </div>
        <div class="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9299A5]">
          <span class="shrink-0 text-[#7D91A9]">Profile App</span>
          <span class="truncate text-right">${project.domain}</span>
        </div>
      </div>
    `,
  };

  return layouts[project.motif] || layouts.agency;
}

export function renderProjects(containerId = 'projects-grid') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = PROJECTS.map(
    (project) => `
      <article
        class="project-card surface-card group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-7"
        data-project-card
      >
        <div class="project-sheen pointer-events-none absolute inset-0" aria-hidden="true"></div>

        <div>
          <!-- Typographic Editorial Plate -->
          <div
            class="relative h-52 overflow-hidden rounded-xl border border-[#F2F3F5]/10 bg-gradient-to-br from-[#0D1016] via-[#090A0D] to-[#12161E] transition-transform duration-500 group-hover:scale-[1.015]"
          >
            ${renderArchitecturalPreview(project)}
          </div>

          <div class="mt-6 flex items-center justify-between">
            <span class="font-mono text-xs uppercase tracking-[0.22em] text-[#7D91A9]">
              Project ${project.index}
            </span>
            <span class="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9299A5]">
              ${project.category}
            </span>
          </div>

          <h3 class="mt-3 font-display text-2xl font-bold tracking-tight text-white">
            ${project.title}
          </h3>

          <p class="mt-3 text-sm leading-relaxed text-[#9299A5] sm:text-[15px]">
            ${project.description}
          </p>
        </div>

        <div class="mt-7 border-t border-[#F2F3F5]/10 pt-5">
          <ul class="flex flex-wrap gap-2" aria-label="${project.title} attributes">
            ${project.tags
              .map(
                (tag) => `
                <li class="rounded-full border border-[#AEB5C0]/15 bg-[#090A0D] px-3 py-1 font-mono text-[11px] text-[#AEB5C0]">
                  ${tag}
                </li>
              `
              )
              .join('')}
          </ul>

          <a
            href="${project.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-6 inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#F2F3F5] transition hover:text-white"
            aria-label="Visit ${project.title} (opens in a new tab)"
          >
            <span>Visit Project</span>
            <svg
              class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
        </div>
      </article>
    `
  ).join('');
}
