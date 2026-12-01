/**
 * Micro-interactions: project card spotlight sheen, copy email action, and dynamic year.
 */

export function initInteractions() {
  // Dynamic copyright year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Project card subtle metallic spotlight hover
  const projectCards = document.querySelectorAll('[data-project-card]');
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  if (!isCoarsePointer) {
    projectCards.forEach((card) => {
      card.addEventListener(
        'pointermove',
        (event) => {
          const rect = card.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          card.style.setProperty('--mouse-x', `${x}px`);
          card.style.setProperty('--mouse-y', `${y}px`);
        },
        { passive: true }
      );
    });
  }

  // Copy email button with accessible status update
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  const copyStatus = document.getElementById('copy-email-status');
  let resetTimer = null;

  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-email') || 'shishirdyd8thbatch@gmail.com';

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      if (copyLabel) copyLabel.textContent = 'Email Copied';
      if (copyStatus) copyStatus.textContent = 'shishirdyd8thbatch@gmail.com copied to clipboard.';
    } catch {
      if (copyStatus) copyStatus.textContent = `Email address: ${email}`;
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      if (copyLabel) copyLabel.textContent = 'Copy Email';
      if (copyStatus) copyStatus.textContent = '';
    }, 2600);
  });
}
