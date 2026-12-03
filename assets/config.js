/* DEEB STORE PANEL — إعداد عميل: الباهي ستور للأجهزة المنزلية الكهربائية
   Developed and provided by : Mohammad Aldeeb — ALDEEB Data Analysis */
window.DEEB_CONFIG = {
  /* تُلصق هنا بيانات مشروع Firebase الخاص بالباهي بعد إنشائه */
  firebase: { apiKey: "AIzaSyDBAn0vxOxvdanNGnodh-nH3fky38cYdmo", authDomain: "albahy-store-panel.firebaseapp.com", projectId: "albahy-store-panel", storageBucket: "albahy-store-panel.firebasestorage.app", messagingSenderId: "933670560875", appId: "1:933670560875:web:60997ebe8171d0e39afd2e" },
  brand: { name: "الباهي ستور", slogan: "للأجهزة المنزلية الكهربائية", color: "#d4a73c", currency: "ج.م", logo: "../shop/logo.jpg" },
  modules: ["dashboard", "products", "categories", "offers", "orders", "zones", "settings", "backup"],
  settingsFields: [
    { key: "bank", label: "اسم البنك" },
    { key: "accName", label: "اسم الحساب" },
    { key: "accNo", label: "رقم الحساب", ltr: true },
    { key: "iban", label: "IBAN", ltr: true },
    { key: "orangeCash", label: "رقم أورنج كاش", ltr: true },
    { key: "amazon", label: "رابط متجر أمازون", ltr: true }
  ],
  content: [], lists: [],
  developer: { show: true, name: "ALDEEB Data Analysis", site: "https://aldeebdata.com", email: "info@aldeebdata.com", phone: "201066660553", logo: "../assets/aldeeb-logo.jpg" }
};
