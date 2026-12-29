let bannerEl = null;
let hideTimer = null;

function ensureBannerEl() {
  if (bannerEl) return bannerEl;
  bannerEl = document.createElement('div');
  bannerEl.id = 'event-banner';
  bannerEl.className = 'event-banner forge';
  bannerEl.innerHTML = `
    <div class="eb-inner">
      <div class="eb-eyebrow"></div>
      <div class="eb-line"></div>
      <div class="eb-title"></div>
      <div class="eb-sub"></div>
    </div>
  `;
  document.body.appendChild(bannerEl);
  return bannerEl;
}

export function showBanner(data) {
  if (!data) return;
  const el = ensureBannerEl();

  el.querySelector('.eb-eyebrow').textContent = data.eyebrow || '';
  el.querySelector('.eb-title').textContent = data.title || '';
  const subEl = el.querySelector('.eb-sub');
  subEl.textContent = data.sub || '';
  subEl.style.display = data.sub ? 'block' : 'none';

  el.className = `event-banner forge banner-${data.kind || 'dawn'}`;
  if (data.accent) el.style.setProperty('--eb-accent', data.accent);
  else el.style.removeProperty('--eb-accent');

  // Force reflow so rapid consecutive banners re-trigger the animation cleanly
  void el.offsetWidth;
  el.classList.add('show');

  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    el.classList.remove('show');
  }, data.duration || 3200);
}