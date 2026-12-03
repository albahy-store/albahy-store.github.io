/* DEEB STORE PANEL — طبقة البيانات المشتركة (Firebase أو وضع العرض التجريبي)
   Developed and provided by : Mohammad Aldeeb — ALDEEB Data Analysis */
(function () {
  'use strict';
  var cfg = window.DEEB_CONFIG || {};
  var FB = cfg.firebase || {};
  var MODE = (FB.apiKey && FB.projectId) ? 'firebase' : 'demo';
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var fs = null, auth = null, readyP = null;

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res;
      s.onerror = function () { rej(new Error('تعذّر تحميل مكتبة Firebase، تحقّق من الاتصال بالإنترنت.')); };
      document.head.appendChild(s);
    });
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------------- وضع العرض التجريبي ---------------- */
  var LS_KEY = 'deeb_panel_demo_v1', mem = null;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function save() { lsSet(LS_KEY, JSON.stringify(mem)); }
  function seed() {
    var t = Date.now(), d = 864e5;
    var cats = { c1: { name: 'إلكترونيات', order: 1 }, c2: { name: 'أدوات منزلية', order: 2 }, c3: { name: 'إكسسوارات', order: 3 } };
    var P = [
      ['سماعة لاسلكية بلوتوث', 'c1', 850, 1000, 14, true], ['شاحن سريع 25 وات', 'c1', 320, 0, 40, false],
      ['ساعة ذكية رياضية', 'c1', 1450, 0, 3, true], ['خلاط كهربائي 600 وات', 'c2', 1250, 1400, 9, true],
      ['مكواة بخار', 'c2', 980, 0, 0, false], ['طقم أواني ستانلس 7 قطع', 'c2', 2350, 0, 6, false],
      ['حافظة هاتف جلد', 'c3', 150, 0, 60, false], ['حامل هاتف للسيارة', 'c3', 210, 0, 25, false]
    ];
    var products = {};
    P.forEach(function (p, i) {
      products['p' + (i + 1)] = { name: p[0], category: p[1], price: p[2], oldPrice: p[3], stock: p[4], featured: p[5],
        active: true, description: 'وصف مختصر للمنتج يوضّح أهم مزاياه.', image: '', brand: '', code: 'SKU-' + (101 + i), order: i + 1, createdAt: t - i * d };
    });
    var today = new Date(), end = new Date(t + 10 * d);
    var orders = {};
    [['أحمد محمود', 'new', [['p1', 2]]], ['منى علي', 'preparing', [['p4', 1], ['p7', 2]]], ['كريم حسن', 'done', [['p3', 1]]], ['سارة إبراهيم', 'done', [['p6', 1]]]]
      .forEach(function (o, i) {
        var items = o[2].map(function (x) { var pp = products[x[0]]; return { id: x[0], name: pp.name, price: pp.price, qty: x[1] }; });
        var sub = items.reduce(function (s, x) { return s + x.price * x.qty; }, 0);
        orders['o' + (i + 1)] = { code: 'ORD-' + (1041 + i), status: o[1], items: items, subtotal: sub, delivery: 50, total: sub + 50,
          customer: { name: o[0], phone: '0100000000' + i, address: 'الإسكندرية' }, note: '', createdAt: t - i * 5 * 36e5 };
      });
    mem = {
      products: products, categories: cats,
      offers: { f1: { title: 'خصم 10% على الأدوات المنزلية', type: 'percent', value: 10, scope: 'category', target: 'c2',
        start: today.toLocaleDateString('en-CA'), end: end.toLocaleDateString('en-CA'), active: true, banner: true, createdAt: t } },
      orders: orders,
      zones: { z1: { name: 'وسط الإسكندرية', fee: 50, order: 1 }, z2: { name: 'شرق الإسكندرية', fee: 60, order: 2 }, z3: { name: 'العجمي', fee: 80, order: 3 } },
      content: {}, items: {
        i1: { group: 'services', title: 'توصيل سريع', text: 'نوصّل طلبك خلال 48 ساعة.', image: '', order: 1 },
        i2: { group: 'services', title: 'ضمان معتمد', text: 'جميع المنتجات بضمان الوكيل.', image: '', order: 2 }
      },
      settings: { store: { name: (cfg.brand || {}).name || 'متجر النموذج', slogan: (cfg.brand || {}).slogan || '', color: (cfg.brand || {}).color || '#1f6feb',
        currency: (cfg.brand || {}).currency || 'ج.م', whatsapp: '201000000000', phone: '', address: 'الإسكندرية', announcement: 'توصيل مجاني للطلبات فوق 3,000 ج.م',
        freeShipping: 3000, deliveryFee: 50, vodafoneCash: '', instapay: '', facebook: '', instagram: '', logo: '' } }
    };
    save();
  }
  function demoInit() {
    var t = lsGet(LS_KEY);
    try { mem = t ? JSON.parse(t) : null; } catch (e) { mem = null; }
    if (!mem) seed();
  }
  function col(c) { if (!mem[c]) mem[c] = {}; return mem[c]; }

  /* ---------------- التهيئة ---------------- */
  function init() {
    if (readyP) return readyP;
    readyP = (async function () {
      if (MODE === 'demo') { demoInit(); return; }
      await loadScript(SDK + 'firebase-app-compat.js');
      await loadScript(SDK + 'firebase-auth-compat.js');
      await loadScript(SDK + 'firebase-firestore-compat.js');
      if (!firebase.apps.length) firebase.initializeApp(FB);
      fs = firebase.firestore(); auth = firebase.auth();
    })();
    return readyP;
  }

  /* ---------------- عمليات البيانات ---------------- */
  async function list(c, opt) {
    await init(); opt = opt || {};
    var arr;
    if (MODE === 'demo') {
      arr = Object.keys(col(c)).map(function (id) { return Object.assign({ id: id }, clone(mem[c][id])); });
    } else {
      var q = fs.collection(c);
      if (opt.orderBy) q = q.orderBy(opt.orderBy, opt.dir || 'asc');
      if (opt.limit) q = q.limit(opt.limit);
      var snap = await q.get();
      arr = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
    }
    if (opt.orderBy && MODE === 'demo') {
      var k = opt.orderBy, dir = opt.dir === 'desc' ? -1 : 1;
      arr.sort(function (a, b) { return ((a[k] || 0) > (b[k] || 0) ? 1 : (a[k] || 0) < (b[k] || 0) ? -1 : 0) * dir; });
      if (opt.limit) arr = arr.slice(0, opt.limit);
    }
    return arr;
  }
  async function get(c, id) {
    await init();
    if (MODE === 'demo') { var v = col(c)[id]; return v ? Object.assign({ id: id }, clone(v)) : null; }
    var d = await fs.collection(c).doc(id).get();
    return d.exists ? Object.assign({ id: d.id }, d.data()) : null;
  }
  async function add(c, data) {
    await init();
    if (MODE === 'demo') { var id = uid(); col(c)[id] = clone(data); save(); return id; }
    var ref = await fs.collection(c).add(data); return ref.id;
  }
  async function set(c, id, data, merge) {
    await init();
    if (MODE === 'demo') { col(c)[id] = merge ? Object.assign(col(c)[id] || {}, clone(data)) : clone(data); save(); return; }
    await fs.collection(c).doc(id).set(data, { merge: !!merge });
  }
  async function update(c, id, data) {
    await init();
    if (MODE === 'demo') { col(c)[id] = Object.assign(col(c)[id] || {}, clone(data)); save(); return; }
    await fs.collection(c).doc(id).update(data);
  }
  async function remove(c, id) {
    await init();
    if (MODE === 'demo') { delete col(c)[id]; save(); return; }
    await fs.collection(c).doc(id).delete();
  }
  /* كتابة مجموعة كبيرة على دفعات (للتعديل الجماعي والاستيراد) */
  async function bulk(c, rows, onProgress) {
    await init();
    if (MODE === 'demo') { rows.forEach(function (r) { col(c)[r.id] = Object.assign(r.merge ? (col(c)[r.id] || {}) : {}, clone(r.data)); }); save(); return; }
    for (var i = 0; i < rows.length; i += 400) {
      var b = fs.batch();
      rows.slice(i, i + 400).forEach(function (r) { b.set(fs.collection(c).doc(String(r.id)), r.data, { merge: !!r.merge }); });
      await b.commit();
      if (onProgress) onProgress(Math.min(rows.length, i + 400), rows.length);
    }
  }
  async function getSettings() {
    var s = await get('settings', 'store');
    var b = cfg.brand || {};
    return Object.assign({ name: b.name || '', slogan: b.slogan || '', color: b.color || '#1f6feb', currency: b.currency || 'ج.م', logo: b.logo || '' }, s || {});
  }

  /* ---------------- تسجيل الدخول ---------------- */
  var authCbs = [], demoUser = null;
  var Auth = {
    onChange: function (cb) {
      init().then(function () {
        if (MODE === 'demo') {
          try { demoUser = sessionStorage.getItem('deeb_demo_user') ? { email: 'demo@deeb.panel', demo: true } : null; } catch (e) { }
          authCbs.push(cb); cb(demoUser);
        } else { auth.onAuthStateChanged(cb); }
      });
    },
    login: async function (email, pass) {
      await init();
      if (MODE === 'demo') {
        demoUser = { email: 'demo@deeb.panel', demo: true };
        try { sessionStorage.setItem('deeb_demo_user', '1'); } catch (e) { }
        authCbs.forEach(function (f) { f(demoUser); }); return;
      }
      await auth.signInWithEmailAndPassword(email, pass);
    },
    logout: async function () {
      await init();
      if (MODE === 'demo') { demoUser = null; try { sessionStorage.removeItem('deeb_demo_user'); } catch (e) { } authCbs.forEach(function (f) { f(null); }); return; }
      await auth.signOut();
    },
    resetPassword: async function (email) { await init(); if (MODE !== 'demo') await auth.sendPasswordResetEmail(email); },
    user: function () { return MODE === 'demo' ? demoUser : (auth && auth.currentUser); }
  };

  /* ---------------- أدوات مساعدة ---------------- */
  function today() { return new Date().toLocaleDateString('en-CA'); }
  function offerApplies(o, p, d) {
    if (!o || o.active === false) return false;
    if (o.start && d < o.start) return false;
    if (o.end && d > o.end) return false;
    if (o.scope === 'all') return true;
    if (o.scope === 'category') return o.target === p.category;
    if (o.scope === 'product') return o.target === p.id;
    return false;
  }
  function priceOf(p, offers) {
    var base = Number(p.price) || 0, best = base, used = null, d = today();
    (offers || []).forEach(function (o) {
      if (!offerApplies(o, p, d)) return;
      var v = o.type === 'fixed' ? base - Number(o.value || 0) : base * (1 - Number(o.value || 0) / 100);
      v = Math.max(0, Math.round(v));
      if (v < best) { best = v; used = o; }
    });
    var old = used ? base : (Number(p.oldPrice) > base ? Number(p.oldPrice) : null);
    return { final: best, original: old, offer: used };
  }
  function money(v, cur) {
    return Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ' + (cur || 'ج.م');
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function placeholder(name, color) {
    var ch = String(name || '؟').trim().charAt(0) || '؟';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="' + (color || '#1f6feb') + '" opacity=".12"/>' +
      '<text x="150" y="185" font-size="130" text-anchor="middle" font-family="Tahoma,Arial" fill="' + (color || '#1f6feb') + '">' + esc(ch) + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function compressImage(file, max, q) {
    max = max || 700; q = q || 0.72;
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onerror = function () { rej(new Error('تعذّرت قراءة الصورة.')); };
      r.onload = function () {
        var img = new Image();
        img.onerror = function () { rej(new Error('صيغة الصورة غير مدعومة.')); };
        img.onload = function () {
          var sc = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          var out = c.toDataURL('image/webp', q);
          if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', q);
          res(out);
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  var STATUS = { new: 'جديد', preparing: 'قيد التجهيز', shipped: 'تم الشحن', done: 'مكتمل', cancelled: 'ملغي' };

  window.DEEB = {
    mode: MODE, config: cfg, init: init,
    list: list, get: get, add: add, set: set, update: update, remove: remove, bulk: bulk, getSettings: getSettings,
    auth: Auth, priceOf: priceOf, offerApplies: offerApplies, money: money, esc: esc, placeholder: placeholder,
    compressImage: compressImage, today: today, uid: uid, STATUS: STATUS,
    resetDemo: function () { if (MODE === 'demo') { seed(); } }
  };
})();
