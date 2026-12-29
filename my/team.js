/* Tayb Meals app, staff side (owner, 29 Dec 2026): answer client chats, connect orders, post updates, open the full console.
   Only the team and active staff get in: the server checks every call (actions c_team_*). This file holds no client data.
   Preview with made-up clients: ?demo=1 (never on taybmeals.com). */
(function () {
  'use strict';
  var APP = window.TaybApp;
  var API = 'https://europe-west1-tayb-app.cloudfunctions.net/webreg';
  var CONSOLE = 'https://tayb-app.web.app/';
  var FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var CONFIG = { apiKey: 'AIzaSyCJbZfmcRJ34vWe_g2GF1yz7TOhztDyQac', authDomain: 'taybmeals.com', projectId: 'tayb-app', appId: '1:85131996193:web:d2e56f93346c92205e8760' };
  var live = /(^|\.)taybmeals\.com$/.test(location.hostname);
  var DEMO = !live && !APP && new URLSearchParams(location.search).has('demo');
  var root = document.getElementById('app');
  var S = { screen: 'load', tab: 'chats', show: 'open', chats: [], chat: null, found: null, q: '', draft: '', photo: '', photos: {}, err: '', busy: false, me: null, phone: '' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(k) { try { return localStorage.getItem('taybmy-' + k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { v ? localStorage.setItem('taybmy-' + k, v) : localStorage.removeItem('taybmy-' + k); } catch (e) { /* private mode */ } }
  function when(ms) { if (!ms) return ''; var d = new Date(ms), t = { timeZone: 'Asia/Dubai' }, same = d.toLocaleDateString('en-GB', t) === new Date().toLocaleDateString('en-GB', t); return d.toLocaleString('en-GB', Object.assign(same ? {} : { day: 'numeric', month: 'short' }, { hour: 'numeric', minute: '2-digit', hour12: true }, t)); }
  function day(iso) { return iso ? new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : 'no date'; }
  var STAGE = { checking: 'Checking location', pay: 'Waiting for payment', paid: 'Paid, not started', on: 'Meals running', hold: 'On hold', ended: 'Ended', cancelled: 'Cancelled' };
  function icon(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + { chats: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', post: '<path d="M4 10v4h4l8 4V6l-8 4z"/><path d="M19 9.500v5"/>', more: '<path d="M5 7h14M5 12h14M5 17h14"/>', clip: '<path d="M4 8h4l1.500-2.500h5L16 8h4v11H4z"/><circle cx="12" cy="13" r="3.300"/>', send: '<path d="M4 12 20 5l-5 15-3.500-6z"/>', back: '<path d="M15 5l-7 7 7 7"/>' }[n] + '</svg>'; }

  /* ---------- sign-in and calls ---------- */
  var fb = null, user = null;
  function firebase() {
    if (!fb) fb = Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js')]).then(function (m) { var auth = m[1].getAuth(m[0].initializeApp(CONFIG, 'team')); return auth.authStateReady().then(function () { user = auth.currentUser; return { a: m[1], auth: auth }; }); }).catch(function (e) { fb = null; throw e; });
    return fb;
  }
  function token() { return APP ? APP.idToken() : firebase().then(function () { return user ? user.getIdToken() : ''; }); }
  function api(action, body) {
    return token().then(function (t) {
      if (!t) return { ok: false, error: 'not allowed' };
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(Object.assign({ action: action }, body || {})) }).then(function (r) { return r.json(); });
    });
  }
  function signIn() {
    if (DEMO) { S.screen = 'app'; return render(); }
    S.busy = true; S.err = ''; render();
    var go = APP ? APP.signIn('google') : firebase().then(function (f) { var p = new f.a.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return f.a.signInWithPopup(f.auth, p).then(function (r) { user = r.user; }); });
    go.then(enter).catch(function (e) { S.busy = false; S.err = /cancel|closed/i.test(String((e && (e.code || e.message)) || '')) ? '' : 'Sign-in didn’t finish. Check your internet and try again.'; render(); });
  }
  function enter() {
    return api('c_team_me').then(function (r) {
      S.busy = false;
      if (!r.ok) { set('side', ''); S.screen = 'signin'; if (user || APP) { S.err = S.tried ? 'This account isn’t on the Tayb team.' : ''; if (S.tried) leave(); } S.tried = true; return render(); }
      S.me = r; S.screen = 'app'; set('side', 'team'); render(); loadInbox(); phone();
      var u = location.hash.slice(1); if (/^[\w-]{1,128}$/.test(u)) openChat(u);
    });
  }
  function leave() { user = null; return APP ? APP.signOut() : firebase().then(function (f) { return f.a.signOut(f.auth); }).catch(function () {}); }
  function signOut() {
    if (DEMO) { S.screen = 'signin'; return render(); }
    var t = get('teamtok'); set('teamtok', ''); set('side', ''); clearTimeout(poll);
    (t ? api('c_team_push', { token: t, off: true }).catch(function () {}) : Promise.resolve()).then(leave).then(function () { S.me = null; S.chats = []; S.chat = null; S.photos = {}; S.screen = 'signin'; S.tried = true; S.err = ''; render(); });
  }
  function phone(ask) {   // staff phone notifications, only in the phone app
    if (!APP) return;
    APP.pushState().then(function (st) {
      S.phone = st; render();
      if (st === 'on' || ask) return (ask ? APP.pushOn() : APP.token()).then(function (t) { if (t && (ask || get('teamtok'))) return api('c_team_push', { token: t }).then(function (r) { if (r.ok) { set('teamtok', t); S.phone = 'on'; render(); } }); });
    }).catch(function () {});
  }

  /* ---------- data ---------- */
  var poll = 0;
  function soon() { clearTimeout(poll); poll = setTimeout(function () { if (document.visibilityState !== 'visible' || S.screen !== 'app') return soon(); (S.chat ? loadChat(S.chat.chat.uid) : loadInbox()); }, 8000); }
  function bad(r) { if (r.ok) return false; if (r.error === 'not allowed') { S.screen = 'signin'; S.err = 'Please sign in again.'; render(); } return true; }
  function loadInbox() {
    if (DEMO) return;
    api('c_team_inbox').then(function (r) { if (bad(r)) return; var was = JSON.stringify(S.chats); S.chats = r.chats; if (!S.chat && was !== JSON.stringify(r.chats) && S.tab === 'chats') render(); }).catch(function () {}).then(soon);
  }
  function put(r) {
    var was = S.chat ? JSON.stringify(S.chat) : ''; S.chat = { chat: r.chat, msgs: r.msgs, orders: r.orders };
    r.msgs.forEach(function (m) { if (m.photo && S.photos[m.photo] === undefined) { S.photos[m.photo] = ''; api('c_team_photo', { id: m.photo }).then(function (x) { if (x.ok && /^data:image\/jpeg;base64,/.test(x.data)) { S.photos[m.photo] = x.data; render(); } }).catch(function () { delete S.photos[m.photo]; }); } });
    if (was !== JSON.stringify(S.chat)) render();
  }
  function loadChat(uid) { if (DEMO) return; api('c_team_chat', { uid: uid }).then(function (r) { if (!bad(r) && S.chat && S.chat.chat.uid === uid && !S.busy) put(r); }).catch(function () {}).then(soon); }
  function openChat(uid) {
    if (DEMO) { S.chat = SAMPLE.chat(uid); S.found = null; S.draft = ''; S.q = S.chat.chat.ask ? S.chat.chat.ask.phone : ''; if (S.q) return find(S.q); return render(); }
    S.draft = ''; S.photo = ''; S.found = null; S.err = '';
    api('c_team_chat', { uid: uid }).then(function (r) { if (bad(r)) return; S.chat = null; put(r); soon(); S.q = ''; if (!r.orders.length && r.chat.ask && r.chat.ask.phone) find(r.chat.ask.phone); }).catch(function () { S.err = 'No internet. Try again.'; render(); });
  }
  function say() {
    var t = S.draft.trim(); if (S.busy || (!t && !S.photo)) return;
    if (DEMO) { if (S.photo) S.photos.demo = S.photo; S.chat.msgs.push({ id: Date.now(), from: 'team', text: t, photo: S.photo ? 'demo' : '', at: Date.now() }); S.draft = ''; S.photo = ''; return render(); }
    S.busy = true; S.err = ''; render();
    api('c_team_say', { uid: S.chat.chat.uid, text: t, photo: S.photo || undefined }).then(function (r) { S.busy = false; if (bad(r)) throw 0; S.draft = ''; S.photo = ''; S.chat = null; put(r); }).catch(function () { S.busy = false; S.err = 'Not sent. Try again.'; render(); });
  }
  function done() {
    var uid = S.chat.chat.uid, back = function () { S.chats = S.chats.map(function (c) { return c.uid === uid ? Object.assign({}, c, { open: false, unread: 0, why: '' }) : c; }); S.chat = null; render(); };
    if (DEMO) return back();
    api('c_team_done', { uid: uid }).then(function (r) { if (!bad(r)) back(); }).catch(function () { S.err = 'Not saved. Try again.'; render(); });
  }
  function find(q) {
    S.q = q; S.err = '';
    if (q.length < 3) { S.err = 'Type a name or at least 4 digits.'; return render(); }
    if (DEMO) { S.found = SAMPLE.orders.filter(function (o) { return o.name.toLowerCase().indexOf(q.toLowerCase()) >= 0 || q.slice(-4) === o.last4; }); return render(); }
    S.busy = true; render();
    api('c_team_find', { q: q }).then(function (r) { S.busy = false; if (bad(r)) return; S.found = r.orders; render(); }).catch(function () { S.busy = false; S.err = 'No internet. Try again.'; render(); });
  }
  function connect(id, name) {
    if (!confirmBox('Connect this order to ' + S.chat.chat.name + '?', 'They will see the order of ' + name + ' in the app. Check the name and the last 4 digits first.', function () {
      if (DEMO) { S.chat.orders = [SAMPLE.orders[0]]; S.chat.chat.ask = null; S.found = null; return render(); }
      api('c_team_connect', { uid: S.chat.chat.uid, id: id }).then(function (r) { if (bad(r)) throw 0; openChat(S.chat.chat.uid); }).catch(function () { S.err = 'Not connected. Try again.'; render(); });
    })) return;
  }
  function disconnect(id, name) {
    confirmBox('Remove this order?', 'The order of ' + name + ' will no longer show in this person’s app.', function () {
      if (DEMO) { S.chat.orders = []; return render(); }
      api('c_team_disconnect', { uid: S.chat.chat.uid, id: id }).then(function (r) { if (bad(r)) throw 0; openChat(S.chat.chat.uid); }).catch(function () { S.err = 'Not removed. Try again.'; render(); });
    });
  }
  function post() {
    var t = document.getElementById('pt').value.trim(), b = document.getElementById('pb').value.trim(); if (!t) return;
    confirmBox('Post to every client?', 'Everyone in the app sees “' + t + '” and gets a notification.', function () {
      var ok = function () { toast('Posted. The notification goes out within 15 minutes, 8 AM to 9 PM.'); };
      if (DEMO) return ok();
      api('c_news_add', { title: t, body: b, notify: true }).then(function (r) { if (bad(r)) throw 0; S.tab = 'post'; render(); ok(); }).catch(function () { toast('Not posted. Try again.'); });
    });
  }
  function pickPhoto(file) {
    var img = new Image(), u = URL.createObjectURL(file);
    img.onload = function () { var k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); S.photo = c.toDataURL('image/jpeg', 0.7); render(); };
    img.onerror = function () { S.err = 'That file isn’t a photo.'; render(); };
    img.src = u;
  }

  /* ---------- screens ---------- */
  var yesFn = null;
  function closeSheet() { var d = document.getElementById('sheet'); if (d) d.remove(); }
  function sheet(html) { closeSheet(); var d = document.createElement('div'); d.className = 'sheet'; d.id = 'sheet'; d.innerHTML = '<div role="dialog" aria-modal="true">' + html + '</div>'; document.body.appendChild(d); d.addEventListener('click', function (e) { if (e.target === d) closeSheet(); }); var b = d.querySelector('button'); if (b) b.focus(); }
  function confirmBox(h, p, f) { yesFn = f; sheet('<h2>' + esc(h) + '</h2><p class="sub">' + esc(p) + '</p><br><button class="btn" data-do="yes">Yes</button><br><button class="btn line" data-do="close">No</button>'); return true; }
  function toast(t) { sheet('<h2>' + esc(t) + '</h2><br><button class="btn" data-do="close">OK</button>'); }
  function orderCard(o, btn) { return '<div class="card"><b>' + esc(o.name) + '</b><p>' + esc(STAGE[o.stage] || o.stage) + ', ' + day(o.start) + ' to ' + day(o.end) + '</p><p>' + esc([o.place, o.last4 ? 'mobile ends ' + o.last4 : '', o.list].filter(Boolean).join(', ')) + '</p>' + btn + '</div>'; }
  var tabs = {
    chats: function () {
      var l = S.chats.filter(function (c) { return S.show === 'all' || c.open; }), n = S.chats.filter(function (c) { return c.open; }).length;
      return '<h1 class="page-h">Client chats</h1><div class="seg" role="group"><button data-show="open" aria-pressed="' + (S.show === 'open') + '">Needs you' + (n ? ' (' + n + ')' : '') + '</button><button data-show="all" aria-pressed="' + (S.show === 'all') + '">All</button></div>' +
        (l.length ? '<ul class="rows">' + l.map(function (c) { return '<li><button data-chat="' + esc(c.uid) + '"><span class="l1"><b>' + esc(c.name || 'New client') + (c.linked ? '' : ' (no order yet)') + '</b><time>' + when(c.at) + '</time></span>' + (c.why && c.open ? '<p class="why">' + esc(c.why) + '</p>' : '') + '<p>' + (c.from === 'client' ? '' : c.from === 'ai' ? 'AI: ' : 'You: ') + esc(c.last) + '</p></button></li>'; }).join('') + '</ul>' : '<p class="sub">' + (S.show === 'open' ? 'Nobody is waiting for you. The AI assistant answers first.' : 'No chats yet.') + '</p>');
    },
    find: function () { return '<h1 class="page-h">Find an order</h1>' + findBox(''); },
    post: function () { return '<h1 class="page-h">Post an update</h1><p class="sub" style="margin-top:0">Every client sees it in Updates and gets a notification.</p><form class="ask" id="post"><label>Title<input id="pt" maxlength="80" required></label><label>Message<textarea id="pb" rows="4" maxlength="500"></textarea></label><button class="btn">Post update</button></form>'; },
    more: function () {
      return '<h1 class="page-h">More</h1><p class="sub" style="margin-top:0">' + esc((S.me && S.me.email) || '') + '</p><dl class="facts" style="margin-top:14px">' +
        (APP ? '<div><dt>Notifications</dt><dd>' + (S.phone === 'on' && get('teamtok') ? 'On' : S.phone === 'denied' ? 'Blocked in phone settings' : '<button class="text" data-do="push">Turn on</button>') + '</dd></div>' : '') +
        '<div><dt>Registrations, payments, reports</dt><dd><a class="text" href="' + CONSOLE + '"' + (APP ? '' : ' target="_blank" rel="noopener"') + '>Full console</a></dd></div><div><dt>See what clients see</dt><dd><a class="text" href="/my/' + (APP ? 'index.html?client' : DEMO ? '?demo=on' : '') + '">Client side</a></dd></div></dl><p style="text-align:center;margin-top:20px"><button class="text" data-do="out">Sign out</button></p>';
    }
  };
  function findBox(note) {
    return '<form class="ask" id="find" style="margin-top:12px"><label>Name or mobile number<input id="fq" value="' + esc(S.q) + '" maxlength="60" autocomplete="off"></label><button class="btn line"' + (S.busy ? ' disabled' : '') + '>Search</button></form>' + note + (S.err ? '<p class="err" role="alert">' + esc(S.err) + '</p>' : '') +
      (S.found ? S.found.length ? S.found.map(function (o) { return orderCard(o, S.chat ? '<button class="btn" data-connect="' + esc(o.id) + '" data-name="' + esc(o.name) + '">Connect to this client</button>' : ''); }).join('') : '<p class="sub">No order found.</p>' : '');
  }
  function chatScreen() {
    var c = S.chat.chat;
    return '<h1 class="page-h">' + esc(c.name) + '</h1><p class="sub" style="margin-top:0">' + esc(c.email) + '</p>' +
      S.chat.orders.map(function (o) { return orderCard(o, '<button class="text" data-cut="' + esc(o.id) + '" data-name="' + esc(o.name) + '">Remove from this app</button>'); }).join('') +
      (S.chat.orders.length ? '' : '<div class="card"><b>No order connected</b><p>' + (c.ask ? 'They gave: ' + esc(c.ask.name) + ', ' + esc(c.ask.phone) : 'Find the order and connect it.') + '</p>' + findBox('') + '</div>') +
      '<ol class="chat">' + S.chat.msgs.map(function (m) { var w = m.from === 'team' ? 'me' : m.from === 'ai' ? 'ai' : ''; return '<li class="' + w + '">' + (m.from === 'ai' ? '<b>AI assistant</b>' : '') + (m.topic ? '<em>' + esc(m.topic) + '</em>' : '') + (m.photo ? S.photos[m.photo] ? '<img src="' + S.photos[m.photo] + '" alt="Photo in this chat">' : '<span class="pic">Loading photo</span>' : '') + (m.text ? '<p>' + esc(m.text) + '</p>' : '') + '<time>' + when(m.at) + '</time></li>'; }).join('') + '</ol>' +
      (S.err && S.chat.orders.length ? '<p class="err" role="alert">' + esc(S.err) + '</p>' : '') + (S.photo ? '<div class="attach"><img src="' + S.photo + '" alt="Photo to send"><button class="text" data-do="nophoto">Remove photo</button></div>' : '') +
      '<form class="write" id="say"><label class="clip" aria-label="Add a photo">' + icon('clip') + '<input type="file" accept="image/*" id="file"></label><textarea id="msg" rows="1" maxlength="1000" placeholder="Answer" aria-label="Answer"></textarea><button aria-label="Send"' + (S.busy ? ' disabled' : '') + '>' + icon('send') + '</button></form>' +
      '<br><button class="btn line" data-do="done">Done, let the AI answer again</button>';
  }
  function render() {
    var on = S.screen === 'app', a = document.activeElement, typing = a && a.id === 'msg', fq = document.getElementById('fq'), seeking = a && a.id === 'fq'; if (fq && seeking) S.q = fq.value;
    var pt = document.getElementById('pt'), pb = document.getElementById('pb'), keep = pt ? [pt.value, pb.value, a && a.id] : null;
    root.classList.toggle('has-nav', on && !S.chat);
    root.innerHTML = '<header class="top">' + (on && S.chat ? '<button data-do="back">' + icon('back') + 'Chats</button>' : '<b>Tayb team</b>') + (on ? '' : '<a href="/my/' + (APP ? 'index.html?client' : DEMO ? '?demo=signin' : '') + '">Client side</a>') + '</header>' +
      (!on ? S.screen === 'load' ? '<main><p class="load" role="status">Opening…</p></main>' : '<main class="door"><h1 class="page-h">Team sign-in</h1><p class="sub" style="margin-top:0">For Tayb staff only. Use your Tayb Google account.</p><div class="end">' + (S.err ? '<p class="err" role="alert" style="margin:0 0 14px">' + esc(S.err) + '</p>' : '') + '<button class="btn line" data-do="in"' + (S.busy ? ' disabled' : '') + '>Continue with Google</button></div></main>'
        : '<main>' + (S.chat ? chatScreen() : tabs[S.tab]()) + '</main>' + (S.chat ? '' : '<nav class="nav" aria-label="Main">' + [['chats', 'Chats'], ['find', 'Orders']].concat(S.me && S.me.role === 'owner' ? [['post', 'Post']] : []).concat([['more', 'More']]).map(function (t) { return '<button data-tab="' + t[0] + '"' + (S.tab === t[0] ? ' aria-current="page"' : '') + '>' + icon(t[0]).replace(' class="i"', '') + t[1] + '</button>'; }).join('') + '</nav>'));
    var ms = document.getElementById('msg'); if (ms) { ms.value = S.draft; if (typing) ms.focus(); }
    fq = document.getElementById('fq'); if (fq && seeking) { fq.focus(); fq.setSelectionRange(fq.value.length, fq.value.length); }
    if (keep && document.getElementById('pt')) { document.getElementById('pt').value = keep[0]; document.getElementById('pb').value = keep[1]; var k = document.getElementById(keep[2]); if (k) k.focus(); }
    var key = S.chat ? S.chat.chat.uid + S.chat.msgs.length : ''; if (key && S.shown !== key) scrollTo(0, S.chat.orders.length ? document.body.scrollHeight : 0); S.shown = key;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do],[data-tab],[data-show],[data-chat],[data-connect],[data-cut]'); if (!b) return; var d = b.dataset;
    if (d.tab) { S.tab = d.tab; S.err = ''; S.found = null; S.q = ''; render(); if (d.tab === 'chats') loadInbox(); return scrollTo(0, 0); }
    if (d.show) { S.show = d.show; return render(); }
    if (d.chat) return openChat(d.chat);
    if (d.connect) return connect(d.connect, d.name);
    if (d.cut) return disconnect(d.cut, d.name);
    ({ in: signIn, out: signOut, back: function () { S.chat = null; S.found = null; S.q = ''; S.err = ''; render(); loadInbox(); }, done: done, close: closeSheet, yes: function () { closeSheet(); if (yesFn) yesFn(); }, push: function () { phone(true); }, nophoto: function () { S.photo = ''; render(); } })[d.do]();
  });
  document.addEventListener('submit', function (e) { e.preventDefault(); var id = e.target.id; if (id === 'say') say(); if (id === 'find') find(document.getElementById('fq').value.trim()); if (id === 'post') post(); });
  document.addEventListener('input', function (e) { if (e.target.id === 'msg') { S.draft = e.target.value; e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 130) + 'px'; } });
  document.addEventListener('change', function (e) { if (e.target.id === 'file' && e.target.files[0]) pickPhoto(e.target.files[0]); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && S.screen === 'app' && !DEMO) (S.chat ? loadChat(S.chat.chat.uid) : loadInbox()); });

  /* ---------- made-up clients for the preview and for the stores' reviewers ---------- */
  var iso = function (n) { return new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); }, NOW = Date.now();
  var SAMPLE = {
    orders: [{ id: 's1', name: 'Arun Demo', stage: 'on', start: iso(-7), end: iso(23), place: 'Karama', last4: '4821', list: 'Client list' }, { id: 's2', name: 'Meera Demo', stage: 'pay', start: iso(8), end: iso(38), place: 'Bur Dubai', last4: '1190', list: 'New form' }],
    chats: [{ uid: 'a', name: 'Arun Demo', email: 'arun.demo@gmail.com', last: 'My lunch box was open today.', from: 'client', at: NOW - 6e5, unread: 1, why: 'Lunch box was open today', open: true, linked: 1 }, { uid: 'b', name: 'Meera Demo', email: 'meera.demo@gmail.com', last: 'My name is Meera Demo, my mobile number is 050 000 1190.', from: 'client', at: NOW - 26e5, unread: 1, why: 'Connect my order', open: true, linked: 0 }, { uid: 'c', name: 'Joseph Demo', email: 'joseph.demo@gmail.com', last: 'Dinner comes before 8 PM ✅', from: 'ai', at: NOW - 9e6, unread: 0, why: '', open: false, linked: 1 }],
    chat: function (u) {
      var c = SAMPLE.chats.find(function (x) { return x.uid === u; });
      var m = { a: [{ id: 1, from: 'client', text: 'My lunch box was open today.', topic: 'Food', at: NOW - 6e5 }, { id: 2, from: 'ai', text: 'Sorry about that. Our team will answer you here. Can you add a photo?', at: NOW - 59e4 }], b: [{ id: 1, from: 'client', text: c.last, topic: 'Connect my order', at: c.at }, { id: 2, from: 'ai', text: 'Thank you ✅ Our team will check your details and connect your order.', at: c.at + 3e3 }], c: [{ id: 1, from: 'client', text: 'What time does dinner come?', at: c.at - 4e3 }, { id: 2, from: 'ai', text: c.last, at: c.at }] }[u];
      return { chat: Object.assign({ ask: u === 'b' ? { name: 'Meera Demo', phone: '0500001190' } : null }, c), msgs: m, orders: u === 'b' ? [] : [Object.assign({}, SAMPLE.orders[0], { name: c.name, last4: '', list: '' })] };
    }
  };

  if (APP) {
    APP.onTap(function (u, side) { if (side === 'client') { location.href = '/my/index.html?client' + (u.match(/#.*$/) || [''])[0]; return; } var m = u.match(/#([\w-]{1,128})$/); if (m && S.me) openChat(m[1]); });
    APP.onPush(function () { if (S.me) (S.chat ? loadChat(S.chat.chat.uid) : loadInbox()); });
    APP.onBack(function () { if (document.getElementById('sheet')) return closeSheet(); if (S.chat) { S.chat = null; render(); return loadInbox(); } if (S.tab !== 'chats' && S.screen === 'app') { S.tab = 'chats'; return render(); } APP.exit(); });
  }
  render();
  if (DEMO || (APP && /[?&]sample/.test(location.search))) { DEMO = true; S.me = { email: 'team.demo@gmail.com', role: 'owner' }; S.chats = SAMPLE.chats; S.screen = 'app'; render(); }
  else enter().catch(function () { S.screen = 'signin'; S.err = 'No internet. Try again.'; S.tried = true; render(); });
})();
