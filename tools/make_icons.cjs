// Renders the app icons from vector shapes: node tools/make_icons.cjs (needs Playwright with Chromium)
const path = require('path');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, '..', 'assets');
const c = { blue: '#1B3C86', paper: '#FFFDF7', orange: '#D65A0C', purple: '#5B3799', brass: '#E2AE3F', brassDark: '#9A6E17', ink: '#251B33', wall: '#DDE7C7' };

// A 100x145 card with an arched door; the peephole is the app's mark.
const card = (tint) => `
  <rect width="100" height="145" rx="12" fill="${c.paper}"/>
  <path fill="${tint}" d="M13 133V62a37 37 0 0 1 74 0v71z"/>
  <path fill="none" stroke="${c.brass}" stroke-width="3" d="M20 133V62a30 30 0 0 1 60 0v71"/>
  <rect x="8" y="130" width="84" height="5" rx="2.5" fill="${c.brassDark}"/>`;
const peephole = `
  <circle cx="50" cy="66" r="17" fill="${c.brass}"/><circle cx="50" cy="66" r="11" fill="${c.ink}"/>
  <circle cx="46" cy="62" r="3.5" fill="${c.paper}"/><circle cx="72" cy="100" r="4.5" fill="${c.brass}"/>`;
const pair = (scale) => `
  <g transform="translate(512 512) scale(${scale})">
    <g transform="translate(14 -4) rotate(13) translate(-50 -72.5)">${card(c.purple)}</g>
    <g transform="translate(-12 4) rotate(-7) translate(-50 -72.5)">${card(c.orange)}${peephole}</g>
  </g>`;
const mono = `
  <g transform="translate(512 512) scale(3.7) translate(-50 -72.5)">
    <path fill="#fff" fill-rule="evenodd" d="M10 137V52a40 40 0 0 1 80 0v85z M50 49a17 17 0 1 0 0 34 17 17 0 0 0 0-34z M50 57a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M73 94a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/>
  </g>`;

const files = [
  { name: 'icon.png', size: 1024, body: `<rect width="1024" height="1024" fill="${c.blue}"/>${pair(5.6)}`, opaque: true },
  { name: 'android-icon-foreground.png', size: 1024, body: pair(3.9) },
  { name: 'android-icon-monochrome.png', size: 1024, body: mono },
  { name: 'splash-icon.png', size: 1024, body: pair(5.8) },
  { name: 'favicon.png', size: 64, body: `<rect width="1024" height="1024" rx="180" fill="${c.blue}"/>${pair(5.6)}` },
];

(async () => {
  const browser = await chromium.launch();
  for (const { name, size, body, opaque } of files) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024" style="display:block">${body}</svg>`);
    await page.screenshot({ path: path.join(OUT, name), omitBackground: !opaque });
    await page.close();
  }
  await browser.close();
})();
