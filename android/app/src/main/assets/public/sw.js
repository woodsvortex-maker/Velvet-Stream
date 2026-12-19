const CACHE_NAME = 'melia-shell-v45-motivational-backgrounds';
const APP_SHELL = [
  '/',
  '/styles.css',
  '/app.js',
  '/manifest.webmanifest',
  '/assets/melia-icon-192.png',
  '/assets/melia-icon-512.png',
  '/assets/melia-browser-wordmark.png',
  '/assets/melia-symbol.png',
  '/assets/melia-icon-maskable-512.png',
  '/assets/melia-wordmark-brush.png',
  '/assets/melia-wordmark-gradient.png',
  '/assets/splash-background.jpg',
  '/assets/splash-icons/headphones.png',
  '/assets/splash-icons/pencil-cup.png',
  '/assets/splash-icons/calendar.png',
  '/assets/splash-icons/airplane.png',
  '/assets/splash-icons/bottle.png',
  '/assets/splash-icons/pastry.png',
  '/assets/splash-icons/credit-card.png',
  '/assets/splash-icons/ghost.png',
  '/assets/splash-icons/glasses.png',
  '/assets/splash-icons/piggy-bank.png',
  '/assets/splash-icons/shopping-cart.png',
  '/assets/splash-icons/sticky-note.png',
  '/assets/splash-icons/envelope.png',
  '/assets/splash-icons/hat.png',
  '/assets/splash-icons/paper-stack.png',
  '/assets/splash-icons/coffee-cup.png',
  '/assets/splash-icons/notebook.png',
  '/assets/splash-icons/pen.png',
  '/assets/splash-icons/cinnamon-roll.png',
  '/assets/splash-icons/balloons.png',
  '/assets/splash-icons/avocado.png',
  '/assets/splash-icons/stopwatch.png',
  '/assets/splash-icons/boot.png',
  '/assets/splash-icons/batteries.png',
  '/assets/fonts/Yellowtail-Regular.ttf',
  '/assets/melia-agent-appearance.jpg',
  '/assets/icons/glass/brightness-increase.svg',
  '/assets/icons/glass/calendar.svg',
  '/assets/icons/glass/check.svg',
  '/assets/icons/glass/close.svg',
  '/assets/icons/glass/circle-arrow-right.svg',
  '/assets/icons/glass/circle-copy-plus.svg',
  '/assets/icons/glass/circle-question.svg',
  '/assets/icons/glass/clipboard-check.svg',
  '/assets/icons/glass/connect.svg',
  '/assets/icons/glass/receipt.svg',
  '/assets/icons/glass/cart.svg',
  '/assets/icons/glass/shoe.svg',
  '/assets/icons/glass/dining.svg',
  '/assets/icons/glass/mail.svg',
  '/assets/icons/glass/folder.svg',
  '/assets/icons/glass/gear.svg',
  '/assets/icons/glass/headphones.svg',
  '/assets/icons/glass/house.svg',
  '/assets/icons/glass/image.svg',
  '/assets/icons/glass/laptop-mobile.svg',
  '/assets/icons/glass/menu.svg',
  '/assets/icons/glass/msgs.svg',
  '/assets/icons/glass/tab-close.svg',
  '/assets/icons/glass/tabs.svg',
  '/assets/icons/glass/tasks.svg',
  '/assets/icons/glass/user.svg',
  '/assets/icons/glass/native/close.png',
  '/assets/icons/glass/native/folder.png',
  '/assets/icons/glass/native/gear.png',
  '/assets/icons/glass/native/headphones.png',
  '/assets/icons/glass/native/tab-close.png',
  '/assets/icons/glass/native/tasks.png',
  '/assets/office-scenes/dark-wood-studio.jpg',
  '/assets/office-scenes/minimal-grey-office.jpg',
  '/assets/office-scenes/monochrome-study.jpg',
  '/assets/office-scenes/city-dusk-workspace.jpg',
  '/assets/office-scenes/warm-studio.jpg',
  '/assets/office-scenes/botanical-glass-office.jpg',
  '/assets/office-scenes/wood-panel-creative-studio.jpg',
  '/assets/office-scenes/monochrome-open-office.jpg',
  '/assets/office-scenes/warm-minimal-desk.jpg',
  '/assets/office-scenes/city-ember-towers.jpg',
  '/assets/office-scenes/misty-night-city.jpg',
  '/assets/office-scenes/monochrome-orange-towers.jpg',
  '/assets/office-scenes/motivational/comeback-runner.jpg',
  '/assets/office-scenes/motivational/always-win.jpg',
  '/assets/office-scenes/motivational/take-the-risk.jpg',
  '/assets/office-scenes/motivational/win-runner.jpg',
  '/assets/office-scenes/motivational/learn-build-grow.jpg',
  '/assets/office-scenes/motivational/god-has-a-plan.jpg',
  '/assets/office-scenes/motivational/better-version.jpg',
  '/assets/office-scenes/motivational/no-risk-no-glory.jpg',
  '/assets/office-scenes/motivational/keep-going.jpg',
  '/assets/office-scenes/motivational/glass-towers.jpg',
  '/assets/office-scenes/motivational/red-tower.jpg',
  '/assets/office-scenes/motivational/think-outside-wall.jpg',
  '/assets/office-scenes/motivational/discipline-collage.jpg',
  '/assets/office-scenes/motivational/never-quit.jpg',
  '/assets/office-scenes/motivational/make-money.jpg',
  '/assets/office-scenes/motivational/work-hard-chill-smart.jpg',
  '/assets/office-scenes/motivational/loneliness.jpg',
  '/assets/office-scenes/motivational/think-outside-typography.jpg',
  '/assets/project-folders/melia-browser-folder.webp',
  '/assets/project-folders/brand-studio-folder.webp',
  '/assets/project-folders/launch-planning-folder.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put('/', copy));
      return response;
    }).catch(() => caches.match('/')));
    return;
  }

  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});
