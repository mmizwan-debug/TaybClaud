(function () {
  // The 26 areas of the registration form (COVERED in register-new.html). Change both together. Times: the monthly plan's own times.
  // All 110+ areas with their old times are still in js/delivery-zones.js, which the WhatsApp agent reads for running plans.
  var ZONES = {
    "NOW": {
      "label": "Our delivery areas",
      "bf": "Before 7:30 AM",
      "dinner": "Before 8:00 PM",
      "areas": [
        "Al Barsha 1, 2, 3 & 4",
        "Al Barsha South",
        "Al Khail Gate",
        "Al Mankhool",
        "Al Muraqqabat",
        "Al Muteena",
        "Al Nahda 1 & 2",
        "Al Qiyadha",
        "Al Qusais",
        "Al Qusais Industrial Area",
        "Al Rigga",
        "Al Warqa 1 & 2",
        "Barsha Heights (TECOM)",
        "Bur Dubai",
        "DAFZA (Airport Freezone)",
        "Deira",
        "DIP (Dubai Investments Park)",
        "Dubai Internet City",
        "International City",
        "Jebel Ali",
        "Karama",
        "Muhaisnah",
        "Sheikh Colony",
        "Sonapur",
        "Union (Al Ittihad)",
        "Warsan"
      ]
    }
  };
  var OTHER = '<p class="zone-other" style="margin:14px 0 0;text-align:center">Not in the list? <a href="https://taybmeals.com/register-new?area=other">Leave your area</a> and we\u2019ll message you when we start there.</p>';

  var WHATSAPP_NUMBER = "971582871967";
  var SHARE_URL = "https://taybmeals.com/delivery-timings.html";

  function shareLink(area) {
    return SHARE_URL + (area ? "?area=" + encodeURIComponent(area) : "");
  }

  function renderOverview(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var html = "";
    Object.keys(ZONES).forEach(function (key) {
      var z = ZONES[key];
      html += '<div class="zone-overview-card">' +
        '<div class="zone-overview-head"><span class="zone-overview-name">' + z.label + '</span>' +
        '<span class="zone-approx-tag">Approx.</span></div>' +
        '<div class="zone-overview-times">' +
        '<div><span class="zone-time-label">Breakfast &amp; Lunch</span><strong>' + z.bf + '</strong></div>' +
        '<div><span class="zone-time-label">Dinner</span><strong>' + z.dinner + '</strong></div></div>' +
        '<p class="zone-overview-areas">' + z.areas.join(" \u2022 ") + '</p>' +
        '</div>';
    });
    el.innerHTML = html;
  }

  function buildSelect(select) {
    var placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose your area\u2026";
    select.appendChild(placeholder);

    Object.keys(ZONES).forEach(function (key) {
      var zone = ZONES[key];
      var group = document.createElement("optgroup");
      group.label = zone.label;
      zone.areas.forEach(function (area) {
        var opt = document.createElement("option");
        opt.value = area;
        opt.setAttribute("data-zone", key);
        opt.textContent = area;
        group.appendChild(opt);
      });
      select.appendChild(group);
    });
  }

  function findZoneKey(area) {
    for (var key in ZONES) {
      if (ZONES[key].areas.indexOf(area) !== -1) return key;
    }
    return null;
  }

  function init(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var select = container.querySelector(".area-select");
    var resultWrap = container.querySelector(".zone-result");
    var bfTimeEl = container.querySelector(".zone-bf-time");
    var dinnerTimeEl = container.querySelector(".zone-dinner-time");
    var earlierBtn = container.querySelector(".zone-earlier-btn");

    buildSelect(select);
    select.insertAdjacentHTML("afterend", OTHER);

    var shareWa = container.querySelector(".zone-share-wa");
    var copyBtn = container.querySelector(".zone-copy-link");
    function updateShare() {
      var link = shareLink(select.value);
      if (shareWa) {
        shareWa.href = "https://wa.me/?text=" + encodeURIComponent("Tayb Meals delivery timings (approx.): " + link);
      }
      if (copyBtn) copyBtn.setAttribute("data-link", link);
    }
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var link = copyBtn.getAttribute("data-link") || shareLink("");
        var done = function () {
          var old = copyBtn.getAttribute("data-label") || copyBtn.textContent;
          copyBtn.setAttribute("data-label", old);
          copyBtn.textContent = "Link copied \u2713";
          setTimeout(function () { copyBtn.textContent = old; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(done, function () { window.prompt("Copy this link:", link); });
        } else {
          window.prompt("Copy this link:", link);
        }
      });
    }
    updateShare();

    select.addEventListener("change", function () {
      var area = select.value;
      updateShare();
      if (!area) {
        resultWrap.style.display = "none";
        return;
      }
      var zoneKey = findZoneKey(area);
      var zone = ZONES[zoneKey];

      bfTimeEl.textContent = zone.bf;
      dinnerTimeEl.textContent = zone.dinner;

      var msg = "Hi, I'd like to ask if delivery to " + area + " could be earlier than the usual " + zone.bf + " breakfast/lunch slot. Kindly advise.";
      earlierBtn.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);

      resultWrap.style.display = "block";
    });

    /* Preselect from shared link, e.g. delivery-timings.html?area=Dubai%20Marina */
    try {
      var wanted = new URLSearchParams(window.location.search).get("area");
      if (wanted && findZoneKey(wanted)) {
        select.value = wanted;
        select.dispatchEvent(new Event("change"));
      }
    } catch (e) {}
  }

  renderOverview("zoneOverview");
  init("deliveryZonesWidget");
})();
