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
    utm_content: q.get('utm_content') || '', gclid: q.get('gclid') || q.get('gbraid') || q.get('wbraid') || '', fbclid: q.get('fbclid') || ''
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
    stored = { t: Date.now(), src: channel, utm_source: cur.utm_source, utm_medium: cur.utm_medium, utm_campaign: cur.utm_campaign, utm_content: cur.utm_content, gclid: cur.gclid, fbclid: cur.fbclid, landing: location.pathname };
    save(stored);
  }
  if (!stored) { stored = { t: Date.now(), src: 'direct', landing: location.pathname }; save(stored); }
  function decorate() {
    var links = document.querySelectorAll('a[href*="taybmeals.paperform.co"], a[href*="/register-new"]');
    for (var i = 0; i < links.length; i++) {
      try {
        var u = new URL(links[i].href);
        ['src', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'gclid', 'fbclid', 'landing'].forEach(function (k) {
          if (stored[k]) u.searchParams.set(k, String(stored[k]).slice(0, 150));
        });
        links[i].href = u.toString();
      } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate); else decorate();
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
  var s = stored();
  if (s === "dark" || s === "light") root.setAttribute("data-theme", s);

  var moon = '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var sun = '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var cta = document.querySelector("header .header-cta");
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "theme-toggle";
  btn.setAttribute("aria-label", "Switch dark / light theme");
  btn.innerHTML = moon + sun;
  btn.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.classList.add("theme-anim");
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    setTimeout(function () { root.classList.remove("theme-anim"); }, 600);
  });
  if (cta) cta.insertBefore(btn, cta.firstChild);
  var hh = document.querySelector("header");
  if (hh) {
    var mb = btn.cloneNode(true); mb.classList.add("tt-mobile");
    mb.addEventListener("click", function () { btn.click(); });
    if (!cta) btn.classList.add("tt-desktop-only");
    hh.appendChild(mb);
  }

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
    var meals = 170, sun = 0, labels = { 170: "1 time", 290: "2 times", 390: "3 times" };
    var out = document.getElementById("calcTotal"), cta = document.getElementById("calcCta");
    function upd() {
      var base = meals + sun, shown = base + " + VAT"; out.innerHTML = base + ' <small style="font-size:.55em;font-weight:500;opacity:.7">+ VAT</small>';
      var note = c.querySelector(".calc-note"); if (note) note.textContent = "Delivery is included. All prices + 5% VAT. Same price for everyone, also for groups.";
      var msg = "Hi Tayb Meals, I'd like to start the " + labels[meals] + " plan" + (sun ? " with the Sunday add-on (AED " + sun + " + VAT)" : "") + " - AED " + shown + "/month.";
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
