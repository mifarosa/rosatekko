// Renders the app icons from vector shapes: node tools/make_icons.cjs (needs Playwright with Chromium)
const path = require('path');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, '..', 'assets');
const c = { felt: '#17684B', ivory: '#FFF8E7', shade: '#D3BF92', red: '#C1272D', amber: '#BF7A00', blue: '#1557A8', black: '#22201F', wood: '#9A5B30', lip: '#BC8050', woodDark: '#63351A' };

// Shapes match src/ui/Glyph.tsx; tiles are 100x136.
const star = [c.red, c.amber, c.blue, c.black]
  .map((fill, i) => `<path fill="${fill}" transform="rotate(${i * 90} 12 12)" d="M12 12V.8l3.3 3.3h4.6v4.6L23.2 12z"/>`)
  .join('') + `<circle cx="12" cy="12" r="3.6" fill="${c.ivory}"/>`;
const bead = `<circle cx="12" cy="12" r="11" fill="${c.blue}"/><circle cx="12" cy="13" r="7.2" fill="${c.ivory}"/><circle cx="12" cy="13.6" r="4.6" fill="${c.blue}"/><circle cx="10.6" cy="12.2" r="1.4" fill="${c.ivory}"/>`;
const tile = (glyph) => `
  <rect width="100" height="136" rx="14" fill="${c.shade}"/><rect width="100" height="128" rx="14" fill="${c.ivory}"/>
  <g transform="translate(14 28) scale(3)">${glyph}</g>`;
const pair = (scale, y = 512) => `
  <g transform="translate(512 ${y}) scale(${scale})">
    <g transform="translate(17 -4) rotate(13) translate(-50 -68)">${tile(bead)}</g>
    <g transform="translate(-14 3) rotate(-7) translate(-50 -68)">${tile(star)}</g>
  </g>`;
const rack = `<rect y="800" width="1024" height="224" fill="${c.wood}"/><rect y="800" width="1024" height="58" fill="${c.lip}"/><rect y="858" width="1024" height="16" fill="${c.woodDark}"/>`;
const mono = `
  <g transform="translate(512 512) scale(3.7) translate(-50 -68)">
    <path fill="#fff" fill-rule="evenodd" d="M14 0h72a14 14 0 0 1 14 14v108a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14V14A14 14 0 0 1 14 0zM50 30.4l9.9 9.9h13.8v13.8L83.6 64l-9.9 9.9v13.8H59.9L50 97.6l-9.9-9.9H26.3V73.9L16.4 64l9.9-9.9V40.3h13.8z"/>
    <circle cx="50" cy="64" r="11" fill="#fff"/>
  </g>`;

const files = [
  { name: 'icon.png', size: 1024, body: `<rect width="1024" height="1024" fill="${c.felt}"/>${pair(5.6, 470)}${rack}`, opaque: true },
  { name: 'android-icon-foreground.png', size: 1024, body: pair(3.9) },
  { name: 'android-icon-monochrome.png', size: 1024, body: mono },
  { name: 'splash-icon.png', size: 1024, body: pair(5.8) },
  { name: 'favicon.png', size: 64, body: `<rect width="1024" height="1024" rx="180" fill="${c.felt}"/>${pair(5.6)}` },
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
