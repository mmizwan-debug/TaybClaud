/* Tayb Meals client app (25 Dec 2026). Shows a client their own order. Talks only to the Tayb server (actions c_*);
   Google sign-in proves who it is, the personal link from WhatsApp proves which order. Preview: ?demo=1 (never on taybmeals.com). */
(function () {
  'use strict';
  if (location.pathname !== '/my/') { location.replace('/my/' + location.search + location.hash); return; }   // the home screen app and notifications live under /my/
  var API = 'https://europe-west1-tayb-app.cloudfunctions.net/webreg';
  var FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var CONFIG = { apiKey: 'AIzaSyCJbZfmcRJ34vWe_g2GF1yz7TOhztDyQac', authDomain: 'taybmeals.com', projectId: 'tayb-app', appId: '1:85131996193:web:d2e56f93346c92205e8760' };
  var WA = '971582871967';
  var live = /(^|\.)taybmeals\.com$/.test(location.hostname);
  var q = new URLSearchParams(location.search);
  var DEMO = !live && q.has('demo');
  var ua = navigator.userAgent;
  var IOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var ANDROID = /android/i.test(ua);
  // Google refuses sign-in inside other apps' own browsers
  var INAPP = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|Snapchat|musical_ly|BytedanceWebview|; wv\)/i.test(ua) || (IOS && !/Safari\//.test(ua) && !standalone());
  var root = document.getElementById('app');
  var S = { tab: 'order', pick: 0, me: null, screen: 'load', err: '', busy: false, off: false, push: 'default' };

  /* ---------- small helpers ---------- */
  function standalone() { return window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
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
      home: '<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M12 8v6M9 11h6"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15z"/><path d="M10 21h4"/>',
      share: '<path d="M12 15V3M8 6.500 12 3l4 3.500"/><path d="M8 10H6v11h12V10h-2"/>', plus: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>', dots: '<path d="M12 5v.01M12 12v.01M12 19v.01"/>'
    }[n];
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }
  var WAICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200c-1.500 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.200-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.300-.2.300-.9.900-.9 2.100s.9 2.400 1 2.600c.1.200 1.800 2.700 4.300 3.800 1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200 0-.1-.2-.2-.4-.3z"/></svg>';
  var GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.1-3.100-.4-4.500H24v9h12.900c-.6 3-2.200 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
  function waLink() {
    var o = order(); var n = o ? o.name : (S.me && S.me.name) || '';
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Hi Tayb Meals support' + (n ? ', this is ' + n + '.' : '.') + ' I need help.');
  }
  function top() { return '<header class="top"><img src="/images/logo.png" width="135" height="26" alt="Tayb Meals"><a class="wa" href="' + esc(waLink()) + '" target="_blank" rel="noopener">' + WAICON + 'WhatsApp support</a></header>'; }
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
      pay: o.checkingPay ? ['We’re checking your payment', 'We got your receipt. We’ll tell you here when it’s confirmed.'] : ['Your order is confirmed', 'We can deliver to your building. The next step is payment, with the details we send on WhatsApp.'],
      paid: ['Payment received', o.start ? 'Your meals start on ' + day(o.start) + '.' : 'We’ll show your start date here.'],
      on: ['Your meal plan is on', n > 0 && n <= o.days ? 'Today is day ' + n + ' of ' + o.days + '.' : 'Your plan ends on ' + day(o.end) + '.'],
      hold: ['Your meals are on hold', o.resume ? 'They start again on ' + day(o.resume) + '.' : 'Message us when you want to start again.'],
      ended: ['Your meal plan has ended', 'To continue, message us on WhatsApp.', 1],
      cancelled: ['This order is cancelled', 'If that’s not right, message us on WhatsApp.', 1]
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
  function saved() { return DEMO ? S.demoSaved : standalone(); }
  function pushState() {
    if (DEMO) return S.demoPush || 'default';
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
  function turnOff() {
    if (DEMO) { S.demoPush = 'default'; return render(); }
    navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { return s ? api('c_push', { off: true, endpoint: s.endpoint }).then(function () { return s.unsubscribe(); }) : null; }).then(function () { set('push', ''); return refresh(); }).catch(render);
  }

  /* ---------- screens ---------- */
  function door(b, end) { return top() + '<main class="door">' + b + '<div class="end">' + (S.err ? '<p class="err" role="alert" style="margin:0 0 14px">' + esc(S.err) + '</p>' : '') + end + '</div></main>'; }
  var screens = {
    load: function () { return top() + '<main><p class="load" role="status">Opening your order…</p></main>'; },
    signin: function () {
      return door(bubble('See your order, any time', 'Your order status, start date, menu and updates in one place.') + '<p class="sub">Sign in with the Google account on this phone. We only use your name and email to find your order.</p>',
        '<button class="btn line" data-do="google"' + (S.busy ? ' disabled' : '') + '>' + GOOGLE + (S.busy ? 'Opening Google…' : 'Continue with Google') + '</button>');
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
    link: function () {
      var t = { used: ['This link is already in use', 'It was opened with another Google account. Ask us for a new link.'], old: ['This link has expired', 'Ask us for a new one on WhatsApp.'], tries: ['Too many wrong tries', 'Ask us for a new link on WhatsApp.'], none: ['We can’t find your order yet', 'Open the app from the link we sent you on WhatsApp, or ask us for a new link.'] }[S.why] || ['We can’t find your order yet', 'Ask us for your link on WhatsApp.'];
      return door(bubble(t[0], t[1], 1) + (S.me && S.me.email || S.email ? '<p class="sub">Signed in as ' + esc(S.email || S.me.email) + '</p>' : ''),
        '<a class="btn" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hi Tayb Meals support, please send me the app link for my order.') + '" target="_blank" rel="noopener">Ask for my link on WhatsApp</a><p style="text-align:center;margin-top:10px"><button class="text" data-do="signout">Use another Google account</button></p>');
    },
    closed: function () { return door(bubble('Our app opens soon', 'Until then, ask us anything about your order on WhatsApp.', 1), '<a class="btn" href="' + esc(waLink()) + '" target="_blank" rel="noopener">Open WhatsApp support</a>'); },
    order: function () {
      var o = order(), all = S.me.orders, t = says(o);
      return (all.length > 1 ? '<div class="who" role="group" aria-label="Orders">' + all.map(function (x, i) { return '<button data-pick="' + i + '" aria-pressed="' + (x === o) + '">' + esc(x.first || 'Order ' + (i + 1)) + '</button>'; }).join('') + '</div>' : '') +
        bubble(t[0], esc(t[1]), t[2]) + track(o) + setup() + facts(o);
    },
    updates: function () {
      var l = feed();
      return '<h1 class="page-h">Updates</h1>' + (l.length ? '<ul class="news">' + l.map(function (n) { return '<li><b>' + esc(n.title) + '</b>' + (n.body ? '<p>' + esc(n.body) + '</p>' : '') + '<time>' + when(n.at) + '</time></li>'; }).join('') + '</ul>' : '<p class="sub">News about your order will show here.</p>');
    },
    menu: function () {
      return '<h1 class="page-h">Menu</h1>' + (S.me.menu && S.me.menu.ready && /^https:\/\/taybmeals\.com\//.test(S.me.menu.url) ? '<p class="sub">See what we cook this month.</p><br><a class="btn" href="' + esc(S.me.menu.url) + '">Open the menu</a>'
        : '<section class="soon"><img src="/images/real-meals/m10.webp" alt="Rice and chicken packed in meal boxes"><div><h2 style="font-size:21px">The new menu is coming soon</h2><p class="sub">It will show here' + (pushState() === 'on' ? ', and we’ll send you a notification.' : '. Turn on notifications and we’ll tell you when it’s ready.') + '</p></div></section>' + (pushState() === 'on' || pushState() === 'none' ? '' : '<br><button class="btn line" data-do="push">Turn on notifications</button>'));
    },
    you: function () {
      var p = pushState(), o = order();
      return '<h1 class="page-h">' + esc(o.name) + '</h1><p class="sub" style="margin-top:0">' + esc(S.me.email) + '</p><h2 class="h">This phone</h2><dl class="facts"><div><dt>Notifications</dt><dd>' + (p === 'on' ? '<button class="text" data-do="pushoff">On, turn off</button>' : p === 'none' ? 'Not available in this browser' : '<button class="text" data-do="push">Turn on</button>') + '</dd></div><div><dt>Home screen</dt><dd>' + (saved() ? 'Saved' : '<button class="text" data-do="install">Save</button>') + '</dd></div><div><dt>Play Store and App Store</dt><dd>Coming soon</dd></div></dl>' +
        '<p class="sub" style="margin-top:22px">To change something in your order, message us on WhatsApp.</p><br><a class="btn line" href="' + esc(waLink()) + '" target="_blank" rel="noopener">' + WAICON.replace('<svg', '<svg fill="#128C4B"') + 'WhatsApp support</a><p style="text-align:center;margin-top:14px"><button class="text" data-do="signout">Sign out</button></p>';
    }
  };
  function feed() {
    var o = order(), l = [];
    (o.log || []).forEach(function (x) { l.push({ title: x.t, at: x.at }); });
    (S.me.news || []).forEach(function (x) { l.push(x); });
    return l.sort(function (a, b) { return b.at - a.at; });
  }
  function nav() {
    var f = feed(), fresh = f.length && f[0].at > Number(get('seen') || 0) && S.tab !== 'updates';
    return '<nav class="nav" aria-label="Main">' + [['order', 'Order'], ['updates', 'Updates'], ['menu', 'Menu'], ['you', 'You']].map(function (t) {
      return '<button data-tab="' + t[0] + '"' + (S.tab === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[0]).replace(' class="i"', '') + t[1] + (t[0] === 'updates' && fresh ? '<i aria-label="new"></i>' : '') + '</button>';
    }).join('') + '</nav>';
  }
  function render() {
    var on = S.screen === 'app' && order();
    var keep = document.getElementById('d') ? document.getElementById('d').value : '';
    if (on && S.tab === 'updates') { var f = feed(); if (f.length) set('seen', String(f[0].at)); }
    root.classList.toggle('has-nav', !!on);
    root.innerHTML = demoBar() + (on ? top() + (S.off ? '<p class="off" role="status">No internet. This is your last saved status.</p>' : '') + '<main>' + screens[S.tab]() + '</main>' + nav() : (screens[S.screen] || screens.link)());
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
  function google() {
    if (DEMO) return demo('digits');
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
    if (r.need || !r.me || !r.me.orders.length) { S.why = r.why || 'none'; S.screen = 'link'; return render(); }
    S.me = r.me; S.off = false; S.screen = 'app'; set('me', JSON.stringify(r.me)); render();
    if (IOS && !standalone()) api('c_handoff').then(function (h) { if (h.ok) history.replaceState(null, '', '/my/?h=' + h.code); }).catch(function () {});
  }
  function digits() {
    var v = document.getElementById('d').value.replace(/\D/g, '');
    if (v.length !== 4) { S.err = 'Type 4 digits.'; return render(); }
    if (DEMO) return demo('checking');
    S.busy = true; S.err = ''; render();
    api('c_digits', { digits: v }).then(function (r) { if (!r.ok) return out(); after(r); }).catch(function () { S.busy = false; S.err = 'No internet. Try again.'; render(); });
  }
  function out() { set('s', ''); set('me', ''); set('push', ''); S.me = null; S.err = ''; S.busy = false; S.tab = 'order'; S.screen = INAPP ? 'inapp' : 'signin'; if (!DEMO) { history.replaceState(null, '', '/my/'); warm(); } render(); }
  function signout() {
    if (DEMO) return demo('signin');
    var bye = function () { return api('c_signout').catch(function () {}).then(out); };
    if (!('serviceWorker' in navigator) || !get('push')) return bye();   // this phone stops getting this client's notifications
    navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { return s ? api('c_push', { off: true, endpoint: s.endpoint }).then(function () { return s.unsubscribe(); }) : null; }).then(bye, bye);
  }
  function refresh() {
    return api('c_me', get('k') ? { k: get('k') } : {}).then(function (r) { if (!r.ok) { if (r.error === 'login') return out(); if (r.error === 'closed') { S.screen = 'closed'; return render(); } throw new Error(r.error); } after(r); })
      .catch(function () { var m = get('me'); if (m) { try { S.me = JSON.parse(m); S.off = true; S.screen = 'app'; } catch (e) { S.screen = 'signin'; } } else { S.screen = 'signin'; S.err = 'No internet. Try again.'; } render(); });
  }
  function warm() { if (!INAPP) firebase().then(function (f) { fbReady = f; return f.a.getRedirectResult(f.auth).then(function (r) { if (r && r.user) { S.screen = 'load'; render(); return enter(f, r.user); } }); }).catch(function () { S.busy = false; render(); }); }

  /* ---------- taps ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do],[data-tab],[data-pick]'); if (!b) return;
    if (b.dataset.tab) { S.tab = b.dataset.tab; render(); scrollTo(0, 0); return; }
    if (b.dataset.pick) { S.pick = Number(b.dataset.pick); render(); return; }
    var link = location.origin + '/my/' + (get('k') ? '?k=' + get('k') : '');
    ({ google: google, digits: digits, install: install, push: turnOn, pushoff: turnOff, close: closeSheet, signout: signout,
      chrome: function () { if (DEMO) return demo('signin'); location.href = 'intent://' + link.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end'; },
      copy: function () { navigator.clipboard.writeText(link).then(function () { b.textContent = 'Link copied'; }, function () { prompt('Copy this link', link); }); }
    })[b.dataset.do]();
  });
  document.addEventListener('submit', function (e) { e.preventDefault(); digits(); });
  document.addEventListener('visibilitychange', function () { if (!DEMO && document.visibilityState === 'visible' && S.screen === 'app') refresh(); });

  /* ---------- preview with invented clients ---------- */
  function demoBar() {
    if (!DEMO || q.get('bar') === '0') return '';
    var o = [['signin', 'Sign in'], ['inapp', 'Opened inside another app'], ['digits', 'Last 4 digits'], ['checking', 'Checking location'], ['pay', 'Order confirmed'], ['receipt', 'Receipt sent'], ['paid', 'Payment received'], ['on', 'Meals started'], ['hold', 'On hold'], ['ended', 'Plan ended'], ['cancelled', 'Cancelled'], ['family', 'Two orders'], ['link', 'Order not found'], ['closed', 'App not open yet']];
    return '<div class="demo"><label for="demo">Preview</label><select id="demo">' + o.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></div>';
  }
  function demo(s) {
    var D = 864e5, now = Date.now(), iso = function (n) { return new Date(now + 4 * 3600e3 + n * D).toISOString().slice(0, 10); };
    S.demo = s; S.err = ''; S.busy = false; S.tab = q.get('tab') && !S.demoOnce ? q.get('tab') : 'order'; S.pick = 0; S.demoOnce = 1; S.email = 'arun.demo@gmail.com';
    S.me = null;
    if (/^(signin|inapp|digits|link|closed)$/.test(s)) { S.screen = s; S.why = 'none'; return render(); }
    var stage = s === 'family' ? 'on' : s === 'receipt' ? 'pay' : s, start = { checking: 9, pay: 9, paid: 6, on: -7, hold: -12, ended: -34, cancelled: 5 }[stage];
    var mk = function (first, name, st, a) { var now = Date.now() + Math.min(0, a - 3) * D, l = [{ t: 'Registration received', at: now - 3 * D }]; if (!/checking|cancelled/.test(st)) l.push({ t: 'Delivery is possible and your order is confirmed', at: now - 2 * D }); if (/paid|on|hold|ended/.test(st)) l.push({ t: 'Payment received', at: now - 1.2 * D }); return { id: name, stage: st, name: name, first: first, start: iso(a), end: iso(a + 29), resume: st === 'hold' ? iso(3) : '', days: 30, meals: ['Lunch', 'Dinner'], cuisine: 'Kerala', food: 'No beef', checkingPay: s === 'receipt', place: 'Demo Building, Al Karama', log: l }; };
    S.me = { email: S.email, name: 'Arun', push: false, orders: [mk('Arun', 'Arun Demo', stage, start)].concat(s === 'family' ? [mk('Meera', 'Meera Demo', 'pay', 8)] : []), news: [{ title: 'The new menu is coming soon', body: 'We’ll show it here first.', at: now - 0.4 * D }], menu: { ready: false } };
    S.screen = 'app'; render();
  }

  /* ---------- start ---------- */
  if (DEMO) { S.demoPhone = q.get('phone') || (IOS ? 'ios' : 'android'); return demo(q.get('demo') || 'checking'); }
  var k = (location.hash.match(/^#([a-z0-9]{20,60})$/) || [])[1] || (/^[a-z0-9]{20,60}$/.test(q.get('k') || '') ? q.get('k') : '');
  if (k) set('k', k);
  if (location.hash === '#updates') S.tab = 'updates';
  if (k || location.hash) history.replaceState(null, '', '/my/');   // the personal link doesn't stay in the address bar
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/my/sw.js', { scope: '/my/' }).catch(function () {});
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.open) { if (/#updates$/.test(e.data.open)) S.tab = 'updates'; refresh(); } });
  }
  var h = q.get('h') || '';
  render();
  if (get('s')) refresh();
  else if (/^[a-z0-9]{20,60}$/.test(h)) api('c_redeem', { code: h }).then(function (r) { if (!r.ok) return out(); set('s', r.session); return refresh(); }).catch(out);
  else if (INAPP) { S.screen = 'inapp'; render(); }
  else api('c_state').then(function (r) { S.screen = r.ok && !r.on && !r.test ? 'closed' : 'signin'; render(); }).catch(function () { S.screen = 'signin'; render(); }).then(warm);
})();
