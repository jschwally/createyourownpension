// Shared site behavior

// Highlight the current page in the nav based on the current URL.
document.addEventListener("DOMContentLoaded", function () {
  var path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach(function (link) {
    if (link.getAttribute("href") === path) {
      link.setAttribute("aria-current", "page");
    }
  });
});

// Mobile hamburger menu toggle (860px breakpoint, see css/style.css).
document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
});

// Lead-capture form gate: hides the tool markup until the embedded Google Form
// is submitted or the visitor clicks the "I already submitted" fallback link.
// True cross-origin polling of the iframe's contents isn't possible (Google
// Forms doesn't allow it), so submission is inferred from the iframe firing a
// second "load" event -- the first load is the form itself, the second is the
// in-iframe navigation to the "response recorded" page after submit. This is
// a heuristic, not a certainty, which is why the manual link exists as a
// guaranteed fallback. Used on retirement-paycheck-estimator.html and
// sor-tool.html; a no-op on any page missing these elements.
document.addEventListener("DOMContentLoaded", function () {
  var gateSection = document.getElementById("gateSection");
  var toolContent = document.getElementById("gateToolContent");
  var iframe = document.getElementById("gateFormFrame");
  var manualLink = document.getElementById("gateManualUnlock");

  if (!gateSection || !toolContent || !iframe) {
    return;
  }

  var storageKey = "cyopGateUnlocked:" + window.location.pathname;

  function unlockGate() {
    localStorage.setItem(storageKey, "1");
    gateSection.style.display = "none";
    toolContent.style.display = "";
  }

  if (localStorage.getItem(storageKey) === "1") {
    unlockGate();
    return;
  }

  var loadCount = 0;
  iframe.addEventListener("load", function () {
    loadCount++;
    if (loadCount > 1) {
      unlockGate();
    }
  });

  if (manualLink) {
    manualLink.addEventListener("click", function (e) {
      e.preventDefault();
      unlockGate();
    });
  }
});

// Retirement Paycheck Planner logic, used on calculator.html.
var glwbRates = {
  40: { S: 0.0445, J: 0.0395 }, 41: { S: 0.0455, J: 0.0405 }, 42: { S: 0.0465, J: 0.0415 },
  43: { S: 0.0475, J: 0.0425 }, 44: { S: 0.0485, J: 0.0435 }, 45: { S: 0.0495, J: 0.0445 },
  46: { S: 0.0505, J: 0.0455 }, 47: { S: 0.0515, J: 0.0465 }, 48: { S: 0.0525, J: 0.0475 },
  49: { S: 0.0535, J: 0.0485 }, 50: { S: 0.0545, J: 0.0495 }, 51: { S: 0.0555, J: 0.0505 },
  52: { S: 0.0565, J: 0.0515 }, 53: { S: 0.0575, J: 0.0525 }, 54: { S: 0.0585, J: 0.0535 },
  55: { S: 0.0595, J: 0.0545 }, 56: { S: 0.0605, J: 0.0555 }, 57: { S: 0.0615, J: 0.0565 },
  58: { S: 0.0625, J: 0.0575 }, 59: { S: 0.0635, J: 0.0585 }, 60: { S: 0.0645, J: 0.0595 },
  61: { S: 0.0655, J: 0.0605 }, 62: { S: 0.0665, J: 0.0615 }, 63: { S: 0.0675, J: 0.0625 },
  64: { S: 0.0685, J: 0.0635 }, 65: { S: 0.0695, J: 0.0645 }, 66: { S: 0.0705, J: 0.0655 },
  67: { S: 0.0715, J: 0.0665 }, 68: { S: 0.0725, J: 0.0675 }, 69: { S: 0.0735, J: 0.0685 },
  70: { S: 0.0745, J: 0.0695 }, 71: { S: 0.0755, J: 0.0705 }, 72: { S: 0.0765, J: 0.0715 },
  73: { S: 0.0775, J: 0.0725 }, 74: { S: 0.0785, J: 0.0735 }, 75: { S: 0.0795, J: 0.0745 },
  76: { S: 0.0805, J: 0.0755 }, 77: { S: 0.0815, J: 0.0765 }, 78: { S: 0.0825, J: 0.0775 },
  79: { S: 0.0835, J: 0.0785 }, 80: { S: 0.0845, J: 0.0795 }
};

var fmt = function (v) { return "$" + Math.round(Math.abs(v)).toLocaleString(); };
var getVal = function (id) { return parseFloat(document.getElementById(id).value) || 0; };

var monthlyGap = 0;

function cyopGetSessionId() {
  var sid = localStorage.getItem('cyop_session_id');
  if (!sid) {
    sid = 'sid_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('cyop_session_id', sid);
  }
  return sid;
}

function submitCalcData() {
  var form = document.getElementById('cyop-calc-data-form');
  if (!form) return;
  var housing = getVal("mortgage") + getVal("proptax") + getVal("homeins") + getVal("utilities") + getVal("homemaint") + getVal("housingother");
  var transport = getVal("autoloan") + getVal("autoins") + getVal("gasmaint") + getVal("transportother");
  var health = getVal("healthins") + getVal("medical") + getVal("dental") + getVal("vision") + getVal("healthother");
  var food = getVal("food") + getVal("diningout");
  var otherExp = getVal("taxes") + getVal("otherdebt") + getVal("other");
  var expenses = housing + transport + health + food + otherExp;
  var income = getVal("ss1") + getVal("ss2") + getVal("pen1") + getVal("pen2") + getVal("otherinc");
  var gap = income - expenses;
  document.getElementById('cyop-f-mortgage').value = getVal("mortgage");
  document.getElementById('cyop-f-proptax').value = getVal("proptax");
  document.getElementById('cyop-f-homeins').value = getVal("homeins");
  document.getElementById('cyop-f-utilities').value = getVal("utilities");
  document.getElementById('cyop-f-homemaint').value = getVal("homemaint");
  document.getElementById('cyop-f-autoloan').value = getVal("autoloan");
  document.getElementById('cyop-f-autoins').value = getVal("autoins");
  document.getElementById('cyop-f-gasmaint').value = getVal("gasmaint");
  document.getElementById('cyop-f-healthins').value = getVal("healthins");
  document.getElementById('cyop-f-medical').value = getVal("medical");
  document.getElementById('cyop-f-dental').value = getVal("dental");
  document.getElementById('cyop-f-vision').value = getVal("vision");
  document.getElementById('cyop-f-food').value = getVal("food");
  document.getElementById('cyop-f-taxes').value = getVal("taxes");
  document.getElementById('cyop-f-otherdebt').value = getVal("otherdebt");
  document.getElementById('cyop-f-other').value = getVal("other");
  document.getElementById('cyop-f-ss1').value = getVal("ss1");
  document.getElementById('cyop-f-ss2').value = getVal("ss2");
  document.getElementById('cyop-f-pen1').value = getVal("pen1");
  document.getElementById('cyop-f-pen2').value = getVal("pen2");
  document.getElementById('cyop-f-otherinc').value = getVal("otherinc");
  document.getElementById('cyop-f-housingother').value = getVal("housingother");
  document.getElementById('cyop-f-transportother').value = getVal("transportother");
  document.getElementById('cyop-f-healthother').value = getVal("healthother");
  document.getElementById('cyop-f-diningout').value = getVal("diningout");
  document.getElementById('cyop-f-sessionid').value = cyopGetSessionId();
  document.getElementById('cyop-f-gap').value = Math.round(gap);
  document.getElementById('cyop-f-totalexpenses').value = Math.round(expenses);
  document.getElementById('cyop-f-totalincome').value = Math.round(income);
  var versionField = document.getElementById('cyop-f-version');
  if (versionField) versionField.value = 'Detailed';
  form.submit();
}

// Estimator handoff: gap and session ID go to retirement-paycheck-estimator.html
// through sessionStorage (this tab only), never the URL, so they don't reach
// Meta's PageView, browser history or server logs. The estimator reads this
// same key; keep the two in sync.
var CYOP_HANDOFF_KEY = 'cyop_estimator_handoff';

document.addEventListener('click', function (e) {
  var link = e.target.closest ? e.target.closest('.cyop-estimator-link') : null;
  if (link) {
    e.preventDefault();
    var destination = link.getAttribute('href');
    try {
      sessionStorage.setItem(CYOP_HANDOFF_KEY, JSON.stringify({
        gap: Math.round(Math.abs(monthlyGap)),
        sid: cyopGetSessionId(),
        t: Date.now()
      }));
    } catch (err) {
      // Storage unavailable: continue without prefill.
    }
    submitCalcData();
    setTimeout(function () {
      window.location.href = destination;
    }, 250);
  }
});

// Meta Pixel events. Send the event name only -- never parameters or
// user-entered values. Skipped quietly if the pixel was blocked.
function cyopTrack(method, eventName) {
  if (typeof fbq === "function") {
    fbq(method, eventName);
  }
}

// "schedule.html", "/schedule" or "/schedule/", depending on the host.
function cyopIsSchedulePage(pathname) {
  return pathname.replace(/\/+$/, "").split("/").pop().replace(/\.html$/, "") === "schedule";
}

// ScheduleClick (custom event): one shared handler for every link to the
// booking page, whatever its label, so new CTAs are covered automatically.
// It records a click toward the booking page, not a booking; the standard
// "Schedule" event is reserved for confirmed bookings. Not fired from the
// booking page itself (its own nav/footer self-links).
document.addEventListener("click", function (e) {
  var link = e.target.closest ? e.target.closest("a[href]") : null;
  if (!link || link.origin !== window.location.origin) return;
  if (!cyopIsSchedulePage(link.pathname)) return;
  if (cyopIsSchedulePage(window.location.pathname)) return;
  cyopTrack("trackCustom", "ScheduleClick");
});

// Calculator started (ViewContent): once per page load, the first time any
// calculator field calls calcGap(). Fires before the gap event below.
var cyopCalcStartedTracked = false;
function cyopTrackCalcStarted() {
  if (cyopCalcStartedTracked) return;
  cyopCalcStartedTracked = true;
  cyopTrack("track", "ViewContent");
}

// Gap calculated (Search): once per page load, the first time calcGap()
// shows the gap or surplus message.
var cyopGapTracked = false;
function cyopTrackGapCalculated() {
  if (cyopGapTracked) return;
  cyopGapTracked = true;
  cyopTrack("track", "Search");
}

function calcGap() {
  cyopTrackCalcStarted();
  var housing = getVal("mortgage") + getVal("proptax") + getVal("homeins") + getVal("utilities") + getVal("homemaint") + getVal("housingother");
  var transport = getVal("autoloan") + getVal("autoins") + getVal("gasmaint") + getVal("transportother");
  var health = getVal("healthins") + getVal("medical") + getVal("dental") + getVal("vision") + getVal("healthother");
  var food = getVal("food") + getVal("diningout");
  var otherExp = getVal("taxes") + getVal("otherdebt") + getVal("other");

  document.getElementById("cat-housing-total").textContent = fmt(housing);
  document.getElementById("cat-transport-total").textContent = fmt(transport);
  document.getElementById("cat-health-total").textContent = fmt(health);
  document.getElementById("cat-food-total").textContent = fmt(food);
  document.getElementById("cat-other-total").textContent = fmt(otherExp);

  var expenses = housing + transport + health + food + otherExp;
  var income = getVal("ss1") + getVal("ss2") + getVal("pen1") + getVal("pen2") + getVal("otherinc");
  var gap = income - expenses;
  monthlyGap = gap;

  document.getElementById("r-expenses").textContent = fmt(expenses);
  document.getElementById("r-income").textContent = fmt(income);

  var gapCard = document.getElementById("r-gap-card");
  var gapEl = document.getElementById("r-gap");
  var gapLabel = document.getElementById("r-gap-label");
  var statusEl = document.getElementById("gap-status");
  var annualLine = document.getElementById("annual-gap-line");

  if (expenses === 0 && income === 0) {
    gapEl.textContent = "$0";
    gapLabel.textContent = "Monthly Income Gap";
    gapCard.className = "result-card neutral-fill";
    statusEl.style.display = "none";
    annualLine.textContent = "";
    return;
  }

  if (gap < 0) {
    gapCard.className = "result-card red-fill";
    gapLabel.textContent = "Monthly Income Gap";
    gapEl.textContent = fmt(gap);
    statusEl.innerHTML = '<div class="status-msg gap-msg">You have a monthly income gap of <span id=\'gap-amount\'>' + fmt(gap) + "</span>. That is what we are solving for. <a href='retirement-paycheck-estimator.html' class='cyop-estimator-link' style='color:#C9A227;font-weight:600;text-decoration:underline;'>Use the free Retirement Paycheck Estimator</a> to explore how a Pension Strategy could close it.<p class='cta-disclosure'>If you continue, the amounts you enter are saved and may be linked to the contact information you provide on the next page. See our <a href='legal.html#privacy'>Privacy Policy</a>.</p></div>";
    statusEl.style.display = "block";
    cyopTrackGapCalculated();
    annualLine.textContent = "Annual income gap: " + fmt(gap * 12);
  } else {
    gapCard.className = "result-card green-fill";
    gapLabel.textContent = "Monthly Surplus";
    gapEl.textContent = fmt(gap);
    statusEl.innerHTML = '<div class="status-msg">Your guaranteed income covers your essential expenses with a monthly surplus of ' + fmt(gap) + ".</div>";
    statusEl.style.display = "block";
    cyopTrackGapCalculated();
    annualLine.textContent = "Annual surplus: " + fmt(gap * 12);
  }
}

function updateManualGap(){
  const val = parseFloat(document.getElementById('manualGap')?.value) || 0;
  monthlyGap = -val;
  calcPension();
}

// Pension projection (retirement-paycheck-estimator.html). Does nothing on
// pages without its fields.
function calcPension() {
  if (!document.getElementById("currage") || !document.getElementById("startage") ||
      !document.getElementById("payouttype") || !document.getElementById("premium")) {
    return;
  }
  var currage = parseInt(document.getElementById("currage").value, 10) || 0;
  var startage = parseInt(document.getElementById("startage").value, 10) || 0;
  var payouttype = document.getElementById("payouttype").value;
  var premium = parseFloat(document.getElementById("premium").value) || 0;
  var wrap = document.getElementById("pension-results-wrap");
  var remainingGrid = document.getElementById("remaining-grid");
  var statusMsg = document.getElementById("pension-status-msg");
  var reqBox = document.getElementById("required-premium-box");

  if (!currage || !startage || !payouttype || !premium || startage <= currage || !glwbRates[startage]) {
    wrap.style.display = "none";
    return;
  }

  var rate = glwbRates[startage][payouttype];
  var deferral = startage - currage;
  var rollupFactor = Math.pow(1.08, deferral);
  var benefitBase = premium * rollupFactor;
  var annualIncome = benefitBase * rate;
  var monthlyIncome = annualIncome / 12;

  document.getElementById("p-premium").textContent = fmt(premium);
  document.getElementById("p-startage").textContent = startage;
  document.getElementById("p-deferral").textContent = deferral + (deferral === 1 ? " year" : " years");
  document.getElementById("p-monthly").textContent = fmt(monthlyIncome);
  document.getElementById("p-annual").textContent = fmt(annualIncome);
  wrap.style.display = "block";

  if (monthlyGap < 0) {
    var remaining = monthlyGap + monthlyIncome;
    var remainCard = document.getElementById("r-remaining-card");
    var remainLabel = document.getElementById("r-remaining-label");
    var remainValue = document.getElementById("r-remaining-value");

    document.getElementById("r-annuity-monthly").textContent = fmt(monthlyIncome);

    if (remaining >= 0) {
      remainCard.className = "result-card green-fill";
      remainLabel.textContent = "Above Your Goal";
      remainValue.textContent = fmt(remaining);
      statusMsg.className = "status-msg";
      statusMsg.textContent = "This premium amount could generate enough income to reach your monthly goal for life.";
      reqBox.style.display = "none";
    } else {
      remainCard.className = "result-card red-fill";
      remainLabel.textContent = "Still Needed to Reach Your Goal";
      remainValue.textContent = fmt(remaining);
      var annualGapNeeded = Math.abs(monthlyGap) * 12;
      var requiredPremium = annualGapNeeded / (rollupFactor * rate);
      document.getElementById("required-premium-amount").textContent = fmt(requiredPremium);
      reqBox.style.display = "flex";
      statusMsg.className = "status-msg gap-msg";
      statusMsg.textContent = "A larger premium or a later income start age may help you reach your goal. Your Income Analysis is a good place to explore your options.";
    }
    remainingGrid.style.display = "grid";
    statusMsg.style.display = "block";
  } else {
    remainingGrid.style.display = "none";
    reqBox.style.display = "none";
    statusMsg.className = "status-msg";
    statusMsg.textContent = "Based on your inputs, this premium generates " + fmt(monthlyIncome) + " per month in guaranteed lifetime income.";
    statusMsg.style.display = "block";
  }
}

/* Hero video: click-to-load Bunny player.
   The thumbnail shows until clicked; then the player loads and starts. */
document.addEventListener("DOMContentLoaded", function () {
  var btn = document.querySelector(".hero-video");
  if (!btn) return;
  btn.addEventListener("click", function () {
    var src = btn.getAttribute("data-video-src");
    if (!src) return;
    var frame = document.createElement("div");
    frame.className = "hero-video is-playing";
    var iframe = document.createElement("iframe");
    iframe.src = src + "?autoplay=true&preload=true&responsive=true&playsinline=true&captions=en";
    iframe.title = "Why Create Your Own Pension?";
    iframe.allow = "accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    frame.appendChild(iframe);
    btn.replaceWith(frame);
  });
});
