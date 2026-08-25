/**
 * Diagnostic script — runs outside Playwright test runner.
 */
const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const navLog = [];
  const consoleLogs = [];
  const networkReqs = [];

  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) {
      navLog.push(new Date().toISOString() + ' -> ' + f.url().replace('http://127.0.0.1:8937', ''));
    }
  });
  page.on('console', (m) => consoleLogs.push('[' + m.type() + '] ' + m.text()));
  page.on('request', (req) => {
    if (req.resourceType() === 'document') {
      networkReqs.push(req.method() + ' ' + req.url().replace('http://127.0.0.1:8937', ''));
    }
  });

  await page.addInitScript(() => {
    try {
      const _reload = location.reload.bind(location);
      location.reload = function() {
        console.log('[NAV-INTERCEPT] location.reload() stack: ' + new Error().stack);
        return _reload.apply(this, arguments);
      };
    } catch(e) {}
  });

  console.log('Loading control panel...');
  await page.goto('http://127.0.0.1:8937/lower%20thirds/control-panel-modular.html?noPreview=1', {
    waitUntil: 'domcontentloaded',
  });

  console.log('Waiting 8 seconds for init...');
  await page.waitForTimeout(8000);

  console.log('\nNavigations (' + navLog.length + '):');
  navLog.slice(0, 5).forEach((n) => console.log('  ' + n));
  if (navLog.length > 5) console.log('  ... (' + (navLog.length - 5) + ' more)');

  let mounted = null;
  try {
    mounted = await page.evaluate(() => {
      const a1 = document.getElementById('alt_1');
      const a2 = document.getElementById('alt_2');
      const sortable = document.getElementById('sortable');
      return {
        alt1_exists: !!a1,
        alt1_mounted: a1 ? a1.getAttribute('data-controller-mounted') : null,
        alt2_exists: !!a2,
        alt2_mounted: a2 ? a2.getAttribute('data-controller-mounted') : null,
        sortable_children: sortable ? sortable.children.length : 0,
      };
    });
  } catch(e) {
    console.log('page.evaluate FAILED: ' + e.message);
  }
  console.log('\nMount state:', JSON.stringify(mounted, null, 2));

  console.log('\nDocument requests (' + networkReqs.length + '):');
  networkReqs.slice(0, 10).forEach((r) => console.log('  ' + r));

  const navIntercepts = consoleLogs.filter(l => l.includes('NAV-INTERCEPT'));
  console.log('\nNAV-INTERCEPT logs (' + navIntercepts.length + '):');
  navIntercepts.slice(0, 5).forEach((l) => console.log('  ' + l));

  console.log('\nAll console logs (' + consoleLogs.length + '):');
  consoleLogs.slice(0, 20).forEach((l) => console.log('  ' + l));

  await browser.close();
})().catch((e) => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
