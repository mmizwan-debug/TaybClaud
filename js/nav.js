/* Only company and staff orders are open (owner, 28 Dec 2026; two choices, less than 100 and 100+, since 30 Dec 2026). true = small groups wait: a line on top says "Registrations will open soon",
   register buttons read "Register now" (owner, 31 Dec 2026; before: "Get notified when we open") and go to the form, which opens with "Get notified now", says plans for one person
   or friends open soon, and saves name, mobile and email. Companies of any size get a quote link.
   To open again: set to false here, SMALL_OPEN = true in register-new.html, and tell the server. Page text in the HTML is unchanged. */
window.TAYB_REG_CLOSED = true;
(function () {
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");
  var overlay = document.getElementById("navOverlay");
  if (!toggle || !nav || !overlay) return;

  function openNav() {
    nav.classList.add("nav-open");
    overlay.classList.add("nav-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("nav-locked");
  }

  function closeNav() {
    nav.classList.remove("nav-open");
    overlay.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-locked");
  }

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.contains("nav-open");
    if (isOpen) {
      closeNav();
    } else {
      openNav();
    }
  });

  overlay.addEventListener("click", closeNav);

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
      closeNav();
    }
  });
})();

// WhatsApp click tracking (Google Ads "WhatsApp click" + GA4 event + Meta Pixel "Contact")
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
  if (!a) return;
  if (typeof gtag === 'function') {
    gtag('event', 'conversion', { send_to: 'AW-18529136473/GkhACMrgz6cdENnesINF', value: 1.0, currency: 'AED' });
    gtag('event', 'whatsapp_click', { link_url: a.href, page_path: location.pathname });
  }
  // Meta Pixel standard "Contact" event
  if (typeof fbq === 'function') fbq('track', 'Contact', { content_name: 'WhatsApp click', content_category: location.pathname });
}, true);

// Registration source tagging: remember where the visitor came from (first visit, 30 days)
// and pass it to the Paperform registration links, so each registration shows its source.
(function () {
  var KEY = 'tayb_src_v1', DAYS = 30;
  function read() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && Date.now() - o.t < DAYS * 864e5) return o; } catch (e) {} return null; }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var q = new URLSearchParams(location.search), ref = document.referrer || '', refHost = '';
  try { refHost = ref ? new URL(ref).hostname : ''; } catch (e) {}
  var cur = {
    utm_source: q.get('utm_source') || '', utm_medium: q.get('utm_medium') || '', utm_campaign: q.get('utm_campaign') || '',
    utm_content: q.get('utm_content') || '', gclid: q.get('gclid') || q.get('gbraid') || q.get('wbraid') || '', fbclid: q.get('fbclid') || '',
    utm_term: q.get('utm_term') || '', gbraid: q.get('gbraid') || '', wbraid: q.get('wbraid') || '', mt: q.get('mt') || ''
  };
  var channel = '';
  if (cur.gclid || /^google$/i.test(cur.utm_source) && /cpc|paid/i.test(cur.utm_medium)) channel = 'google_ads';
  else if (cur.fbclid && /paid|cpc/i.test(cur.utm_medium) || /^(facebook|fb|ig|instagram|meta)$/i.test(cur.utm_source) && /paid|cpc/i.test(cur.utm_medium)) channel = 'meta_ads';
  else if (cur.utm_source) channel = cur.utm_source.toLowerCase();
  else if (cur.fbclid || /facebook|instagram/i.test(refHost)) channel = 'meta_organic';
  else if (/google\./i.test(refHost)) channel = 'google_search';
  else if (/bing|yahoo|duckduckgo|chatgpt|perplexity|gemini/i.test(refHost)) channel = refHost.replace(/^www\./, '').split('.')[0];
  else if (refHost && refHost.indexOf('taybmeals') < 0) channel = 'referral';
  var stored = read();
  // a new paid click always wins; otherwise keep the first known source
  if (channel && (!stored || channel === 'google_ads' || channel === 'meta_ads')) {
    var oldRef = stored && stored.gref;
    stored = { t: Date.now(), src: channel, utm_source: cur.utm_source, utm_medium: cur.utm_medium, utm_campaign: cur.utm_campaign, utm_content: cur.utm_content, gclid: cur.gclid, fbclid: cur.fbclid, landing: location.pathname };
    // Google Ads lead tracking (owner, 26 Dec 2026): a short ref for this visitor, sent once with the click ID and keyword, and added
    // to the WhatsApp message (see below) so a chat or registration can be matched to the ad. No personal data is sent.
    if (channel === 'google_ads') {
      var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = 'G';
      if (/^G[A-HJ-NP-Z2-9]{4}$/.test(oldRef || '')) r = oldRef; else for (var i = 0; i < 4; i++) r += A[Math.floor(Math.random() * 32)];
      stored.gref = r; stored.utm_term = cur.utm_term; stored.mt = cur.mt; stored.gbraid = cur.gbraid; stored.wbraid = cur.wbraid; if (!q.get('gclid')) stored.gclid = '';
      try { fetch('https://europe-west1-tayb-app.cloudfunctions.net/webreg', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'adclick', gref: r, gclid: q.get('gclid') || '', gbraid: cur.gbraid, wbraid: cur.wbraid, utm_source: cur.utm_source, utm_campaign: cur.utm_campaign, utm_content: cur.utm_content, utm_term: cur.utm_term, mt: cur.mt, landing: location.pathname, test: q.get('adtest') === '1' ? 1 : 0 }) }).catch(function () {}); } catch (e) {}
    }
    save(stored);
  }
  if (!stored) { stored = { t: Date.now(), src: 'direct', landing: location.pathname }; save(stored); }
  function decorate() {
    var links = document.querySelectorAll('a[href*="taybmeals.paperform.co"], a[href*="/register-new"]');
    for (var i = 0; i < links.length; i++) {
      try {
        var u = new URL(links[i].href);
        ['src', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'landing', 'gref', 'mt'].forEach(function (k) {
          if (stored[k]) u.searchParams.set(k, String(stored[k]).slice(0, 150));
        });
        links[i].href = u.toString();
      } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate); else decorate();
  // Ad visitors only: "(Ref G7K2)" at the end of the ready-made message to our WhatsApp number (the agent never sees it).
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/971582871967"], a[href*="api.whatsapp.com/send?phone=971582871967"]');
    if (!a || stored.src !== 'google_ads' || !stored.gref) return;
    try {
      var u = new URL(a.href), txt = u.searchParams.get('text') || 'Hi Tayb Meals';
      if (txt.indexOf('(Ref ' + stored.gref + ')') < 0) { u.searchParams.set('text', txt + ' (Ref ' + stored.gref + ')'); a.href = u.toString(); }
    } catch (e2) {}
  }, true);
})();

/* Premium: theme toggle + motion */
(function () {
  var root = document.documentElement;
  var KEY = "tayb-theme";
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return false;
  }
  // Theme: System (follows the phone/computer) / Light / Dark. Tap cycles; choice remembered.
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function mode() { var v = stored(); return (v === "dark" || v === "light") ? v : "system"; }
  function apply() {
    var m = mode();
    root.setAttribute("data-theme-mode", m);
    root.setAttribute("data-theme", m === "system" ? (mq && mq.matches ? "dark" : "light") : m);
  }
  apply();
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (mode() === "system") apply(); });

  var moon = '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var sun = '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var auto = '<svg class="i-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';
  var NAMES = { system: "System", light: "Light", dark: "Dark" }, NEXT = { system: "light", light: "dark", dark: "system" };
  var cta = document.querySelector("header .header-cta");
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "theme-toggle";
  btn.innerHTML = moon + sun + auto;
  var toast = null, tt = 0, mb;
  function label() {
    var m = mode(), l = "Theme: " + NAMES[m] + " (tap for " + NAMES[NEXT[m]] + ")";
    [btn, typeof mb !== "undefined" ? mb : null].forEach(function (b) { if (b) { b.setAttribute("aria-label", l); b.title = l; } });
  }
  btn.addEventListener("click", function () {
    var next = NEXT[mode()];
    root.classList.add("theme-anim");
    try { if (next === "system") localStorage.removeItem(KEY); else localStorage.setItem(KEY, next); } catch (e) {}
    apply(); label();
    if (!toast) { toast = document.createElement("div"); toast.className = "theme-toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast); }
    toast.textContent = "Theme: " + NAMES[next] + (next === "system" ? " (follows your phone)" : "");
    toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 1600);
    setTimeout(function () { root.classList.remove("theme-anim"); }, 600);
  });
  if (cta) cta.insertBefore(btn, cta.firstChild);
  var hh = document.querySelector("header");
  if (hh) {
    mb = btn.cloneNode(true); mb.classList.add("tt-mobile");
    mb.addEventListener("click", function () { btn.click(); });
    if (!cta) btn.classList.add("tt-desktop-only");
    hh.appendChild(mb);
  }
  label();

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  root.classList.add("m-on");

  var bar = document.createElement("div"); bar.id = "scrollBar"; document.body.appendChild(bar);
  var hdr = document.querySelector("header");
  var heroImg = document.querySelector(".hero-image-wrapper");
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      if (hdr) hdr.classList.toggle("scrolled", y > 10);
      if (heroImg && y < 900 && innerWidth > 768) heroImg.style.transform = "translateY(" + (y * 0.06).toFixed(1) + "px)";
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

  var sel = "main section .container > *, section .container > *, .action-card, .testimonial-card, .pricing-card, .et-card, .zone-time-card, footer .footer-col";
  var seen = new Set();
  document.querySelectorAll(sel).forEach(function (el) {
    if (seen.has(el) || el.closest("#hero") || el.closest("header")) return;
    seen.add(el);
    var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty("--i", Math.min(sib, 6));
    el.classList.add("reveal");
    if (/action-card|testimonial-card|pricing-card|et-card|zone-time-card/.test(el.className)) el.classList.add("lift");
    io.observe(el);
  });
  // safety: never leave content hidden
  setTimeout(function () { document.querySelectorAll(".reveal:not(.in)").forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add("in"); }); }, 2500);
})();

/* Price calculator + install prompt */
(function () {
  var c = document.getElementById("priceCalc");
  if (c) {
    var meals = 199, sun = 0, labels = { 199: "1 time", 359: "2 times", 459: "3 times" };
    var out = document.getElementById("calcTotal"), cta = document.getElementById("calcCta");
    function upd() {
      var base = meals + sun, shown = base; out.textContent = base;
      var note = c.querySelector(".calc-note"); if (note) note.textContent = "Delivery is included. 5 or more people at the same address pay less.";
      var msg = "Hi Tayb Meals, I'd like to start the " + labels[meals] + " plan" + (sun ? " with the Sunday add-on (AED " + sun + ")" : "") + " - AED " + shown + "/month.";
      cta.href = "https://wa.me/971582871967?text=" + encodeURIComponent(msg);
    }
    c.querySelectorAll("[data-meals],[data-sun]").forEach(function (b) {
      b.addEventListener("click", function () {
        var grp = b.parentNode; grp.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on");
        if (b.hasAttribute("data-meals")) meals = +b.getAttribute("data-meals"); else sun = +b.getAttribute("data-sun");
        upd();
      });
    });
    upd();
  }

  var KEY = "tayb-install-dismissed", dp = null;
  function store(get, v) { try { return get ? localStorage.getItem(KEY) : localStorage.setItem(KEY, v); } catch (e) { return null; } }
  if (window.matchMedia && matchMedia("(display-mode: standalone)").matches) return;
  if (navigator.standalone) return;
  if (innerWidth > 768 || !/(^|\/)(index\.html)?$/.test(location.pathname)) return;
  var last = +store(true); if (last && Date.now() - last < 14 * 864e5) return;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function show(text, withBtn) {
    var d = document.createElement("div"); d.className = "install-chip";
    d.innerHTML = '<img src="images/app-icon-192.png" alt=""><p>' + text + '</p>' + (withBtn ? '<button class="ic-go" type="button">Install</button>' : '') + '<button class="ic-x" type="button" aria-label="Close">&#10005;</button>';
    document.body.appendChild(d);
    setTimeout(function () { d.classList.add("show"); }, 50);
    d.querySelector(".ic-x").onclick = function () { store(false, Date.now()); d.remove(); };
    var go = d.querySelector(".ic-go");
    if (go) go.onclick = function () { if (dp) { dp.prompt(); dp.userChoice.then(function () { store(false, Date.now()); d.remove(); }); } };
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); dp = e; setTimeout(function () { show("Add Tayb Meals to your home screen for quick ordering.", true); }, 8000); });
  if (ios) setTimeout(function () { show("Add Tayb Meals to your home screen: tap Share, then &ldquo;Add to Home Screen&rdquo;.", false); }, 10000);
})();

/* Floating "Register free" button: appears near the right thumb after the visitor has spent a while on the page (19 Dec 2026) */
(function () {
  var BULK = !!window.TAYB_REG_CLOSED;   /* only company orders now: the floating button asks for a quote */
  if (BULK && document.body.hasAttribute("data-bulk")) return;
  var WAIT_MS = 20000, SCROLL_SHOW = 0.4, KEY = "tayb-freg-closed";
  if (/register|checkout|app\.html|whatsapp\.html/.test(location.pathname)) return;
  var onJoin = /join/.test(location.pathname);
  try { var c = +localStorage.getItem(KEY); if (c && Date.now() - c < 24 * 3600e3) return; } catch (e) {}
  var css = document.createElement("style");
  css.textContent =
    ".freg{position:fixed;right:16px;bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:1400;display:flex;align-items:center;gap:6px;opacity:0;transform:translateY(24px) scale(.92);pointer-events:none;transition:opacity .55s cubic-bezier(.2,.8,.2,1),transform .55s cubic-bezier(.2,.8,.2,1)}" +
    ".freg.on{opacity:1;transform:none;pointer-events:auto}.freg.hide{opacity:0;transform:translateY(16px) scale(.96);pointer-events:none}" +
    ".freg a{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:8px;background:var(--color-red,#E11936);color:#fff;font:700 .92rem var(--font-heading,Poppins,sans-serif);padding:13px 18px 13px 16px;border-radius:999px;text-decoration:none;box-shadow:0 10px 28px rgba(225,25,54,.38),0 2px 6px rgba(0,0,0,.18)}" +
    ".freg a svg{width:18px;height:18px;flex:none}.freg a{white-space:nowrap}@media(max-width:360px){.freg a{font-size:.85rem;padding:12px 14px}}" +
    ".freg a::after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%);transform:translateX(-120%)}" +
    ".freg.on a::after{animation:fregShine 6s ease-in-out 1.2s infinite}" +
    ".freg a::before{content:'';position:absolute;inset:-2px;border-radius:inherit;box-shadow:0 0 0 0 rgba(225,25,54,.5)}" +
    ".freg.on a::before{animation:fregRing 2.2s ease-out .6s 2}" +
    ".freg button{width:26px;height:26px;border-radius:50%;border:0;background:rgba(20,20,20,.72);color:#fff;font-size:13px;line-height:26px;cursor:pointer;padding:0;backdrop-filter:blur(6px)}" +
    "@keyframes fregShine{0%,70%{transform:translateX(-120%)}100%{transform:translateX(120%)}}" +
    "@keyframes fregRing{0%{box-shadow:0 0 0 0 rgba(225,25,54,.45)}100%{box-shadow:0 0 0 16px rgba(225,25,54,0)}}" +
    "@media (min-width:769px){.freg{right:24px;bottom:84px}}" +
    "@media (prefers-reduced-motion:reduce){.freg,.freg.on a::after,.freg.on a::before{transition:none;animation:none}}" +
    "body.nav-locked .freg{display:none}";
  document.head.appendChild(css);
  var w = document.createElement("div"); w.className = "freg"; w.setAttribute("role", "complementary");
  w.innerHTML = '<button type="button" aria-label="Hide">&#10005;</button><a href="https://taybmeals.com/register-new" data-freg="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Register free</a>';
  if (BULK) { var fa = w.querySelector("a"); fa.href = "https://taybmeals.com/register-new?group=50&src=float_bulk"; fa.lastChild.nodeValue = "Company meals? Get a quote"; }
  else if (onJoin) {   // /join (ads page): count as a join_* register click and keep the visitor's area
    var p = new URLSearchParams(location.search), q = "?src=join_float";
    if (p.get("area")) q += "&area=" + encodeURIComponent(p.get("area"));
    if (p.get("sub")) q += "&sub=" + encodeURIComponent(p.get("sub"));
    w.querySelector("a").href += q;
  }
  var shown = false, inView = 0;
  function show() {
    if (shown) return; shown = true; document.body.appendChild(w);
    requestAnimationFrame(function () { requestAnimationFrame(function () { w.classList.add("on"); upd(); }); });
    if (typeof gtag === "function") gtag("event", "floating_register_shown", { page: location.pathname });
  }
  function upd() { w.classList.toggle("hide", inView > 0); }
  setTimeout(show, WAIT_MS);
  window.addEventListener("scroll", function () {
    var h = document.documentElement; if (!shown && (h.scrollTop + innerHeight) / h.scrollHeight > SCROLL_SHOW && h.scrollTop > 600) show();
  }, { passive: true });
  if ("IntersectionObserver" in window) {   // step aside while another Register button is on screen
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { inView += e.isIntersecting ? 1 : (e.target._seen ? -1 : 0); e.target._seen = e.isIntersecting; }); inView = Math.max(0, inView); if (shown) upd(); });
    document.querySelectorAll('a[href*="/register-new"]:not([data-freg])').forEach(function (a) { io.observe(a); });
  }
  w.querySelector("button").onclick = function () { w.classList.remove("on"); try { localStorage.setItem(KEY, Date.now()); } catch (e) {} if (typeof gtag === "function") gtag("event", "floating_register_closed"); setTimeout(function () { w.remove(); }, 600); };
  w.querySelector("a").addEventListener("click", function () { if (typeof gtag === "function") gtag("event", "floating_register_click", { page: location.pathname }); if (typeof fbq === "function") fbq("trackCustom", "FloatingRegisterClick"); });
})();

/* Only company and staff orders: a line on top with two choices (less than 100, 100+), and new words on register buttons and register lines (visible text only; titles,
   headings, FAQ and the HTML stay as they are). A page with <body data-bulk> (staff order page) is left alone. */
(function () {
  if (!window.TAYB_REG_CLOSED || document.body.hasAttribute("data-bulk")) return;
  var FORM = "https://taybmeals.com/register-new?group=", SOON = "Register now";
  var BTN = /^(register (free|now|here)( →| ->)?|register now for free|register free in .*|register or leave your area( →)?|start registration( →)?|register free ?(we message you on whatsapp|one of our agents will call you))$/i;
  var STAFF = /staff-meals|construction-site|site-crew|site-meals/.test(location.pathname);   /* staff order pages: every button asks for a quote */
  if (STAFF) SOON = "Request a quote";
  var LINES = STAFF ? [[/^(register now for free\.|(no worries\. )?no fee to register\.)/i, "Price on request for companies of any size. Send your company details and our team will contact you."]] : [
    [/^register now for free\./i, "Registrations will open soon. Leave your details and we will message you on WhatsApp when it opens."],
    [/^(no worries\. )?no fee to register\./i, "Leave your details and we will message you on WhatsApp when registrations open."]
  ];
  function bar() {
    if (document.querySelector(".soonbar") || /whatsapp\.html/.test(location.pathname)) return;
    var c = document.createElement("style");
    c.textContent = ".soonbar{background:#FFF4D6;color:#3a2c00;border-bottom:1px solid #f0d58a;padding:10px 16px;text-align:center;font:500 .95rem/1.45 var(--font-body,Inter,sans-serif)}.soonbar b{font-weight:700}.soonbar a{color:#B80F2A;font-weight:700;text-decoration:underline;white-space:nowrap}";
    document.head.appendChild(c);
    var d = document.createElement("div"); d.className = "soonbar"; d.setAttribute("role", "note");
    d.innerHTML = (STAFF ? '<b>Staff orders are open.</b> Price on request. How many people? ' : '<b>Registrations will open soon.</b> Ordering meals for your company or staff? ') +
      '<a href="' + FORM + '50&src=bulk_line">Less than 100</a> &nbsp;or&nbsp; <a href="' + FORM + '100&src=bulk_line">100+ people</a>';
    var m = document.querySelector("main"), h = document.querySelector("header");
    if (m) m.insertBefore(d, m.firstChild); else if (h) h.parentNode.insertBefore(d, h.nextSibling);
  }
  function run() {
    var els = document.querySelectorAll("a, button, p, span"), i, j;
    for (i = 0; i < els.length; i++) {
      var e = els[i]; if (e.closest(".soonbar, .freg, details, .faq, [itemtype*='Question']")) continue;
      var t = (e.textContent || "").replace(/\s+/g, " ").trim(); if (!t || t.length > 420) continue;
      if (e.tagName === "P" && /please register or leave your area/i.test(t)) { for (j = 0; j < e.childNodes.length; j++) if (e.childNodes[j].nodeType === 3 && /please register or leave/i.test(e.childNodes[j].nodeValue)) e.childNodes[j].nodeValue = " Registrations will open soon. Leave your area and we will message you when it opens."; continue; }
      if (e.tagName === "A" || e.tagName === "BUTTON") {
        if (/^start this plan on whatsapp$/i.test(t)) { e.textContent = "Ask us on WhatsApp"; continue; }
        if (!BTN.test(t) || /group=/.test(e.getAttribute("href") || "")) continue;
        if (e.classList.contains("sticky-cta-btn")) { (e.querySelector("span") || e).textContent = STAFF ? "Get a quote" : "Register now"; if (STAFF) e.href = "https://taybmeals.com/register-new?group=50&src=staff_page"; continue; }
        if (STAFF && e.tagName === "A") e.href = "https://taybmeals.com/register-new?group=50&src=staff_page";
        if (/^register here$/i.test(t)) { if (STAFF) e.textContent = "ask for a quote here"; continue; }
        var walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null), n, done = false;
        while ((n = walker.nextNode())) { if (!done && /regist/i.test(n.nodeValue)) { n.nodeValue = n.nodeValue.replace(/(register (free|now|here|or leave your area)|start registration)( for free)?( in .*)?/i, SOON); done = true; } else if (!STAFF && /^\s*one of our agents will call you\s*$/i.test(n.nodeValue)) n.nodeValue = "We message you on WhatsApp"; }
        if (!done) e.textContent = SOON;
      } else if (e.children.length < 6) {
        for (j = 0; j < LINES.length; j++) if (LINES[j][0].test(t)) { if (!e.querySelector("a[href*='/register-new'], button")) { var same = false; Array.prototype.forEach.call(e.parentNode.children, function (x) { if (x !== e && x.textContent === LINES[j][1]) same = true; }); if (same) e.style.display = "none"; else e.textContent = LINES[j][1]; } break; }
      }
    }
  }
  function go() { bar(); run(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  setTimeout(run, 1500);
})();
