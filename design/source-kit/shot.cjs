// Renders fg/html/*.html to ../screens/*.png (390px wide for mobile screens, 1440px otherwise).
// Usage: node shot.cjs   (needs playwright-core and Google Chrome at /usr/bin/google-chrome)
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
const html = path.join(__dirname, 'fg/html'), out = path.join(__dirname, '../screens');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  for (const f of fs.readdirSync(html).filter(f => f.endsWith('.html')).sort()) {
    const n = f.slice(0, -5), w = n.includes('mobile') ? 390 : 1440;
    const pg = await b.newPage({ viewport: { width: w, height: 900 } });
    await pg.goto('file://' + path.join(html, f)); await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(out, n + '.png'), fullPage: true }); await pg.close();
  }
  await b.close();
})();
