/* Tayb Meals client app (25 Dec 2026, phone app and in-app support 29 Dec 2026). Shows a client their own order. Talks only to the
   Tayb server (actions c_*). Google or Apple sign-in proves who it is; a personal link, the last 4 digits or the team proves which
   order. No WhatsApp anywhere in the app (owner, 29 Dec 2026): support is the chat in the Support tab.
   Preview: ?demo=checking (never on taybmeals.com). The team's side is the support console (tayb-app.web.app), opened inside the app; my/team/ is that same page with made-up data. */
(function () {
  'use strict';
  var APP = window.TaybApp;   // the phone app, null in a browser
  if (!APP && location.pathname !== '/my/') { location.replace('/my/' + location.search + location.hash); return; }   // the home screen app and notifications live under /my/
  var API = 'https://europe-west1-tayb-app.cloudfunctions.net/webreg';
  var FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var CONFIG = { apiKey: 'AIzaSyCJbZfmcRJ34vWe_g2GF1yz7TOhztDyQac', authDomain: 'taybmeals.com', projectId: 'tayb-app', appId: '1:85131996193:web:d2e56f93346c92205e8760' };
  var live = /(^|\.)taybmeals\.com$/.test(location.hostname);
  var q = new URLSearchParams(location.search);
  var DEMO = !live && !APP && q.has('demo');
  var ua = navigator.userAgent;
  var IOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var ANDROID = /android/i.test(ua);
  // Google refuses sign-in inside other apps' own browsers
  var INAPP = !APP && (/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Snapchat|musical_ly|BytedanceWebview|; wv\)/i.test(ua) || (IOS && !/Safari\//.test(ua) && !standalone()));
  var root = document.getElementById('app');
  var S = { tab: 'order', pick: 0, me: null, screen: 'load', err: '', busy: false, off: false, push: 'default', msgs: [], topic: '', draft: '', photo: '', photos: {} };

  /* ---------- small helpers ---------- */
  function standalone() { return window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var CONSOLE = 'https://tayb-app.web.app/';
  function get(k) { try { return localStorage.getItem('taybmy-' + k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { v ? localStorage.setItem('taybmy-' + k, v) : localStorage.removeItem('taybmy-' + k); } catch (e) { /* private mode */ } }
  function day(iso, year) { return iso ? new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', Object.assign({ weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }, year ? { year: 'numeric' } : {})) : ''; }
  function when(ms) { return new Date(ms).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Dubai' }); }
  function short(ms) { return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Dubai' }); }
  function today() { return new Date(Date.now() + 4 * 3600e3).toISOString().slice(0, 10); }
  function order() { var o = (S.me && S.me.orders) || []; return o[Math.min(S.pick, o.length - 1)] || null; }
  function api(action, body) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ action: action, session: get('s') }, body || {})) })
      .then(function (r) { return r.json(); });
  }
  function icon(n) {
    var p = {
      order: '<path d="M5 8h14l-1 12H6z"/><path d="M8.5 8a3.5 3.5 0 0 1 7 0"/>', updates: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
      menu: '<path d="M5 3v7a2.5 2.5 0 0 0 5 0V3M7.5 3v18"/><path d="M17 21v-8c-2 0-3-2-3-5s1.500-5 3-5z"/>', you: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
      support: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', clip: '<path d="M4 8h4l1.500-2.500h5L16 8h4v11H4z"/><circle cx="12" cy="13" r="3.300"/>', send: '<path d="M4 12 20 5l-5 15-3.500-6z"/>',
      home: '<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M12 8v6M9 11h6"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15z"/><path d="M10 21h4"/>',
      share: '<path d="M12 15V3M8 6.500 12 3l4 3.500"/><path d="M8 10H6v11h12V10h-2"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>', dots: '<path d="M12 5v.01M12 12v.01M12 19v.01"/>'
    }[n];
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }
  var APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.700 12.700c0-2.300 1.900-3.400 2-3.500-1.100-1.600-2.800-1.800-3.400-1.800-1.400-.1-2.800.9-3.500.9s-1.800-.8-3-.8c-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.300.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7 2-1.100 2.800-2.200c.9-1.300 1.200-2.500 1.300-2.600-.1 0-2.500-1-2.500-3.900zM14.400 5.900c.6-.8 1.100-1.900 1-2.900-.9 0-2.100.6-2.700 1.400-.6.7-1.100 1.800-1 2.800 1 .1 2.100-.5 2.700-1.300z"/></svg>';
  var GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
  function top() {
    return '<header class="top"><img src="/images/logo.png" width="135" height="26" alt="Tayb Meals">' + (S.screen === 'app' && S.tab !== 'support' ? '<button class="help" data-tab="support">' + icon('support') + 'Support' + (S.me.unread ? '<i>' + Number(S.me.unread) + '</i>' : '') + '</button>' : '') + '</header>';
  }
  function bubble(h, p, quiet) {
    var f = quiet ? '#F6B6C1' : '#E11936';
    return '<section class="bubble' + (quiet ? ' quiet' : '') + '"><svg class="shape" viewBox="0 0 340 230" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M4 20Q4 15 9 14.500L331 1Q337 1 336.500 7L327 180Q326.600 185 321 185.500L92 194 38 229 45 196 7 198Q1 198 1.300 192Z" fill="' + f + '"/>' +
      '<path d="M11 21.500 329.500 8 320 178.500 89.500 187 48 213.500 53 188.500 8.500 190.500Z" fill="none" stroke="#fff" stroke-width="2.500" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
      '<h1>' + h + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</section>';
  }

  /* ---------- what each stage says ---------- */
  function says(o) {
    var n = o.start ? Math.round((Date.parse(today()) - Date.parse(o.start)) / 864e5) + 1 : 0;
    return {
      checking: ['We’re checking your location', 'It’s not confirmed yet. We’ll let you know soon.'],
      pay: o.checkingPay ? ['We’re checking your payment', 'We got your receipt. We’ll tell you here when it’s confirmed.'] : ['Your order is confirmed', 'We can deliver to your building. The next step is payment.'],
      paid: ['Payment received', o.start ? 'Your meals start on ' + day(o.start) + '.' : 'We’ll show your start date here.'],
      on: ['Your meal plan is on', n > 0 && n <= o.days ? 'Today is day ' + n + ' of ' + o.days + '.' : 'Your plan ends on ' + day(o.end) + '.'],
      hold: ['Your meals are on hold', o.resume ? 'They start again on ' + day(o.resume) + '.' : 'Tell us in Support when you want to start again.'],
      ended: ['Your meal plan has ended', 'To continue, tell us in Support.', 1],
      cancelled: ['This order is cancelled', 'If that’s not right, tell us in Support.', 1]
    }[o.stage] || ['We have your registration', ''];
  }
  function track(o) {
    var at = { checking: 1, pay: 2, paid: 3, on: 4, hold: 4 }[o.stage];
    if (!at) return '';
    var log = {}; (o.log || []).forEach(function (l) { log[l.t] = l.at; });
    var ok = log['Delivery is possible and your order is confirmed'], paid = log['Payment received'], reg = log['Registration received'];
    var steps = [
      ['Registration received', reg ? short(reg) : ''],
      [at > 1 ? 'Order confirmed' : 'Location check', at > 1 ? (ok ? short(ok) : '') : 'We’re checking if we can deliver to your building'],
      [at > 2 ? 'Payment received' : 'Payment', at > 2 ? (paid ? short(paid) : '') : at === 2 ? (o.checkingPay ? 'We’re checking your receipt' : 'Waiting for your payment') : 'After your order is confirmed'],
      [at > 3 ? 'Meals started' : 'Meals start', o.start ? (at < 3 ? 'You asked for ' + day(o.start) : day(o.start)) : '']
    ];
    return '<ol class="track">' + steps.map(function (s, i) {
      var c = i < at ? 'done' : i === at ? 'now' : '';
      return '<li class="' + c + '"' + (c === 'now' ? ' aria-current="step"' : '') + '><span class="dot">' + (c === 'done' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500 10 17.500 19 7"/></svg>' : '') + '</span><b>' + s[0] + '</b>' + (s[1] ? '<span class="s">' + esc(s[1]) + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function fact(k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; }
  function facts(o) {
    return '<h2 class="h">Your plan</h2><dl class="facts">' + fact('Meals', (o.meals || []).join(', ')) + fact('Food', [o.cuisine, o.food && o.food !== 'All' ? o.food.toLowerCase() : ''].filter(Boolean).join(', ')) + fact('Length', o.days + ' days') +
      fact(/checking|pay/.test(o.stage) ? 'Start date you asked for' : 'Start date', day(o.start)) + (/^(paid|on|hold)$/.test(o.stage) ? fact('Plan ends', day(o.end)) : '') + fact('Delivery to', o.place) + '</dl>';
  }

  /* ---------- phone set-up ---------- */
  var installEvent = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvent = e; });
  addEventListener('appinstalled', function () { installEvent = null; closeSheet(); render(); });
  function saved() { return APP || S.sample ? true : DEMO ? S.demoSaved : standalone(); }
  function pushState() {
    if (DEMO) return S.demoPush || 'default';
    if (APP) return S.phone === 'on' ? (get('push') ? 'on' : 'default') : S.phone || 'default';
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return IOS && !standalone() ? 'needs-home' : 'none';
    if (Notification.permission === 'denied') return 'denied';
    return Notification.permission === 'granted' && S.me && S.me.push && get('push') ? 'on' : 'default';
  }
  function setup() {
    var p = pushState(), rows = '';
    if (!saved()) rows += '<button data-do="install">' + icon('home') + '<span><b>Save to home screen</b><small>Open your order with one tap</small></span><span class="go">Save</span></button>';
    if (p !== 'on' && p !== 'none') rows += '<button data-do="push">' + icon('bell') + '<span><b>Turn on notifications</b><small>Know when your order moves forward</small></span><span class="go">Turn on</span></button>';
    return rows ? '<section class="setup"><h2>Get updates on this phone</h2>' + rows + '</section>' : '';
  }
  function sheet(html) { closeSheet(); var d = document.createElement('div'); d.className = 'sheet'; d.id = 'sheet'; d.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Help">' + html + '</div>'; document.body.appendChild(d); d.addEventListener('click', function (e) { if (e.target === d) closeSheet(); }); var b = d.querySelector('button'); if (b) b.focus(); }
  function closeSheet() { var d = document.getElementById('sheet'); if (d) d.remove(); }
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  function iosSteps(why) {
    sheet('<h2>' + (why || 'Save to home screen') + '</h2><ol><li><span>Tap ' + icon('share') + ' <b>Share</b> in your browser. On some iPhones it’s under the ••• button.</span></li><li><span>Tap ' + icon('plus') + ' <b>Add to Home Screen</b>, then <b>Add</b>.</span></li><li><span>Open <b>Tayb Meals</b> from your home screen and tap <b>Turn on notifications</b>.</span></li></ol><button class="btn" data-do="close">Got it</button>');
  }
  function install() {
    if (IOS || (DEMO && S.demoPhone === 'ios')) return iosSteps();
    if (installEvent) { installEvent.prompt(); installEvent.userChoice.then(function () { installEvent = null; }); return; }
    sheet('<h2>Save to home screen</h2><ol><li><span>Tap ' + icon('dots') + ' at the top of your browser.</span></li><li><span>Tap <b>Add to home screen</b> or <b>Install app</b>.</span></li></ol><button class="btn" data-do="close">Got it</button>');
  }
  function b64(s) { s = (s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/'); var r = atob(s), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function turnOn() {
    var p = pushState();
    if (DEMO) { if (S.demoPhone === 'ios' && !S.demoSaved) return iosSteps('First, save to home screen'); S.demoPush = 'on'; return render(); }
    if (p === 'needs-home') return iosSteps('First, save to home screen');
    if (APP && p !== 'denied') return APP.pushOn().then(function (t) { return t ? api('c_push', { token: t }).then(function (r) { if (r.ok) { set('push', '1'); set('tok', t); } }) : null; }).then(phoneState).then(render, function () { sheet('<h2>Notifications didn’t turn on</h2><p class="sub">Check your internet and try again.</p><br><button class="btn" data-do="close">Close</button>'); });
    if (p === 'denied') return sheet('<h2>Notifications are blocked</h2><p class="sub">Open your phone settings, find Tayb Meals or your browser, and allow notifications. Then open the app again.</p><br><button class="btn" data-do="close">Got it</button>');
    Notification.requestPermission().then(function (r) {
      if (r !== 'granted') return render();
      return savePush().then(function () { return refresh(); });
    }).catch(function () { sheet('<h2>Notifications didn’t turn on</h2><p class="sub">Check your internet and try again.</p><br><button class="btn" data-do="close">Close</button>'); });
  }
  function savePush() {
    return Promise.all([navigator.serviceWorker.ready, api('vapid')]).then(function (x) {
      return x[0].pushManager.getSubscription().then(function (s) { return s || x[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(x[1].key) }); });
    }).then(function (sub) { return api('c_push', { sub: sub.toJSON() }); }).then(function (r) { if (!r.ok) throw new Error('push'); set('push', '1'); });
  }
  function phoneState() { return APP ? APP.pushState().then(function (x) { S.phone = x; }) : Promise.resolve(); }
  function forget() { var t = get('tok'); set('tok', ''); set('push', ''); return t ? api('c_push', { token: t, off: true }).catch(function () {}) : Promise.resolve(); }
  function turnOff() {
    if (DEMO) { S.demoPush = 'default'; return render(); }
    if (APP) return forget().then(render);
    navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { return s ? api('c_push', { off: true, endpoint: s.endpoint }).then(function () { return s.unsubscribe(); }) : null; }).then(function () { set('push', ''); return refresh(); }).catch(render);
  }

  /* ---------- screens ---------- */
  function door(b, end) { return top() + '<main class="door">' + b + '<div class="end">' + (S.err ? '<p class="err" role="alert" style="margin:0 0 14px">' + esc(S.err) + '</p>' : '') + end + '</div></main>'; }
  var screens = {
    load: function () { return top() + '<main><p class="load" role="status">Opening your order…</p></main>'; },
    signin: function () {
      if (window.TAYB_TEST) return door(bubble('Tayb Meals test app', 'Made-up clients only. Sign-in and notifications come in the next test app.'), '<button class="btn" data-do="review">Open client side</button><br><a class="btn line" href="/my/team/index.html">Open staff side</a>');
      return door(bubble('See your order, any time', 'Your order status, start date, menu and updates in one place.') + '<p class="sub">We only use your name and email to find your order.</p>',
        (APPLE_ON() ? '<button class="btn dark" data-do="apple"' + (S.busy ? ' disabled' : '') + '>' + APPLE + 'Continue with Apple</button><br>' : '') +
        '<button class="btn line" data-do="google"' + (S.busy ? ' disabled' : '') + '>' + GOOGLE + (S.busy ? 'Opening Google…' : 'Continue with Google') + '</button><p class="legal"><a href="' + PRIVACY + '" target="_blank" rel="noopener">Privacy</a><a href="' + (DEMO ? '/my/team/index.html' : CONSOLE) + '" data-do="team">Tayb team</a>' + (APP || DEMO ? '<button data-do="review">Test code</button>' : '') + '</p>');
    },
    inapp: function () {
      var b = IOS || S.demoPhone === 'ios' ? 'Safari' : 'Chrome';
      return door(bubble('Open this page in ' + b, 'Google sign-in doesn’t work inside this app’s browser.') + (b === 'Safari' ? '<ol><li>Tap ••• or the compass at the edge of this screen.</li><li>Tap <b>Open in Safari</b> or <b>Open in browser</b>.</li></ol>' : ''),
        (b === 'Chrome' ? '<button class="btn" data-do="chrome">Open in Chrome</button><br>' : '') + '<button class="btn line" data-do="copy">Copy the link</button>');
    },
    digits: function () {
      return door(bubble('One quick check', 'Type the last 4 digits of the mobile number you registered with.') + '<form class="code" id="f"><label for="d" style="position:absolute;clip-path:inset(50%)">Last 4 digits</label><input id="d" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}"></form><p class="sub">This keeps your order private.</p>',
        '<button class="btn" data-do="digits"' + (S.busy ? ' disabled' : '') + '>Show my order</button>');
    },
    closed: function () { return door(bubble('Our app opens soon', 'You’ll see your order, updates and menu here.', 1), '<button class="btn line" data-do="signout">Use another account</button>'); },
    order: function () {
      var o = order(), all = S.me.orders; if (!o) return connectForm();
      var t = says(o);
      return (all.length > 1 ? '<div class="who" role="group" aria-label="Orders">' + all.map(function (x, i) { return '<button data-pick="' + i + '" aria-pressed="' + (x === o) + '">' + esc(x.first || 'Order ' + (i + 1)) + '</button>'; }).join('') + '</div>' : '') +
        bubble(t[0], esc(t[1]), t[2]) + track(o) + setup() + facts(o);
    },
    updates: function () {
      var l = feed();
      return '<h1 class="page-h">Updates</h1>' + (l.length ? '<ul class="news">' + l.map(function (n) { return '<li><b>' + esc(n.title) + '</b>' + (n.body ? '<p>' + esc(n.body) + '</p>' : '') + '<time>' + when(n.at) + '</time></li>'; }).join('') + '</ul>' : '<p class="sub">News about your order will show here.</p>');
    },
    menu: function () {
      return '<h1 class="page-h">Menu</h1>' + (S.me.menu && S.me.menu.ready && /^https:\/\/taybmeals\.com\//.test(S.me.menu.url) ? '<p class="sub">See what we cook this month.</p><br><a class="btn" href="' + esc(S.me.menu.url) + '">Open the menu</a>'
        : '<section class="soon"><img src="/images/events/chapati-chicken-dal.webp" alt="Chapati, rice, chicken and dal packed in meal boxes"><div><h2 style="font-size:21px">The new menu is coming soon</h2><p class="sub">It will show here' + (pushState() === 'on' ? ', and we’ll send you a notification.' : '. Turn on notifications and we’ll tell you when it’s ready.') + '</p></div></section>' + (pushState() === 'on' || pushState() === 'none' ? '' : '<br><button class="btn line" data-do="push">Turn on notifications</button>'));
    },
    support: function () {
      var l = S.msgs || [], topics = ['Delivery', 'Payment', 'Hold my meals', 'Food', 'Change my plan', 'Something else'];
      return '<h1 class="page-h">Support</h1><p class="sub" style="margin-top:0">Our AI assistant answers first. The Tayb team reads this chat and takes over when needed.</p>' +
        '<ol class="chat" id="chat">' + l.map(function (m) {
          var who = m.from === 'client' ? 'me' : m.from;
          return '<li class="' + who + '">' + (m.from === 'client' ? '' : '<b>' + (m.from === 'ai' ? 'Tayb assistant (AI)' : 'Tayb team') + '</b>') + (m.topic ? '<em>' + esc(m.topic) + '</em>' : '') +
            (m.photo ? (S.photos[m.photo] ? '<img src="' + S.photos[m.photo] + '" alt="Photo in this chat">' : '<span class="pic">Loading photo</span>') : '') + (m.text ? '<p>' + esc(m.text) + '</p>' : '') + '<time>' + when(m.at) + '</time></li>';
        }).join('') + (S.sending ? '<li class="ai"><p>Writing…</p></li>' : '') + '</ol>' +
        '<div class="topics" role="group" aria-label="Topic">' + topics.map(function (t) { return '<button data-topic="' + t + '" aria-pressed="' + (S.topic === t) + '">' + t + '</button>'; }).join('') + '</div>' +
        (S.err ? '<p class="err" role="alert">' + esc(S.err) + '</p>' : '') +
        (S.photo ? '<div class="attach"><img src="' + S.photo + '" alt="Photo to send"><button class="text" data-do="nophoto">Remove photo</button></div>' : '') +
        '<form class="write" id="say"><label class="clip" aria-label="Add a photo">' + icon('clip') + '<input type="file" accept="image/*" id="file"></label><textarea id="msg" rows="1" maxlength="1000" placeholder="Write a message" aria-label="Message"></textarea><button aria-label="Send"' + (S.sending ? ' disabled' : '') + '>' + icon('send') + '</button></form>';
    },
    you: function () {
      var p = pushState(), o = order();
      return '<h1 class="page-h">' + esc((o && o.name) || S.me.name || 'You') + '</h1><p class="sub" style="margin-top:0">' + esc(S.me.email) + '</p><h2 class="h">This phone</h2><dl class="facts"><div><dt>Notifications</dt><dd>' + (p === 'on' ? '<button class="text" data-do="pushoff">On, turn off</button>' : p === 'none' ? 'Not available in this browser' : '<button class="text" data-do="push">Turn on</button>') + '</dd></div>' +
        (APP || S.sample ? '' : '<div><dt>Home screen</dt><dd>' + (saved() ? 'Saved' : '<button class="text" data-do="install">Save</button>') + '</dd></div>') + '</dl>' +
        '<h2 class="h">Your account</h2><dl class="facts"><div><dt>Privacy</dt><dd><a class="text" href="' + PRIVACY + '" target="_blank" rel="noopener">Read</a></dd></div><div><dt>Delete my account</dt><dd><button class="text" data-do="del">Delete</button></dd></div></dl>' +
        (S.sample ? '<p class="sub" style="margin-top:16px">Test mode with made-up clients. <a class="text" href="/my/team/index.html">Open the team side</a></p>' : '') +
        '<br><button class="btn line" data-tab="support">' + icon('support') + 'Ask support</button><p style="text-align:center;margin-top:14px"><button class="text" data-do="signout">Sign out</button></p>';
    }
  };
  var PRIVACY = 'https://taybmeals.com/privacy';
  function APPLE_ON() { return APP ? APP.ios : DEMO && S.demoPhone === 'ios'; }   // Apple requires its own sign-in beside Google's
  function connectForm() {
    var why = { used: 'That link was opened with another account.', old: 'That link has expired.', tries: 'The digits didn’t match five times.' }[S.why];
    if (S.me.asked) return bubble('We’re connecting your order', 'Our team is checking your details. We’ll tell you here.') + '<p class="sub">You can write to us in Support meanwhile.</p>' + setup();
    return bubble('Connect your order', (why ? why + ' ' : '') + 'Tell us your name and mobile number, and our team will connect it.', 1) +
      '<form class="ask" id="ask"><label>Full name<input id="an" autocomplete="name" maxlength="80" required></label><label>Mobile number you registered with<input id="ap" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" required></label>' + (S.err ? '<p class="err" role="alert">' + esc(S.err) + '</p>' : '') + '<button class="btn"' + (S.busy ? ' disabled' : '') + '>Connect my order</button></form>';
  }

  /* ---------- support chat ---------- */
  var poll = 0;
  function chatOpen() { return S.screen === 'app' && S.tab === 'support' && document.visibilityState === 'visible'; }
  function gotMsgs(r) {
    if (!r.ok) { if (r.error === 'login') out(); return false; }
    var was = JSON.stringify(S.msgs); S.msgs = r.msgs; S.me.unread = 0;
    r.msgs.forEach(function (m) { if (m.photo && !S.photos[m.photo]) { S.photos[m.photo] = ''; api('c_photo', { id: m.photo }).then(function (x) { if (x.ok && /^data:image\/jpeg;base64,/.test(x.data)) { S.photos[m.photo] = x.data; if (chatOpen()) render(); } }).catch(function () { delete S.photos[m.photo]; }); } });
    return was !== JSON.stringify(S.msgs);
  }
  function loadChat() {
    clearTimeout(poll);
    if (DEMO || !chatOpen()) return;
    api('c_chat').then(function (r) { if (gotMsgs(r) && !S.sending) render(); }).catch(function () {}).then(function () { clearTimeout(poll); poll = setTimeout(loadChat, 8000); });
  }
  function say(m) {
    if (S.sending || (!m.text && !m.photo)) return;
    S.err = ''; S.sending = true;
    S.msgs = S.msgs.concat({ id: 'new', from: 'client', text: m.text, topic: m.topic || '', photo: '', at: Date.now() }); S.draft = ''; render();
    var done = function (e) { S.sending = false; if (e) { S.msgs = S.msgs.filter(function (x) { return x.id !== 'new'; }); S.draft = m.text; S.err = e; } else { S.photo = ''; S.topic = ''; } render(); };
    if (DEMO) return setTimeout(function () { S.msgs = S.msgs.map(function (x) { return x.id === 'new' ? Object.assign({}, x, { id: 'd' + Date.now(), photo: m.photo ? 'demo' : '' }) : x; }).concat({ id: 'a' + Date.now(), from: 'ai', text: /refund|cancel|late|missing|bad|hold|address|human|person/i.test(m.text + (m.topic || '')) || m.photo ? 'Our team will answer you here ✅' : 'This is a preview, so I can’t look it up. In the real app I answer from your own order ✅', at: Date.now() }); if (m.photo) S.photos.demo = m.photo; done(); }, 700);
    api('c_say', m).then(function (r) { if (r.ok) { gotMsgs(r); return done(); } done({ slow: 'That’s a lot of messages. Wait a few minutes and try again.', photo: 'That photo didn’t work. Try another one.' }[r.error] || 'Not sent. Try again.'); }).catch(function () { done('No internet. Your message is not sent.'); });
  }
  function pickPhoto(file) {   // made small on the phone, before it is sent
    var img = new Image(), u = URL.createObjectURL(file);
    img.onload = function () { var k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); S.photo = c.toDataURL('image/jpeg', 0.7); S.err = ''; render(); };
    img.onerror = function () { S.err = 'That file isn’t a photo.'; render(); };
    img.src = u;
  }
  function ask() {
    var n = document.getElementById('an').value.trim(), ph = document.getElementById('ap').value.trim();
    if (n.length < 2 || ph.replace(/\D/g, '').length < 9) { S.err = 'Type your name and your full mobile number.'; render(); document.getElementById('an').value = n; document.getElementById('ap').value = ph; return; }
    if (DEMO) { S.me.asked = true; S.err = ''; return render(); }
    S.busy = true;
    api('c_say', { topic: 'Connect my order', name: n, phone: ph, text: 'My name is ' + n + ', my mobile number is ' + ph + '.' }).then(function (r) { S.busy = false; if (!r.ok) throw 0; S.me.asked = true; S.err = ''; render(); }).catch(function () { S.busy = false; S.err = 'Not sent. Check your internet and try again.'; render(); });
  }
  function askDelete() {
    sheet('<h2>Delete your account?</h2><p class="sub">Your sign-in, chat, photos and notifications are deleted now, and can’t come back. Your order record stays with us for our accounts. Deleting doesn’t cancel a running plan: ask Support first if you want that.</p><br><button class="btn" data-do="delyes">Delete my account</button><br><button class="btn line" data-do="close">Keep it</button>');
  }
  function reallyDelete() {
    var b = document.querySelector('#sheet .btn'); if (b) { b.disabled = true; b.textContent = 'Deleting…'; }
    var bye = function () { closeSheet(); if (DEMO) return demo('signin'); var p = APP ? APP.signOut() : Promise.resolve(); p.then(function () { set('tok', ''); out(); sheet('<h2>Your account is deleted</h2><br><button class="btn" data-do="close">Close</button>'); }); };
    if (DEMO) return bye();
    var first = APP && get('by') === 'apple' ? APP.revokeApple().catch(function () {}) : Promise.resolve();
    first.then(function () { return api('c_delete', { confirm: 'DELETE' }); }).then(function (r) { if (!r.ok) throw 0; bye(); }).catch(function () { sheet('<h2>Not deleted</h2><p class="sub">Check your internet and try again.</p><br><button class="btn" data-do="close">Close</button>'); });
  }
  function review() {
    if (window.TAYB_TEST) return openSample();   // the owner's test app, before sign-in is connected
    sheet('<h2>Test code</h2><p class="sub">For the app stores’ reviewers. Opens the app with made-up clients.</p><form class="ask" id="rev"><label>Code<input id="rc" autocomplete="off" autocapitalize="off" maxlength="80"></label><button class="btn">Open</button></form>');
  }
  function openSample() { closeSheet(); DEMO = true; S.sample = true; S.demoPhone = APP && APP.ios ? 'ios' : 'android'; demo('on'); }

  function feed() {
    var o = order(), l = [];
    ((o && o.log) || []).forEach(function (x) { l.push({ title: x.t, at: x.at }); });
    (S.me.news || []).forEach(function (x) { l.push(x); });
    return l.sort(function (a, b) { return b.at - a.at; });
  }
  function nav() {
    var f = feed(), fresh = f.length && f[0].at > Number(get('seen') || 0) && S.tab !== 'updates';
    return '<nav class="nav" aria-label="Main">' + [['order', 'Order'], ['updates', 'Updates'], ['menu', 'Menu'], ['support', 'Support'], ['you', 'You']].map(function (t) {
      return '<button data-tab="' + t[0] + '"' + (S.tab === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[0]).replace(' class="i"', '') + t[1] + (t[0] === 'updates' && fresh || t[0] === 'support' && S.me.unread ? '<i aria-label="new"></i>' : '') + '</button>';
    }).join('') + '</nav>';
  }
  function render() {
    var on = S.screen === 'app' && S.me, typing = document.activeElement && document.activeElement.id === 'msg';
    var keep = document.getElementById('d') ? document.getElementById('d').value : '';
    if (on && S.tab === 'updates') { var f = feed(); if (f.length) set('seen', String(f[0].at)); }
    root.classList.toggle('has-nav', !!on);
    root.innerHTML = demoBar() + (on ? top() + (S.off ? '<p class="off" role="status">No internet. This is your last saved status.</p>' : '') + '<main>' + screens[S.tab]() + '</main>' + nav() : (screens[S.screen] || screens.signin)());
    var ms = document.getElementById('msg'); if (ms) { ms.value = S.draft; if (typing) ms.focus(); }
    if (on && S.tab === 'support') { var key = S.msgs.length + (S.sending ? 'w' : ''); if (S.shown !== key) { S.shown = key; scrollTo(0, document.body.scrollHeight); } } else S.shown = '';
    var d = document.getElementById('d'); if (d) { d.value = keep; d.focus(); }
    var sel = document.getElementById('demo'); if (sel) { sel.value = S.demo; sel.onchange = function () { demo(sel.value); }; }
  }

  /* ---------- signing in ---------- */
  var fb = null;
  function firebase() {   // loaded early, so the Google window opens straight from the tap
    if (!fb) fb = Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js')]).then(function (m) {
      var a = m[1], auth = a.initializeAuth(m[0].initializeApp(CONFIG), { persistence: a.browserSessionPersistence, popupRedirectResolver: a.browserPopupRedirectResolver });
      return { a: a, auth: auth };
    }).catch(function (e) { fb = null; throw e; });
    return fb;
  }
  var fbReady = null;
  function phoneSignIn(by) {
    S.err = ''; S.busy = true; render();
    APP.signIn(by).then(function (g) { return api('c_signin', { idToken: g.idToken, k: get('k') }).then(function (r) { S.busy = false; S.email = g.email; if (!r.ok) { APP.signOut(); if (r.error === 'closed') { S.screen = 'closed'; return render(); } throw new Error(r.error); } set('by', by); set('s', r.session); after(r); }); })
      .catch(function (e) { S.busy = false; S.err = /cancel/i.test(String((e && (e.code || e.message)) || '')) ? '' : 'Sign-in didn’t finish. Check your internet and try again.'; render(); });
  }
  function apple() { if (DEMO) return demo('digits'); phoneSignIn('apple'); }
  function google() {
    if (DEMO) return demo('digits');
    if (APP) return phoneSignIn('google');
    S.err = ''; S.busy = true; render();
    var go = function (f) {
      var p = new f.a.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      if (IOS && standalone()) return f.a.signInWithRedirect(f.auth, p);
      return f.a.signInWithPopup(f.auth, p).then(function (r) { return enter(f, r.user); }, function (e) { if (/popup-blocked|operation-not-supported/.test(e.code)) return f.a.signInWithRedirect(f.auth, p); throw e; });
    };
    (fbReady ? go(fbReady) : firebase().then(go)).catch(function (e) {
      S.busy = false; S.err = /popup-closed|cancelled/.test((e && e.code) || '') ? '' : 'Google sign-in didn’t finish. Check your internet and try again.'; render();
    });
  }
  function enter(f, user) {   // Google is only used to prove who it is; after that our own session is used
    return user.getIdToken().then(function (t) { return api('c_signin', { idToken: t, k: get('k') }); }).then(function (r) { f.a.signOut(f.auth).catch(function () {}); S.busy = false; if (!r.ok) { if (r.error === 'closed') { S.screen = 'closed'; return render(); } throw new Error(r.error); } set('s', r.session); S.email = user.email; after(r); });
  }
  function after(r) {
    S.busy = false;
    if (r.need === 'digits') { S.err = r.wrong ? 'Those digits don’t match. You have ' + r.left + (r.left === 1 ? ' try' : ' tries') + ' left.' : ''; S.screen = 'digits'; return render(); }
    set('k', ''); S.err = '';
    S.why = r.need ? r.why || '' : '';
    S.me = r.me; S.off = false; S.screen = 'app'; set('me', JSON.stringify(r.me)); render(); loadChat();
    if (APP) return phoneState().then(function () { if (S.phone === 'on' && get('push')) APP.token().then(function (t) { if (t && t !== get('tok')) api('c_push', { token: t }).then(function (x) { if (x.ok) set('tok', t); }); }); render(); });
    if (IOS && !standalone()) api('c_handoff').then(function (h) { if (h.ok) history.replaceState(null, '', '/my/?h=' + h.code); }).catch(function () {});
  }
  function digits() {
    var v = document.getElementById('d').value.replace(/\D/g, '');
    if (v.length !== 4) { S.err = 'Type 4 digits.'; return render(); }
    if (DEMO) return demo('checking');
    S.busy = true; S.err = ''; render();
    api('c_digits', { digits: v }).then(function (r) { if (!r.ok) return out(); after(r); }).catch(function () { S.busy = false; S.err = 'No internet. Try again.'; render(); });
  }
  function out() { set('s', ''); set('me', ''); set('push', ''); set('by', ''); S.msgs = []; S.photos = {}; S.draft = ''; S.photo = ''; S.why = ''; clearTimeout(poll); S.me = null; S.err = ''; S.busy = false; S.tab = 'order'; S.screen = INAPP ? 'inapp' : 'signin'; if (!DEMO && !APP) { history.replaceState(null, '', '/my/'); warm(); } render(); }
  function signout() {
    if (S.sample) { S.sample = false; DEMO = false; S.me = null; return out(); }
    if (DEMO) return demo('signin');
    if (APP) return forget().then(function () { return api('c_signout').catch(function () {}); }).then(APP.signOut).then(out);
    var bye = function () { return api('c_signout').catch(function () {}).then(out); };
    if (!('serviceWorker' in navigator) || !get('push')) return bye();   // this phone stops getting this client's notifications
    navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { return s ? api('c_push', { off: true, endpoint: s.endpoint }).then(function () { return s.unsubscribe(); }) : null; }).then(bye, bye);
  }
  function refresh() {
    return api('c_me', get('k') ? { k: get('k') } : {}).then(function (r) { if (!r.ok) { if (r.error === 'login') return out(); if (r.error === 'closed') { S.screen = 'closed'; return render(); } throw new Error(r.error); } after(r); })
      .catch(function () { var m = get('me'); if (m) { try { S.me = JSON.parse(m); S.off = true; S.screen = 'app'; } catch (e) { S.screen = 'signin'; } } else { S.screen = 'signin'; S.err = 'No internet. Try again.'; } render(); });
  }
  function warm() { if (!INAPP && !APP) firebase().then(function (f) { fbReady = f; return f.a.getRedirectResult(f.auth).then(function (r) { if (r && r.user) { S.screen = 'load'; render(); return enter(f, r.user); } }); }).catch(function () { S.busy = false; render(); }); }

  /* ---------- taps ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do],[data-tab],[data-pick],[data-topic]'); if (!b) return;
    if (b.dataset.tab) { S.tab = b.dataset.tab; S.err = ''; render(); if (S.tab === 'support') loadChat(); else scrollTo(0, 0); return; }
    if (b.dataset.topic) { S.topic = S.topic === b.dataset.topic ? '' : b.dataset.topic; render(); return; }
    if (b.dataset.pick) { S.pick = Number(b.dataset.pick); render(); return; }
    var link = location.origin + '/my/' + (get('k') ? '?k=' + get('k') : '');
    ({ google: google, apple: apple, team: function () { set('side', 'team'); }, del: askDelete, delyes: reallyDelete, review: review, nophoto: function () { S.photo = ''; render(); }, digits: digits, install: install, push: turnOn, pushoff: turnOff, close: closeSheet, signout: signout,
      chrome: function () { if (DEMO) return demo('signin'); location.href = 'intent://' + link.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end'; },
      copy: function () { navigator.clipboard.writeText(link).then(function () { b.textContent = 'Link copied'; }, function () { prompt('Copy this link', link); }); }
    })[b.dataset.do]();
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault(); var id = e.target.id;
    if (id === 'say') return say({ text: S.draft.trim(), topic: S.topic, photo: S.photo || undefined });
    if (id === 'ask') return ask();
    if (id === 'rev') { var c = document.getElementById('rc').value.trim(); if (DEMO) return closeSheet(); return api('c_review', { code: c }).then(function (r) { if (r.ok) return openSample(); throw 0; }).catch(function () { document.getElementById('rc').value = ''; document.getElementById('rc').placeholder = 'That code doesn’t work'; }); }
    digits();
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'msg') { S.draft = e.target.value; e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 130) + 'px'; } });
  document.addEventListener('change', function (e) { if (e.target.id === 'file' && e.target.files[0]) pickPhoto(e.target.files[0]); });
  document.addEventListener('visibilitychange', function () { if (!DEMO && document.visibilityState === 'visible' && S.screen === 'app') { refresh(); loadChat(); } });

  /* ---------- preview with invented clients ---------- */
  function demoBar() {
    if (!DEMO || q.get('bar') === '0') return '';
    var o = [['signin', 'Sign in'], ['inapp', 'Opened inside another app'], ['digits', 'Last 4 digits'], ['checking', 'Checking location'], ['pay', 'Order confirmed'], ['receipt', 'Receipt sent'], ['paid', 'Payment received'], ['on', 'Meals started'], ['hold', 'On hold'], ['ended', 'Plan ended'], ['cancelled', 'Cancelled'], ['family', 'Two orders'], ['none', 'Order not connected yet'], ['closed', 'App not open yet']];
    return '<div class="demo"><label for="demo">Preview</label><select id="demo">' + o.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></div>';
  }
  function demo(s) {
    var D = 864e5, now = Date.now(), iso = function (n) { return new Date(now + 4 * 3600e3 + n * D).toISOString().slice(0, 10); };
    S.demo = s; S.err = ''; S.busy = false; S.tab = q.get('tab') && !S.demoOnce ? q.get('tab') : 'order'; S.pick = 0; S.demoOnce = 1; S.email = 'arun.demo@gmail.com';
    S.me = null;
    if (/^(signin|inapp|digits|closed)$/.test(s)) { S.screen = s; return render(); }
    if (s === '1' || !s) s = S.demo = 'checking';
    S.msgs = [{ id: 1, from: 'client', text: 'When does my plan start?', topic: '', at: now - 9e5 }, { id: 2, from: 'ai', text: 'Your start date shows in the Order tab ✅ Breakfast and lunch come before 7:30 AM.', at: now - 88e4 }, { id: 3, from: 'client', text: 'My lunch box was open today.', topic: 'Food', at: now - 6e5 }, { id: 4, from: 'ai', text: 'Sorry about that. Our team will answer you here. Can you add a photo?', at: now - 59e4 }, { id: 5, from: 'team', text: 'Hi Arun, sorry for this. We’ve told the packing team, and tomorrow’s box will be checked twice.', at: now - 3e5 }];
    if (s === 'none') { S.me = { email: S.email, name: 'Arun', orders: [], news: [], menu: { ready: false } }; S.screen = 'app'; return render(); }
    var stage = s === 'family' ? 'on' : s === 'receipt' ? 'pay' : s, start = { checking: 9, pay: 9, paid: 6, on: -7, hold: -12, ended: -34, cancelled: 5 }[stage];
    var mk = function (first, name, st, a) { var now = Date.now() + Math.min(0, a - 3) * D, l = [{ t: 'Registration received', at: now - 3 * D }]; if (!/checking|cancelled/.test(st)) l.push({ t: 'Delivery is possible and your order is confirmed', at: now - 2 * D }); if (/paid|on|hold|ended/.test(st)) l.push({ t: 'Payment received', at: now - 1.2 * D }); return { id: name, stage: st, name: name, first: first, start: iso(a), end: iso(a + 29), resume: st === 'hold' ? iso(3) : '', days: 30, meals: ['Lunch', 'Dinner'], cuisine: 'Kerala', food: 'No beef', checkingPay: s === 'receipt', place: 'Demo Building, Al Karama', log: l }; };
    S.me = { email: S.email, name: 'Arun', push: false, orders: [mk('Arun', 'Arun Demo', stage, start)].concat(s === 'family' ? [mk('Meera', 'Meera Demo', 'pay', 8)] : []), news: [{ title: 'The new menu is coming soon', body: 'We’ll show it here first.', at: now - 0.4 * D }], menu: { ready: false } };
    S.screen = 'app'; render();
  }

  /* ---------- start ---------- */
  if (DEMO) { S.demoPhone = q.get('phone') || (IOS ? 'ios' : 'android'); return demo(q.get('demo') || 'checking'); }
  var k = (location.hash.match(/^#([a-z0-9]{20,60})$/) || [])[1] || (/^[a-z0-9]{20,60}$/.test(q.get('k') || '') ? q.get('k') : '');
  if (k) set('k', k);
  var hashTab = function (u) { var m = String(u).match(/#(updates|support)$/); if (m) S.tab = m[1]; };
  hashTab(location.hash);
  if (q.get('tab') === 'you') S.tab = 'you';   // from the delete-account page
  if (k || location.hash) history.replaceState(null, '', '/my/');   // the personal link doesn't stay in the address bar
  if (APP) {
    APP.onTap(function (u, side) { if (side === 'team') { if (/^https:\/\/tayb-app\.web\.app\/hub\?chat=[\w-]{1,128}$/.test(u)) location.href = u; return; } hashTab(u); if (get('s')) refresh(); });
    APP.onPush(function () { if (get('s')) refresh(); });
    APP.onToken(function (t) { if (get('s') && get('push')) api('c_push', { token: t }).then(function (r) { if (r.ok) set('tok', t); }).catch(function () {}); });
    APP.onBack(function () { if (document.getElementById('sheet')) return closeSheet(); if (S.screen === 'app' && S.tab !== 'order') { S.tab = 'order'; return render(); } APP.exit(); });
    if (/[?&]client/.test(location.search)) set('side', '');
    else if (get('side') === 'team' && !get('s') && navigator.onLine) { location.replace(CONSOLE + 'hub'); return; }   // a staff phone opens on the support console
  } else if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/my/sw.js', { scope: '/my/' }).catch(function () {});
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.open) { hashTab(e.data.open); refresh(); } });
  }
  var h = q.get('h') || '';
  render();
  if (get('s')) refresh();
  else if (/^[a-z0-9]{20,60}$/.test(h)) api('c_redeem', { code: h }).then(function (r) { if (!r.ok) return out(); set('s', r.session); return refresh(); }).catch(out);
  else if (INAPP) { S.screen = 'inapp'; render(); }
  else api('c_state').then(function (r) { S.screen = r.ok && !r.on && !r.test ? 'closed' : 'signin'; render(); }).catch(function () { S.screen = 'signin'; render(); }).then(warm);
})();
