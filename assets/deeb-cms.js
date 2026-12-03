/* DEEB STORE PANEL — ربط موقع قائم بلوحة التحكم
   الاستخدام داخل أي صفحة:
     <script src="assets/config.js"></script>
     <script src="assets/deeb-data.js"></script>
     <script src="assets/deeb-cms.js"></script>
   ثم:
     <h1 data-cms="hero_title">نص افتراضي</h1>          ← نص
     <img data-cms="hero_image" src="default.jpg">       ← صورة
     <a data-cms="contact_phone" data-cms-attr="href" data-cms-prefix="tel:">…</a>
     <div data-cms-list="gallery">                        ← قائمة متكررة
       <template><figure><img data-f="image"><figcaption data-f="title"></figcaption></figure></template>
     </div>
   إذا تعذّر الاتصال يبقى المحتوى الافتراضي المكتوب في الصفحة كما هو.
   Developed and provided by : Mohammad Aldeeb — ALDEEB Data Analysis */
(function () {
  'use strict';
  var D = window.DEEB; if (!D) return;
  function setEl(el, v) {
    if (v == null || v === '') return;
    var attr = el.getAttribute('data-cms-attr'), pre = el.getAttribute('data-cms-prefix') || '';
    if (attr) { el.setAttribute(attr, pre + v); return; }
    var tag = el.tagName;
    if (tag === 'IMG') el.src = v;
    else if (tag === 'A' && /^(https?:|mailto:|tel:)/.test(v)) el.href = v;
    else if (el.hasAttribute('data-cms-bg')) el.style.backgroundImage = 'url("' + String(v).replace(/"/g, '%22') + '")';
    else el.textContent = v;
  }
  async function run() {
    try {
      var hasC = document.querySelector('[data-cms]'), hasL = document.querySelector('[data-cms-list]');
      var r = await Promise.all([hasC ? D.list('content') : [], hasL ? D.list('items') : []]);
      var map = {}; r[0].forEach(function (c) { map[c.id] = c.value; });
      document.querySelectorAll('[data-cms]').forEach(function (el) { setEl(el, map[el.getAttribute('data-cms')]); });
      document.querySelectorAll('[data-cms-list]').forEach(function (box) {
        var g = box.getAttribute('data-cms-list'), tpl = box.querySelector('template');
        var items = r[1].filter(function (i) { return i.group === g && i.active !== false; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
        if (!tpl || !items.length) return;
        Array.prototype.slice.call(box.children).forEach(function (c) { if (c.tagName !== 'TEMPLATE') c.remove(); });
        items.forEach(function (it) {
          var n = tpl.content.cloneNode(true);
          n.querySelectorAll('[data-f]').forEach(function (el) { var f = el.getAttribute('data-f'); if (it[f]) setEl(el, it[f]); else if (el.hasAttribute('data-hide-empty')) el.remove(); });
          box.appendChild(n);
        });
      });
      document.dispatchEvent(new CustomEvent('deeb:cms-ready', { detail: { content: map, items: r[1] } }));
    } catch (e) { console.warn('DEEB CMS:', e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
