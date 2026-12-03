/* DEEB STORE PANEL — منطق لوحة التحكم
   Developed and provided by : Mohammad Aldeeb — ALDEEB Data Analysis */
(function () {
  'use strict';
  var D = window.DEEB, cfg = D.config, esc = D.esc;
  var $ = function (id) { return document.getElementById(id); };
  var S = {}, CATS = [], OFFERS = [], cur = 'dashboard';
  var MODS = {
    dashboard: { t: 'الرئيسية', i: '📊' }, products: { t: 'المنتجات', i: '📦' }, categories: { t: 'الأقسام', i: '🗂️' },
    offers: { t: 'العروض والخصومات', i: '🏷️' }, orders: { t: 'الطلبات', i: '🧾' }, zones: { t: 'مناطق التوصيل', i: '🚚' },
    content: { t: 'نصوص الموقع', i: '✏️' }, lists: { t: 'المعرض والقوائم', i: '🖼️' }, settings: { t: 'الإعدادات', i: '⚙️' }, backup: { t: 'النسخ الاحتياطي', i: '💾' }
  };
  var enabled = (cfg.modules || Object.keys(MODS)).filter(function (m) { return MODS[m]; });

  /* ---------- أدوات الواجهة ---------- */
  function toast(t, err) { var e = $('toast'); e.textContent = t; e.className = 'toast on' + (err ? ' err' : ''); clearTimeout(e._t); e._t = setTimeout(function () { e.className = 'toast'; }, 2800); }
  function fail(e) { console.error(e); var m = (e && e.code === 'permission-denied') ? 'ليست لديك صلاحية لهذا الإجراء.' : (e && e.message) || 'حدث خطأ غير متوقع.'; toast(m, true); }
  function money(v) { return D.money(v, S.currency); }
  function modal(title, body, buttons) {
    $('mTitle').textContent = title; $('mBody').innerHTML = body; var f = $('mFoot'); f.innerHTML = '';
    (buttons || []).forEach(function (b) {
      var el = document.createElement('button'); el.className = 'btn ' + (b.cls || ''); el.textContent = b.t;
      el.onclick = async function () { if (!b.fn) return closeModal(); el.disabled = true; try { var r = await b.fn(); if (r !== false) closeModal(); } catch (e) { fail(e); } el.disabled = false; };
      f.appendChild(el);
    });
    $('modal').classList.add('on');
  }
  function closeModal() { $('modal').classList.remove('on'); }
  $('mClose').onclick = closeModal;
  $('modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
  function confirmBox(text, fn) { modal('تأكيد', '<p>' + text + '</p>', [{ t: 'تأكيد', cls: 'danger', fn: fn }, { t: 'إلغاء' }]); }
  function val(id) { var e = $(id); return e ? e.value.trim() : ''; }
  function num(id) { var v = parseFloat(String(val(id)).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/,/g, '')); return isNaN(v) ? 0 : v; }
  function fmtDate(ms) { if (!ms) return ''; var d = new Date(ms); return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + ' — ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); }
  function catName(id) { var c = CATS.find(function (x) { return x.id === id; }); return c ? c.name : '—'; }
  function byOrder(a, b) { return (a.order || 0) - (b.order || 0) || String(a.name || a.title || '').localeCompare(String(b.name || b.title || ''), 'ar'); }
  function imgPicker(id, current, name) {
    return '<div class="img-pick"><img id="' + id + '_prev" src="' + esc(current || D.placeholder(name, S.color)) + '" alt="">' +
      '<div class="col"><label class="btn sm" style="margin:0">📷 اختيار صورة من الجهاز<input type="file" accept="image/*" id="' + id + '_file" hidden></label>' +
      '<input id="' + id + '_url" placeholder="أو الصق رابط صورة" dir="ltr" value="' + esc(current && current.indexOf('data:') !== 0 ? current : '') + '">' +
      '<button type="button" class="btn sm" id="' + id + '_clr">إزالة الصورة</button></div></div>';
  }
  function bindPicker(id, current) {
    var state = { v: current || '' };
    $(id + '_file').onchange = async function (e) {
      var f = e.target.files[0]; if (!f) return;
      try { state.v = await D.compressImage(f); $(id + '_prev').src = state.v; $(id + '_url').value = ''; } catch (er) { fail(er); }
    };
    $(id + '_url').oninput = function () { var u = this.value.trim(); if (u) { state.v = u; $(id + '_prev').src = u; } };
    $(id + '_clr').onclick = function () { state.v = ''; $(id + '_prev').src = D.placeholder('', S.color); $(id + '_url').value = ''; };
    return state;
  }

  /* ---------- الدخول ---------- */
  function applyBrand() {
    document.documentElement.style.setProperty('--brand', S.color || '#1f6feb');
    $('loginName').textContent = S.name || 'لوحة التحكم'; $('sName').textContent = S.name || 'لوحة التحكم';
    document.title = 'لوحة التحكم — ' + (S.name || '');
    if (S.logo) { [$('loginLogo'), $('sLogo')].forEach(function (i) { i.src = S.logo; i.classList.remove('hidden'); }); }
    $('sMode').textContent = D.mode === 'demo' ? 'وضع العرض التجريبي' : 'لوحة إدارة الموقع';
    var dv = cfg.developer || {};
    if (dv.show !== false && dv.name) {
      $('dev').innerHTML = (dv.logo ? '<img src="' + esc(dv.logo) + '" alt="" onerror="this.remove()">' : '') +
        'تطوير وتشغيل: <b>' + esc(dv.name) + '</b><br>' +
        (dv.site ? '<a href="' + esc(dv.site) + '" target="_blank" rel="noopener">' + esc(dv.site.replace(/^https?:\/\//, '')) + '</a><br>' : '') +
        (dv.email ? '<a href="mailto:' + esc(dv.email) + '">' + esc(dv.email) + '</a><br>' : '') +
        (dv.phone ? '<a href="https://wa.me/' + esc(dv.phone) + '" target="_blank" rel="noopener" dir="ltr">واتساب الدعم الفني</a>' : '');
    }
  }
  $('loginForm').onsubmit = async function (e) {
    e.preventDefault(); var m = $('lMsg'); m.className = 'msg'; m.textContent = 'جارٍ الدخول…'; $('lBtn').disabled = true;
    try { await D.auth.login(val('lEmail'), $('lPass').value); m.textContent = ''; }
    catch (er) {
      m.className = 'msg err';
      m.textContent = /invalid|wrong-password|user-not-found|invalid-credential/.test(er.code || '') ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' :
        (er.code === 'auth/too-many-requests' ? 'محاولات كثيرة، يُرجى الانتظار قليلًا ثم إعادة المحاولة.' : (er.message || 'تعذّر الدخول.'));
    }
    $('lBtn').disabled = false;
  };
  $('lForgot').onclick = async function () {
    var m = $('lMsg'), em = val('lEmail');
    if (D.mode === 'demo') { m.className = 'msg'; m.textContent = 'هذه الميزة تعمل بعد ربط اللوحة بمشروع Firebase.'; return; }
    if (!em) { m.className = 'msg err'; m.textContent = 'اكتب بريدك الإلكتروني أولًا ثم اضغط «نسيت كلمة المرور».'; return; }
    try { await D.auth.resetPassword(em); m.className = 'msg ok'; m.textContent = 'أُرسل رابط تعيين كلمة المرور إلى بريدك الإلكتروني.'; } catch (er) { m.className = 'msg err'; m.textContent = 'تعذّر الإرسال، تأكّد من البريد الإلكتروني.'; }
  };
  $('logout').onclick = function () { D.auth.logout(); };
  $('menuBtn').onclick = function () { $('side').classList.add('open'); $('scrim').classList.add('on'); };
  $('scrim').onclick = function () { $('side').classList.remove('open'); $('scrim').classList.remove('on'); };

  /* ---------- التنقل ---------- */
  function buildNav(newOrders) {
    $('nav').innerHTML = enabled.map(function (m) {
      return '<button data-m="' + m + '" class="' + (m === cur ? 'on' : '') + '"><span class="ico">' + MODS[m].i + '</span>' + MODS[m].t +
        (m === 'orders' && newOrders ? '<span class="badge">' + newOrders + '</span>' : '') + '</button>';
    }).join('');
  }
  $('nav').onclick = function (e) { var b = e.target.closest('[data-m]'); if (b) go(b.dataset.m); };
  async function go(m) {
    cur = m; location.hash = m; $('view').onclick = null; $('view').onchange = null; buildNav(window._newOrders);
    $('pageTitle').textContent = MODS[m].t; $('side').classList.remove('open'); $('scrim').classList.remove('on');
    $('view').innerHTML = '<div class="empty">جارٍ التحميل…</div>';
    try { await VIEWS[m](); } catch (e) { fail(e); $('view').innerHTML = '<div class="empty">تعذّر تحميل البيانات. ' + esc(e.message || '') + '</div>'; }
  }
  async function refreshRefs() {
    var r = await Promise.all([D.list('categories'), D.list('offers')]);
    CATS = r[0].sort(byOrder); OFFERS = r[1];
  }

  /* ================= الرئيسية ================= */
  var VIEWS = {};
  VIEWS.dashboard = async function () {
    var has = function (m) { return enabled.indexOf(m) >= 0; };
    var r = await Promise.all([has('products') ? D.list('products') : [], has('orders') ? D.list('orders', { orderBy: 'createdAt', dir: 'desc', limit: 300 }) : []]);
    var P = r[0], O = r[1], now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime(), d0 = new Date(now.toDateString()).getTime();
    var newO = O.filter(function (o) { return o.status === 'new'; }).length;
    var monthDone = O.filter(function (o) { return o.createdAt >= m0 && o.status !== 'cancelled'; });
    var rev = monthDone.reduce(function (s, o) { return s + (Number(o.total) || 0); }, 0);
    var todayO = O.filter(function (o) { return o.createdAt >= d0; }).length;
    var out = P.filter(function (p) { return p.stock !== '' && p.stock != null && Number(p.stock) <= 0; });
    var low = P.filter(function (p) { return p.stock !== '' && p.stock != null && Number(p.stock) > 0 && Number(p.stock) <= 3; });
    var activeOffers = OFFERS.filter(function (o) { return D.offerApplies(o, { category: o.target, id: o.target }, D.today()); }).length;
    var h = '<div class="cards">';
    if (has('orders')) h += '<div class="stat accent"><small>مبيعات الشهر الحالي</small><b>' + money(rev) + '</b></div>' +
      '<div class="stat"><small>طلبات جديدة بانتظار المراجعة</small><b>' + newO + '</b></div><div class="stat"><small>طلبات اليوم</small><b>' + todayO + '</b></div>';
    if (has('products')) h += '<div class="stat"><small>عدد المنتجات</small><b>' + P.length + '</b></div><div class="stat"><small>منتجات نفدت كميتها</small><b>' + out.length + '</b></div>';
    if (has('offers')) h += '<div class="stat"><small>عروض سارية الآن</small><b>' + activeOffers + '</b></div>';
    h += '</div>';
    if (!has('orders') && !has('products')) h += '<div class="panel"><h3>أهلًا بك 👋</h3><p class="muted">من القائمة الجانبية يمكنك تعديل نصوص الموقع وصوره وقوائمه، وستظهر التعديلات للزوار فور الحفظ.</p></div>';
    h += '<div class="grid2">';
    if (has('orders')) {
      h += '<div class="panel"><h3>🧾 أحدث الطلبات</h3>' + (O.length ? '<div class="table-wrap"><table><tr><th>الطلب</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th></tr>' +
        O.slice(0, 6).map(function (o) { return '<tr><td>' + esc(o.code) + '</td><td>' + esc((o.customer || {}).name) + '</td><td>' + money(o.total) + '</td><td>' + statusPill(o.status) + '</td></tr>'; }).join('') +
        '</table></div>' : '<p class="empty">لا توجد طلبات بعد.</p>') + '</div>';
    }
    if (has('products')) {
      h += '<div class="panel"><h3>⚠️ تنبيهات المخزون</h3>' + ((out.length + low.length) ? '<div class="table-wrap"><table><tr><th>المنتج</th><th>الكمية</th></tr>' +
        out.concat(low).slice(0, 8).map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td>' + (Number(p.stock) <= 0 ? '<span class="pill red">نفدت</span>' : '<span class="pill amber">' + p.stock + ' فقط</span>') + '</td></tr>'; }).join('') +
        '</table></div>' : '<p class="empty">جميع المنتجات متوفرة بكميات كافية.</p>') + '</div>';
    }
    h += '</div>';
    if (D.mode === 'demo') h += '<div class="panel"><h3>ℹ️ وضع العرض التجريبي</h3><p class="muted">هذه نسخة للعرض فقط، والبيانات محفوظة في هذا المتصفح. عند التسليم تُربط اللوحة بمشروع Firebase خاص بالعميل.</p><button class="btn sm" id="resetDemo">إعادة البيانات التجريبية</button></div>';
    $('view').innerHTML = h;
    if ($('resetDemo')) $('resetDemo').onclick = function () { D.resetDemo(); toast('أُعيدت البيانات التجريبية.'); go('dashboard'); };
  };
  function statusPill(s) { var c = { new: 'blue', preparing: 'amber', shipped: 'amber', done: 'green', cancelled: 'red' }[s] || ''; return '<span class="pill ' + c + '">' + (D.STATUS[s] || s || '—') + '</span>'; }

  /* ================= المنتجات ================= */
  var PROD = [], pq = '', pcat = '', pst = '';
  VIEWS.products = async function () {
    await refreshRefs(); PROD = (await D.list('products')).sort(byOrder);
    $('view').innerHTML = '<div class="toolbar"><input id="pq" placeholder="ابحث بالاسم أو الكود أو الماركة…" value="' + esc(pq) + '"><select id="pcat"><option value="">كل الأقسام</option>' +
      CATS.map(function (c) { return '<option value="' + esc(c.id) + '"' + (pcat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<select id="pst" style="max-width:170px"><option value="">كل الحالات</option><option value="priced">مسعّر</option><option value="unpriced">غير مسعّر</option><option value="hidden">مخفي</option><option value="out">نفدت كميته</option></select>' +
      '<button class="btn primary" id="pAdd">＋ منتج جديد</button><button class="btn" id="pBulk">٪ تعديل جماعي للأسعار</button><button class="btn" id="pVis">👁 إظهار/إخفاء جماعي</button><button class="btn" id="pCsv">⬇ تصدير Excel</button></div><div id="pList"></div>';
    $('pq').oninput = function () { pq = this.value; renderProducts(); };
    $('pcat').onchange = function () { pcat = this.value; renderProducts(); };
    $('pst').value = pst; $('pst').onchange = function () { pst = this.value; renderProducts(); };
    $('pAdd').onclick = function () { editProduct(null); };
    $('pBulk').onclick = bulkPrice; $('pVis').onclick = bulkVis; $('pCsv').onclick = exportCsv;
    renderProducts();
  };
  function renderProducts() {
    var q = pq.trim().toLowerCase();
    var stOk = function (p) { var pr = Number(p.price) > 0; return !pst || (pst === 'priced' && pr) || (pst === 'unpriced' && !pr) || (pst === 'hidden' && p.active === false) || (pst === 'out' && p.stock !== '' && p.stock != null && Number(p.stock) <= 0); };
    var L = PROD.filter(function (p) { return stOk(p) && (!pcat || p.category === pcat) && (!q || [p.name, p.code, p.brand].join(' ').toLowerCase().indexOf(q) >= 0); });
    var shown = L.slice(0, 300);
    $('pList').innerHTML = !L.length ? '<div class="table-wrap"><p class="empty">لا توجد منتجات مطابقة.</p></div>' :
      '<p class="muted" style="margin-bottom:8px;font-size:13px">' + L.length + ' منتج' + (L.length > 300 ? ' — تُعرض أول 300، استخدم البحث للوصول إلى منتج بعينه' : '') + '</p>' +
      '<div class="table-wrap"><table><tr><th></th><th>المنتج</th><th class="hide-m">القسم</th><th>السعر</th><th class="hide-m">الكمية</th><th>ظاهر</th><th></th></tr>' +
      shown.map(function (p) {
        var pr = D.priceOf(p, OFFERS);
        return '<tr><td><img class="thumb" loading="lazy" src="' + esc(p.image || D.placeholder(p.name, S.color)) + '" alt=""></td>' +
          '<td class="nm"><b>' + esc(p.name) + '</b>' + (p.featured ? ' ⭐' : '') + '<br><small class="muted">' + esc([p.code, p.brand].filter(Boolean).join(' · ')) + '</small></td>' +
          '<td class="hide-m">' + esc(catName(p.category)) + '</td>' +
          '<td>' + (!(Number(p.price) > 0) ? '<span class="pill amber">غير مسعّر</span>' + (p.lastPrice ? '<br><small class="muted">آخر بيع: ' + money(p.lastPrice) + '</small>' : '') : (pr.original ? '<span class="strike">' + money(pr.original) + '</span>' : '') + '<b>' + money(pr.final) + '</b>') + (pr.offer ? '<br><span class="pill green">عرض</span>' : '') + '</td>' +
          '<td class="hide-m">' + (p.stock === '' || p.stock == null ? '<span class="muted">غير محدد</span>' : Number(p.stock) <= 0 ? '<span class="pill red">نفدت</span>' : p.stock) + '</td>' +
          '<td><label class="switch"><input type="checkbox" data-act="' + esc(p.id) + '"' + (p.active !== false ? ' checked' : '') + '><span></span></label></td>' +
          '<td><div class="actions"><button class="btn sm" data-edit="' + esc(p.id) + '" title="تعديل">✎<span class="hide-m"> تعديل</span></button><button class="btn sm danger" data-del="' + esc(p.id) + '" title="حذف">🗑<span class="hide-m"> حذف</span></button></div></td></tr>';
      }).join('') + '</table></div>';
    $('pList').onclick = function (e) {
      var b = e.target.closest('[data-edit],[data-del]'); if (!b) return;
      if (b.dataset.edit) editProduct(PROD.find(function (p) { return p.id === b.dataset.edit; }));
      else { var p = PROD.find(function (x) { return x.id === b.dataset.del; }); confirmBox('هل تريد حذف المنتج «' + esc(p.name) + '» نهائيًا؟', async function () { await D.remove('products', p.id); toast('حُذف المنتج.'); VIEWS.products(); }); }
    };
    $('pList').onchange = async function (e) {
      var c = e.target.closest('[data-act]'); if (!c) return;
      try { await D.update('products', c.dataset.act, { active: c.checked }); var p = PROD.find(function (x) { return x.id === c.dataset.act; }); p.active = c.checked; toast(c.checked ? 'أصبح المنتج ظاهرًا في المتجر.' : 'أُخفي المنتج من المتجر.'); } catch (er) { fail(er); c.checked = !c.checked; }
    };
  }
  function editProduct(p) {
    var isNew = !p; p = p || { active: true, stock: '', order: PROD.length + 1 };
    modal(isNew ? 'إضافة منتج جديد' : 'تعديل المنتج',
      imgPicker('pi', p.image, p.name) +
      '<label>اسم المنتج *<input id="f_name" value="' + esc(p.name) + '"></label>' +
      '<div class="grid2"><label>القسم<select id="f_cat"><option value="">— بدون قسم —</option>' + CATS.map(function (c) { return '<option value="' + esc(c.id) + '"' + (p.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>الماركة<input id="f_brand" value="' + esc(p.brand) + '"></label></div>' +
      (p.lastPrice ? '<p class="muted" style="margin:-4px 0 8px;font-size:13px">آخر سعر بيع مسجّل لهذا الصنف: <b>' + money(p.lastPrice) + '</b></p>' : '') +
      '<div class="grid2"><label>سعر البيع *<input id="f_price" inputmode="decimal" value="' + esc(Number(p.price) > 0 ? p.price : '') + '"></label><label>السعر قبل الخصم (اختياري)<input id="f_old" inputmode="decimal" value="' + esc(p.oldPrice || '') + '"></label></div>' +
      '<div class="grid2"><label>الكمية المتاحة (اتركها فارغة إن لم تُتابَع)<input id="f_stock" inputmode="numeric" value="' + esc(p.stock) + '"></label><label>كود الصنف<input id="f_code" dir="ltr" value="' + esc(p.code) + '"></label></div>' +
      '<label>الوصف<textarea id="f_desc">' + esc(p.description) + '</textarea></label>' +
      '<div class="grid2"><label>ترتيب الظهور<input id="f_order" inputmode="numeric" value="' + esc(p.order) + '"></label><div>' +
      '<label class="check"><input type="checkbox" id="f_feat"' + (p.featured ? ' checked' : '') + '> منتج مميَّز (يظهر أولًا)</label>' +
      '<label class="check"><input type="checkbox" id="f_act"' + (p.active !== false ? ' checked' : '') + '> ظاهر في المتجر</label></div></div>',
      [{ t: 'حفظ', cls: 'primary', fn: async function () {
        if (!val('f_name')) { toast('اسم المنتج مطلوب.', true); return false; }
        if (!(num('f_price') > 0)) { toast('أدخل سعر بيع صحيحًا.', true); return false; }
        var data = { name: val('f_name'), category: val('f_cat'), brand: val('f_brand'), price: num('f_price'), oldPrice: num('f_old'),
          stock: val('f_stock') === '' ? '' : num('f_stock'), code: val('f_code'), description: val('f_desc'), order: num('f_order'),
          featured: $('f_feat').checked, active: $('f_act').checked, image: pick.v, updatedAt: Date.now() };
        if (isNew) { data.createdAt = Date.now(); await D.add('products', data); } else await D.update('products', p.id, data);
        toast('حُفظ المنتج بنجاح.'); VIEWS.products();
      } }, { t: 'إلغاء' }]);
    var pick = bindPicker('pi', p.image);
  }
  function bulkPrice() {
    modal('تعديل جماعي للأسعار',
      '<p class="muted" style="margin-bottom:12px">استخدم هذه الأداة لرفع الأسعار أو خفضها دفعة واحدة، مثلًا عند تغيّر أسعار الموردين.</p>' +
      '<label>المنتجات المشمولة<select id="b_scope"><option value="">جميع المنتجات</option>' + CATS.map(function (c) { return '<option value="' + esc(c.id) + '">قسم: ' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<div class="grid2"><label>نوع التعديل<select id="b_dir"><option value="up">زيادة</option><option value="down">تخفيض</option></select></label>' +
      '<label>طريقة التعديل<select id="b_type"><option value="percent">نسبة مئوية %</option><option value="fixed">مبلغ ثابت</option></select></label></div>' +
      '<div class="grid2"><label>القيمة<input id="b_val" inputmode="decimal" placeholder="مثال: 10"></label>' +
      '<label>تقريب السعر الناتج<select id="b_round"><option value="1">لأقرب 1</option><option value="5" selected>لأقرب 5</option><option value="10">لأقرب 10</option><option value="50">لأقرب 50</option></select></label></div>' +
      '<label class="check"><input type="checkbox" id="b_old"> حفظ السعر الحالي كـ«سعر قبل الخصم» (عند التخفيض فقط)</label><p class="msg" id="b_msg"></p>',
      [{ t: 'تطبيق التعديل', cls: 'primary', fn: async function () {
        var v = num('b_val'); if (!(v > 0)) { toast('أدخل قيمة صحيحة.', true); return false; }
        var sc = val('b_scope'), dir = val('b_dir'), tp = val('b_type'), rd = Number(val('b_round')) || 1, keepOld = $('b_old').checked;
        var L = PROD.filter(function (p) { return !sc || p.category === sc; });
        var rows = L.map(function (p) {
          var b = Number(p.price) || 0, delta = tp === 'percent' ? b * v / 100 : v, n = dir === 'up' ? b + delta : b - delta;
          n = Math.max(0, Math.round(n / rd) * rd);
          var d = { price: n, updatedAt: Date.now() }; if (dir === 'down' && keepOld) d.oldPrice = b; if (dir === 'up') d.oldPrice = 0;
          return { id: p.id, data: d, merge: true };
        });
        $('b_msg').textContent = 'جارٍ تحديث ' + rows.length + ' منتج…';
        await D.bulk('products', rows, function (a, t) { $('b_msg').textContent = 'تم تحديث ' + a + ' من ' + t + '…'; });
        toast('عُدِّلت أسعار ' + rows.length + ' منتج.'); VIEWS.products();
      } }, { t: 'إلغاء' }]);
  }
  function bulkVis() {
    modal('إظهار أو إخفاء المنتجات دفعة واحدة',
      '<label>المنتجات المشمولة<select id="v_scope"><option value="">جميع المنتجات</option>' + CATS.map(function (c) { return '<option value="' + esc(c.id) + '">قسم: ' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>الإجراء<select id="v_act"><option value="1">إظهار في المتجر</option><option value="0">إخفاء من المتجر</option></select></label>' +
      '<label class="check"><input type="checkbox" id="v_priced" checked> المنتجات التي لها سعر بيع فقط</label><p class="msg" id="v_msg"></p>',
      [{ t: 'تطبيق', cls: 'primary', fn: async function () {
        var sc = val('v_scope'), on = val('v_act') === '1', pr = $('v_priced').checked;
        var rows = PROD.filter(function (p) { return (!sc || p.category === sc) && (!pr || Number(p.price) > 0); }).map(function (p) { return { id: p.id, data: { active: on }, merge: true }; });
        await D.bulk('products', rows, function (a, t) { $('v_msg').textContent = 'تم ' + a + ' من ' + t + '…'; });
        toast((on ? 'أُظهر ' : 'أُخفي ') + rows.length + ' منتج.'); VIEWS.products();
      } }, { t: 'إلغاء' }]);
  }
  function exportCsv() {
    var rows = [['الكود', 'اسم المنتج', 'القسم', 'الماركة', 'سعر البيع', 'السعر قبل الخصم', 'السعر بعد العروض', 'الكمية', 'ظاهر']];
    PROD.forEach(function (p) { rows.push([p.code || '', p.name, catName(p.category), p.brand || '', p.price, p.oldPrice || '', D.priceOf(p, OFFERS).final, p.stock, p.active !== false ? 'نعم' : 'لا']); });
    download('المنتجات-' + D.today() + '.csv', '﻿' + rows.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'), 'text/csv');
  }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }

  /* ================= الأقسام ================= */
  VIEWS.categories = async function () {
    await refreshRefs(); var P = await D.list('products');
    var cnt = {}; P.forEach(function (p) { cnt[p.category] = (cnt[p.category] || 0) + 1; });
    $('view').innerHTML = '<div class="toolbar"><span class="sp"></span><button class="btn primary" id="cAdd">＋ قسم جديد</button></div>' +
      '<div class="table-wrap">' + (CATS.length ? '<table><tr><th>الترتيب</th><th>اسم القسم</th><th>عدد المنتجات</th><th></th></tr>' + CATS.map(function (c) {
        return '<tr><td>' + (c.order || 0) + '</td><td><b>' + esc(c.name) + '</b></td><td>' + (cnt[c.id] || 0) + '</td><td><div class="actions"><button class="btn sm" data-edit="' + esc(c.id) + '">تعديل</button><button class="btn sm danger" data-del="' + esc(c.id) + '">حذف</button></div></td></tr>';
      }).join('') + '</table>' : '<p class="empty">لا توجد أقسام بعد.</p>') + '</div>';
    $('cAdd').onclick = function () { editCat(null); };
    $('view').onclick = function (e) {
      var b = e.target.closest('[data-edit],[data-del]'); if (!b) return;
      var c = CATS.find(function (x) { return x.id === (b.dataset.edit || b.dataset.del); });
      if (b.dataset.edit) editCat(c);
      else confirmBox('حذف القسم «' + esc(c.name) + '»؟' + (cnt[c.id] ? ' يحتوي على ' + cnt[c.id] + ' منتج ستبقى بدون قسم.' : ''), async function () { await D.remove('categories', c.id); toast('حُذف القسم.'); VIEWS.categories(); });
    };
  };
  function editCat(c) {
    var isNew = !c; c = c || { order: CATS.length + 1 };
    modal(isNew ? 'قسم جديد' : 'تعديل القسم', '<label>اسم القسم *<input id="c_name" value="' + esc(c.name) + '"></label><label>ترتيب الظهور<input id="c_order" inputmode="numeric" value="' + esc(c.order) + '"></label>',
      [{ t: 'حفظ', cls: 'primary', fn: async function () {
        if (!val('c_name')) { toast('اسم القسم مطلوب.', true); return false; }
        var d = { name: val('c_name'), order: num('c_order') };
        if (isNew) await D.add('categories', d); else await D.update('categories', c.id, d);
        toast('حُفظ القسم.'); VIEWS.categories();
      } }, { t: 'إلغاء' }]);
  }

  /* ================= العروض ================= */
  VIEWS.offers = async function () {
    await refreshRefs(); PROD = await D.list('products');
    var d = D.today();
    $('view').innerHTML = '<div class="toolbar"><p class="muted sp">العرض يُطبَّق تلقائيًا على الأسعار في المتجر خلال مدته، ويتوقف من تلقاء نفسه عند انتهائها.</p><button class="btn primary" id="oAdd">＋ عرض جديد</button></div>' +
      '<div class="table-wrap">' + (OFFERS.length ? '<table><tr><th>العرض</th><th>الخصم</th><th class="hide-m">يشمل</th><th class="hide-m">المدة</th><th>الحالة</th><th></th></tr>' + OFFERS.map(function (o) {
        var st = o.active === false ? '<span class="pill">موقوف</span>' : (o.end && d > o.end) ? '<span class="pill red">انتهى</span>' : (o.start && d < o.start) ? '<span class="pill amber">لم يبدأ</span>' : '<span class="pill green">سارٍ</span>';
        var scope = o.scope === 'all' ? 'جميع المنتجات' : o.scope === 'category' ? 'قسم: ' + catName(o.target) : 'منتج: ' + esc((PROD.find(function (p) { return p.id === o.target; }) || {}).name || '—');
        return '<tr><td><b>' + esc(o.title) + '</b>' + (o.banner ? '<br><small class="muted">يظهر كشريط إعلاني</small>' : '') + '</td><td>' + (o.type === 'fixed' ? money(o.value) : o.value + '%') + '</td><td class="hide-m">' + scope + '</td>' +
          '<td class="hide-m">' + esc(o.start || '—') + ' ← ' + esc(o.end || 'مفتوح') + '</td><td>' + st + '</td><td><div class="actions"><button class="btn sm" data-edit="' + esc(o.id) + '">تعديل</button><button class="btn sm danger" data-del="' + esc(o.id) + '">حذف</button></div></td></tr>';
      }).join('') + '</table>' : '<p class="empty">لا توجد عروض. أضف أول عرض لزيادة مبيعاتك.</p>') + '</div>';
    $('oAdd').onclick = function () { editOffer(null); };
    $('view').onclick = function (e) {
      var b = e.target.closest('[data-edit],[data-del]'); if (!b) return;
      var o = OFFERS.find(function (x) { return x.id === (b.dataset.edit || b.dataset.del); });
      if (b.dataset.edit) editOffer(o); else confirmBox('حذف العرض «' + esc(o.title) + '»؟', async function () { await D.remove('offers', o.id); toast('حُذف العرض.'); VIEWS.offers(); });
    };
  };
  function editOffer(o) {
    var isNew = !o; o = o || { type: 'percent', scope: 'all', active: true, banner: true, start: D.today() };
    var prodOpts = PROD.slice().sort(byOrder).map(function (p) { return '<option value="' + esc(p.id) + '"' + (o.target === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    var catOpts = CATS.map(function (c) { return '<option value="' + esc(c.id) + '"' + (o.target === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
    modal(isNew ? 'عرض جديد' : 'تعديل العرض',
      '<label>عنوان العرض *<input id="o_title" placeholder="مثال: خصم الجمعة البيضاء" value="' + esc(o.title) + '"></label>' +
      '<div class="grid2"><label>نوع الخصم<select id="o_type"><option value="percent"' + (o.type === 'percent' ? ' selected' : '') + '>نسبة مئوية %</option><option value="fixed"' + (o.type === 'fixed' ? ' selected' : '') + '>مبلغ ثابت</option></select></label>' +
      '<label>قيمة الخصم *<input id="o_val" inputmode="decimal" value="' + esc(o.value) + '"></label></div>' +
      '<label>يشمل<select id="o_scope"><option value="all"' + (o.scope === 'all' ? ' selected' : '') + '>جميع المنتجات</option><option value="category"' + (o.scope === 'category' ? ' selected' : '') + '>قسمًا محددًا</option><option value="product"' + (o.scope === 'product' ? ' selected' : '') + '>منتجًا محددًا</option></select></label>' +
      '<label id="o_tcat">القسم<select id="o_cat">' + catOpts + '</select></label><label id="o_tprod">المنتج<select id="o_prod">' + prodOpts + '</select></label>' +
      '<div class="grid2"><label>يبدأ من<input type="date" id="o_start" value="' + esc(o.start) + '"></label><label>ينتهي في (اختياري)<input type="date" id="o_end" value="' + esc(o.end) + '"></label></div>' +
      '<label class="check"><input type="checkbox" id="o_banner"' + (o.banner ? ' checked' : '') + '> إظهار العرض كشريط إعلاني أعلى المتجر</label>' +
      '<label class="check"><input type="checkbox" id="o_active"' + (o.active !== false ? ' checked' : '') + '> العرض مفعَّل</label>',
      [{ t: 'حفظ', cls: 'primary', fn: async function () {
        if (!val('o_title') || !(num('o_val') > 0)) { toast('أدخل عنوان العرض وقيمة الخصم.', true); return false; }
        if (val('o_type') === 'percent' && num('o_val') >= 100) { toast('نسبة الخصم يجب أن تكون أقل من 100%.', true); return false; }
        var sc = val('o_scope');
        var d = { title: val('o_title'), type: val('o_type'), value: num('o_val'), scope: sc, target: sc === 'category' ? val('o_cat') : sc === 'product' ? val('o_prod') : '',
          start: val('o_start'), end: val('o_end'), banner: $('o_banner').checked, active: $('o_active').checked };
        if (d.end && d.start && d.end < d.start) { toast('تاريخ الانتهاء قبل تاريخ البداية.', true); return false; }
        if (isNew) { d.createdAt = Date.now(); await D.add('offers', d); } else await D.update('offers', o.id, d);
        toast('حُفظ العرض.'); VIEWS.offers();
      } }, { t: 'إلغاء' }]);
    var sync = function () { var s = val('o_scope'); $('o_tcat').classList.toggle('hidden', s !== 'category'); $('o_tprod').classList.toggle('hidden', s !== 'product'); };
    $('o_scope').onchange = sync; sync();
  }

  /* ================= الطلبات ================= */
  var ORD = [], ofilter = '';
  VIEWS.orders = async function () {
    ORD = await D.list('orders', { orderBy: 'createdAt', dir: 'desc', limit: 500 });
    window._newOrders = ORD.filter(function (o) { return o.status === 'new'; }).length; buildNav(window._newOrders);
    $('view').innerHTML = '<div class="toolbar"><select id="ofl" style="max-width:220px"><option value="">كل الحالات</option>' + Object.keys(D.STATUS).map(function (k) { return '<option value="' + k + '"' + (ofilter === k ? ' selected' : '') + '>' + D.STATUS[k] + '</option>'; }).join('') + '</select><span class="sp"></span><button class="btn" id="oRef">↻ تحديث</button></div><div id="oList"></div>';
    $('ofl').onchange = function () { ofilter = this.value; renderOrders(); };
    $('oRef').onclick = function () { VIEWS.orders(); };
    renderOrders();
  };
  function renderOrders() {
    var L = ORD.filter(function (o) { return !ofilter || o.status === ofilter; });
    $('oList').innerHTML = '<div class="table-wrap">' + (L.length ? '<table><tr><th>رقم الطلب</th><th class="hide-m">التاريخ</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th><th></th></tr>' + L.map(function (o) {
      return '<tr><td style="white-space:nowrap"><b>' + esc(o.code) + '</b></td><td class="hide-m">' + fmtDate(o.createdAt) + '</td><td>' + esc((o.customer || {}).name) + '<br><small class="muted" dir="ltr">' + esc((o.customer || {}).phone) + '</small></td>' +
        '<td>' + money(o.total) + '</td><td><select data-st="' + esc(o.id) + '" style="min-width:120px">' + Object.keys(D.STATUS).map(function (k) { return '<option value="' + k + '"' + (o.status === k ? ' selected' : '') + '>' + D.STATUS[k] + '</option>'; }).join('') + '</select></td>' +
        '<td><button class="btn sm" data-view="' + esc(o.id) + '">التفاصيل</button></td></tr>';
    }).join('') + '</table>' : '<p class="empty">لا توجد طلبات.</p>') + '</div>';
    $('oList').onchange = async function (e) {
      var s = e.target.closest('[data-st]'); if (!s) return;
      try { await D.update('orders', s.dataset.st, { status: s.value, updatedAt: Date.now() }); ORD.find(function (o) { return o.id === s.dataset.st; }).status = s.value; toast('حُدّثت حالة الطلب إلى «' + D.STATUS[s.value] + '».'); window._newOrders = ORD.filter(function (o) { return o.status === 'new'; }).length; buildNav(window._newOrders); } catch (er) { fail(er); }
    };
    $('oList').onclick = function (e) { var b = e.target.closest('[data-view]'); if (b) viewOrder(ORD.find(function (o) { return o.id === b.dataset.view; })); };
  }
  function viewOrder(o) {
    var c = o.customer || {}, ph = String(c.phone || '').replace(/\D/g, ''); if (ph.indexOf('01') === 0) ph = '2' + ph;
    var msg = 'السلام عليكم ' + (c.name || '') + '، بخصوص طلبكم رقم ' + o.code + ' من ' + (S.name || '') + ': ';
    modal('الطلب ' + o.code,
      '<div class="kv"><span>العميل</span><b>' + esc(c.name) + '</b><span>الهاتف</span><b dir="ltr" style="text-align:right">' + esc(c.phone) + '</b><span>العنوان</span><b>' + esc(c.address) + '</b>' +
      (c.zone ? '<span>المنطقة</span><b>' + esc(c.zone) + '</b>' : '') + (o.payment ? '<span>طريقة الدفع</span><b>' + esc(o.payment) + '</b>' : '') +
      '<span>التاريخ</span><b>' + fmtDate(o.createdAt) + '</b><span>الحالة</span><b>' + statusPill(o.status) + '</b>' + (o.note ? '<span>ملاحظات</span><b>' + esc(o.note) + '</b>' : '') + '</div>' +
      '<div class="table-wrap"><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>' + (o.items || []).map(function (i) { return '<tr><td>' + esc(i.name) + '</td><td>' + i.qty + '</td><td>' + money(i.price) + '</td><td>' + money(i.price * i.qty) + '</td></tr>'; }).join('') +
      '<tr><td colspan="3">المجموع</td><td>' + money(o.subtotal) + '</td></tr><tr><td colspan="3">التوصيل</td><td>' + money(o.delivery) + '</td></tr><tr><td colspan="3"><b>الإجمالي المستحق</b></td><td><b>' + money(o.total) + '</b></td></tr></table></div>' +
      (ph ? '<p style="margin-top:12px"><a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/' + ph + '?text=' + encodeURIComponent(msg) + '">💬 مراسلة العميل على واتساب</a></p>' : ''),
      [{ t: 'حذف الطلب', cls: 'danger', fn: function () { setTimeout(function () { confirmBox('حذف الطلب ' + esc(o.code) + ' نهائيًا؟', async function () { await D.remove('orders', o.id); toast('حُذف الطلب.'); VIEWS.orders(); }); }, 50); } }, { t: 'إغلاق' }]);
  }

  /* ================= مناطق التوصيل ================= */
  VIEWS.zones = async function () {
    var Z = (await D.list('zones')).sort(byOrder);
    $('view').innerHTML = '<div class="toolbar"><p class="muted sp">يختار العميل منطقته عند إتمام الطلب فتُضاف رسوم التوصيل تلقائيًا.</p><button class="btn primary" id="zAdd">＋ منطقة</button></div>' +
      '<div class="table-wrap">' + (Z.length ? '<table><tr><th>المنطقة</th><th>رسوم التوصيل</th><th></th></tr>' + Z.map(function (z) { return '<tr><td><b>' + esc(z.name) + '</b></td><td>' + money(z.fee) + '</td><td><div class="actions"><button class="btn sm" data-edit="' + esc(z.id) + '">تعديل</button><button class="btn sm danger" data-del="' + esc(z.id) + '">حذف</button></div></td></tr>'; }).join('') + '</table>' : '<p class="empty">لا توجد مناطق، وستُطبَّق رسوم التوصيل الثابتة من الإعدادات.</p>') + '</div>';
    var edit = function (z) {
      var isNew = !z; z = z || { order: Z.length + 1 };
      modal(isNew ? 'منطقة جديدة' : 'تعديل المنطقة', '<label>اسم المنطقة *<input id="z_name" value="' + esc(z.name) + '"></label><div class="grid2"><label>رسوم التوصيل<input id="z_fee" inputmode="decimal" value="' + esc(z.fee) + '"></label><label>الترتيب<input id="z_order" inputmode="numeric" value="' + esc(z.order) + '"></label></div>',
        [{ t: 'حفظ', cls: 'primary', fn: async function () { if (!val('z_name')) { toast('اسم المنطقة مطلوب.', true); return false; } var d = { name: val('z_name'), fee: num('z_fee'), order: num('z_order') }; if (isNew) await D.add('zones', d); else await D.update('zones', z.id, d); toast('حُفظت المنطقة.'); VIEWS.zones(); } }, { t: 'إلغاء' }]);
    };
    $('zAdd').onclick = function () { edit(null); };
    $('view').onclick = function (e) { var b = e.target.closest('[data-edit],[data-del]'); if (!b) return; var z = Z.find(function (x) { return x.id === (b.dataset.edit || b.dataset.del); }); if (b.dataset.edit) edit(z); else confirmBox('حذف منطقة «' + esc(z.name) + '»؟', async function () { await D.remove('zones', z.id); VIEWS.zones(); }); };
  };

  /* ================= نصوص الموقع ================= */
  VIEWS.content = async function () {
    var defs = cfg.content || [], saved = {};
    (await D.list('content')).forEach(function (c) { saved[c.id] = c.value; });
    if (!defs.length) { $('view').innerHTML = '<div class="panel"><p class="empty">لم تُحدَّد نصوص قابلة للتعديل لهذا الموقع.</p></div>'; return; }
    var sections = []; defs.forEach(function (d) { if (sections.indexOf(d.section) < 0) sections.push(d.section); });
    var pickers = {};
    $('view').innerHTML = sections.map(function (s) {
      return '<div class="panel"><h3>' + esc(s || 'عام') + '</h3>' + defs.filter(function (d) { return d.section === s; }).map(function (d) {
        var v = saved[d.key] != null ? saved[d.key] : (d.value || ''), id = 'k_' + d.key;
        if (d.type === 'image') return '<label>' + esc(d.label) + '</label>' + imgPicker(id, v, d.label);
        if (d.type === 'longtext') return '<label>' + esc(d.label) + '<textarea id="' + id + '">' + esc(v) + '</textarea></label>';
        return '<label>' + esc(d.label) + '<input id="' + id + '" value="' + esc(v) + '"' + (d.type === 'link' || d.type === 'phone' ? ' dir="ltr"' : '') + '></label>';
      }).join('') + '</div>';
    }).join('') + '<button class="btn primary" id="cSave">💾 حفظ جميع التعديلات</button>';
    defs.forEach(function (d) { if (d.type === 'image') pickers[d.key] = bindPicker('k_' + d.key, saved[d.key] != null ? saved[d.key] : d.value); });
    $('cSave').onclick = async function () {
      this.disabled = true;
      try {
        var rows = defs.map(function (d) { return { id: d.key, data: { value: d.type === 'image' ? pickers[d.key].v : val('k_' + d.key), updatedAt: Date.now() } }; });
        await D.bulk('content', rows); toast('حُفظت نصوص الموقع، وستظهر للزوار فورًا.');
      } catch (e) { fail(e); }
      this.disabled = false;
    };
  };

  /* ================= المعرض والقوائم ================= */
  var FLABEL = { title: 'العنوان', text: 'الوصف', image: 'الصورة', link: 'الرابط', subtitle: 'عنوان فرعي', date: 'التاريخ', location: 'الموقع' };
  var lgroup = '';
  VIEWS.lists = async function () {
    var G = cfg.lists || []; if (!G.length) { $('view').innerHTML = '<div class="panel"><p class="empty">لا توجد قوائم لهذا الموقع.</p></div>'; return; }
    if (!lgroup || !G.find(function (g) { return g.group === lgroup; })) lgroup = G[0].group;
    var g = G.find(function (x) { return x.group === lgroup; });
    var I = (await D.list('items')).filter(function (i) { return i.group === lgroup; }).sort(byOrder);
    $('view').innerHTML = '<div class="toolbar"><select id="lg" style="max-width:260px">' + G.map(function (x) { return '<option value="' + esc(x.group) + '"' + (x.group === lgroup ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') + '</select><span class="sp"></span><button class="btn primary" id="lAdd">＋ إضافة عنصر</button></div>' +
      '<div class="table-wrap">' + (I.length ? '<table><tr><th></th><th>العنوان</th><th class="hide-m">الترتيب</th><th>ظاهر</th><th></th></tr>' + I.map(function (i) {
        return '<tr><td>' + (g.fields.indexOf('image') >= 0 ? '<img class="thumb" loading="lazy" src="' + esc(i.image || D.placeholder(i.title, S.color)) + '" alt="">' : '') + '</td><td><b>' + esc(i.title || '—') + '</b>' + (i.text ? '<br><small class="muted">' + esc(String(i.text).slice(0, 80)) + '</small>' : '') + '</td><td class="hide-m">' + (i.order || 0) + '</td>' +
          '<td><label class="switch"><input type="checkbox" data-act="' + esc(i.id) + '"' + (i.active !== false ? ' checked' : '') + '><span></span></label></td><td><div class="actions"><button class="btn sm" data-edit="' + esc(i.id) + '">تعديل</button><button class="btn sm danger" data-del="' + esc(i.id) + '">حذف</button></div></td></tr>';
      }).join('') + '</table>' : '<p class="empty">لا توجد عناصر في «' + esc(g.label) + '» بعد.</p>') + '</div>';
    $('lg').onchange = function () { lgroup = this.value; VIEWS.lists(); };
    var edit = function (it) {
      var isNew = !it; it = it || { order: I.length + 1, active: true };
      var body = g.fields.map(function (f) {
        if (f === 'image') return '<label>الصورة</label>' + imgPicker('li', it.image, it.title);
        if (f === 'text') return '<label>' + FLABEL[f] + '<textarea id="l_text">' + esc(it.text) + '</textarea></label>';
        return '<label>' + (FLABEL[f] || f) + '<input id="l_' + f + '" value="' + esc(it[f]) + '"' + (f === 'link' ? ' dir="ltr"' : '') + '></label>';
      }).join('') + '<label>ترتيب الظهور<input id="l_order" inputmode="numeric" value="' + esc(it.order) + '"></label>';
      modal((isNew ? 'إضافة إلى ' : 'تعديل — ') + g.label, body, [{ t: 'حفظ', cls: 'primary', fn: async function () {
        var d = { group: lgroup, order: num('l_order'), active: it.active !== false, updatedAt: Date.now() };
        g.fields.forEach(function (f) { d[f] = f === 'image' ? pick.v : val('l_' + f); });
        if (isNew) await D.add('items', d); else await D.update('items', it.id, d);
        toast('حُفظ العنصر.'); VIEWS.lists();
      } }, { t: 'إلغاء' }]);
      var pick = g.fields.indexOf('image') >= 0 ? bindPicker('li', it.image) : { v: '' };
    };
    $('lAdd').onclick = function () { edit(null); };
    $('view').onclick = function (e) {
      var b = e.target.closest('[data-edit],[data-del]'); if (!b) return;
      var it = I.find(function (x) { return x.id === (b.dataset.edit || b.dataset.del); });
      if (b.dataset.edit) edit(it); else confirmBox('حذف «' + esc(it.title || 'العنصر') + '»؟', async function () { await D.remove('items', it.id); VIEWS.lists(); });
    };
    $('view').onchange = async function (e) { var c = e.target.closest('[data-act]'); if (!c) return; try { await D.update('items', c.dataset.act, { active: c.checked }); toast(c.checked ? 'أصبح العنصر ظاهرًا.' : 'أُخفي العنصر.'); } catch (er) { fail(er); } };
  };

  /* ================= الإعدادات ================= */
  VIEWS.settings = async function () {
    S = await D.getSettings();
    var f = function (k, l, o) { o = o || {}; return '<label>' + l + '<input id="s_' + k + '" value="' + esc(S[k] != null ? S[k] : '') + '"' + (o.ltr ? ' dir="ltr"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '></label>'; };
    $('view').innerHTML = '<div class="grid2"><div class="panel"><h3>🏪 بيانات النشاط</h3>' + '<label>الشعار</label>' + imgPicker('sl', S.logo, S.name) +
      f('name', 'اسم النشاط') + f('slogan', 'الشعار النصي (سطر تعريفي)') +
      '<div class="grid2"><label>اللون الأساسي<input type="color" id="s_color" value="' + esc(S.color || '#1f6feb') + '" style="height:44px;padding:4px"></label>' + f('currency', 'العملة') + '</div>' +
      f('address', 'العنوان') + f('hours', 'مواعيد العمل') + '</div>' +
      '<div class="panel"><h3>📞 التواصل والطلبات</h3>' + f('whatsapp', 'رقم واتساب استقبال الطلبات', { ltr: 1, ph: '2010xxxxxxxx' }) + f('phone', 'رقم الهاتف', { ltr: 1 }) +
      f('facebook', 'رابط صفحة فيسبوك', { ltr: 1 }) + f('instagram', 'رابط إنستجرام', { ltr: 1 }) +
      '<div class="section-title">الدفع والتوصيل</div><div class="grid2">' + f('deliveryFee', 'رسوم التوصيل الثابتة') + f('freeShipping', 'حد التوصيل المجاني (0 = غير مفعل)') + '</div>' +
      '<div class="grid2">' + f('vodafoneCash', 'رقم فودافون كاش', { ltr: 1 }) + f('instapay', 'عنوان InstaPay', { ltr: 1 }) + '</div>' +
      ((cfg.settingsFields || []).length ? '<div class="section-title">بيانات إضافية</div>' + cfg.settingsFields.map(function (x) { return f(x.key, x.label, { ltr: x.ltr }); }).join('') : '') +
      '<label class="check"><input type="checkbox" id="s_cod"' + (S.cod !== false ? ' checked' : '') + '> قبول الدفع عند الاستلام</label>' +
      '<label>نص الشريط الإعلاني أعلى المتجر<input id="s_announcement" value="' + esc(S.announcement || '') + '"></label>' +
      '<label class="check"><input type="checkbox" id="s_closed"' + (S.closed ? ' checked' : '') + '> إيقاف استقبال الطلبات مؤقتًا</label></div></div>' +
      '<button class="btn primary" id="sSave">💾 حفظ الإعدادات</button>' +
      (D.mode === 'firebase' ? '<div class="panel" style="margin-top:16px"><h3>🔐 الحساب</h3><p class="muted" style="margin-bottom:10px">لتغيير كلمة المرور سيُرسل إليك رابط آمن على بريدك الإلكتروني.</p><button class="btn" id="sPass">إرسال رابط تغيير كلمة المرور</button></div>' : '');
    var pick = bindPicker('sl', S.logo);
    $('sSave').onclick = async function () {
      this.disabled = true;
      var keys = ['name', 'slogan', 'currency', 'address', 'hours', 'whatsapp', 'phone', 'facebook', 'instagram', 'vodafoneCash', 'instapay', 'announcement'];
      var d = { color: $('s_color').value, logo: pick.v, deliveryFee: num('s_deliveryFee'), freeShipping: num('s_freeShipping'), cod: $('s_cod').checked, closed: $('s_closed').checked, updatedAt: Date.now() };
      (cfg.settingsFields || []).forEach(function (x) { keys.push(x.key); });
      keys.forEach(function (k) { d[k] = val('s_' + k); });
      d.whatsapp = d.whatsapp.replace(/\D/g, ''); if (d.whatsapp.indexOf('01') === 0) d.whatsapp = '2' + d.whatsapp;
      try { await D.set('settings', 'store', d, true); S = await D.getSettings(); applyBrand(); toast('حُفظت الإعدادات.'); } catch (e) { fail(e); }
      this.disabled = false;
    };
    if ($('sPass')) $('sPass').onclick = async function () { try { await D.auth.resetPassword(D.auth.user().email); toast('أُرسل الرابط إلى ' + D.auth.user().email); } catch (e) { fail(e); } };
  };

  /* ================= النسخ الاحتياطي ================= */
  var ALL = ['products', 'categories', 'offers', 'orders', 'zones', 'content', 'items', 'settings'];
  VIEWS.backup = async function () {
    $('view').innerHTML = '<div class="grid2"><div class="panel"><h3>⬇ تنزيل نسخة احتياطية</h3><p class="muted" style="margin-bottom:12px">ملف واحد يحتوي على جميع بيانات موقعك (المنتجات والطلبات والعروض والإعدادات). يُستحسن تنزيله أسبوعيًا وحفظه في مكان آمن.</p><button class="btn primary" id="bkDown">تنزيل النسخة الآن</button></div>' +
      '<div class="panel"><h3>⬆ استرجاع أو استيراد</h3><p class="muted" style="margin-bottom:12px">استرجاع نسخة سابقة، أو استيراد قائمة منتجات جاهزة بالصيغة نفسها. العناصر الموجودة بنفس المعرّف تُستبدل.</p><input type="file" id="bkFile" accept=".json,application/json"><p class="msg" id="bkMsg"></p></div></div>';
    $('bkDown').onclick = async function () {
      this.disabled = true;
      try { var out = { app: 'DEEB STORE PANEL', site: S.name, date: new Date().toISOString(), data: {} };
        for (var i = 0; i < ALL.length; i++) out.data[ALL[i]] = await D.list(ALL[i]);
        download('نسخة-احتياطية-' + (S.name || 'الموقع') + '-' + D.today() + '.json', JSON.stringify(out), 'application/json'); toast('نُزّلت النسخة الاحتياطية.');
      } catch (e) { fail(e); } this.disabled = false;
    };
    $('bkFile').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () {
        var j; try { j = JSON.parse(r.result); } catch (er) { toast('الملف غير صالح.', true); return; }
        var data = j.data || j, cols = ALL.filter(function (c) { return Array.isArray(data[c]) && data[c].length; });
        if (!cols.length) { toast('لا توجد بيانات معروفة داخل الملف.', true); return; }
        confirmBox('سيُستورد: ' + cols.map(function (c) { return c + ' (' + data[c].length + ')'; }).join('، ') + '. هل تريد المتابعة؟', async function () {
          for (var i = 0; i < cols.length; i++) {
            var rows = data[cols[i]].map(function (x) { var d = Object.assign({}, x); var id = d.id || D.uid(); delete d.id; return { id: id, data: d }; });
            $('bkMsg').textContent = 'جارٍ استيراد ' + cols[i] + '…';
            await D.bulk(cols[i], rows);
          }
          $('bkMsg').className = 'msg ok'; $('bkMsg').textContent = 'اكتمل الاستيراد بنجاح.'; toast('اكتمل الاستيراد.');
        });
      };
      r.readAsText(f);
    };
  };

  /* ---------- التشغيل ---------- */
  (async function start() {
    try { await D.init(); S = await D.getSettings(); } catch (e) { S = {}; fail(e); }
    applyBrand();
    if (D.mode === 'demo') { $('demoNote').classList.remove('hidden'); $('lEmail').value = 'demo@deeb.panel'; }
    D.auth.onChange(async function (u) {
      if (!u) { $('app').classList.add('hidden'); $('login').classList.remove('hidden'); return; }
      $('login').classList.add('hidden'); $('app').classList.remove('hidden'); $('userEmail').textContent = u.email || '';
      try { await refreshRefs(); } catch (e) { fail(e); }
      if (enabled.indexOf('orders') >= 0) { try { var O = await D.list('orders', { orderBy: 'createdAt', dir: 'desc', limit: 300 }); window._newOrders = O.filter(function (o) { return o.status === 'new'; }).length; } catch (e) { } }
      var h = location.hash.slice(1); go(enabled.indexOf(h) >= 0 ? h : enabled[0]);
    });
  })();
})();
