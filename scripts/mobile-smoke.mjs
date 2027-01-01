import fs from 'fs';
import path from 'path';

const root = process.cwd();
const checks = [];

function check(name, fn) {
  try {
    const detail = fn();
    checks.push({ name, ok: true, detail });
    console.log(`PASS  ${name}${detail ? ` (${detail})` : ''}`);
  } catch (err) {
    checks.push({ name, ok: false, detail: err instanceof Error ? err.message : String(err) });
    console.error(`FAIL  ${name}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function readText(relPath) {
  const fullPath = path.join(root, relPath);
  assert(fs.existsSync(fullPath), `Missing file: ${relPath}`);
  return fs.readFileSync(fullPath, 'utf8');
}

function assertAsset(relPath) {
  const fullPath = path.join(root, relPath);
  assert(fs.existsSync(fullPath), `Missing asset: ${relPath}`);
  const stat = fs.statSync(fullPath);
  assert(stat.size > 0, `Empty asset: ${relPath}`);
  return `${Math.round(stat.size / 1024)} KB`;
}

check('index.html mobile viewport & safe-area config', () => {
  const html = readText('index.html');
  assert(html.includes('viewport-fit=cover'), 'Missing viewport-fit=cover');
  assert(html.includes('user-scalable=no'), 'Missing user-scalable=no');
  assert(html.includes('manifest.webmanifest'), 'Missing manifest link');
  assert(html.includes('theme-color'), 'Missing theme-color meta');
  return 'locked zoom + notch cover';
});

check('Web app manifest valid JSON', () => {
  const raw = readText('public/manifest.webmanifest');
  const manifest = JSON.parse(raw);
  assert(manifest.display === 'standalone', 'manifest.display should be standalone');
  assert(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest.icons empty');
  return manifest.short_name || manifest.name;
});

check('Official brand logo asset', () =>
  assertAsset('public/assets/aistudio/anhtrai_ship_logo_black_green_cutout_d48bbfd4.png')
);

check('Official QR code asset', () =>
  assertAsset('public/assets/aistudio/image_b40ce0a1.png')
);

check('CSS safe-area & touch zoom protection', () => {
  const css = readText('src/index.css');
  assert(css.includes('env(safe-area-inset-top'), 'Missing safe-area-inset-top');
  assert(css.includes('env(safe-area-inset-bottom'), 'Missing safe-area-inset-bottom');
  assert(css.includes('touch-action: pan-y'), 'Missing touch-action: pan-y');
  return 'safe-area + touch-action ready';
});

check('Pricing & hotline constants intact', () => {
  const pricing = readText('src/utils/pricing.ts');
  for (const token of ['100000', '120000', '150000', '15000', '0763277400', '0942624637']) {
    assert(pricing.includes(token), `Missing expected constant: ${token}`);
  }
  return '100k/120k/150k/+15k & 0763277400/0942624637';
});

check('Capacitor 7 config & appId vn.anhtraiship.app', () => {
  const pkg = JSON.parse(readText('package.json'));
  assert(String(pkg.dependencies['@capacitor/core']).startsWith('^7.'), 'Capacitor core must stay on 7.x');
  assert(String(pkg.dependencies['@capacitor/cli']).startsWith('^7.'), 'Capacitor cli must stay on 7.x');
  assert(String(pkg.dependencies['@capacitor/android']).startsWith('^7.'), 'Capacitor android must stay on 7.x');
  assert(String(pkg.dependencies['@capacitor/ios']).startsWith('^7.'), 'Capacitor ios must stay on 7.x');
  const config = JSON.parse(readText('capacitor.config.json'));
  assert(config.appId === 'vn.anhtraiship.app', `Expected appId vn.anhtraiship.app, got ${config.appId}`);
  assert(config.webDir === 'dist', "webDir must be 'dist'");
  return `${config.appId} / Capacitor 7`;
});

check('Production API base & no frontend webhook secret', () => {
  const api = readText('src/utils/api.ts');
  assert(api.includes('https://anhtraiship.ai.studio'), 'Missing production API base');
  const pricing = readText('src/utils/pricing.ts');
  assert(!pricing.includes('VITE_DISPATCH_WEBHOOK_URL'), 'Frontend must not read VITE_DISPATCH_WEBHOOK_URL');
  const server = readText('server.ts');
  assert(server.includes("app.get('/api/health'"), 'Missing GET /api/health endpoint');
  assert(server.includes('capacitor://localhost'), 'Missing capacitor://localhost CORS origin');
  return 'https://anhtraiship.ai.studio + server-only webhook';
});

check('Android & iOS project scaffolds exist', () => {
  const gradle = readText('android/app/build.gradle');
  assert(gradle.includes('applicationId "vn.anhtraiship.app"'), 'Android applicationId mismatch');
  const plist = readText('ios/App/App/Info.plist');
  assert(plist.includes('ITSAppUsesNonExemptEncryption'), 'iOS export compliance flag missing');
  return 'android + ios ready';
});

check('Mobile booking input zoom prevention (16px on mobile)', () => {
  const form = readText('src/components/CustomerBookingForm.tsx');
  assert(form.includes('text-base'), 'Missing text-base on mobile inputs');
  assert(form.includes('Gửi Đơn Về Tổng Đài'), 'Missing unified submit CTA');
  return 'iOS auto-zoom prevented';
});

const failed = checks.filter((c) => !c.ok);
console.log(`\nMobile smoke summary: ${checks.length - failed.length}/${checks.length} passed.`);
if (failed.length > 0) {
  process.exit(1);
}
