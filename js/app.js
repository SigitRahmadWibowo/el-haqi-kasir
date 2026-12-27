/* ============================================================
 * El Haqi Kasir — JavaScript.html (Klien SPA)
 * Navigasi lewat go(); tidak ada perubahan URL (aman di iframe).
 * Keranjang & keadaan UI diperbarui secara optimistik (instan),
 * sinkronisasi server berjalan di latar belakang.
 * ============================================================ */

/* ---------- Utilitas ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = n => 'Rp' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const nf = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
  : 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);
const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Makassar' });
const awalBulan = () => hariIni().slice(0, 8) + '01';
const jam = ms => new Date(ms).toLocaleString('id-ID', { timeZone: 'Asia/Makassar', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penuh/diblokir */ } };

const ICON = {
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.6 11.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 8H6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  pos: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
  shift: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>',
  kitchen: '<path d="M12 3c2 3 5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.6 1 2.5 2 3 0-2-.5-4.5 1-7.5z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h7"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  coffee: '<path d="M3 8h13v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M7 2v3M11 2v3"/>',
  heart: '<path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6.5 5.2 5.2 0 0 1 21.3 12c-2.3 4.6-9.3 9-9.3 9z"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-6 6-9 16-9 0 10-3 16-9 16z"/><path d="M4 20 14 10"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2-4.5-4.4 6.2-.9z"/>',
  store: '<path d="M3 9l1-5h16l1 5M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 21V11M19 21V11M9 21v-6h6v6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  track: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'
};
const svg = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ''}</svg>`;

const ROLE_LABEL = { owner: 'Owner', kasir: 'Kasir / Barista', dapur: 'Dapur / Bar', purchasing: 'Purchasing' };
const STAFF = {
  pos: { label: 'Kasir (POS)', icon: 'pos', roles: ['owner', 'kasir'], short: 'Kasir', render: () => renderPOS() },
  shift: { label: 'Shift Kasir', icon: 'shift', roles: ['owner', 'kasir'], short: 'Shift', render: () => renderShift() },
  dapur: { label: 'Layar Dapur', icon: 'kitchen', roles: ['owner', 'kasir', 'dapur'], short: 'Dapur', render: () => renderDapur() },
  tagihan: { label: 'Tagihan', icon: 'cash', roles: ['owner', 'kasir', 'purchasing'], short: 'Tagihan', render: () => renderTagihan() },
  inventori: { label: 'Inventori & Beli', icon: 'box', roles: ['owner', 'kasir', 'dapur', 'purchasing'], short: 'Stok', render: () => renderInventori() },
  resep: { label: 'Resep & HPP', icon: 'book', roles: ['owner'], short: 'Resep', render: () => renderResep() },
  laporan: { label: 'Laporan', icon: 'chart', roles: ['owner', 'kasir', 'purchasing'], short: 'Laporan', render: () => renderLaporan() },
  pengaturan: { label: 'Pengaturan', icon: 'gear', roles: ['owner'], short: 'Atur', render: () => renderPengaturan() }
};
const LAP_IZIN = {
  dashboard: ['owner'], transaksi: ['owner', 'kasir'], pembelian: ['owner', 'purchasing'],
  stok: ['owner', 'purchasing'], margin: ['owner'], shift: ['owner', 'kasir']
};
const LAP_LABEL = { dashboard: 'Dashboard', transaksi: 'Transaksi', pembelian: 'Pembelian', stok: 'Stok', margin: 'Margin per menu', shift: 'Shift' };
const PUBLIC_ROUTES = ['beranda', 'lacak', 'login'];

/* ---------- Keadaan aplikasi (di memori; token tidak disimpan di URL/localStorage) ---------- */
const AppState = {
  token: null, user: null, route: 'beranda',
  theme: 'light', set: {}, menu: [], cat: 'Semua', q: '',
  cart: [], pendingReq: null, track: null,
  pos: { tab: 'baru', nama: '', meja: '', data: null, pending: [] },
  pay: null, shift: null, dapur: [], dapurIds: {}, sound: false, ac: null,
  bahan: [], lap: null, pg: 'identitas', charts: {}, timer: null, busy: 0
};

/* ============================================================
 * 1. RPC (fetch ke REST API Apps Script) + cache tampilan
 * ============================================================ */
/** Bacaan yang boleh tampil dari cache dulu lalu disegarkan di belakang (menu pindah tanpa menunggu). */
const BACA_CACHE = ['getDataPos', 'listDapur', 'getShiftStatus', 'listBahan', 'listPembelian', 'listResep', 'getDashboard', 'getLaporan',
  'listMenuAdmin', 'listPengguna', 'listPromo', 'listTagihan', 'listKontak'];
const HANYA_BACA = BACA_CACHE.concat(['getPengaturan', 'getStruk', 'getPublicBootstrap', 'trackPesanan', 'listScan', 'riwayatTagihan', 'getKwitansi', 'getNotif', 'verifikasiKwitansi', 'exportLaporan']);
const RPC_CACHE = new Map();
const INFLIGHT = new Map();
let epochTulis = 0;

function bersihkanCache() { RPC_CACHE.clear(); INFLIGHT.clear(); epochTulis++; }

async function kirimApi(fn, args) {
  if (!GAS_URL || GAS_URL.indexOf('/exec') === -1) throw new Error('Alamat server belum diisi di js/config.js.');
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 45000);
  try {
    const res = await fetch(GAS_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn, args }), signal: ctl.signal, redirect: 'follow'
    });
    return await res.json();
  } catch (e) {
    throw new Error(navigator.onLine === false ? 'Tidak ada koneksi internet.' : 'Gagal terhubung ke server.');
  } finally { clearTimeout(t); }
}

function rpc(fn, ...args) {
  const baca = HANYA_BACA.indexOf(fn) > -1;
  const key = fn + JSON.stringify(args);
  if (baca && INFLIGHT.has(key)) return INFLIGHT.get(key);
  const tulis = !baca && fn !== 'login';
  if (tulis) bersihkanCache();
  const epoch = epochTulis;
  const senyap = baca && RPC_CACHE.has(key);
  if (!senyap) busy(1);
  const p = kirimApi(fn, args).then(r => {
    if (r && r.success) {
      if (BACA_CACHE.indexOf(fn) > -1 && epoch === epochTulis) RPC_CACHE.set(key, r.data);
      return r.data;
    }
    if (r && r.relogin) forceLogout();
    throw new Error((r && r.message) || 'Terjadi kesalahan.');
  }).finally(() => {
    if (!senyap) busy(-1);
    if (INFLIGHT.get(key) === p) INFLIGHT.delete(key);
    if (tulis) bersihkanCache();
  });
  if (baca) INFLIGHT.set(key, p);
  return p;
}

const posisi = () => [AppState.route, AppState.pg, AppState.token].join('|');

/** Panggilan umum: menampilkan toast bila gagal, mengembalikan null. */
async function run(fn, args, onOk) {
  const key = fn + JSON.stringify(args || []);
  const lama = onOk && RPC_CACHE.get(key);
  const di = posisi();
  if (lama !== undefined && lama !== null && onOk) {
    // tampilkan data tersimpan sekarang, segarkan di belakang
    onOk(lama);
    rpc(fn, ...(args || [])).then(baru => {
      if (posisi() === di && JSON.stringify(baru) !== JSON.stringify(lama)) onOk(baru);
    }).catch(e => toast(e.message, 'danger'));
    return lama;
  }
  try {
    const data = await rpc(fn, ...(args || []));
    // jangan timpa layar lain bila pengguna sudah pindah menu/tab selagi data dimuat
    if (onOk && !(HANYA_BACA.indexOf(fn) > -1 && posisi() !== di)) await onOk(data);
    return data;
  } catch (e) {
    toast(e.message, 'danger');
    return null;
  }
}

/** Setelah login, data layar utama diambil di belakang agar perpindahan menu langsung tampil. */
function panaskanCache() {
  const p = AppState.user.peran, t = AppState.token, daftar = [];
  if (p === 'owner' || p === 'kasir') daftar.push('getDataPos', 'getShiftStatus');
  if (p !== 'purchasing') daftar.push('listDapur');
  daftar.push('listBahan');
  daftar.reduce((antre, fn) => antre.then(() => (AppState.token === t ? rpc(fn, t).catch(() => {}) : null)), Promise.resolve());
}
/** Panggilan staf: token ditambahkan otomatis sebagai argumen pertama. */
const sRun = (fn, args, onOk) => run(fn, [AppState.token, ...(args || [])], onOk);

let busyCount = 0;
function busy(d) {
  busyCount = Math.max(0, busyCount + d);
  const el = $('#progress');
  if (el) el.classList.toggle('on', busyCount > 0);
}

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'danger' ? ' toast-danger' : type === 'warn' ? ' toast-warn' : '');
  el.setAttribute('role', 'status');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 3200);
}

/* ============================================================
 * 2. INISIALISASI, TEMA, ROUTING
 * ============================================================ */
function init() {
  applyTheme(localStorage.getItem('elhaqi_theme') || 'light');
  AppState.cart = readJSON('elhaqi_cart', []);
  const cache = readJSON('elhaqi_pub', null);
  if (cache) { AppState.menu = cache.menu || []; AppState.set = cache.set || {}; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlays(); });
  bacaTautan();
  go('beranda');
  refreshPublic();
  cekKwitansi();
}

function refreshPublic() {
  return run('getPublicBootstrap', [], d => {
    AppState.set = d.set || {};
    AppState.menu = d.menu || [];
    writeJSON('elhaqi_pub', { menu: AppState.menu, set: AppState.set, ts: Date.now() });
    if (AppState.route === 'beranda') renderBeranda(null, true);
    updateCartBadge();
  });
}

function applyTheme(t) {
  AppState.theme = t;
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('elhaqi_theme', t);
}
function toggleTheme() {
  applyTheme(AppState.theme === 'dark' ? 'light' : 'dark');
  renderChrome();
  if (AppState.charts && Object.keys(AppState.charts).length && AppState.lap && AppState.lap.data) drawCharts(AppState.lap.data);
}

function homeRoute() {
  const p = AppState.user && AppState.user.peran;
  if (p === 'dapur') return 'dapur';
  if (p === 'purchasing') return 'inventori';
  return 'pos';
}

function go(route, anchor) {
  if (!AppState.user && !PUBLIC_ROUTES.includes(route)) route = 'beranda';
  if (AppState.user && (route === 'login' || route === 'beranda')) route = homeRoute();
  if (STAFF[route] && !STAFF[route].roles.includes(AppState.user.peran)) route = homeRoute();
  stopPoll();
  AppState.route = route;
  closeOverlays();
  renderChrome();
  if (route === 'beranda') renderBeranda(anchor);
  else if (route === 'lacak') renderLacak();
  else if (route === 'login') renderLogin();
  else STAFF[route].render();
  $('#main').scrollTop = 0;
  if (anchor && route === 'beranda') scrollToAnchor(anchor);
}

function scrollToAnchor(id) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
}

function renderChrome() {
  const staff = !!AppState.user;
  document.body.classList.toggle('is-staff', staff);
  $('#topbar').innerHTML = staff ? staffTopHtml() : publicTopHtml();
  const side = $('#sidebar');
  side.hidden = !staff;
  side.innerHTML = staff ? sidebarHtml() : '';
  const bn = $('#bottomnav');
  bn.hidden = !staff;
  bn.innerHTML = staff ? bottomHtml() : '';
}

function allowedRoutes() {
  if (!AppState.user) return [];
  return Object.keys(STAFF).filter(k => STAFF[k].roles.includes(AppState.user.peran));
}

function publicTopHtml() {
  const s = AppState.set || {};
  return `
    <button class="brand" onclick="go('beranda')" aria-label="Beranda El Haqi">
      <span class="brand-mark">${svg('leaf')}</span>
      <span><b>${esc(s.nama_kafe || 'El Haqi')}</b><small>kopi spesialti</small></span>
    </button>
    <nav class="pub-nav" aria-label="Menu utama">
      <button onclick="go('beranda','menu')">Menu</button>
      <button onclick="go('beranda','tentang')">Tentang</button>
      <button onclick="go('lacak')">Lacak Pesanan</button>
      <button onclick="go('beranda','kontak')">Kontak</button>
    </nav>
    <div class="top-actions">
      <button class="icon-btn" onclick="toggleTheme()" aria-label="Ganti tema">${svg(AppState.theme === 'dark' ? 'sun' : 'moon')}</button>
      <button class="icon-btn" onclick="openCart()" aria-label="Buka keranjang">${svg('cart')}<span class="count" id="cart-count" hidden>0</span></button>
      <button class="btn btn-accent btn-sm" onclick="go('beranda','menu')">Pesan Sekarang</button>
      <button class="link" onclick="go('login')" style="font-size:.85rem">Login Staf</button>
    </div>`;
}

function staffTopHtml() {
  const u = AppState.user;
  return `
    <button class="brand" onclick="go('${homeRoute()}')" aria-label="Beranda staf">
      <span class="brand-mark">${svg('leaf')}</span>
      <span><b>El Haqi</b><small>Portal Staf</small></span>
    </button>
    <div class="top-actions">
      <span class="pill info" style="display:none"></span>
      <button class="icon-btn" onclick="toggleTheme()" aria-label="Ganti tema">${svg(AppState.theme === 'dark' ? 'sun' : 'moon')}</button>
      <span class="small muted" style="margin-left:4px">${esc(u.nama)}</span>
      <button class="icon-btn hp-saja" onclick="logoutStaff()" aria-label="Keluar">${svg('logout')}</button>
    </div>`;
}

function sidebarHtml() {
  const u = AppState.user;
  const items = allowedRoutes().map(k => `
    <button class="nav-item ${AppState.route === k ? 'on' : ''}" onclick="go('${k}')" ${AppState.route === k ? 'aria-current="page"' : ''}>
      ${svg(STAFF[k].icon)}<span>${STAFF[k].label}</span>
    </button>`).join('');
  return `
    <nav class="nav" aria-label="Menu staf">${items}</nav>
    <div class="side-foot">
      <span class="avatar">${esc((u.nama || '?').charAt(0).toUpperCase())}</span>
      <div><b>${esc(u.nama)}</b><small>${ROLE_LABEL[u.peran] || u.peran}</small></div>
      <button class="icon-btn" onclick="logoutStaff()" aria-label="Keluar">${svg('logout')}</button>
    </div>`;
}

function bottomHtml() {
  return allowedRoutes().map(k => `
    <button class="${AppState.route === k ? 'on' : ''}" onclick="go('${k}')">${svg(STAFF[k].icon)}<span>${STAFF[k].short}</span></button>`).join('');
}

function forceLogout() {
  bersihkanCache();
  AppState.token = null;
  AppState.user = null;
  stopPoll();
  go('login');
  toast('Sesi berakhir. Silakan login kembali.', 'warn');
}

async function logoutStaff() {
  const tok = AppState.token;
  AppState.token = null;
  AppState.user = null;
  stopPoll();
  if (tok) run('logout', [tok]);
  bersihkanCache();
  go('beranda');
  toast('Anda sudah keluar.');
}

/* ---------- Polling ringan (hanya satu aktif) ---------- */
function startPoll(fn, ms) {
  stopPoll();
  AppState.timer = setInterval(() => { if (!document.hidden && AppState.user) fn(); }, ms);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && AppState.user) { if (AppState.route === 'dapur') dapurLoad(); else if (AppState.route === 'pos') refreshPOS(false); } });
function stopPoll() { if (AppState.timer) clearInterval(AppState.timer); AppState.timer = null; }

/* ---------- Overlay ---------- */
function openModal(title, body, footer = '', size = '') {
  $('#modal-root').innerHTML = `
    <div class="modal-backdrop" onclick="closeModal()"></div>
    <section class="modal ${size}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header class="modal-head"><h2 id="modal-title">${esc(title)}</h2>
        <button class="icon-btn" onclick="closeModal()" aria-label="Tutup">${svg('x')}</button></header>
      <div class="modal-body">${body}</div>
      ${footer ? `<footer class="modal-foot">${footer}</footer>` : ''}
    </section>`;
  $('#modal-root').classList.add('open');
  setTimeout(() => { const f = $('#modal-root input:not([type=hidden]), #modal-root select'); if (f) f.focus(); }, 60);
}
function closeModal() {
  $('#modal-root').classList.remove('open');
  $('#modal-root').innerHTML = '';
}
function closeDrawer() {
  $('#drawer').classList.remove('open');
  $('#drawer').setAttribute('aria-hidden', 'true');
  $('#overlay').classList.remove('open');
}
function closeOverlays() { closeModal(); closeDrawer(); }

/** Mengumpulkan semua field ber-atribut name di dalam modal. */
function modalData() {
  const d = {};
  document.querySelectorAll('#modal-root [name]').forEach(el => {
    if (el.type === 'file') return;
    d[el.name] = el.type === 'checkbox' ? el.checked : el.value;
  });
  return d;
}

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1]);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

/** Mengecilkan foto di browser sebelum dikirim (maks 1000 px, JPEG). */
async function compressImage(file, max = 1000) {
  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = URL.createObjectURL(file);
  });
  const sc = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * sc);
  c.height = Math.round(img.height * sc);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82).split(',')[1];
}

function downloadB64(b64, mime, nama) {
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([u8], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
}

/* ============================================================
 * 3. BERANDA PUBLIK (pelanggan)
 * ============================================================ */
const FITUR = [
  ['Biji Kopi Pilihan', 'Bekerja sama langsung dengan petani lokal dan lot spesialti terkurasi.', 'leaf'],
  ['Sangrai Segar', 'Disangrai dalam batch kecil setiap minggu untuk menjaga aroma optimal.', 'kitchen'],
  ['Barista Berpengalaman', 'Diseduh oleh barista profesional dengan takaran presisi dan sepenuh hati.', 'star'],
  ['Ruang yang Nyaman', 'Terang, tenang, dan hangat — tempat terbaik untuk bekerja atau bersantai.', 'store']
];

function heroImg(s) {
  return s.hero_url
    ? `<img src="${esc(s.hero_url)}" alt="Suasana El Haqi">`
    : `<div class="ph-big" style="text-align:center">${svg('coffee', 'ph-big')}</div>`;
}

function thumb(m, cls) {
  return m.foto
    ? `<img loading="lazy" src="${esc(m.foto)}" alt="${esc(m.nama)}">`
    : `<span class="${cls || 'ph'}" aria-hidden="true">${esc((m.nama || '?').charAt(0))}</span>`;
}

function menuCardPub(m) {
  const habis = !m.tersedia;
  return `
    <article class="menu-card ${habis ? 'is-out' : ''}">
      <div class="menu-photo">${thumb(m)}${habis ? '<span class="tag-out">Habis</span>' : ''}</div>
      <div class="menu-info">
        <h3>${esc(m.nama)}</h3>
        <p>${esc(m.deskripsi)}</p>
        <div class="menu-foot">
          <span class="price">${rp(m.harga)}</span>
          <button class="add-btn" ${habis ? 'disabled' : ''} onclick="addCart('${esc(m.id)}')" aria-label="Tambah ${esc(m.nama)} ke keranjang">${svg('plus')}</button>
        </div>
      </div>
    </article>`;
}

function kategoriList(menu) {
  const set = [];
  menu.forEach(m => { if (set.indexOf(m.kategori) === -1) set.push(m.kategori); });
  return ['Semua'].concat(set);
}

function gridPublik() {
  const aktif = AppState.menu.filter(m => m.aktif !== false);
  const list = AppState.cat === 'Semua' ? aktif : aktif.filter(m => m.kategori === AppState.cat);
  if (!list.length) return `<div class="empty card" style="grid-column:1/-1">Belum ada menu di kategori ini.</div>`;
  return list.map(menuCardPub).join('');
}

function renderBeranda(anchor, onlyRefresh) {
  const s = AppState.set || {};
  const aktif = AppState.menu.filter(m => m.aktif !== false);
  const unggulan = aktif.filter(m => m.unggulan);
  const populer = unggulan.concat(aktif.filter(m => !m.unggulan)).slice(0, 3);
  const rekom = (unggulan.length > 3 ? unggulan.slice(3, 6) : aktif.slice(0, 3));
  const cats = kategoriList(aktif);
  if (onlyRefresh && !$('#pub-grid')) return;
  if (onlyRefresh) {
    $('#pub-chips').innerHTML = cats.map(c => `<button class="chip ${AppState.cat === c ? 'on' : ''}" onclick="setCat('${esc(c)}')">${esc(c)}</button>`).join('');
    $('#pub-grid').innerHTML = gridPublik();
    $('#pop-row').innerHTML = populer.map(circleHtml).join('');
    $('#rekom-grid').innerHTML = rekom.map(rekomHtml).join('');
    return;
  }
  $('#main').innerHTML = `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <h1 id="hero-title">Kopi yang bikin jatuh cinta di tegukan pertama</h1>
        <p class="lead">${esc(s.tagline || '')}</p>
        <div class="hero-cta"><button class="btn btn-accent btn-lg" onclick="go('beranda','menu')">Lihat Menu</button></div>
        <ul class="badges">
          <li>${svg('coffee')} Kopi Spesialti</li>
          <li>${svg('heart')} Dibuat Penuh Cinta</li>
          <li>${svg('leaf')} Nyaman Setiap Hari</li>
        </ul>
      </div>
      <div class="hero-art">
        <div class="blob">${heroImg(s)}</div>
        <div class="float-badge">${svg('leaf')}<span>100%<br>Arabika</span></div>
      </div>
    </section>

    <section class="features" aria-label="Keunggulan kami">
      ${FITUR.map(f => `<div class="feature"><div class="ico">${svg(f[2])}</div><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}
    </section>

    <section class="card-sage populer" aria-labelledby="pop-title">
      <div>
        <h2 id="pop-title">Minuman Populer</h2>
        <p>Racikan klasik dan kreasi andalan favorit pelanggan kami setiap hari.</p>
        <button class="btn btn-light btn-sm" onclick="go('beranda','menu')">Lihat Semua Menu</button>
      </div>
      <div class="circle-row" id="pop-row">${populer.map(circleHtml).join('')}</div>
    </section>

    <section style="margin-top:28px" aria-labelledby="rekom-title">
      <div class="section-title"><h2 id="rekom-title">${svg('heart')} Rekomendasi Kami</h2></div>
      <div class="rekom-grid" id="rekom-grid" style="margin-top:14px">${rekom.map(rekomHtml).join('')}</div>
    </section>

    <section id="menu" style="margin-top:32px">
      <div class="section-title"><h2>Daftar Menu</h2></div>
      <div class="chips" id="pub-chips" style="margin-top:14px">${cats.map(c => `<button class="chip ${AppState.cat === c ? 'on' : ''}" onclick="setCat('${esc(c)}')">${esc(c)}</button>`).join('')}</div>
      <div class="menu-grid" id="pub-grid" style="margin-top:12px">${gridPublik()}</div>
      ${AppState.menu.length ? '' : '<p class="muted">Menu sedang dimuat…</p>'}
    </section>

    <section id="tentang" class="bean-panel" style="margin-top:32px" aria-labelledby="bean-title">
      <div class="txt">
        <h2 id="bean-title">Biji Kopi yang Kami Banggakan</h2>
        <p>Kami menjelajah, memilih biji terbaik dari dataran tinggi Nusantara, menyangrai dengan penuh perhatian, dan menghadirkan karakter rasa terbaik di setiap cangkir.</p>
        <div class="meta"><span>${svg('pin')} Langsung dari petani</span><span>${svg('kitchen')} Sangrai pesanan</span><span>${svg('box')} Segar di kemasan</span></div>
        <div style="margin-top:16px"><button class="btn btn-primary" onclick="go('beranda','menu')">Pilih Menu Favorit</button></div>
      </div>
      <div class="pic">${svg('coffee', 'ph-big')}</div>
    </section>

    <section id="kontak" class="card contact" style="margin-top:32px" aria-labelledby="kontak-title">
      <div>
        <h2 id="kontak-title">Kami Tunggu Kedatangan Anda!</h2>
        <ul>
          <li>${svg('pin')}<span>${esc(s.alamat || '')}</span></li>
          <li>${svg('clock')}<span>Setiap hari ${esc(s.jam_buka || '')}</span></li>
          <li>${svg('phone')}<span>${esc(s.telepon || '')}</span></li>
        </ul>
      </div>
      <div>
        <h2 style="font-size:1.1rem">Dapatkan Info Promo &amp; Menu Baru</h2>
        <form class="inline-form" onsubmit="doSubscribe(event)" style="margin-top:8px">
          <label class="sr-only" for="sub-email">Email Anda</label>
          <input class="input" id="sub-email" type="email" placeholder="Email Anda" required autocomplete="email">
          <button class="btn btn-accent">Langganan</button>
        </form>
        <p class="small muted" style="margin-top:8px">Kami hanya memakai email untuk info promo. Anda bisa berhenti kapan saja.</p>
      </div>
    </section>

    <footer class="site-foot">
      <span>© ${esc(s.nama_kafe || 'El Haqi')}, ${new Date().getFullYear()}</span>
      <span>${s.instagram ? esc(s.instagram) : ''}</span>
      <span>
        <button class="link" onclick="openPrivasi()">Kebijakan Privasi</button>
        <button class="link" onclick="go('lacak')">Lacak Pesanan</button>
      </span>
    </footer>`;
  updateCartBadge();
  if (anchor) scrollToAnchor(anchor);
}

function circleHtml(m) {
  return `<div><div class="c-img">${thumb(m, 'ph')}</div><b>${esc(m.nama)}</b><small>${esc(m.deskripsi)}</small><span class="price">${rp(m.harga)}</span></div>`;
}

function rekomHtml(m) {
  return `
    <article class="rekom-card">
      <div class="thumb">${thumb(m)}</div>
      <div class="body">
        <h3>${esc(m.nama)}</h3>
        <p>${esc(m.deskripsi)}</p>
        <div class="menu-foot" style="margin-top:8px">
          <span class="price">${rp(m.harga)}</span>
          <button class="add-btn" ${m.tersedia ? '' : 'disabled'} onclick="addCart('${esc(m.id)}')" aria-label="Tambah ${esc(m.nama)}">${svg('plus')}</button>
        </div>
      </div>
    </article>`;
}

function setCat(c) {
  AppState.cat = c;
  renderBeranda(null, true);
}

function doSubscribe(e) {
  e.preventDefault();
  const email = $('#sub-email').value.trim();
  run('subscribeEmail', [email], () => { toast('Terima kasih! Info promo akan kami kirim.'); $('#sub-email').value = ''; });
}

function openPrivasi() {
  openModal('Kebijakan Privasi', `
    <p>Data yang Anda isi (nama, nomor meja, dan email langganan) hanya digunakan untuk melayani pesanan dan mengirim info promo.</p>
    <p>Anda dapat berhenti berlangganan kapan saja dengan menghubungi kami. Kami tidak menjual data pelanggan kepada pihak lain.</p>`,
    `<button class="btn btn-primary" onclick="closeModal()">Mengerti</button>`);
}

/* ============================================================
 * 4. KERANJANG PELANGGAN (optimistik, tersimpan di localStorage)
 * ============================================================ */
function saveCart() { writeJSON('elhaqi_cart', AppState.cart); }

function updateCartBadge() {
  const n = AppState.cart.reduce((s, l) => s + l.qty, 0);
  const el = $('#cart-count');
  if (!el) return;
  el.textContent = n;
  el.hidden = n === 0;
}

function addCart(id, qty = 1) {
  const m = AppState.menu.find(x => x.id === id);
  if (!m || !m.tersedia) { toast('Menu ini sedang habis.', 'warn'); return; }
  const line = AppState.cart.find(l => l.menu_id === id);
  if (line) line.qty = Math.min(99, line.qty + qty);
  else AppState.cart.push({ menu_id: id, nama: m.nama, harga: m.harga, qty, catatan: '' });
  AppState.pendingReq = null;
  saveCart();
  updateCartBadge();
  toast(m.nama + ' ditambahkan');
  if ($('#drawer').classList.contains('open')) drawCart();
}

function cartQty(id, d) {
  const line = AppState.cart.find(l => l.menu_id === id);
  if (!line) return;
  line.qty += d;
  AppState.cart = AppState.cart.filter(l => l.qty > 0);
  saveCart();
  updateCartBadge();
  drawCart();
}

function cartNote(id, v) {
  const line = AppState.cart.find(l => l.menu_id === id);
  if (line) { line.catatan = String(v).slice(0, 120); saveCart(); }
}

function openCart() {
  drawCart();
  $('#drawer').classList.add('open');
  $('#drawer').setAttribute('aria-hidden', 'false');
  $('#overlay').classList.add('open');
}

function drawCart() {
  const s = AppState.set || {};
  const sub = AppState.cart.reduce((a, l) => a + l.qty * l.harga, 0);
  const svc = Math.round(sub * (Number(s.service_persen) || 0) / 100);
  const pjk = Math.round((sub + svc) * (Number(s.pajak_persen) || 0) / 100);
  const lines = AppState.cart.length ? AppState.cart.map(l => `
    <li class="cart-line">
      <div class="top">
        <div><b>${esc(l.nama)}</b><div class="sub">${rp(l.harga)}</div></div>
        <div class="qty">
          <button onclick="cartQty('${esc(l.menu_id)}',-1)" aria-label="Kurangi">${svg('minus')}</button>
          <span aria-live="polite">${l.qty}</span>
          <button onclick="cartQty('${esc(l.menu_id)}',1)" aria-label="Tambah">${svg('plus')}</button>
        </div>
      </div>
      <input class="input note" maxlength="120" placeholder="Catatan (misal: less ice)" value="${esc(l.catatan)}" oninput="cartNote('${esc(l.menu_id)}',this.value)" aria-label="Catatan ${esc(l.nama)}">
    </li>`).join('')
    : `<div class="empty-cart">${svg('cart')}<p>Keranjang masih kosong.</p><button class="btn btn-ghost btn-sm" onclick="closeDrawer();go('beranda','menu')">Pilih menu</button></div>`;
  $('#drawer').innerHTML = `
    <div class="drawer-head"><h2>Keranjang</h2>
      <button class="icon-btn" onclick="closeDrawer()" aria-label="Tutup keranjang">${svg('x')}</button></div>
    <div class="drawer-body">
      <ul class="cart-lines" style="max-height:none;padding:0;list-style:none">${lines}</ul>
      ${AppState.cart.length ? `
      <div class="grid-2" style="margin-top:4px">
        <label class="field"><span>Nama</span><input class="input" id="c-nama" maxlength="60" autocomplete="name" placeholder="Nama Anda"></label>
        <label class="field"><span>Nomor meja</span><input class="input" id="c-meja" maxlength="20" placeholder="Contoh: 03" value="${esc(AppState.meja || '')}"></label>
      </div>
      <dl class="totals">
        <div><dt>Subtotal</dt><dd class="num">${rp(sub)}</dd></div>
        <div><dt>Service (${s.service_persen || 0}%)</dt><dd class="num">${rp(svc)}</dd></div>
        <div><dt>Pajak (${s.pajak_persen || 0}%)</dt><dd class="num">${rp(pjk)}</dd></div>
        <div class="grand"><dt>Perkiraan</dt><dd class="price num">${rp(sub + svc + pjk)}</dd></div>
      </dl>
      <p class="small muted">Pembayaran dilakukan di kasir. Total final dihitung ulang oleh sistem.</p>` : ''}
    </div>
    ${AppState.cart.length ? `<div class="drawer-foot">
      <button class="btn btn-accent btn-lg btn-block" id="c-submit" onclick="kirimPesanan()">Kirim Pesanan</button>
    </div>` : ''}`;
}

async function kirimPesanan() {
  const nama = $('#c-nama').value.trim();
  const meja = $('#c-meja').value.trim();
  if (!nama || !meja) { toast('Isi nama dan nomor meja dulu.', 'warn'); return; }
  if (!AppState.cart.length) { toast('Keranjang masih kosong.', 'warn'); return; }
  AppState.pendingReq = AppState.pendingReq || uid();
  const btn = $('#c-submit');
  btn.disabled = true;
  const items = AppState.cart.map(l => ({ menu_id: l.menu_id, qty: l.qty, catatan: l.catatan }));
  const d = await run('submitCustomerOrder', [{ request_id: AppState.pendingReq, nama, meja, items }], dd => {
    AppState.cart = [];
    AppState.pendingReq = null;
    saveCart();
    updateCartBadge();
    AppState.track = null;
    closeDrawer();
    openModal('Pesanan Terkirim', `
      <p class="muted" style="text-align:center">Tunjukkan kode ini ke kasir untuk pembayaran.</p>
      <div class="kode-big" aria-label="Kode akses ${esc(dd.kode_akses)}">${esc(dd.kode_akses)}</div>
      <div class="qr-box" data-qr="EH:${esc(dd.kode_akses)}"></div>
      <p class="muted" style="text-align:center">Status pesanan dapat dipantau dengan kode tersebut.</p>`,
      `<button class="btn btn-ghost" onclick="closeModal();go('lacak')">Lacak Pesanan</button>
       <button class="btn btn-primary" onclick="closeModal()">Selesai</button>`);
    AppState.track = null;
    isiQr();
  });
  btn.disabled = false;
  if (!d) return;
}

/* ============================================================
 * 5. LACAK PESANAN (pelanggan)
 * ============================================================ */
const LANGKAH = ['Menunggu pembayaran', 'Diterima', 'Diproses', 'Siap', 'Selesai'];

function renderLacak() {
  $('#main').innerHTML = `
    <section class="page narrow" style="margin-top:12px">
      <div class="card">
        <h1>Lacak Pesanan</h1>
        <p class="muted">Masukkan kode akses yang Anda terima di kasir.</p>
        <form class="inline-form" onsubmit="doTrack(event)" style="margin-top:12px">
          <label class="sr-only" for="t-kode">Kode akses pesanan</label>
          <input class="input code-input" id="t-kode" maxlength="8" placeholder="A7K2QF" autocomplete="off" autocapitalize="characters">
          <button class="btn btn-primary">Lacak</button>
        </form>
        <div id="track-out" aria-live="polite" style="margin-top:14px"></div>
      </div>
    </section>`;
  if (AppState.track) drawTrack();
}

function doTrack(e) {
  e.preventDefault();
  const k = $('#t-kode').value.trim().toUpperCase();
  if (!k) return;
  run('trackPesanan', [k], d => { AppState.track = d; drawTrack(); });
}

function drawTrack() {
  const d = AppState.track;
  if (!d) return;
  const aktifIdx = d.status_bayar === 'Menunggu pembayaran' ? 0 : Math.max(1, LANGKAH.indexOf(d.status_pesanan));
  const steps = LANGKAH.map((l, i) => {
    const cls = i < aktifIdx ? 'done' : i === aktifIdx ? 'done now' : '';
    return `<li class="${cls}"><span class="dot">${i <= aktifIdx ? svg('check') : ''}</span>${l}</li>`;
  }).join('');
  const batal = d.status_bayar === 'Dibatalkan' || d.status_pesanan === 'Dibatalkan';
  $('#track-out').innerHTML = `
    <div class="card-soft" style="margin-top:6px">
      <div class="row" style="justify-content:space-between"><b>Meja ${esc(d.meja)}</b><span class="pill ${batal ? 'bad' : d.status_pesanan === 'Selesai' ? 'ok' : 'info'}">${batal ? 'Dibatalkan' : esc(d.status_pesanan)}</span></div>
      <p class="small muted">${jam(d.waktu)} · ${esc(d.nama)}</p>
      ${batal ? '<p>Pesanan ini dibatalkan. Silakan hubungi kasir.</p>' : `<ol class="steps">${steps}</ol>`}
      <ul style="padding-left:18px;margin:8px 0">${d.items.map(i => `<li>${i.qty}× ${esc(i.nama_menu)}${i.catatan ? ` <span class="muted small">(${esc(i.catatan)})</span>` : ''}</li>`).join('')}</ul>
      <div class="row" style="justify-content:space-between;margin-top:8px"><span class="muted">Total</span><b class="price num">${rp(d.total)}</b></div>
      ${d.status_bayar === 'Menunggu pembayaran' && !batal ? `<div class="qr-box" data-qr="EH:${esc(d.kode)}"></div><p class="small muted" style="text-align:center">Tunjukkan QR ini ke kasir.</p>` : ''}
      <div style="margin-top:12px"><button class="btn btn-ghost btn-sm" onclick="openStruk(AppState.track)">${svg('print')} Lihat Struk</button></div>
    </div>`;
  isiQr();
}

/* ============================================================
 * 6. LOGIN STAF
 * ============================================================ */
function renderLogin() {
  $('#main').innerHTML = `
    <section class="login-wrap">
      <div class="card login-card">
        <span class="brand-mark">${svg('leaf')}</span>
        <h1>Login Staf</h1>
        <p class="muted">Masukkan username dan PIN Anda.</p>
        <form onsubmit="doLogin(event)">
          <label class="field"><span>Username</span><input class="input" id="l-user" autocomplete="username" required></label>
          <label class="field"><span>PIN</span><input class="input" id="l-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="current-password" required></label>
          <button class="btn btn-primary btn-lg btn-block" id="l-btn">Masuk</button>
        </form>
        <p class="foot">PIN dikunci sementara setelah 5 kali salah.</p>
        <div style="margin-top:10px"><button class="link" onclick="go('beranda')">Kembali ke beranda</button></div>
      </div>
    </section>`;
  setTimeout(() => { const u = $('#l-user'); if (u) u.focus(); }, 80);
}

async function doLogin(e) {
  e.preventDefault();
  const u = $('#l-user').value.trim();
  const p = $('#l-pin').value.trim();
  const btn = $('#l-btn');
  btn.disabled = true;
  const d = await run('login', [u, p], dd => {
    AppState.token = dd.token;
    AppState.user = dd.user;
    toast('Selamat datang, ' + dd.user.nama);
  });
  btn.disabled = false;
  if (d) { bersihkanCache(); go(homeRoute()); panaskanCache(); }
}

/* ============================================================
 * 7. KASIR / POS
 * ============================================================ */
function renderPOS() {
  const p = AppState.pos;
  $('#main').innerHTML = `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Kasir (POS)</h1>
          <p id="shift-line">Memuat shift…</p>
        </div>
        <div class="seg" role="tablist" aria-label="Jenis pesanan">
          <button role="tab" aria-selected="${p.tab === 'baru'}" class="${p.tab === 'baru' ? 'on' : ''}" onclick="posTab('baru')">Pesanan Baru</button>
          <button role="tab" aria-selected="${p.tab === 'mandiri'}" class="${p.tab === 'mandiri' ? 'on' : ''}" onclick="posTab('mandiri')">Pesanan Mandiri <span class="badge" id="pending-count">0</span></button>
        </div>
      </header>
      <div id="shift-alert"></div>
      <div id="pos-body"></div>
    </div>`;
  refreshPOS(true);
  startPoll(() => refreshPOS(false), 15000);
}

function posTab(t) {
  AppState.pos.tab = t;
  renderPOS();
}

function refreshPOS(first) {
  return sRun('getDataPos', [], d => {
    const p = AppState.pos;
    p.data = d;
    p.pending = d.pending || [];
    AppState.set = Object.assign({}, AppState.set, d.set || {});
    AppState.shift = d.shift;
    if (!$('#pos-body')) return;
    const sl = $('#shift-line');
    sl.textContent = d.shift
      ? `Shift ${d.shift.shift_id} · Kasir ${d.shift.kasir} · Buka ${jam(d.shift.buka)}`
      : 'Shift belum dibuka';
    $('#pending-count').textContent = p.pending.length;
    $('#shift-alert').innerHTML = d.shift ? '' : `
      <div class="card" style="border-color:var(--orange);display:flex;gap:12px;align-items:center;flex-wrap:wrap">
        ${svg('alert')}<span style="flex:1">Belum ada shift terbuka. Buka shift untuk mulai menerima pembayaran.</span>
        <button class="btn btn-accent btn-sm" onclick="go('shift')">Buka Shift</button>
      </div>`;
    drawPosBody();
    if (first) updateCartBadge();
  });
}

function drawPosBody() {
  const p = AppState.pos;
  if (!p.data) { $('#pos-body').innerHTML = '<div class="skeleton tall"></div>'; return; }
  if (p.tab === 'mandiri') { drawMandiri(); return; }
  const menu = p.data.menu.filter(m => m.aktif !== false);
  const cats = kategoriList(menu);
  if (!p.cat) p.cat = 'Semua';
  const list = menu.filter(m => (p.cat === 'Semua' || m.kategori === p.cat) &&
    (!p.q || m.nama.toLowerCase().includes(p.q.toLowerCase())));
  $('#pos-body').innerHTML = `
    <div class="pos-grid">
      <section aria-label="Daftar menu">
        <div class="searchbar"><span>${svg('search')}</span>
          <label class="sr-only" for="pos-q">Cari menu</label>
          <input id="pos-q" placeholder="Cari menu…" value="${esc(p.q || '')}" oninput="posSearch(this.value)" autocomplete="off"></div>
        <div class="chips" style="margin:12px 0">${cats.map(c => `<button class="chip ${p.cat === c ? 'on' : ''}" onclick="posCat('${esc(c)}')">${esc(c)}</button>`).join('')}</div>
        <div class="menu-grid" id="pos-grid">${list.length ? list.map(m => posCard(m)).join('') : '<div class="empty card" style="grid-column:1/-1">Menu tidak ditemukan.</div>'}</div>
      </section>
      <aside class="card pos-cart" id="pos-cart" aria-label="Pesanan aktif"></aside>
    </div>`;
  drawPosCart();
}

function posCard(m) {
  const habis = !m.tersedia;
  const inCart = (AppState.pos.items || []).find(l => l.menu_id === m.id);
  return `
    <article class="menu-card pos-card ${habis ? 'is-out' : ''} ${inCart ? 'sel' : ''}" ${habis ? '' : `onclick="posAdd('${esc(m.id)}')"`} role="button" tabindex="${habis ? -1 : 0}" aria-disabled="${habis}" aria-label="${esc(m.nama)} ${rp(m.harga)}${habis ? ', habis' : ''}" onkeydown="if(event.key==='Enter'&&!${habis})posAdd('${esc(m.id)}')">
      <div class="menu-photo">${thumb(m)}${habis ? '<span class="tag-out">Habis</span>' : ''}${inCart ? `<span class="badge" style="position:absolute;left:8px;top:8px">${inCart.qty}</span>` : ''}</div>
      <div class="menu-info"><h3>${esc(m.nama)}</h3><div class="menu-foot"><span class="price">${rp(m.harga)}</span></div></div>
    </article>`;
}

function posSearch(v) {
  AppState.pos.q = v;
  drawPosBody();
  const el = $('#pos-q');
  if (el) { el.focus(); el.setSelectionRange(v.length, v.length); }
}
function posCat(c) { AppState.pos.cat = c; drawPosBody(); }

function posAdd(id) {
  const p = AppState.pos;
  const m = (p.data && p.data.menu || []).find(x => x.id === id);
  if (!m || !m.tersedia) { toast('Menu habis.', 'warn'); return; }
  p.items = p.items || [];
  const l = p.items.find(x => x.menu_id === id);
  if (l) l.qty = Math.min(99, l.qty + 1);
  else p.items.push({ menu_id: id, nama: m.nama, harga: m.harga, qty: 1, catatan: '' });
  drawPosBody();
}

function posQty(id, d) {
  const p = AppState.pos;
  const l = (p.items || []).find(x => x.menu_id === id);
  if (!l) return;
  l.qty += d;
  p.items = p.items.filter(x => x.qty > 0);
  drawPosCart();
  const grid = $('#pos-grid');
  if (grid) drawPosBody();
}

function posNote(id, v) {
  const l = (AppState.pos.items || []).find(x => x.menu_id === id);
  if (l) l.catatan = String(v).slice(0, 120);
}

function posClear() {
  AppState.pos.items = [];
  AppState.pos.nama = '';
  AppState.pos.meja = '';
  drawPosBody();
}

function previewTotal(lines, promo) {
  const s = AppState.set || {};
  const sub = lines.reduce((a, l) => a + l.qty * l.harga_satuan, 0);
  let diskon = 0;
  if (promo) diskon = promo.tipe === 'persen' ? Math.round(sub * promo.nilai / 100) : promo.nilai;
  diskon = Math.max(0, Math.min(diskon, sub));
  const base = sub - diskon;
  const svc = Math.round(base * (Number(s.service_persen) || 0) / 100);
  const pjk = Math.round((base + svc) * (Number(s.pajak_persen) || 0) / 100);
  return { sub, diskon, svc, pjk, total: base + svc + pjk };
}

function drawPosCart() {
  const box = $('#pos-cart');
  if (!box) return;
  const p = AppState.pos;
  const items = (p.items || []).map(l => ({ menu_id: l.menu_id, nama: l.nama, qty: l.qty, harga_satuan: l.harga, catatan: l.catatan }));
  const pv = previewTotal(items, null);
  box.innerHTML = `
    <div class="cart-head"><h2>Pesanan Aktif</h2><button class="link danger" onclick="posClear()" ${items.length ? '' : 'disabled'}>Kosongkan</button></div>
    <div class="grid-2">
      <label class="field"><span>Nama pelanggan</span><input class="input" maxlength="60" value="${esc(p.nama)}" oninput="AppState.pos.nama=this.value" placeholder="Tamu"></label>
      <label class="field"><span>Meja / takeaway</span><input class="input" maxlength="20" value="${esc(p.meja)}" oninput="AppState.pos.meja=this.value" placeholder="Meja 03"></label>
    </div>
    ${items.length ? `<ul class="cart-lines" aria-label="Item pesanan">${items.map(l => `
      <li class="cart-line">
        <div class="top">
          <div><b>${esc(l.nama)}</b><div class="sub num">${rp(l.harga_satuan)} × ${l.qty} = ${rp(l.harga_satuan * l.qty)}</div></div>
          <div class="qty">
            <button onclick="posQty('${esc(l.menu_id)}',-1)" aria-label="Kurangi ${esc(l.nama)}">${svg('minus')}</button>
            <span>${l.qty}</span>
            <button onclick="posQty('${esc(l.menu_id)}',1)" aria-label="Tambah ${esc(l.nama)}">${svg('plus')}</button>
          </div>
        </div>
        <input class="input note" maxlength="120" placeholder="Catatan item" value="${esc(l.catatan)}" oninput="posNote('${esc(l.menu_id)}',this.value)" aria-label="Catatan ${esc(l.nama)}">
      </li>`).join('')}</ul>`
      : `<div class="empty-cart">${svg('cart')}<p>Pilih menu di sebelah kiri.</p></div>`}
    <dl class="totals">
      <div><dt>Subtotal</dt><dd class="num">${rp(pv.sub)}</dd></div>
      <div><dt>Service (${AppState.set.service_persen || 0}%)</dt><dd class="num">${rp(pv.svc)}</dd></div>
      <div><dt>Pajak (${AppState.set.pajak_persen || 0}%)</dt><dd class="num">${rp(pv.pjk)}</dd></div>
      <div class="grand"><dt>Perkiraan</dt><dd class="price num">${rp(pv.total)}</dd></div>
    </dl>
    <div class="cart-actions">
      <button class="btn btn-accent btn-lg btn-block" ${items.length && AppState.shift ? '' : 'disabled'} onclick="openPay('baru')">Bayar Sekarang</button>
      ${!AppState.shift ? '<p class="small muted" style="text-align:center">Buka shift untuk menerima pembayaran.</p>' : ''}
    </div>`;
}

function drawMandiri() {
  const p = AppState.pos;
  const list = p.pending || [];
  const tombolScan = `<button class="btn btn-primary" style="margin-bottom:12px" onclick="bukaScan()">${svg('search')} Scan QR Pesanan</button>`;
  $('#pos-body').innerHTML = tombolScan + (list.length ? `<div class="order-list">${list.map(o => `
    <article class="order-card">
      <div class="row" style="justify-content:space-between">
        <b style="font-family:var(--font-head);font-size:1.1rem">${esc(o.nama)} · Meja ${esc(o.meja)}</b>
        <span class="pill warn">Menunggu pembayaran</span>
      </div>
      <div class="small muted">Kode <b class="num">${esc(o.kode)}</b> · ${jam(o.waktu)}</div>
      <ul>${o.items.map(i => `<li>${i.qty}× ${esc(i.nama_menu)}${i.catatan ? ` <span class="muted">(${esc(i.catatan)})</span>` : ''}</li>`).join('')}</ul>
      <div class="row" style="justify-content:space-between;margin-top:4px">
        <span class="muted">Perkiraan</span><b class="price num">${rp(o.total)}</b>
      </div>
      <button class="btn btn-accent btn-block" ${AppState.shift ? '' : 'disabled'} onclick="openPay('mandiri','${esc(o.trx_id)}')">Konfirmasi &amp; Bayar</button>
    </article>`).join('')}</div>`
    : `<div class="empty card">Belum ada pesanan mandiri yang menunggu pembayaran.</div>`);
}

/* ---------- Pembayaran ---------- */
function openPay(mode, trxId) {
  const p = AppState.pos;
  let total = 0;
  if (mode === 'baru') {
    total = previewTotal((p.items || []).map(l => ({ qty: l.qty, harga_satuan: l.harga })), null).total;
    AppState.pay = { mode, trxId: null, rows: [{ metode: 'Cash', jumlah: 0, referensi: '' }], promo: '', lines: p.items };
  } else {
    const o = (p.pending || []).find(x => x.trx_id === trxId);
    if (!o) { toast('Pesanan tidak ditemukan.', 'warn'); return; }
    total = o.total;
    AppState.pay = { mode, trxId, rows: [{ metode: 'Cash', jumlah: 0, referensi: '' }], promo: '', lines: o.items, nama: o.nama, meja: o.meja };
  }
  AppState.pay.baseTotal = total;
  AppState.pay.rows[0].jumlah = total;
  openModal('Pembayaran', payHtml(), `
    <button class="btn btn-ghost" onclick="closeModal()">Batal</button>
    <button class="btn btn-primary" id="pay-ok" onclick="payConfirm()">Konfirmasi Pembayaran</button>`, 'wide');
  payRecalc();
}

function promoOptions() {
  const promos = (AppState.pos.data && AppState.pos.data.promos) || [];
  return `<option value="">Tanpa diskon</option>` + promos.map(x =>
    `<option value="${esc(x.promo_id)}" ${AppState.pay.promo === x.promo_id ? 'selected' : ''}>${esc(x.nama)} (${x.tipe === 'persen' ? x.nilai + '%' : rp(x.nilai)})</option>`).join('');
}

function payHtml() {
  const pay = AppState.pay;
  const rows = pay.rows.map((r, i) => `
    <div class="pay-row" data-i="${i}">
      <label class="field" style="margin:0"><span>Metode</span>
        <select class="select" onchange="payRow(${i},'metode',this.value)">
          ${['Cash', 'QRIS', 'Transfer', 'EDC', 'Kasbon'].map(m => `<option ${r.metode === m ? 'selected' : ''}>${m}</option>`).join('')}
        </select></label>
      <label class="field" style="margin:0"><span>Jumlah (Rp)</span>
        <input class="input num" type="number" inputmode="numeric" min="0" value="${r.jumlah}" oninput="payRow(${i},'jumlah',this.value)"></label>
      <button class="icon-btn del" onclick="payDel(${i})" aria-label="Hapus metode" ${pay.rows.length < 2 ? 'disabled' : ''}>${svg('x')}</button>
      ${r.metode !== 'Cash' ? `<label class="field ref" style="margin:0"><span>Referensi (opsional)</span><input class="input" maxlength="60" value="${esc(r.referensi)}" oninput="payRow(${i},'referensi',this.value)"></label>` : ''}
    </div>`).join('');
  return `
    <div class="pay-total"><span>Total tagihan</span><b class="num" id="pay-total">${rp(pay.baseTotal)}</b></div>
    <div class="field" style="margin-bottom:12px"><span>Promo / diskon</span>
      <select class="select" onchange="payPromo(this.value)">${promoOptions()}</select></div>
    <div class="quick">
      <button class="btn btn-light btn-sm" onclick="payPas()">Pas (Tunai)</button>
      <button class="btn btn-light btn-sm" onclick="payAdd()">${svg('plus')} Metode lain</button>
    </div>
    <div id="pay-rows">${rows}</div>
    <div class="pay-summary">
      <span>Diterima <b class="num" id="pay-recv">${rp(0)}</b></span>
      <span>Kembalian <b class="num" id="pay-change">${rp(0)}</b></span>
    </div>
    <p class="small muted" style="margin-top:8px">Total akhir dihitung ulang oleh server. Non-tunai dikonfirmasi manual sesuai bukti transaksi.</p>`;
}

function currentTotal() {
  const pay = AppState.pay;
  const promos = (AppState.pos.data && AppState.pos.data.promos) || [];
  const promo = promos.find(x => x.promo_id === pay.promo) || null;
  const lines = pay.lines.map(l => ({ qty: l.qty, harga_satuan: l.harga_satuan || l.harga }));
  return previewTotal(lines, promo).total;
}

function payRecalc() {
  const pay = AppState.pay;
  if (!pay) return;
  const tot = currentTotal();
  const t = $('#pay-total'); if (t) t.textContent = rp(tot);
  const recv = pay.rows.reduce((s, r) => s + (Number(r.jumlah) || 0), 0);
  const r = $('#pay-recv'); if (r) r.textContent = rp(recv);
  const c = $('#pay-change'); if (c) c.textContent = rp(Math.max(0, recv - tot));
  const ok = $('#pay-ok'); if (ok) ok.disabled = recv < tot || recv <= 0;
}

function kasbonHtml() {
  const pay = AppState.pay;
  if (!pay.rows.some(r => r.metode === 'Kasbon')) return '';
  return `<div class="card-soft" style="margin-top:10px"><p class="small">Kasbon dicatat di menu Tagihan (jatuh tempo 7 hari). Nama pelanggan wajib diisi di pesanan.</p>
    <label class="field" style="margin:0"><span>Nomor WA pelanggan (opsional)</span><input class="input" inputmode="tel" maxlength="16" value="${esc(pay.hp || '')}" oninput="AppState.pay.hp=this.value"></label></div>`;
}

function payRow(i, k, v) {
  AppState.pay.rows[i][k] = k === 'jumlah' ? Math.max(0, Math.round(Number(v) || 0)) : v;
  if (k === 'metode') { refreshPayRows(); return; }
  payRecalc();
}
function payDel(i) {
  if (AppState.pay.rows.length < 2) return;
  AppState.pay.rows.splice(i, 1);
  refreshPayRows();
}
function payAdd() {
  AppState.pay.rows.push({ metode: 'QRIS', jumlah: 0, referensi: '' });
  refreshPayRows();
}
function payPas() {
  AppState.pay.rows = [{ metode: 'Cash', jumlah: currentTotal(), referensi: '' }];
  refreshPayRows();
}
function payPromo(v) {
  AppState.pay.promo = v;
  payRecalc();
}
function refreshPayRows() {
  const body = $('#modal-root .modal-body');
  if (!body) return;
  body.innerHTML = payHtml() + kasbonHtml();
  payRecalc();
}

async function payConfirm() {
  const pay = AppState.pay;
  const payments = pay.rows.map(r => ({ metode: r.metode, jumlah: Number(r.jumlah) || 0, referensi: r.referensi || '' })).filter(x => x.jumlah > 0);
  const btn = $('#pay-ok');
  btn.disabled = true;
  const done = d => {
    closeModal();
    AppState.pos.items = pay.mode === 'baru' ? [] : AppState.pos.items;
    if (pay.mode === 'baru') { AppState.pos.nama = ''; AppState.pos.meja = ''; }
    AppState.pay = null;
    openStruk(d);
    refreshPOS(false);
    toast('Pembayaran tercatat' + (d.kembalian ? ' · kembalian ' + rp(d.kembalian) : ''));
  };
  let res;
  if (pay.mode === 'baru') {
    res = await sRun('posCreateSale', [{
      nama: AppState.pos.nama, meja: AppState.pos.meja, promo_id: pay.promo || '', payments, hp: pay.hp || '',
      items: (AppState.pos.items || []).map(l => ({ menu_id: l.menu_id, qty: l.qty, catatan: l.catatan }))
    }], done);
  } else {
    res = await sRun('posBayarPesanan', [{ trx_id: pay.trxId, promo_id: pay.promo || '', payments, hp: pay.hp || '' }], done);
  }
  if (!res) { btn.disabled = false; payRecalc(); }
}

/* ---------- Struk ---------- */
function strukHtml(d, w) {
  const s = AppState.set || {};
  const pays = (d.pembayaran || []).map(p => `<div class="ln"><span>${esc(p.metode)}${p.referensi ? ' · ' + esc(p.referensi) : ''}</span><span class="num">${rp(p.jumlah)}</span></div>`).join('');
  return `
    <div class="struk w${w || 80}" id="struk-area">
      <h3>${esc(s.nama_kafe || 'El Haqi')}</h3>
      <div class="c">${esc(s.alamat || '')}<br>${esc(s.telepon || '')}</div>
      <hr>
      <div class="ln"><span>No.</span><span>${esc(d.kode)}</span></div>
      <div class="ln"><span>Waktu</span><span>${jam(d.waktu)}</span></div>
      <div class="ln"><span>Pelanggan</span><span>${esc(d.nama)}</span></div>
      <div class="ln"><span>Meja</span><span>${esc(d.meja)}</span></div>
      <hr>
      ${(d.items || []).map(i => `<div class="it"><div class="ln"><span>${esc(i.nama_menu)}</span></div><small class="ln" style="padding-left:0"><span>${i.qty} × ${nf(i.harga_satuan)}</span><span class="num">${nf(i.qty * i.harga_satuan)}</span></small>${i.catatan ? `<small>${esc(i.catatan)}</small>` : ''}</div>`).join('')}
      <hr>
      <div class="ln"><span>Subtotal</span><span class="num">${nf(d.subtotal)}</span></div>
      ${d.diskon ? `<div class="ln"><span>Diskon</span><span class="num">-${nf(d.diskon)}</span></div>` : ''}
      <div class="ln"><span>Service</span><span class="num">${nf(d.service)}</span></div>
      <div class="ln"><span>Pajak</span><span class="num">${nf(d.pajak)}</span></div>
      <div class="ln" style="font-weight:700;font-size:14px"><span>TOTAL</span><span class="num">${rp(d.total)}</span></div>
      <hr>
      ${pays}
      ${d.kembalian ? `<div class="ln"><span>Kembalian</span><span class="num">${rp(d.kembalian)}</span></div>` : ''}
      <hr>
      <div class="c">${esc(s.struk_footer || 'Terima kasih!')}</div>
    </div>`;
}

function openStruk(d) {
  if (!d) return;
  AppState.strukData = d;
  openModal('Struk', `
    <div class="row" style="justify-content:center;margin-bottom:10px">
      <label class="small muted">Ukuran kertas
        <select class="select" id="struk-w" style="width:auto;display:inline-block;margin-left:6px;min-height:40px" onchange="gantiLebarStruk(this.value)">
          <option value="58" ${Number((AppState.set || {}).struk_lebar) === 58 ? 'selected' : ''}>58 mm</option><option value="80" ${Number((AppState.set || {}).struk_lebar) === 58 ? '' : 'selected'}>80 mm</option>
        </select></label>
    </div>
    ${strukPratinjau(d)}
    ${strukAksi()}`,
    `<button class="btn btn-ghost" onclick="closeModal()">Tutup</button>
     <button class="btn btn-primary" onclick="printStruk()">${svg('print')} Cetak</button>`, 'modal-struk');
}

function printStruk() {
  document.body.classList.add('printing');
  setTimeout(() => {
    window.print();
    setTimeout(() => document.body.classList.remove('printing'), 300);
  }, 50);
}

/* ============================================================
 * 8. SHIFT
 * ============================================================ */
function renderShift() {
  $('#main').innerHTML = `
    <div class="page narrow">
      <header class="page-head"><div><h1>Shift Kasir</h1><p>Rekonsiliasi laci kas dan rekap otomatis.</p></div></header>
      <div id="shift-body"><div class="skeleton tall"></div></div>
      <div id="void-box"></div>
    </div>`;
  sRun('getShiftStatus', [], d => drawShift(d));
  drawVoidBox();
}

function drawShift(d) {
  const box = $('#shift-body');
  if (!box) return;
  const sh = d.shift, r = d.rekap;
  if (!sh) {
    box.innerHTML = `
      <div class="card">
        <h2>Belum ada shift terbuka</h2>
        <p class="muted">Hitung uang tunai di laci, lalu isi kas awal.</p>
        <label class="field"><span>Kas awal (Rp)</span><input class="input num" id="kas-awal" type="number" inputmode="numeric" min="0" value="0"></label>
        <button class="btn btn-primary btn-block" onclick="bukaShiftUi()">Buka Shift</button>
      </div>`;
    return;
  }
  const metode = Object.keys(r.per_metode).map(k => `<tr><td>${esc(k)}</td><td class="r num">${rp(r.per_metode[k])}</td></tr>`).join('') || '<tr><td colspan="2" class="muted">Belum ada pembayaran.</td></tr>';
  box.innerHTML = `
    <div class="kpis">
      <div class="kpi"><small>Kas awal</small><b class="num">${rp(sh.kas_awal)}</b></div>
      <div class="kpi"><small>Omzet shift</small><b class="num">${rp(r.omzet)}</b></div>
      <div class="kpi"><small>Transaksi</small><b class="num">${r.jumlah_trx}</b></div>
      <div class="kpi accent"><small>Kas seharusnya</small><b class="num">${rp(r.kas_seharusnya)}</b></div>
    </div>
    <div class="card" style="margin-top:14px">
      <h2 style="font-size:1.1rem">Rekap per metode</h2>
      <div class="table-wrap"><table><tbody>${metode}</tbody></table></div>
    </div>
    <div class="card" style="margin-top:14px">
      <h2 style="font-size:1.1rem">Tutup shift</h2>
      <label class="field"><span>Kas fisik di laci (Rp)</span>
        <input class="input num" id="kas-fisik" type="number" inputmode="numeric" min="0" oninput="shiftSelisih(this.value)"></label>
      <p class="stat-line" id="selisih-line">Selisih akan tampil setelah kas fisik diisi.</p>
      <button class="btn btn-accent btn-block" style="margin-top:12px" onclick="tutupShiftUi()">Tutup Shift</button>
    </div>`;
  AppState.shift = sh;
  AppState.shiftRekap = r;
}

function shiftSelisih(v) {
  const r = AppState.shiftRekap;
  if (!r) return;
  const sel = (Number(v) || 0) - r.kas_seharusnya;
  const el = $('#selisih-line');
  el.innerHTML = `Selisih: <b class="num" style="color:${sel === 0 ? 'var(--ok)' : 'var(--danger)'}">${sel >= 0 ? '+' : ''}${rp(sel)}</b> ${sel === 0 ? '· pas' : sel > 0 ? '· lebih' : '· kurang'}`;
}

function bukaShiftUi() {
  const v = Number($('#kas-awal').value) || 0;
  run('bukaShift', [AppState.token, { kas_awal: v }], () => { toast('Shift dibuka.'); renderShift(); });
}

function tutupShiftUi() {
  const v = $('#kas-fisik').value;
  if (v === '') { toast('Isi kas fisik terlebih dahulu.', 'warn'); return; }
  sRun('tutupShift', [{ kas_fisik: Number(v) }], res => {
    openModal('Shift Ditutup', `
      <div class="kpis" style="grid-template-columns:1fr 1fr">
        <div class="kpi"><small>Kas seharusnya</small><b class="num">${rp(res.kas_seharusnya)}</b></div>
        <div class="kpi"><small>Kas fisik</small><b class="num">${rp(res.kas_fisik)}</b></div>
      </div>
      <p style="margin-top:12px">Selisih: <b class="num">${res.selisih >= 0 ? '+' : ''}${rp(res.selisih)}</b></p>
      <p class="muted small">Rekap ${res.rekap.jumlah_trx} transaksi dengan omzet ${rp(res.rekap.omzet)} telah disimpan.</p>`,
      `<button class="btn btn-primary" onclick="closeModal();renderShift()">Selesai</button>`);
  });
}

function drawVoidBox() {
  $('#void-box').innerHTML = `
    <div class="card" style="margin-top:14px">
      <h2 style="font-size:1.1rem">Batalkan transaksi</h2>
      <p class="small muted">Wajib PIN owner. Stok dikembalikan bila bahan belum dipakai dapur.</p>
      <div class="grid-2">
        <label class="field"><span>Kode transaksi</span><input class="input code-input" id="void-kode" maxlength="8" autocomplete="off"></label>
        <label class="field"><span>PIN owner</span><input class="input" id="void-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label>
      </div>
      <button class="btn btn-danger btn-block" onclick="batalkanTrx()">Batalkan Transaksi</button>
    </div>`;
}

function batalkanTrx() {
  const kode = $('#void-kode').value.trim().toUpperCase();
  const pin = $('#void-pin').value.trim();
  if (!kode || !pin) { toast('Isi kode transaksi dan PIN owner.', 'warn'); return; }
  sRun('posBatalkan', [{ kode, pin }], () => {
    toast('Transaksi ' + kode + ' dibatalkan.');
    $('#void-kode').value = '';
    $('#void-pin').value = '';
  });
}

/* ============================================================
 * 9. LAYAR DAPUR / BAR
 * ============================================================ */
function renderDapur() {
  $('#main').innerHTML = `
    <div class="page">
      <header class="page-head">
        <div><h1>Layar Dapur</h1><p id="dapur-meta">Diperbarui otomatis setiap 12 detik.</p></div>
        <button class="btn btn-light btn-sm" id="snd-btn" onclick="toggleSound()" aria-pressed="${AppState.sound}">${svg('volume')} ${AppState.sound ? 'Suara aktif' : 'Aktifkan suara'}</button>
      </header>
      <div class="kanban" id="kanban"><div class="skeleton tall"></div></div>
    </div>`;
  dapurLoad();
  startPoll(dapurLoad, 12000);
}

function dapurLoad() {
  return sRun('listDapur', [], list => {
    const baru = list.some(o => !AppState.dapurIds[o.trx_id]) && Object.keys(AppState.dapurIds).length > 0;
    AppState.dapur = list;
    AppState.dapurIds = {};
    list.forEach(o => { AppState.dapurIds[o.trx_id] = true; });
    if (baru && AppState.sound) beep();
    drawKanban();
    const meta = $('#dapur-meta');
    if (meta) meta.textContent = `${list.length} pesanan aktif · diperbarui ${new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit' })}`;
  });
}

function drawKanban() {
  const el = $('#kanban');
  if (!el) return;
  const kol = [['Diterima', 'Baru masuk'], ['Diproses', 'Sedang dibuat'], ['Siap', 'Siap diantar']];
  el.innerHTML = kol.map(([st, judul]) => {
    const items = AppState.dapur.filter(o => o.status === st);
    return `
      <section class="kcol" aria-label="${judul}">
        <h2>${judul} <span class="pill">${items.length}</span></h2>
        ${items.length ? items.map(kartuDapur).join('') : '<div class="empty small">Tidak ada pesanan.</div>'}
      </section>`;
  }).join('');
}

function kartuDapur(o) {
  const menit = Math.max(0, Math.floor((Date.now() - o.waktu) / 60000));
  const next = { Diterima: ['Diproses', 'Mulai dibuat'], Diproses: ['Siap', 'Tandai siap'], Siap: ['Selesai', 'Sudah diantar'] }[o.status];
  return `
    <article class="kcard st-${o.status} ${menit > 10 ? 'late' : ''}">
      <div class="head">
        <div><b>${o.sumber === 'Pelanggan' ? 'Meja ' : ''}${esc(o.meja)}</b><div class="small muted">${esc(o.nama)} · ${esc(o.kode)}</div></div>
        <span class="pill ${menit > 10 ? 'bad' : 'info'}">${svg('clock')} ${menit} mnt</span>
      </div>
      <ul>${o.items.map(i => `<li><span class="q">${i.qty}×</span><span>${esc(i.nama_menu)}${i.catatan ? `<small>${esc(i.catatan)}</small>` : ''}</span></li>`).join('')}</ul>
      <button class="btn btn-primary btn-sm" onclick="dapurNext('${esc(o.trx_id)}','${next[0]}')">${next[1]}</button>
    </article>`;
}

function dapurNext(id, status) {
  const o = AppState.dapur.find(x => x.trx_id === id);
  if (o) o.status = status;
  drawKanban();
  sRun('ubahStatusPesanan', [{ trx_id: id, status }], () => dapurLoad());
}

function toggleSound() {
  AppState.sound = !AppState.sound;
  if (AppState.sound) {
    try {
      AppState.ac = AppState.ac || new (window.AudioContext || window.webkitAudioContext)();
      beep();
    } catch (e) { /* audio tidak didukung */ }
  }
  const b = $('#snd-btn');
  if (b) {
    b.innerHTML = `${svg('volume')} ${AppState.sound ? 'Suara aktif' : 'Aktifkan suara'}`;
    b.setAttribute('aria-pressed', AppState.sound);
  }
}

function beep() {
  try {
    const ac = AppState.ac;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.frequency.value = 880;
    g.gain.value = 0.08;
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.18);
  } catch (e) { /* abaikan */ }
}

/* ============================================================
 * 10. INVENTORI & PEMBELIAN
 * ============================================================ */
const INV = { tab: 'bahan', q: '' };

function renderInventori() {
  const u = AppState.user.peran;
  const bisaKelola = u === 'owner' || u === 'purchasing';
  $('#main').innerHTML = `
    <div class="page">
      <header class="page-head">
        <div><h1>Inventori &amp; Pembelian</h1><p>${bisaKelola ? 'Kelola stok, opname, dan pembelian.' : 'Cek ketersediaan bahan.'}</p></div>
        ${u === 'owner' ? '<button class="btn btn-primary btn-sm" onclick="openBahanForm()">Bahan Baru</button>' : ''}
      </header>
      ${bisaKelola ? `<div class="seg" role="tablist"><button role="tab" class="${INV.tab === 'bahan' ? 'on' : ''}" onclick="invTab('bahan')">Stok Bahan</button><button role="tab" class="${INV.tab === 'beli' ? 'on' : ''}" onclick="invTab('beli')">Pembelian</button></div>` : ''}
      <div id="inv-body"><div class="skeleton tall"></div></div>
    </div>`;
  if (!bisaKelola) INV.tab = 'bahan';
  drawInv();
}

function invTab(t) {
  INV.tab = t;
  renderInventori();
}

function drawInv() {
  if (INV.tab === 'beli') return loadBeli();
  sRun('listBahan', [], list => {
    AppState.bahan = list;
    const u = AppState.user.peran;
    const bisaOpname = u === 'owner' || u === 'purchasing';
    const body = $('#inv-body');
    if (!body) return;
    const rows = list.map(b => `
      <tr>
        <td><b>${esc(b.nama)}</b><div class="small muted">${esc(b.supplier)}</div></td>
        <td class="r num">${nf(b.stok)} ${esc(b.satuan)}</td>
        <td class="r num">${nf(b.minimum)} ${esc(b.satuan)}</td>
        <td>${b.kritis ? '<span class="pill bad">Kritis</span>' : '<span class="pill ok">Aman</span>'}</td>
        ${b.harga_wac !== null ? `<td class="r num">${rp(b.harga_wac)}</td>` : ''}
        <td class="r">
          ${bisaOpname ? `<button class="btn btn-ghost btn-sm" onclick="openOpname('${esc(b.bahan_id)}')">Opname</button>` : ''}
          ${u === 'owner' ? `<button class="icon-btn" style="display:inline-grid;width:40px;height:40px;min-width:40px" onclick="openBahanForm('${esc(b.bahan_id)}')" aria-label="Edit ${esc(b.nama)}">${svg('edit')}</button>` : ''}
        </td>
      </tr>`).join('');
    body.innerHTML = `
      <div class="searchbar" style="margin:14px 0"><span>${svg('search')}</span>
        <label class="sr-only" for="inv-q">Cari bahan</label>
        <input id="inv-q" placeholder="Cari bahan…" oninput="invFilter(this.value)" value="${esc(INV.q)}"></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Bahan</th><th class="r">Stok</th><th class="r">Minimum</th><th>Status</th>${list.length && list[0].harga_wac !== null ? '<th class="r">Harga WAC</th>' : ''}<th class="r">Aksi</th></tr></thead>
        <tbody id="inv-rows">${rows || '<tr><td colspan="6" class="empty">Belum ada bahan.</td></tr>'}</tbody>
      </table></div>`;
    invFilter(INV.q);
  });
}

function invFilter(v) {
  INV.q = v;
  document.querySelectorAll('#inv-rows tr').forEach(tr => {
    tr.hidden = v && tr.textContent.toLowerCase().indexOf(v.toLowerCase()) === -1;
  });
}

function openOpname(id) {
  const b = AppState.bahan.find(x => x.bahan_id === id);
  if (!b) return;
  openModal('Stok Opname: ' + b.nama, `
    <p class="muted">Sistem mencatat <b class="num">${nf(b.stok)} ${esc(b.satuan)}</b>. Isi jumlah fisik hasil hitung.</p>
    <label class="field"><span>Stok fisik (${esc(b.satuan)})</span><input class="input num" name="stok_fisik" type="number" min="0" step="any" inputmode="decimal"></label>
    <label class="field"><span>Alasan koreksi</span><input class="input" name="alasan" maxlength="120" placeholder="Misal: selisih hitung rutin"></label>`,
    `<button class="btn btn-ghost" onclick="closeModal()">Batal</button>
     <button class="btn btn-primary" onclick="saveOpname('${esc(id)}')">Simpan Opname</button>`);
}

function saveOpname(id) {
  const d = modalData();
  sRun('stokOpname', [{ bahan_id: id, stok_fisik: d.stok_fisik, alasan: d.alasan }], () => {
    closeModal(); toast('Stok diperbarui.'); drawInv();
  });
}

function openBahanForm(id) {
  const b = id ? AppState.bahan.find(x => x.bahan_id === id) : null;
  openModal(b ? 'Edit Bahan' : 'Bahan Baru', `
    ${b ? `<input type="hidden" name="bahan_id" value="${esc(b.bahan_id)}">` : ''}
    <label class="field"><span>Nama bahan</span><input class="input" name="nama" maxlength="80" value="${esc(b ? b.nama : '')}"></label>
    <div class="grid-2">
      <label class="field"><span>Satuan</span><input class="input" name="satuan" maxlength="15" placeholder="g / ml / pcs" value="${esc(b ? b.satuan : '')}"></label>
      <label class="field"><span>Stok minimum</span><input class="input num" name="stok_minimum" type="number" min="0" value="${b ? b.minimum : 0}"></label>
    </div>
    <label class="field"><span>Supplier</span><input class="input" name="supplier" maxlength="80" value="${esc(b ? b.supplier : '')}"></label>
    ${b ? '' : '<p class="small muted">Stok awal 0. Isi stok melalui pembelian yang diterima.</p>'}`,
    `<button class="btn btn-ghost" onclick="closeModal()">Batal</button>
     <button class="btn btn-primary" onclick="saveBahanForm()">Simpan</button>`);
}

function saveBahanForm() {
  const d = modalData();
  sRun('saveBahan', [d], () => { closeModal(); toast('Bahan tersimpan.'); drawInv(); });
}

/* ---------- Pembelian ---------- */
function loadBeli() {
  Promise.all([
    rpc('listBahan', AppState.token),
    rpc('listPembelian', AppState.token)
  ]).then(([bahan, beli]) => {
    AppState.bahan = bahan;
    const body = $('#inv-body');
    if (!body) return;
    const u = AppState.user.peran;
    const opt = bahan.map(b => `<option value="${esc(b.bahan_id)}">${esc(b.nama)} (${esc(b.satuan)})</option>`).join('');
    const rows = beli.map(p => `
      <tr>
        <td>${jam(p.tanggal)}</td>
        <td><b>${esc(p.bahan)}</b><div class="small muted">${esc(p.supplier)} · ${esc(p.diajukan_oleh)}</div></td>
        <td class="r num">${nf(p.qty)}</td>
        <td class="r num">${rp(p.harga_satuan)}</td>
        <td class="r num">${rp(p.total)}</td>
        <td><span class="pill ${p.status === 'Diterima' ? 'ok' : p.status === 'Ditolak' ? 'bad' : p.status === 'Disetujui' ? 'info' : 'warn'}">${esc(p.status)}</span></td>
        <td class="r">
          ${u === 'owner' && p.status === 'Diajukan' ? `<button class="btn btn-primary btn-sm" onclick="setujui('${esc(p.beli_id)}',true)">Setujui</button> <button class="btn btn-ghost btn-sm" onclick="setujui('${esc(p.beli_id)}',false)">Tolak</button>` : ''}
          ${p.status === 'Disetujui' && (u === 'owner' || u === 'purchasing') ? `<button class="btn btn-accent btn-sm" onclick="terima('${esc(p.beli_id)}')">Terima Barang</button>` : ''}
        </td>
      </tr>`).join('');
    body.innerHTML = `
      <div class="grid-2" style="margin:14px 0">
        <section class="card">
          <h2 style="font-size:1.1rem">Input pembelian</h2>
          <label class="field"><span>Bahan</span><select class="select" id="b-bahan">${opt}</select></label>
          <div class="grid-2">
            <label class="field"><span>Jumlah</span><input class="input num" id="b-qty" type="number" min="0" step="any" inputmode="decimal"></label>
            <label class="field"><span>Harga satuan (Rp)</span><input class="input num" id="b-harga" type="number" min="0" inputmode="numeric"></label>
          </div>
          <label class="field"><span>Supplier</span><input class="input" id="b-supplier" maxlength="80"></label>
          <label class="field"><span>Jatuh tempo (isi bila dibayar tempo)</span><input class="input" id="b-tempo" type="date"></label>
          <label class="field"><span>Bukti pembelian (opsional, foto/PDF)</span><input class="input" id="b-bukti" type="file" accept="image/*,application/pdf"></label>
          <button class="btn btn-primary btn-block" onclick="submitBeli()">${u === 'owner' ? 'Catat Pembelian' : 'Ajukan Pembelian'}</button>
        </section>
        <section class="card">
          <h2 style="font-size:1.1rem">Alur persetujuan</h2>
          <p class="muted">Diajukan → Disetujui owner → Diterima. Stok dan harga rata-rata tertimbang (WAC) diperbarui saat barang diterima.</p>
        </section>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Tanggal</th><th>Bahan</th><th class="r">Qty</th><th class="r">Harga</th><th class="r">Total</th><th>Status</th><th class="r">Aksi</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="7" class="empty">Belum ada pembelian.</td></tr>'}</tbody>
      </table></div>`;
  }).catch(e => toast(e.message, 'danger'));
}

async function submitBeli() {
  const payload = {
    bahan_id: $('#b-bahan').value,
    qty: $('#b-qty').value,
    harga_satuan: $('#b-harga').value,
    supplier: $('#b-supplier').value.trim(),
    jatuh_tempo: $('#b-tempo').value
  };
  if (!payload.qty || !payload.harga_satuan) { toast('Isi jumlah dan harga satuan.', 'warn'); return; }
  const f = $('#b-bukti').files[0];
  if (f) {
    try {
      payload.bukti_base64 = await fileToBase64(f);
      payload.bukti_mime = f.type || 'application/pdf';
    } catch (e) { toast('Berkas bukti gagal dibaca.', 'danger'); return; }
  }
  sRun('buatPembelian', [payload], () => { toast('Pembelian tercatat.'); renderInventori(); });
}

function setujui(id, setuju) {
  sRun('setujuiPembelian', [{ beli_id: id, setuju }], () => { toast(setuju ? 'Pembelian disetujui.' : 'Pembelian ditolak.'); loadBeli(); });
}
function terima(id) {
  sRun('terimaPembelian', [{ beli_id: id }], () => { toast('Barang diterima. Stok dan WAC diperbarui.'); loadBeli(); });
}

/* ============================================================
 * 11. RESEP, HPP, DAN MARGIN (owner)
 * ============================================================ */
const RES = { list: [], bahan: [] };

function renderResep() {
  $('#main').innerHTML = `
    <div class="page">
      <header class="page-head"><div><h1>Resep, HPP &amp; Margin</h1><p>HPP dihitung dari resep × harga rata-rata tertimbang bahan.</p></div></header>
      <section class="card" aria-labelledby="sim-title">
        <h2 id="sim-title" style="font-size:1.1rem">Simulasi harga jual</h2>
        <div class="grid-2" style="align-items:end">
          <label class="field"><span>Menu</span><select class="select" id="sim-menu" onchange="simHitung()"></select></label>
          <label class="field"><span>Target margin (%)</span><input class="input num" id="sim-m" type="number" min="1" max="95" value="60" oninput="simHitung()"></label>
        </div>
        <p class="stat-line" id="sim-out"></p>
      </section>
      <div class="card-soft" style="padding:0;background:transparent;box-shadow:none;border:0">
        <div class="menu-grid" id="res-grid" style="grid-template-columns:1fr"><div class="skeleton tall"></div></div>
      </div>
    </div>`;
  sRun('listResep', [], list => {
    RES.list = list;
    const sel = $('#sim-menu');
    if (sel) sel.innerHTML = list.map(m => `<option value="${esc(m.menu_id)}">${esc(m.nama)}</option>`).join('');
    simHitung();
    drawResep();
  });
}

function drawResep() {
  const g = $('#res-grid');
  if (!g) return;
  g.innerHTML = RES.list.length ? RES.list.map(m => `
    <article class="card" style="display:grid;gap:10px">
      <div class="row" style="justify-content:space-between">
        <div><h3 style="margin:0">${esc(m.nama)}</h3><div class="small muted">${esc(m.kategori)} ${m.aktif ? '' : '· nonaktif'}</div></div>
        <span class="pill ${m.margin >= 50 ? 'ok' : m.margin >= 30 ? 'warn' : 'bad'}">Margin ${m.margin}%</span>
      </div>
      <div class="kpis" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi"><small>Harga jual</small><b class="num" style="font-size:1.05rem">${rp(m.harga)}</b></div>
        <div class="kpi"><small>HPP</small><b class="num" style="font-size:1.05rem">${rp(m.hpp)}</b></div>
        <div class="kpi"><small>Laba kotor</small><b class="num" style="font-size:1.05rem">${rp(m.gross_profit)}</b></div>
      </div>
      <div class="small muted">Markup ${m.markup}% · ${m.items.length} bahan dalam resep</div>
      ${m.items.length ? `<ul class="small" style="margin:0;padding-left:18px">${m.items.map(i => `<li>${nf(i.qty)} ${esc(i.satuan)} ${esc(i.nama)} · ${rp(i.biaya)}</li>`).join('')}</ul>` : '<p class="small" style="color:var(--warn)">Resep belum diisi. HPP menu ini masih 0.</p>'}
      <button class="btn btn-ghost btn-sm" onclick="openResep('${esc(m.menu_id)}')">${svg('edit')} Atur Resep</button>
    </article>`).join('') : '<div class="empty card">Belum ada menu.</div>';
}

function simHitung() {
  const id = $('#sim-menu') && $('#sim-menu').value;
  const m = RES.list.find(x => x.menu_id === id);
  const pct = Number($('#sim-m') && $('#sim-m').value);
  const out = $('#sim-out');
  if (!m || !out) return;
  if (!(pct > 0 && pct < 100)) { out.textContent = 'Masukkan margin antara 1 dan 99.'; return; }
  const target = Math.ceil(m.hpp / (1 - pct / 100) / 100) * 100;
  out.innerHTML = `HPP ${rp(m.hpp)} → harga jual target untuk margin ${pct}%: <b class="price num">${rp(target)}</b> <span class="muted small">(harga saat ini ${rp(m.harga)})</span>`;
}

function openResep(id) {
  const m = RES.list.find(x => x.menu_id === id);
  if (!m) return;
  sRun('listBahan', [], list => {
    RES.bahan = list;
    const rows = m.items.map(i => resepRow(i.bahan_id, i.qty)).join('');
    openModal('Resep: ' + m.nama, `
      <p class="small muted">Jumlah per 1 porsi. Perubahan resep langsung memengaruhi HPP untuk transaksi berikutnya.</p>
      <div id="resep-rows">${rows || resepRow('', '')}</div>
      <button class="btn btn-light btn-sm" onclick="resepTambah()" style="margin-top:8px">${svg('plus')} Tambah bahan</button>`,
      `<button class="btn btn-ghost" onclick="closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="saveResep('${esc(id)}')">Simpan Resep</button>`, 'wide');
  });
}

function resepRow(bid, qty) {
  const opts = RES.bahan.map(b => `<option value="${esc(b.bahan_id)}" ${b.bahan_id === bid ? 'selected' : ''}>${esc(b.nama)} (${esc(b.satuan)})</option>`).join('');
  return `
    <div class="pay-row" style="grid-template-columns:1.6fr 1fr auto">
      <label class="field" style="margin:0"><span>Bahan</span><select class="select" data-k="bahan">${opts}</select></label>
      <label class="field" style="margin:0"><span>Qty / porsi</span><input class="input num" data-k="qty" type="number" min="0" step="any" value="${qty}"></label>
      <button class="icon-btn" onclick="this.closest('.pay-row').remove()" aria-label="Hapus baris">${svg('x')}</button>
    </div>`;
}

function resepTambah() {
  $('#resep-rows').insertAdjacentHTML('beforeend', resepRow('', ''));
}

function saveResep(menuId) {
  const items = [...document.querySelectorAll('#resep-rows .pay-row')].map(r => ({
    bahan_id: r.querySelector('[data-k=bahan]').value,
    qty: r.querySelector('[data-k=qty]').value
  })).filter(i => i.bahan_id && Number(i.qty) > 0);
  sRun('saveResep', [{ menu_id: menuId, items }], () => { closeModal(); toast('Resep tersimpan.'); renderResep(); });
}

/* ============================================================
 * 12. LAPORAN & DASHBOARD
 * ============================================================ */
function renderLaporan() {
  const u = AppState.user.peran;
  const jenisOk = Object.keys(LAP_LABEL).filter(k => LAP_IZIN[k].includes(u));
  if (!AppState.lap || jenisOk.indexOf(AppState.lap.jenis) === -1) {
    AppState.lap = { jenis: jenisOk[0], from: awalBulan(), to: hariIni(), data: null, rows: null };
  }
  const L = AppState.lap;
  const canExport = u === 'owner';
  $('#main').innerHTML = `
    <div class="page">
      <header class="page-head">
        <div><h1>Laporan</h1><p>Rentang ${esc(L.from)} s.d. ${esc(L.to)} (WITA)</p></div>
        ${canExport && L.jenis !== 'dashboard' ? '' : ''}
        ${canExport ? `<div class="head-actions">
          <button class="btn btn-ghost btn-sm" onclick="exportLap('xlsx')">Unduh Excel</button>
          <button class="btn btn-ghost btn-sm" onclick="exportLap('pdf')">Unduh PDF</button></div>` : ''}
      </header>
      <div class="card filter">
        <label class="field"><span>Jenis laporan</span>
          <select class="select" onchange="lapSet('jenis',this.value)">
            ${jenisOk.map(k => `<option value="${k}" ${L.jenis === k ? 'selected' : ''}>${LAP_LABEL[k]}</option>`).join('')}
          </select></label>
        <label class="field"><span>Dari</span><input class="input" type="date" value="${L.from}" onchange="lapSet('from',this.value)"></label>
        <label class="field"><span>Sampai</span><input class="input" type="date" value="${L.to}" onchange="lapSet('to',this.value)"></label>
        <div class="field"><span>&nbsp;</span><button class="btn btn-primary" onclick="lapLoad()">Tampilkan</button></div>
      </div>
      <div id="lap-body"><div class="skeleton tall"></div></div>
    </div>`;
  lapLoad();
}

function lapSet(k, v) {
  AppState.lap[k] = v;
  if (k === 'jenis') renderLaporan();
}

function lapLoad() {
  const L = AppState.lap;
  if (L.jenis === 'dashboard') {
    return sRun('getDashboard', [{ from: L.from, to: L.to }], d => { L.data = d; drawDashboard(d); });
  }
  return sRun('getLaporan', [{ jenis: L.jenis, from: L.from, to: L.to }], rep => { L.rows = rep; drawTable(rep); });
}

function kpiBox(label, val, cls) {
  return `<div class="kpi ${cls || ''}"><small>${label}</small><b class="num">${val}</b></div>`;
}

function drawDashboard(d) {
  const k = d.kpi;
  $('#lap-body').innerHTML = `
    <div class="kpis">
      ${kpiBox('Penjualan bersih', rp(k.penjualan), 'accent')}
      ${kpiBox('Laba kotor', rp(k.laba))}
      ${kpiBox('Margin kotor', k.margin + '%')}
      ${kpiBox('Transaksi', nf(k.jumlah_trx))}
      ${kpiBox('Stok kritis', nf(k.stok_kritis))}
    </div>
    <section class="card" style="margin-top:14px">
      <h2 style="font-size:1.1rem">Insight otomatis</h2>
      <ul class="insight">${d.insight.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </section>
    <div class="charts" style="margin-top:14px">
      <section class="card"><h3>Tren penjualan &amp; laba</h3><div class="chart-box"><canvas id="ch-tren" role="img" aria-label="Grafik tren penjualan dan laba"></canvas></div></section>
      <section class="card"><h3>Menu terlaris</h3><div class="chart-box"><canvas id="ch-menu" role="img" aria-label="Grafik menu terlaris"></canvas></div></section>
      <section class="card"><h3>Komposisi metode bayar</h3><div class="chart-box"><canvas id="ch-metode" role="img" aria-label="Grafik metode pembayaran"></canvas></div></section>
      <section class="card"><h3>Tren margin kotor (%)</h3><div class="chart-box"><canvas id="ch-margin" role="img" aria-label="Grafik tren margin"></canvas></div></section>
    </div>
    <section class="card" style="margin-top:14px">
      <h3>Margin per menu terlaris</h3>
      <div class="table-wrap" style="margin-top:8px"><table>
        <thead><tr><th>Menu</th><th class="r">Qty</th><th class="r">Omzet</th><th class="r">Margin</th></tr></thead>
        <tbody>${d.topMenu.map(m => `<tr><td>${esc(m.nama)}</td><td class="r num">${nf(m.qty)}</td><td class="r num">${rp(m.omzet)}</td><td class="r num">${m.margin}%</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Belum ada data.</td></tr>'}</tbody>
      </table></div>
    </section>`;
  drawCharts(d);
}

function drawCharts(d) {
  if (!window.Chart) return;
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const ink = css('--ink'), muted = css('--ink-2'), grid = css('--line');
  const c1 = css('--green'), c2 = css('--orange'), c3 = css('--sage');
  const mk = (id, cfg) => {
    if (AppState.charts[id]) AppState.charts[id].destroy();
    const el = document.getElementById(id);
    if (!el) return;
    AppState.charts[id] = new Chart(el, cfg);
  };
  const eje = {
    x: { ticks: { color: muted }, grid: { color: grid } },
    y: { ticks: { color: muted }, grid: { color: grid } }
  };
  const legenda = { legend: { labels: { color: ink, font: { family: 'Nunito Sans' } } } };
  const label = d.series.map(s => s.tanggal.slice(5));
  mk('ch-tren', {
    type: 'line',
    data: { labels: label, datasets: [
      { label: 'Penjualan', data: d.series.map(s => s.penjualan), borderColor: c1, backgroundColor: c1, tension: .35 },
      { label: 'Laba kotor', data: d.series.map(s => s.laba), borderColor: c2, backgroundColor: c2, tension: .35 }
    ] },
    options: { responsive: true, maintainAspectRatio: false, plugins: legenda, scales: eje }
  });
  mk('ch-menu', {
    type: 'bar',
    data: { labels: d.topMenu.map(m => m.nama), datasets: [{ label: 'Porsi terjual', data: d.topMenu.map(m => m.qty), backgroundColor: c3 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: legenda, scales: eje }
  });
  mk('ch-metode', {
    type: 'doughnut',
    data: { labels: d.byMetode.map(m => m.metode), datasets: [{ data: d.byMetode.map(m => m.jumlah), backgroundColor: [c1, c2, c3, muted] }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: legenda }
  });
  mk('ch-margin', {
    type: 'line',
    data: { labels: label, datasets: [{ label: 'Margin %', data: d.series.map(s => s.margin), borderColor: c1, backgroundColor: c1, tension: .35 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: legenda, scales: eje }
  });
}

function drawTable(rep) {
  const body = $('#lap-body');
  if (!body) return;
  const head = rep.headers.map((h, i) => `<th class="${i > 0 && typeof (rep.rows[0] || [])[i] === 'number' ? 'r' : ''}">${esc(h)}</th>`).join('');
  const rows = rep.rows.map(r => `<tr>${r.map((c, i) => typeof c === 'number'
    ? `<td class="r num">${/%/.test(rep.headers[i]) ? c : nf(c)}</td>`
    : `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  body.innerHTML = `
    <section class="card">
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <div class="stat-line"><span>${rep.rows.length} baris</span></div>
        <div class="searchbar" style="max-width:320px;min-height:42px"><span>${svg('search')}</span>
          <label class="sr-only" for="lap-q">Cari di tabel</label>
          <input id="lap-q" placeholder="Cari di tabel…" oninput="lapFilter(this.value)"></div>
      </div>
      <div class="table-wrap"><table><thead><tr>${head}</tr></thead>
        <tbody id="lap-rows">${rows || `<tr><td colspan="${rep.headers.length}" class="empty">Tidak ada data pada rentang ini.</td></tr>`}</tbody>
      </table></div>
    </section>`;
}

function lapFilter(v) {
  document.querySelectorAll('#lap-rows tr').forEach(tr => {
    tr.hidden = v && tr.textContent.toLowerCase().indexOf(v.toLowerCase()) === -1;
  });
}

function exportLap(format) {
  const L = AppState.lap;
  sRun('exportLaporan', [{ jenis: L.jenis, from: L.from, to: L.to, format }], f => {
    downloadB64(f.base64, f.mime, f.nama);
    toast('Berkas ' + (format === 'pdf' ? 'PDF' : 'Excel') + ' siap diunduh.');
  });
}

/* ============================================================
 * 13. PENGATURAN (owner)
 * ============================================================ */
function renderPengaturan() {
  const tabs = [['identitas', 'Identitas'], ['menu', 'Menu'], ['pengguna', 'Pengguna'], ['promo', 'Promo'], ['qrmeja', 'QR Meja'], ['struk', 'Struk'], ['notif', 'WhatsApp'], ['kontak', 'Kontak']];
  $('#main').innerHTML = `
    <div class="page">
      <header class="page-head"><div><h1>Pengaturan</h1><p>Identitas kafe, menu, pengguna, dan promo.</p></div></header>
      <div class="tabs-row"><div class="seg" role="tablist">
        ${tabs.map(([k, l]) => `<button role="tab" class="${AppState.pg === k ? 'on' : ''}" onclick="pgTab('${k}')">${l}</button>`).join('')}
      </div></div>
      <div id="pg-body"><div class="skeleton tall"></div></div>
    </div>`;
  pgDraw();
}

function pgTab(k) {
  AppState.pg = k;
  renderPengaturan();
}

function pgDraw() {
  const k = AppState.pg;
  if (k === 'identitas') return sRun('getPengaturan', [], drawIdentitas);
  if (k === 'menu') return sRun('listMenuAdmin', [], drawMenuAdmin);
  if (k === 'pengguna') return sRun('listPengguna', [], drawPengguna);
  if (k === 'promo') return sRun('listPromo', [], drawPromo);
  if (k === 'qrmeja') return drawQrMeja();
  if (k === 'struk') return sRun('getPengaturan', [], drawStrukSet);
  if (k === 'notif') return sRun('getNotif', [], drawNotif);
  if (k === 'kontak') return sRun('listKontak', [], drawKontak);
}

function fieldIdent(label, name, val, type) {
  return `<label class="field"><span>${label}</span><input class="input" name="${name}" type="${type || 'text'}" value="${esc(val)}"></label>`;
}

function drawIdentitas(s) {
  $('#pg-body').innerHTML = `
    <form class="card" onsubmit="event.preventDefault();saveIdentitas()">
      <div class="form-grid">
        ${fieldIdent('Nama kafe', 'nama_kafe', s.nama_kafe)}
        ${fieldIdent('Jam buka', 'jam_buka', s.jam_buka)}
        ${fieldIdent('Alamat', 'alamat', s.alamat)}
        ${fieldIdent('Telepon', 'telepon', s.telepon)}
        ${fieldIdent('Tagline', 'tagline', s.tagline)}
        ${fieldIdent('Email owner (rekap harian)', 'email_owner', s.email_owner, 'email')}
        ${fieldIdent('Pajak PB1 (%)', 'pajak_persen', s.pajak_persen, 'number')}
        ${fieldIdent('Service charge (%)', 'service_persen', s.service_persen, 'number')}
        ${fieldIdent('URL foto hero (opsional)', 'hero_url', s.hero_url)}
        ${fieldIdent('URL logo (opsional)', 'logo_url', s.logo_url)}
        ${fieldIdent('Instagram', 'instagram', s.instagram)}
        ${fieldIdent('Catatan kaki struk', 'struk_footer', s.struk_footer)}
      </div>
      <button class="btn btn-primary" style="margin-top:8px">Simpan Identitas</button>
    </form>`;
}

function saveIdentitas() {
  sRun('savePengaturan', [modalDataFromForm('#pg-body form')], () => {
    toast('Pengaturan tersimpan.');
    run('getPublicBootstrap', [], d => { AppState.set = d.set || {}; renderChrome(); });
  });
}

function modalDataFromForm(sel) {
  const d = {};
  document.querySelectorAll(sel + ' [name]').forEach(el => { d[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
  return d;
}

function drawMenuAdmin(list) {
  $('#pg-body').innerHTML = `
    <div class="row" style="justify-content:space-between"><span class="muted">${list.length} menu</span>
      <button class="btn btn-primary btn-sm" onclick="openMenuForm()">Menu Baru</button></div>
    <div class="table-wrap" style="margin-top:10px"><table>
      <thead><tr><th>Menu</th><th>Kategori</th><th class="r">Harga</th><th class="r">HPP</th><th>Status</th><th class="r">Aksi</th></tr></thead>
      <tbody>${list.map(m => `<tr>
        <td><b>${esc(m.nama)}</b>${m.unggulan ? ' <span class="pill info">Unggulan</span>' : ''}</td>
        <td>${esc(m.kategori)}</td>
        <td class="r num">${rp(m.harga)}</td>
        <td class="r num">${rp(m.hpp)}</td>
        <td>${m.aktif ? '<span class="pill ok">Aktif</span>' : '<span class="pill">Nonaktif</span>'}</td>
        <td class="r"><button class="btn btn-ghost btn-sm" onclick="openMenuForm('${esc(m.id)}')">Edit</button></td>
      </tr>`).join('')}</tbody></table></div>`;
  AppState.menuAdmin = list;
}

function openMenuForm(id) {
  const m = id ? (AppState.menuAdmin || []).find(x => x.id === id) : null;
  openModal(m ? 'Edit Menu' : 'Menu Baru', `
    ${m ? `<input type="hidden" name="menu_id" value="${esc(m.id)}">` : ''}
    <label class="field"><span>Nama menu</span><input class="input" name="nama" maxlength="80" value="${esc(m ? m.nama : '')}"></label>
    <div class="grid-2">
      <label class="field"><span>Kategori</span><input class="input" name="kategori" maxlength="30" value="${esc(m ? m.kategori : 'Kopi')}"></label>
      <label class="field"><span>Harga jual (Rp)</span><input class="input num" name="harga_jual" type="number" min="1" value="${m ? m.harga : ''}"></label>
    </div>
    <label class="field"><span>Deskripsi</span><input class="input" name="deskripsi" maxlength="160" value="${esc(m ? m.deskripsi : '')}"></label>
    <div class="row" style="gap:18px">
      <label class="row small"><input type="checkbox" name="unggulan" ${m && m.unggulan ? 'checked' : ''}> Unggulan</label>
      <label class="row small"><input type="checkbox" name="aktif" ${!m || m.aktif ? 'checked' : ''}> Aktif dijual</label>
    </div>
    ${m ? `<label class="field" style="margin-top:12px"><span>Foto menu (JPG/PNG/WebP, dikecilkan otomatis)</span><input class="input" id="m-foto" type="file" accept="image/*"></label>` : '<p class="small muted" style="margin-top:10px">Simpan menu dulu, lalu unggah fotonya.</p>'}`,
    `<button class="btn btn-ghost" onclick="closeModal()">Batal</button>
     <button class="btn btn-primary" onclick="saveMenuForm()">Simpan</button>`);
}

async function saveMenuForm() {
  const d = modalData();
  const file = $('#m-foto') && $('#m-foto').files[0];
  const res = await sRun('saveMenu', [d], async () => {
    if (file && d.menu_id) {
      try {
        const b64 = await compressImage(file);
        await sRun('uploadFotoMenu', [{ menu_id: d.menu_id, base64: b64, mime: 'image/jpeg' }]);
      } catch (e) { toast('Foto gagal diunggah: ' + e.message, 'warn'); }
    }
    closeModal();
    toast('Menu tersimpan.');
    AppState.menuAdmin = null;
    refreshPublic();
    pgDraw();
  });
  return res;
}

function drawPengguna(list) {
  $('#pg-body').innerHTML = `
    <div class="row" style="justify-content:space-between"><span class="muted">${list.length} pengguna</span>
      <button class="btn btn-primary btn-sm" onclick="openUserForm()">Pengguna Baru</button></div>
    <div class="table-wrap" style="margin-top:10px"><table>
      <thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Status</th><th class="r">Aksi</th></tr></thead>
      <tbody>${list.map(u => `<tr>
        <td><b>${esc(u.nama)}</b></td><td>${esc(u.username)}</td><td>${ROLE_LABEL[u.peran] || esc(u.peran)}</td>
        <td>${u.aktif ? '<span class="pill ok">Aktif</span>' : '<span class="pill">Nonaktif</span>'}</td>
        <td class="r"><button class="btn btn-ghost btn-sm" onclick="openUserForm('${esc(u.user_id)}')">Edit</button></td>
      </tr>`).join('')}</tbody></table></div>`;
  AppState.userList = list;
}

function openUserForm(id) {
  const u = id ? (AppState.userList || []).find(x => x.user_id === id) : null;
  openModal(u ? 'Edit Pengguna' : 'Pengguna Baru', `
    ${u ? `<input type="hidden" name="user_id" value="${esc(u.user_id)}">` : ''}
    <label class="field"><span>Nama</span><input class="input" name="nama" maxlength="60" value="${esc(u ? u.nama : '')}"></label>
    <div class="grid-2">
      <label class="field"><span>Username</span><input class="input" name="username" maxlength="30" autocomplete="off" value="${esc(u ? u.username : '')}"></label>
      <label class="field"><span>Peran</span><select class="select" name="peran">
        ${Object.keys(ROLE_LABEL).map(k => `<option value="${k}" ${u && u.peran === k ? 'selected' : ''}>${ROLE_LABEL[k]}</option>`).join('')}
      </select></label>
    </div>
    <label class="field"><span>${u ? 'PIN baru (kosongkan bila tidak diubah)' : 'PIN (4–8 digit)'}</span><input class="input" name="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label>
    <label class="row small"><input type="checkbox" name="aktif" ${!u || u.aktif ? 'checked' : ''}> Akun aktif</label>`,
    `${u ? `<button class="btn btn-light" onclick="resetPinUser('${esc(u.user_id)}')">Reset PIN</button>` : ''}
     <button class="btn btn-ghost" onclick="closeModal()">Batal</button>
     <button class="btn btn-primary" onclick="saveUserForm()">Simpan</button>`);
}

function saveUserForm() {
  sRun('savePengguna', [modalData()], () => { closeModal(); toast('Pengguna tersimpan.'); pgDraw(); });
}

function resetPinUser(id) {
  const u = (AppState.userList || []).find(x => x.user_id === id);
  sRun('resetPinPengguna', [id], d => {
    openModal('PIN baru: ' + (u ? u.nama : 'pengguna'), `
      <p class="muted" style="text-align:center">Berikan PIN ini kepada pengguna. PIN hanya ditampilkan sekali.</p>
      <div class="kode-big" aria-label="PIN baru">${esc(d.pin)}</div>`,
      `<button class="btn btn-primary" onclick="closeModal()">Selesai</button>`);
  });
}

function drawPromo(list) {
  $('#pg-body').innerHTML = `
    <div class="row" style="justify-content:space-between"><span class="muted">${list.length} promo</span>
      <button class="btn btn-primary btn-sm" onclick="openPromoForm()">Promo Baru</button></div>
    <div class="table-wrap" style="margin-top:10px"><table>
      <thead><tr><th>Nama</th><th>Diskon</th><th>Periode</th><th>Status</th><th class="r">Aksi</th></tr></thead>
      <tbody>${list.map(p => `<tr>
        <td><b>${esc(p.nama)}</b></td>
        <td class="num">${p.tipe === 'persen' ? p.nilai + '%' : rp(p.nilai)}</td>
        <td class="small">${esc(p.mulai || '—')} s.d. ${esc(p.selesai || '—')}</td>
        <td>${p.aktif ? '<span class="pill ok">Aktif</span>' : '<span class="pill">Nonaktif</span>'}</td>
        <td class="r"><button class="btn btn-ghost btn-sm" onclick="openPromoForm('${esc(p.promo_id)}')">Edit</button></td>
      </tr>`).join('') || '<tr><td colspan="5" class="empty">Belum ada promo.</td></tr>'}</tbody></table></div>`;
  AppState.promoList = list;
}

function openPromoForm(id) {
  const p = id ? (AppState.promoList || []).find(x => x.promo_id === id) : null;
  openModal(p ? 'Edit Promo' : 'Promo Baru', `
    ${p ? `<input type="hidden" name="promo_id" value="${esc(p.promo_id)}">` : ''}
    <label class="field"><span>Nama promo</span><input class="input" name="nama" maxlength="60" value="${esc(p ? p.nama : '')}"></label>
    <div class="grid-2">
      <label class="field"><span>Tipe</span><select class="select" name="tipe">
        <option value="persen" ${!p || p.tipe === 'persen' ? 'selected' : ''}>Persen (%)</option>
        <option value="nominal" ${p && p.tipe === 'nominal' ? 'selected' : ''}>Nominal (Rp)</option></select></label>
      <label class="field"><span>Nilai</span><input class="input num" name="nilai" type="number" min="1" value="${p ? p.nilai : ''}"></label>
    </div>
    <div class="grid-2">
      <label class="field"><span>Mulai</span><input class="input" name="mulai" type="date" value="${p ? p.mulai : ''}"></label>
      <label class="field"><span>Selesai</span><input class="input" name="selesai" type="date" value="${p ? p.selesai : ''}"></label>
    </div>
    <label class="row small"><input type="checkbox" name="aktif" ${p && p.aktif ? 'checked' : ''}> Aktifkan promo</label>`,
    `<button class="btn btn-ghost" onclick="closeModal()">Batal</button>
     <button class="btn btn-primary" onclick="savePromoForm()">Simpan</button>`);
}

function savePromoForm() {
  sRun('savePromo', [modalData()], () => { closeModal(); toast('Promo tersimpan.'); pgDraw(); });
}

/* ============================================================
 * 14. JALANKAN
 * ============================================================ */
