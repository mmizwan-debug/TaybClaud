// Quick rules check before a build: what the stores refuse, and what the owner doesn't want in the app.
import { existsSync, readFileSync } from 'node:fs';
const r = (f) => readFileSync(new URL(f, import.meta.url), 'utf8'); let bad = 0;
const ok = (n, c) => { console.log((c ? 'ok   ' : 'FAIL ') + n); if (!c) bad++; };
const app = r('www/my/app.js'), team = r('www/my/team/index.html'), cfg = JSON.parse(r('capacitor.config.json')), v = r('android/variables.gradle');
ok('no WhatsApp on the client side (owner, 29 Dec 2026)', !/wa\.me|api\.whatsapp|(on|by|via|our) whatsapp|whatsapp (us|support)/i.test(app));
ok('staff side is the support console', app.includes('https://tayb-app.web.app/') && cfg.server.allowNavigation.includes('tayb-app.web.app') && /Customer support/.test(team));
ok('pages are inside the app, no live address as start page', !cfg.server.url);
ok('Android target 36 or newer (Google Play)', Number(v.match(/targetSdkVersion = (\d+)/)[1]) >= 36);
ok('delete account in the app (both stores)', /c_delete/.test(app));
ok('privacy link in the app (both stores)', /taybmeals\.com\/privacy/.test(app));
ok('Apple sign-in beside Google (App Store 4.8)', /Continue with Apple/.test(app) && /applesignin/.test(r('ios/App/App/App.entitlements')));
ok('iPhone privacy file', existsSync(new URL('ios/App/App/PrivacyInfo.xcprivacy', import.meta.url)));
ok('no secrets in the pages', !/sk-ant|BEGIN (RSA|PRIVATE)|storePassword/.test(app + team));
process.exit(bad ? 1 : 0);
