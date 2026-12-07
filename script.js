/* ==========================================================
   ShopFlow — Landing Page Scripts (plain JavaScript, no libraries)
   ----------------------------------------------------------
   1. CONFIG ............ contact details, WhatsApp messages, VIDEO LINKS
   2. Helpers + WhatsApp buttons
   3. Navbar + mobile drawer
   4. Scroll reveal
   5. Feature videos
   6. Live Preview (Counter Billing + Daily Report + Invoice)
   7. FAQ accordion
   ========================================================== */

/* ---------- 1. CONFIG — EDIT HERE ---------- */
const CONFIG = {
  ownerName: "Mohammed Muzammil",
  phoneDisplay: "+91 81118 58488",
  phoneDial: "+918111858488",
  email: "mhdmuz313@gmail.com",

  // WhatsApp number: country code + number, digits only (91 = India)
  whatsappNumber: "918111858488",

  // Messages that open pre-filled in WhatsApp. The key matches data-whatsapp="..." in index.html.
  messages: {
    demo:    "Hi ShopFlow team, I'd like to book a FREE DEMO for my shop.\n\nShop Name: \nOwner Name: \nShop Type (spices / kirana / dry fruits / bakery / mini mart): ",
    start:   "Hi ShopFlow team, I'd like to get started with ShopFlow: Basic Setup (₹2,499 one-time) + Maintenance (₹299/month).\n\nShop Name: \nOwner Name: \nShop Type: ",
    offer:   "Hi ShopFlow team, I'd like to claim the FULL-YEAR OFFER: Setup + 12 months for ₹5,399 (instead of ₹6,087).\n\nShop Name: \nOwner Name: \nShop Type: ",
    general: "Hi ShopFlow team, I'd like to know more about ShopFlow."
  },

  /* ===== ANNUAL OFFER — EDIT HERE =====
     setup + monthly x 12 = normal price. "price" is what the customer pays for the full year upfront.
     endsOn: optional last day of the offer, like "2026-12-31". Leave "" for no countdown. */
  offer: { setup: 2499, monthly: 299, price: 5399, endsOn: "" },

  /* ===== FEATURE VIDEOS — PASTE YOUR YOUTUBE LINKS HERE =====
     • Put the link between the quotes in  youtube: ""
     • Any YouTube link works:  https://youtu.be/abc123XYZ00
                                https://www.youtube.com/watch?v=abc123XYZ00
                                https://youtube.com/shorts/abc123XYZ00
     • Leave it empty ("") and the page shows "Video coming soon".
     • Add, remove or reorder items freely — the menu updates by itself. */
  videos: [
    { title: "Dashboard",     youtube: "https://youtu.be/DvXJzATb8mA?si=088-hPpPR8lrQFc6", desc: "See today's sales, bills and low-stock items as soon as you open ShopFlow." },
    { title: "Products",      youtube: "https://youtu.be/UvhggAhZocs?si=uf8W51BVECTPjsxy", desc: "Add products with price per kg, litre, packet or piece, and sort them into categories." },
    { title: "Inventory",     youtube: "https://youtu.be/jpRq2R5o-GY?si=HK4_EAxc75EgYQc7", desc: "Check stock for every item and add new stock when a delivery arrives." },
    { title: "New Sale",      youtube: "https://youtu.be/H_WAPAc9EaA?si=FtgruE-eE75HOQ8H", desc: "Bill a customer at the counter in seconds, then print or WhatsApp the bill." },
    { title: "Sales History", youtube: "https://youtu.be/-k8xbc9fee8?si=dDpz76BUsJ7U97c7", desc: "Find any old bill, reprint it, share it again, return an item or cancel it." },
    { title: "Reports",       youtube: "https://youtu.be/FOOa6RW9CWE?si=_LOc2TjKVF9TMnbF", desc: "Download your daily sales report as a PDF in one click." }
  ]
};

/* ---------- 2. Helpers + WhatsApp buttons ---------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const num = (n) => Number(n).toLocaleString("en-IN", { maximumFractionDigits: 3 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let toastTimer;
function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-show"), 2800);
}

function whatsappUrl(key) {
  const msg = CONFIG.messages[key] || CONFIG.messages.general;
  return "https://wa.me/" + CONFIG.whatsappNumber + "?text=" + encodeURIComponent(msg);
}

// Every [data-whatsapp="demo|start"] button opens WhatsApp with its message
$$("[data-whatsapp]").forEach((a) => { a.href = whatsappUrl(a.dataset.whatsapp); });

// Footer contact links
$$("[data-contact]").forEach((el) => {
  const type = el.dataset.contact;
  if (type === "phone")    { el.textContent = CONFIG.phoneDisplay; el.href = "tel:" + CONFIG.phoneDial; }
  if (type === "email")    { el.textContent = CONFIG.email; el.href = "mailto:" + CONFIG.email; }
  if (type === "whatsapp") { el.textContent = "Chat on WhatsApp"; el.href = whatsappUrl("general"); }
});
$$("[data-owner]").forEach((el) => { el.textContent = CONFIG.ownerName; });
$("#year").textContent = new Date().getFullYear();

// Keeps keyboard focus inside a popup/drawer while it is open
function trapFocus(container, e) {
  if (e.key !== "Tab") return;
  const f = $$('a[href], button:not([disabled]), input:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])', container)
    .filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------- 3. Navbar + mobile drawer ---------- */
(function initNav() {
  const nav = $("#nav");
  const burger = $("#burger");
  const drawer = $("#drawer");

  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setDrawer(open) {
    drawer.classList.toggle("is-open", open);
    drawer.inert = !open;                 // closed menu links can't be reached with Tab
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  setDrawer(false);
  burger.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
  drawer.addEventListener("click", (e) => { if (e.target.closest("a, button")) setDrawer(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 860) setDrawer(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) { setDrawer(false); burger.focus(); }
  });

  // Highlight the current section link in the navbar
  const links = $$(".nav__links a");
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.remove("is-active"));
          const link = map.get(en.target.id);
          if (link) link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["features", "videos", "how", "pricing", "faq"].forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }
})();

/* ---------- 4. Scroll reveal (fade-up) ---------- */
(function initReveal() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("is-visible")); return; }

  $$(".cards, .steps, .pricing, .hero__copy").forEach((group) => {
    $$(".reveal", group).forEach((el, i) => el.style.setProperty("--d", i * 90 + "ms"));
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach((el) => io.observe(el));
})();

/* ---------- 5. Feature videos ---------- */
(function initVideos() {
  const menu = $("#vidMenu"), frame = $("#vidFrame");
  if (!menu || !frame) return;
  const list = CONFIG.videos || [];

  // Turns any YouTube link into its 11-character video ID
  function youtubeId(link) {
    if (!link) return "";
    const s = String(link).trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : "";
  }

  const ICON_PLAY = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5v14l11-7L8 5z" fill="currentColor"/></svg>';
  const ICON_SOON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  menu.innerHTML = list.map((v, i) => {
    const ready = !!youtubeId(v.youtube);
    return `<button type="button" class="vids__item" role="tab" id="vid-tab-${i}" aria-controls="vidPanel"
      aria-selected="false" tabindex="-1" data-i="${i}">
      <span>${esc(v.title)}</span>
      <i class="vids__status ${ready ? "is-ready" : ""}" title="${ready ? "Video ready" : "Coming soon"}">${ready ? ICON_PLAY : ICON_SOON}</i>
    </button>`;
  }).join("");
  const tabs = $$(".vids__item", menu);

  function show(i, focus) {
    const v = list[i];
    if (!v) return;
    tabs.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tabs[i].focus();
    $("#vidPanel").setAttribute("aria-labelledby", "vid-tab-" + i);
    $("#vidTitle").textContent = v.title;
    $("#vidDesc").textContent = v.desc || "";
    $("#vidCount").textContent = `${i + 1} / ${list.length}`;

    const id = youtubeId(v.youtube);
    if (id) {
      // Light thumbnail first; the real YouTube player loads only when the visitor presses play
      frame.innerHTML = `<button type="button" class="vids__poster" aria-label="Play video: ${esc(v.title)}">
          <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" />
          <span class="vids__play" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5v14l11-7L8 5z" fill="currentColor"/></svg></span>
        </button>`;
      $(".vids__poster", frame).addEventListener("click", () => {
        frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1"
          title="${esc(v.title)} — ShopFlow video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>`;
      });
    } else {
      frame.innerHTML = `<div class="vids__soon">
          <span class="vids__soon-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><rect x="3" y="5" width="13" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 10l5-3v10l-5-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></span>
          <strong>${esc(v.title)} video coming soon</strong>
          <span>Want to see it now? We'll show you on a free demo.</span>
          <a class="btn btn--small btn--gold" href="${whatsappUrl("demo")}" target="_blank" rel="noopener">Book Free Demo</a>
        </div>`;
    }
  }

  menu.addEventListener("click", (e) => { const b = e.target.closest(".vids__item"); if (b) show(+b.dataset.i); });
  menu.addEventListener("keydown", (e) => {
    const cur = tabs.findIndex((t) => t.classList.contains("is-active"));
    const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (e.key in map) { e.preventDefault(); show((cur + map[e.key] + tabs.length) % tabs.length, true); }
    if (e.key === "Home") { e.preventDefault(); show(0, true); }
    if (e.key === "End")  { e.preventDefault(); show(tabs.length - 1, true); }
  });

  show(0);
})();

/* ---------- 6. Live Preview ---------- */
(function initPreview() {
  /* Sample products. Prices are per base unit (g, ml or packet).
     EDIT these to change what visitors can try in the demo. */
  const ITEMS = [
    { id: "pepper",   name: "Black Pepper",    kind: "weight", step: 250, price: 1,    rate: "₹1,000 / kg",  stock: 2500, low: 2000 },
    { id: "turmeric", name: "Turmeric Powder", kind: "count",  step: 1,   price: 60,   rate: "₹60 / packet", stock: 14,   low: 10 },
    { id: "oil",      name: "Sesame Oil",      kind: "volume", step: 500, price: 0.32, rate: "₹320 / litre", stock: 9000, low: 5000 }
  ];
  const START_STOCK = Object.fromEntries(ITEMS.map((i) => [i.id, i.stock]));

  // Sales already made "today" in this demo shop
  const BASE = { bills: 42, pay: { Cash: 9200, UPI: 7850, Card: 1400 } };

  const state = {
    cart: {},               // { itemId: qty in base unit }
    pay: "Cash",
    stock: { ...START_STOCK },
    history: []             // completed demo bills (for "cancel last bill")
  };

  const el = {
    items: $("#posItems"), lines: $("#posLines"), total: $("#posTotal"),
    complete: $("#completeBill"), clear: $("#clearBill"),
    payChips: $$(".chip[data-pay]")
  };

  function fmtQty(item, q) {
    if (item.kind === "weight") return q >= 1000 ? num(q / 1000) + " kg" : q + " g";
    if (item.kind === "volume") return q >= 1000 ? num(q / 1000) + " L" : q + " ml";
    return q + (q === 1 ? " packet" : " packets");
  }
  // Shows the automatic conversion (e.g. 250 g = 0.25 kg)
  function fmtConv(item, q) {
    if (item.kind === "weight") return q >= 1000 ? `${num(q / 1000)} kg = ${num(q)} g` : `${q} g = ${num(q / 1000)} kg`;
    if (item.kind === "volume") return q >= 1000 ? `${num(q / 1000)} L = ${num(q)} ml` : `${q} ml = ${num(q / 1000)} L`;
    return `${q} × ${inr(item.price)}`;
  }
  const lineTotal = (item, q) => Math.round(item.price * q * 100) / 100;
  const cartTotal = () => ITEMS.reduce((s, it) => s + lineTotal(it, state.cart[it.id] || 0), 0);
  const available = (item) => state.stock[item.id] - (state.cart[item.id] || 0);

  function renderItems() {
    el.items.innerHTML = ITEMS.map((it) => `
      <li class="pitem">
        <div>
          <div class="pitem__name">${it.name}</div>
          <div class="pitem__meta">${it.rate} · Add <b>${fmtQty(it, it.step)}</b></div>
        </div>
        <button class="add-btn" type="button" data-add="${it.id}" ${available(it) < it.step ? "disabled" : ""}>+ Add</button>
      </li>`).join("");
  }

  function renderBill() {
    const ids = ITEMS.filter((it) => state.cart[it.id]);
    if (!ids.length) {
      el.lines.innerHTML = `<li class="pos__empty">No items yet.<br>Tap <strong>+ Add</strong> to start a bill.</li>`;
    } else {
      el.lines.innerHTML = ids.map((it) => {
        const q = state.cart[it.id];
        return `
        <li class="pline">
          <div class="pline__top"><span>${it.name} — ${fmtQty(it, q)}</span><span>${inr(lineTotal(it, q))}</span></div>
          <span class="pline__conv">${fmtConv(it, q)}</span>
          <div class="pline__ctrl">
            <button class="qty-btn" type="button" data-dec="${it.id}" aria-label="Reduce ${it.name}">−</button>
            <button class="qty-btn" type="button" data-inc="${it.id}" aria-label="Increase ${it.name}" ${available(it) < it.step ? "disabled" : ""}>+</button>
            <span>${it.rate}</span>
          </div>
        </li>`;
      }).join("");
    }
    el.total.textContent = inr(cartTotal());
    el.total.classList.add("bump");
    setTimeout(() => el.total.classList.remove("bump"), 180);
    el.complete.disabled = !ids.length;
    renderItems();
  }

  function change(id, dir) {
    const item = ITEMS.find((i) => i.id === id);
    const cur = state.cart[id] || 0;
    if (dir > 0) {
      if (available(item) < item.step) { showToast("Not enough stock for " + item.name); return; }
      state.cart[id] = cur + item.step;
    } else {
      const next = cur - item.step;
      if (next <= 0) delete state.cart[id]; else state.cart[id] = next;
    }
    renderBill();
  }

  el.items.addEventListener("click", (e) => { const b = e.target.closest("[data-add]"); if (b) change(b.dataset.add, 1); });
  el.lines.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) change(inc.dataset.inc, 1);
    if (dec) change(dec.dataset.dec, -1);
  });
  el.clear.addEventListener("click", () => { state.cart = {}; renderBill(); });

  el.payChips.forEach((chip) => chip.addEventListener("click", () => {
    state.pay = chip.dataset.pay;
    el.payChips.forEach((c) => { const on = c === chip; c.classList.toggle("is-active", on); c.setAttribute("aria-checked", String(on)); });
  }));

  // Complete a bill: deducts stock and updates the report
  el.complete.addEventListener("click", () => {
    const lines = ITEMS.filter((it) => state.cart[it.id]).map((it) => ({ id: it.id, qty: state.cart[it.id] }));
    if (!lines.length) return;
    const total = cartTotal();
    lines.forEach((l) => { state.stock[l.id] -= l.qty; });
    state.history.push({ lines, total, pay: state.pay, no: BASE.bills + state.history.length + 1 });
    state.cart = {};
    renderBill();
    renderReport();
    showToast(`Bill #${String(BASE.bills + state.history.length).padStart(3, "0")} saved · ${inr(total)} via ${state.history[state.history.length - 1].pay} · stock updated`);
  });

  function renderReport() {
    const pay = { ...BASE.pay };
    state.history.forEach((b) => { pay[b.pay] += b.total; });
    const sales = pay.Cash + pay.UPI + pay.Card;
    const bills = BASE.bills + state.history.length;

    $("#reportDate").textContent = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", year: "numeric" });
    $("#repSales").textContent = inr(sales);
    $("#repBills").textContent = bills;
    $("#repAvg").textContent = inr(Math.round(sales / bills));

    const colors = { Cash: "var(--green)", UPI: "var(--gold)", Card: "#8fb7a0" };
    $("#splitBar").innerHTML = ["Cash", "UPI", "Card"].map((k) => `<i style="width:${(pay[k] / sales * 100).toFixed(2)}%"></i>`).join("");
    $("#splitLegend").innerHTML = ["Cash", "UPI", "Card"].map((k) => `<li><i style="background:${colors[k]}"></i>${k} <b>${inr(pay[k])}</b></li>`).join("");

    $("#stockList").innerHTML = ITEMS.map((it) => {
      const s = state.stock[it.id];
      const pct = Math.max(4, Math.min(100, s / START_STOCK[it.id] * 100 * 0.9));
      const isLow = s <= it.low;
      return `<li class="srow ${isLow ? "is-low" : ""}">
        <div class="srow__top"><span>${it.name}${isLow ? '<span class="badge-low">Low stock</span>' : ""}</span><span>${fmtQty(it, s)} left</span></div>
        <div class="srow__bar"><i style="width:${pct}%"></i></div>
      </li>`;
    }).join("");

    $("#cancelLast").style.opacity = state.history.length ? 1 : .45;
  }

  $("#cancelLast").addEventListener("click", () => {
    const last = state.history.pop();
    if (!last) { showToast("Complete a bill in the Counter Billing tab first."); return; }
    last.lines.forEach((l) => { state.stock[l.id] += l.qty; });  // stock is restored automatically
    renderBill();
    renderReport();
    showToast(`Bill cancelled · ${inr(last.total)} removed · stock restored`);
  });

  /* ---------- Print / Share Invoice (A4 sample) ----------
     EDIT the sample shop details shown on the demo invoice here. */
  const SHOP = { name: "Your Spice Corner", address: "12, Market Road, Your City", phone: "+91 98XXX XXXXX" };
  const LOGO_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 21c0 2 2 3 6 3s6-1 6-3.5S19 17 16 16s-6-1.5-6-4 2-3.5 6-3.5 6 1 6 3" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';
  const invModal = $("#invModal"), invPaper = $("#invPaper"), printArea = $("#printArea");
  let currentInvoice = null, invOpener = null;

  // Picks what to show: the bill being made, else the last completed bill, else a sample
  function getInvoiceData() {
    const make = (pairs) => pairs.map(([id, q]) => { const it = ITEMS.find((i) => i.id === id); return { it, q, amt: lineTotal(it, q) }; });
    const cartPairs = ITEMS.filter((it) => state.cart[it.id]).map((it) => [it.id, state.cart[it.id]]);
    if (cartPairs.length) return { no: BASE.bills + state.history.length + 1, rows: make(cartPairs), pay: state.pay, sample: false };
    const last = state.history[state.history.length - 1];
    if (last) return { no: last.no, rows: make(last.lines.map((l) => [l.id, l.qty])), pay: last.pay, sample: false };
    return { no: BASE.bills + 1, rows: make([["pepper", 250], ["turmeric", 1]]), pay: "Cash", sample: true };
  }
  const invTotal = (d) => d.rows.reduce((s, r) => s + r.amt, 0);
  const billNo = (d) => "#" + String(d.no).padStart(3, "0");
  const stamp = () => new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) + ", " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  function invoiceHtml(d) {
    const rows = d.rows.map((r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${r.it.name}</td>
        <td>${fmtQty(r.it, r.q)}<small>${fmtConv(r.it, r.q)}</small></td>
        <td class="col-rate">${r.it.rate}</td>
        <td class="r">${inr(r.amt)}</td>
      </tr>`).join("");
    return `
    <div class="invoice">
      <div class="invoice__head">
        <div class="invoice__brand">
          <span class="invoice__logo">${LOGO_SVG}</span>
          <div><strong>${SHOP.name}</strong><small>${SHOP.address}<br>Ph: ${SHOP.phone}</small></div>
        </div>
        <div class="invoice__meta">
          <b>INVOICE</b><span>No. ${billNo(d)}</span><span>${stamp()}</span>
          ${d.sample ? '<span class="invoice__sample">Sample</span>' : ""}
        </div>
      </div>
      <div class="invoice__to">Billed to: <b>Walk-in Customer</b></div>
      <table class="invoice__table">
        <thead><tr><th>#</th><th>Item</th><th>Qty</th><th class="col-rate">Rate</th><th class="r">Amount</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="invoice__totals">
        <div><span>Subtotal</span><span>${inr(invTotal(d))}</span></div>
        <div><span>Paid by</span><span>${d.pay}</span></div>
        <div class="grand"><span>Total</span><span>${inr(invTotal(d))}</span></div>
      </div>
      <div class="invoice__foot">Thank you for shopping with us! · Generated with ShopFlow</div>
    </div>`;
  }

  // Short text version of the bill that is sent on WhatsApp
  function invoiceText(d) {
    const lines = d.rows.map((r) => `• ${r.it.name} — ${fmtQty(r.it, r.q)} = ${inr(r.amt)}`).join("\n");
    return `*${SHOP.name}* — Invoice ${billNo(d)}\n${stamp()}\n\n${lines}\n\n*Total: ${inr(invTotal(d))}* (${d.pay})\nThank you for shopping with us! 🙏`;
  }

  function openInvoice() {
    invOpener = document.activeElement;
    currentInvoice = getInvoiceData();
    const html = invoiceHtml(currentInvoice);
    invPaper.innerHTML = html;
    printArea.innerHTML = html;
    invModal.hidden = false;
    document.body.classList.add("no-scroll");
    $(".inv-modal__body", invModal).scrollTop = 0;
    $("#invClose").focus();
  }
  function closeInvoice() {
    invModal.hidden = true;
    document.body.classList.remove("no-scroll");
    if (invOpener) invOpener.focus();
  }
  function printInvoice() {
    document.body.classList.add("is-printing-invoice");
    window.print();
  }
  window.addEventListener("afterprint", () => document.body.classList.remove("is-printing-invoice"));

  $("#openInvoice").addEventListener("click", openInvoice);
  $("#invClose").addEventListener("click", closeInvoice);
  $("#invBackdrop").addEventListener("click", closeInvoice);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !invModal.hidden) closeInvoice(); });
  $("#invDialog").addEventListener("keydown", (e) => trapFocus($("#invDialog"), e));
  $("#invPrint").addEventListener("click", printInvoice);
  $("#invPdf").addEventListener("click", () => {
    showToast("In the print window, choose “Save as PDF”.");
    setTimeout(printInvoice, 500);
  });
  $("#invWaForm").addEventListener("submit", (e) => {
    e.preventDefault();
    let digits = $("#invPhone").value.replace(/\D/g, "");
    if (digits.length === 10) digits = "91" + digits;
    else if (!(digits.length === 12 && digits.startsWith("91"))) { showToast("Please enter a valid 10-digit WhatsApp number."); return; }
    window.open("https://wa.me/" + digits + "?text=" + encodeURIComponent(invoiceText(currentInvoice)), "_blank", "noopener");
  });

  $("#downloadPdf").addEventListener("click", () => {
    showToast("In your ShopFlow, this downloads your itemized daily PDF report.");
  });

  // Tabs
  const tabs = $$(".tab");
  function selectTab(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    if (tab.id === "tab-report") renderReport();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        next.focus(); selectTab(next);
      }
    });
  });

  renderBill();
  renderReport();
})();

/* ---------- 7. FAQ accordion ---------- */
(function initFaq() {
  const items = $$(".faq__item");
  items.forEach((item) => {
    const btn = $(".faq__q", item);
    btn.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      // Only one answer open at a time (remove this line to allow many open)
      items.forEach((o) => { o.classList.remove("is-open"); $(".faq__q", o).setAttribute("aria-expanded", "false"); });
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
})();

/* ---------- 8. Annual offer (fills prices, optional countdown) ---------- */
(function initOffer() {
  const o = CONFIG.offer;
  if (!o) return;
  const was = o.setup + o.monthly * 12;
  const vals = { price: inr(o.price), was: inr(was), save: inr(was - o.price) };
  $$("[data-offer]").forEach((el) => { el.textContent = vals[el.dataset.offer]; });

  const box = $("#offerCountdown");
  if (!box || !o.endsOn) return;
  const end = new Date(o.endsOn + "T23:59:59").getTime();
  if (isNaN(end)) return;
  function tick() {
    const ms = end - Date.now();
    if (ms <= 0) { $("#offer").hidden = true; $$(".hero__offer").forEach((a) => (a.hidden = true)); return; }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    box.hidden = false;
    box.textContent = `Offer ends in ${d}d ${h}h ${m}m`;
  }
  tick();
  setInterval(tick, 60000);
})();