/* Modul tambahan: QR meja & pesanan, Tagihan, WhatsApp owner, Kontak. Memakai helper dari app.js. */

/* ---------- pustaka dimuat saat dibutuhkan ---------- */
const PUSTAKA = {
  qr: ['https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js', () => window.qrcode],
  scan: ['https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js', () => window.Html5Qrcode],
  pdf: ['https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js', () => window.jspdf]
};
const _muat = {};
function muat(nama) {
  const [url, ada] = PUSTAKA[nama];
  if (ada()) return Promise.resolve();
  return _muat[nama] || (_muat[nama] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = url;
    s.onload = () => res();
    s.onerror = () => { delete _muat[nama]; s.remove(); rej(new Error('Gagal memuat pustaka. Periksa internet.')); };
    document.head.appendChild(s);
  }));
}
function qrData(teks) {
  const q = window.qrcode(0, 'M');
  q.addData(teks);
  q.make();
  return q.createDataURL(6, 8);
}
function isiQr() {
  const els = document.querySelectorAll('.qr-box[data-qr]:empty');
  if (!els.length) return;
  muat('qr').then(() => els.forEach(el => {
    el.innerHTML = `<img alt="QR pesanan" src="${qrData(el.dataset.qr)}">`;
  })).catch(() => { /* kode teks tetap tampil */ });
}
const alamatApp = () => location.origin + location.pathname;

/* ---------- tautan QR ---------- */
function bacaTautan() {
  const m = new URLSearchParams(location.search).get('meja');
  if (m) {
    AppState.meja = m.replace(/[<>]/g, '').slice(0, 20);
    setTimeout(() => toast('Meja ' + AppState.meja + ' — silakan pilih menu.'), 600);
  }
}
function cekKwitansi() {
  const m = location.hash.match(/^#kw=(.+)$/);
  if (!m) return;
  run('verifikasiKwitansi', [decodeURIComponent(m[1])], d => openModal('Kwitansi Sah', `
    <p style="text-align:center"><span class="pill ok">Terverifikasi</span></p>
    <p style="text-align:center"><b>${esc(d.no)}</b><br>${esc(d.nama)}<br>${jam(d.waktu)}<br><span class="price num">${rp(d.total)}</span></p>`));
}

/* ---------- scan QR pesanan (kasir) ---------- */
let pemindai = null;
function stopKamera() {
  if (!pemindai) return;
  const p = pemindai; pemindai = null;
  Promise.resolve().then(() => p.stop()).then(() => p.clear()).catch(() => {});
}
const _closeModalAsli = closeModal;
closeModal = function () { stopKamera(); _closeModalAsli(); };

function bukaScan() {
  openModal('Scan QR Pesanan', `
    <div id="reader"></div>
    <p class="small muted" id="scan-info" style="text-align:center">Menyiapkan kamera…</p>
    <form class="inline-form" onsubmit="event.preventDefault();prosesKode(document.getElementById('scan-kode').value,'manual')">
      <label class="sr-only" for="scan-kode">Kode pesanan</label>
      <input class="input code-input" id="scan-kode" maxlength="9" placeholder="Ketik kode" autocomplete="off">
      <button class="btn btn-primary">Cari</button>
    </form>`);
  muat('scan').then(() => {
    if (!$('#reader')) return;
    const p = new Html5Qrcode('reader');
    pemindai = p;
    let sudah = false;
    return p.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 220, height: 220 } }, teks => {
      if (sudah) return;
      sudah = true;
      prosesKode(teks, 'scan');
    }).then(() => { const i = $('#scan-info'); if (i) i.textContent = 'Arahkan kamera ke QR pelanggan.'; });
  }).catch(() => {
    pemindai = null;
    const i = $('#scan-info'); if (i) i.textContent = 'Kamera tidak tersedia. Ketik kode pesanan.';
  });
}

async function prosesKode(teks, metode) {
  const kode = String(teks || '').replace(/^EH:/i, '').trim().toUpperCase();
  if (!kode) return;
  const h = await sRun('catatScan', [{ kode, metode }]);
  if (!h) return;
  closeModal();
  if (h.hasil === 'TIDAK_DITEMUKAN') return toast('Kode ' + kode + ' tidak ditemukan.', 'danger');
  if (h.hasil !== 'SAH') return toast('Pesanan ' + kode + ' sudah diproses (' + h.status + ').', 'warn');
  await refreshPOS(false);
  if (!AppState.shift) return toast('Buka shift dulu untuk menerima pembayaran.', 'warn');
  openPay('mandiri', h.trx_id);
}

/* ---------- QR meja (Pengaturan) ---------- */
function drawQrMeja() {
  $('#pg-body').innerHTML = `
    <div class="card">
      <p class="muted">Cetak dan tempel di meja. Saat dipindai, nomor meja pelanggan terisi otomatis.</p>
      <div class="mrow">
        <label class="field" style="margin:0"><span>Jumlah meja</span><input class="input num" id="qm-n" type="number" min="1" max="100" value="${readJSON('elhaqi_meja', 10)}"></label>
        <button class="btn btn-primary" onclick="buatQrMeja()">Buat QR</button>
        <button class="btn btn-ghost" onclick="cetakQr()">${svg('print')} Cetak</button>
        <button class="btn btn-ghost" onclick="riwayatScan()">Riwayat scan</button>
      </div>
      <p class="small muted">Alamat: ${esc(alamatApp())}?meja=01</p>
    </div>
    <div class="qr-meja" id="qm-grid"></div>`;
  buatQrMeja();
}
function buatQrMeja() {
  const n = Math.min(100, Math.max(1, Number($('#qm-n').value) || 10));
  writeJSON('elhaqi_meja', n);
  muat('qr').then(() => {
    const g = $('#qm-grid');
    if (!g) return;
    const nama = (AppState.set || {}).nama_kafe || 'El Haqi';
    g.innerHTML = Array.from({ length: n }, (_, i) => {
      const m = String(i + 1).padStart(2, '0');
      return `<figure><b>${esc(nama)}</b><br><img alt="QR meja ${m}" src="${qrData(alamatApp() + '?meja=' + m)}"><figcaption><b>Meja ${m}</b><br><small>Scan untuk pesan</small></figcaption></figure>`;
    }).join('');
  }).catch(e => toast(e.message, 'danger'));
}
function cetakQr() {
  document.body.classList.add('printing-qr');
  setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('printing-qr'), 300); }, 50);
}
function riwayatScan() {
  sRun('listScan', [], list => openModal('Riwayat Scan', list.length ? `<div class="table-wrap"><table>
    <thead><tr><th>Waktu</th><th>Kode</th><th>Petugas</th><th>Cara</th><th>Hasil</th></tr></thead>
    <tbody>${list.map(s => `<tr><td>${jam(s.waktu)}</td><td>${esc(s.kode)}</td><td>${esc(s.petugas)}</td><td>${esc(s.metode)}</td><td>${esc(s.hasil.replace(/_/g, ' '))}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Belum ada scan.</p>', '', 'wide'));
}

/* ---------- Tagihan ---------- */
const TG = { data: null, jenis: 'Semua', lunas: false, pilih: {} };
const PILL = { Lunas: 'ok', 'Menunggu Verifikasi': 'warn', Terlambat: 'bad', Sebagian: 'info', 'Belum Bayar': 'warn', Dibatalkan: 'bad' };
const JENIS_LABEL = { Kasbon: 'Kasbon pelanggan', Supplier: 'Hutang supplier', Acara: 'Pesanan acara / catering' };

function renderTagihan() {
  $('#main').innerHTML = `
    <div class="page">
      <header class="page-head"><div><h1>Tagihan</h1><p>Kasbon pelanggan, hutang supplier, dan pesanan acara.</p></div>
        <button class="btn btn-primary btn-sm" onclick="formTagihan()">${svg('plus')} Tagihan baru</button></header>
      <div id="tg-body"><div class="skeleton tall"></div></div>
    </div>`;
  TG.pilih = {};
  muatTagihan();
}
function muatTagihan() { return sRun('listTagihan', [], d => { TG.data = d; drawTagihan(); }); }
function drawTagihan() {
  const box = $('#tg-body');
  if (!box || !TG.data) return;
  const d = TG.data;
  const aktif = d.list.filter(t => t.status !== 'Lunas' && t.status !== 'Dibatalkan');
  const total = j => aktif.filter(t => j === 'Supplier' ? t.jenis === j : t.jenis !== 'Supplier').reduce((a, t) => a + t.sisa, 0);
  const list = d.list.filter(t => (TG.jenis === 'Semua' || t.jenis === TG.jenis) && (TG.lunas || (t.status !== 'Lunas' && t.status !== 'Dibatalkan')));
  const dipilih = list.filter(t => TG.pilih[t.id]);
  box.innerHTML = `
    <div class="mrow" style="margin-bottom:12px">
      ${d.jenis.some(j => j !== 'Supplier') ? `<span class="pill info">Piutang ${rp(total('Piutang'))}</span>` : ''}
      ${d.jenis.indexOf('Supplier') > -1 ? `<span class="pill warn">Hutang ${rp(total('Supplier'))}</span>` : ''}
    </div>
    <div class="chips">${['Semua'].concat(d.jenis).map(j => `<button class="chip ${TG.jenis === j ? 'on' : ''}" onclick="TG.jenis='${j}';TG.pilih={};drawTagihan()">${j}</button>`).join('')}
      <button class="chip ${TG.lunas ? 'on' : ''}" onclick="TG.lunas=!TG.lunas;drawTagihan()">Tampilkan lunas</button></div>
    ${d.pending.length ? `<div class="card" style="margin-top:12px"><h2 style="font-size:1.05rem">Menunggu verifikasi owner</h2>${d.pending.map(g => `
      <div class="mrow" style="justify-content:space-between;margin-top:8px">
        <span><b>${esc(g.nama)}</b> · ${rp(g.jumlah)} · ${esc(g.metode)} ${esc(g.referensi)} <span class="muted small">oleh ${esc(g.oleh)}</span> ${g.bukti ? `<a href="${esc(g.bukti)}" target="_blank" rel="noopener">Lihat bukti</a>` : ''}</span>
        <span><button class="btn btn-primary btn-sm" onclick="verif('${esc(g.grup)}',true)">Terima</button> <button class="btn btn-ghost btn-sm" onclick="verif('${esc(g.grup)}',false)">Tolak</button></span>
      </div>`).join('')}</div>` : ''}
    <div class="table-wrap" style="margin-top:12px"><table>
      <thead><tr><th></th><th>Nama</th><th>Jatuh tempo</th><th class="r">Total</th><th class="r">Sisa</th><th>Status</th><th class="r">Aksi</th></tr></thead>
      <tbody>${list.map(t => `<tr>
        <td>${t.sisa - t.menunggu > 0 && t.status !== 'Dibatalkan' ? `<input type="checkbox" aria-label="Pilih ${esc(t.nama)}" ${TG.pilih[t.id] ? 'checked' : ''} onchange="TG.pilih['${esc(t.id)}']=this.checked;drawTagihan()">` : ''}</td>
        <td><b>${esc(t.nama)}</b><div class="small muted">${esc(JENIS_LABEL[t.jenis] || t.jenis)} · ${esc(t.keterangan)}</div></td>
        <td>${esc(t.jatuh_tempo || '-')}</td><td class="r num">${rp(t.total)}</td><td class="r num">${rp(t.sisa)}</td>
        <td><span class="pill ${PILL[t.status] || ''}">${esc(t.status)}</span></td>
        <td class="r"><button class="btn btn-ghost btn-sm" onclick="detailTagihan('${esc(t.id)}')">Detail</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">Belum ada tagihan.</td></tr>'}</tbody>
    </table></div>
    ${dipilih.length ? `<button class="btn btn-accent btn-lg" style="margin-top:12px" onclick="formBayar()">Bayar ${dipilih.length} tagihan</button>` : ''}`;
}
function formTagihan() {
  const jenis = (TG.data && TG.data.jenis) || [];
  if (!jenis.length) return;
  openModal('Tagihan Baru', `
    <label class="field"><span>Jenis</span><select class="select" name="jenis">${jenis.map(j => `<option value="${j}">${JENIS_LABEL[j]}</option>`).join('')}</select></label>
    <label class="field"><span>Nama pelanggan / supplier</span><input class="input" name="nama" maxlength="60"></label>
    <label class="field"><span>Nomor WA (opsional)</span><input class="input" name="hp" inputmode="tel" maxlength="16"></label>
    <label class="field"><span>Keterangan (mis. catering 50 pax, 12 Jan)</span><input class="input" name="keterangan" maxlength="160"></label>
    <div class="grid-2"><label class="field"><span>Total (Rp)</span><input class="input num" name="total" type="number" min="1"></label>
    <label class="field"><span>Jatuh tempo</span><input class="input" name="jatuh_tempo" type="date"></label></div>
    <p class="small muted">Untuk pesanan acara, catat total penuh lalu bayar sebagian sebagai DP.</p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" onclick="simpanTagihan(this)">Simpan</button>`);
}
async function simpanTagihan(btn) {
  btn.disabled = true;
  const ok = await sRun('buatTagihan', [modalData()], () => { closeModal(); toast('Tagihan disimpan.'); muatTagihan(); });
  if (!ok) btn.disabled = false;
}
function formBayar(satu) {
  const ids = satu ? [satu] : Object.keys(TG.pilih).filter(k => TG.pilih[k]);
  const sel = TG.data.list.filter(t => ids.indexOf(t.id) > -1);
  const sisa = sel.reduce((a, t) => a + t.sisa - t.menunggu, 0);
  openModal('Catat Pembayaran', `
    <p>${sel.map(t => esc(t.nama) + ' · ' + rp(t.sisa)).join('<br>')}</p>
    <div class="grid-2"><label class="field"><span>Jumlah (boleh sebagian)</span><input class="input num" name="jumlah" type="number" min="1" max="${sisa}" value="${sisa}"></label>
    <label class="field"><span>Metode</span><select class="select" name="metode"><option>Cash</option><option>Transfer</option><option>QRIS</option><option>EDC</option></select></label></div>
    <label class="field"><span>Referensi (opsional)</span><input class="input" name="referensi" maxlength="60"></label>
    <label class="field"><span>Bukti transfer (opsional)</span><input class="input" id="tg-bukti" type="file" accept="image/*,application/pdf"></label>
    <p class="small muted">Non-tunai yang dicatat selain owner menunggu verifikasi owner.</p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-primary" id="tg-ok">Simpan</button>`);
  $('#tg-ok').onclick = async e => {
    const btn = e.currentTarget;
    const p = Object.assign(modalData(), { ids });
    const f = $('#tg-bukti').files[0];
    btn.disabled = true;
    try {
      if (f) {
        p.bukti_base64 = f.type === 'application/pdf' ? await fileToBase64(f) : await compressImage(f, 1400);
        p.bukti_mime = f.type === 'application/pdf' ? f.type : 'image/jpeg';
      }
    } catch (x) { btn.disabled = false; return toast('Berkas bukti gagal dibaca.', 'danger'); }
    const ok = await sRun('bayarTagihan', [p], r => {
      closeModal(); TG.pilih = {};
      toast(r.status === 'Terverifikasi' ? 'Pembayaran tercatat.' : 'Menunggu verifikasi owner.');
      muatTagihan();
    });
    if (!ok) btn.disabled = false;
  };
}
function verif(grup, terima) { sRun('verifikasiBayar', [{ grup, terima }], () => { toast(terima ? 'Diverifikasi.' : 'Ditolak.'); muatTagihan(); }); }
function detailTagihan(id) {
  const t = TG.data.list.find(x => x.id === id);
  sRun('riwayatTagihan', [id], h => {
    const wa = t.hp ? '62' + t.hp.replace(/^0/, '') : '';
    const pesan = `Halo ${t.nama}, pengingat tagihan ${t.keterangan || t.jenis}: sisa ${rp(t.sisa)}${t.jatuh_tempo ? ', jatuh tempo ' + t.jatuh_tempo : ''}. Terima kasih.`;
    openModal(t.nama, `
      <p>${esc(JENIS_LABEL[t.jenis])} · ${esc(t.keterangan)}<br>Total ${rp(t.total)} · Dibayar ${rp(t.dibayar)} · <b>Sisa ${rp(t.sisa)}</b></p>
      ${h.length ? `<ul>${h.map(b => `<li>${jam(b.waktu)} · ${rp(b.jumlah)} · ${esc(b.metode)} · ${esc(b.status)} ${b.status === 'Terverifikasi' ? `<button class="link" onclick="unduhKwitansi('${esc(b.grup)}')">Kwitansi PDF</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted">Belum ada pembayaran.</p>'}`,
      `${AppState.user.peran === 'owner' && !h.length && t.status !== 'Dibatalkan' ? `<button class="btn btn-ghost" onclick="batalkanTagihan('${esc(id)}')">Batalkan</button>` : ''}
       ${wa && t.sisa > 0 && t.jenis !== 'Supplier' ? `<a class="btn btn-ghost" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(pesan)}">Ingatkan via WA</a>` : ''}
       ${t.sisa - t.menunggu > 0 && t.status !== 'Dibatalkan' ? `<button class="btn btn-primary" onclick="formBayar('${esc(id)}')">Bayar</button>` : ''}`);
  });
}
function batalkanTagihan(id) {
  if (!confirm('Batalkan tagihan ini?')) return;
  sRun('batalTagihan', [id], () => { closeModal(); toast('Tagihan dibatalkan.'); muatTagihan(); });
}
function unduhKwitansi(grup) {
  sRun('getKwitansi', [grup], d => Promise.all([muat('pdf'), muat('qr')]).then(() => {
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a5', orientation: 'landscape' });
    const s = AppState.set || {};
    doc.setFontSize(16).text(String(s.nama_kafe || 'El Haqi'), 14, 16);
    doc.setFontSize(9).text(String(s.alamat || ''), 14, 22);
    doc.setFontSize(13).text('KWITANSI ' + d.no, 14, 34);
    doc.setFontSize(10).text('Tanggal: ' + jam(d.waktu), 14, 42).text('Atas nama: ' + d.nama, 14, 48).text('Metode: ' + d.metode, 14, 54);
    let y = 66;
    d.items.slice(0, 7).forEach(i => { doc.text(String(i.keterangan || '-').slice(0, 70), 14, y); doc.text(rp(i.jumlah), 150, y, { align: 'right' }); y += 7; });
    doc.line(14, y - 3, 150, y - 3);
    doc.setFontSize(12).text('TOTAL', 14, y + 3).text(rp(d.total), 150, y + 3, { align: 'right' });
    doc.addImage(qrData(alamatApp() + '#kw=' + encodeURIComponent(d.kode_verifikasi)), 'GIF', 162, 14, 34, 34);
    doc.setFontSize(8).text('Scan untuk cek keaslian', 179, 52, { align: 'center' });
    doc.save(d.no + '.pdf');
  }).catch(e => toast(e.message, 'danger')));
}

/* ---------- WhatsApp owner ---------- */
function drawNotif(d) {
  $('#pg-body').innerHTML = `
    <form class="card" onsubmit="event.preventDefault();simpanNotif()">
      <label class="mrow"><input type="checkbox" id="n-aktif" ${d.aktif ? 'checked' : ''}> <b>Kirim notifikasi WhatsApp ke owner</b></label>
      <div class="form-grid" style="margin-top:10px">
        <label class="field"><span>Nomor WA owner</span><input class="input" id="n-nomor" inputmode="tel" value="${esc(d.nomor)}" placeholder="08…"></label>
        <label class="field"><span>Token Fonnte ${d.tokenMask ? '(tersimpan ' + esc(d.tokenMask) + ')' : ''}</span><input class="input" id="n-token" type="password" autocomplete="off" placeholder="Kosongkan bila tidak diubah"></label>
      </div>
      ${Object.keys(d.label).map(k => `<label class="mrow"><input type="checkbox" data-ev="${k}" ${d.events[k] ? 'checked' : ''}> ${esc(d.label[k])}</label>`).join('')}
      <div class="mrow" style="margin-top:12px">
        <button class="btn btn-primary">Simpan</button>
        <button type="button" class="btn btn-ghost" onclick="sRun('tesWa',[],()=>toast('Pesan tes terkirim.'))">Kirim tes</button>
        ${d.tokenMask ? '<button type="button" class="link danger" onclick="hapusToken()">Hapus token</button>' : ''}
      </div>
    </form>
    <div class="table-wrap" style="margin-top:12px"><table><thead><tr><th>Waktu</th><th>Jenis</th><th>Status</th><th>Keterangan</th></tr></thead>
      <tbody>${d.log.map(l => `<tr><td>${jam(l.waktu)}</td><td>${esc(l.event)}</td><td>${esc(l.status)}</td><td>${esc(l.respon)}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Belum ada notifikasi.</td></tr>'}</tbody></table></div>`;
}
function isiNotif(token) {
  const events = {};
  document.querySelectorAll('[data-ev]').forEach(e => { events[e.dataset.ev] = e.checked; });
  return { aktif: $('#n-aktif').checked, nomor: $('#n-nomor').value, token, events };
}
function simpanNotif() { sRun('saveNotif', [isiNotif($('#n-token').value.trim())], () => { toast('Pengaturan WhatsApp disimpan.'); pgDraw(); }); }
function hapusToken() {
  const p = isiNotif('__HAPUS__'); p.aktif = false;
  sRun('saveNotif', [p], () => { toast('Token dihapus.'); pgDraw(); });
}

/* ---------- Kontak (CRM) ---------- */
let KONTAK = [];
function drawKontak(list) {
  KONTAK = list;
  $('#pg-body').innerHTML = `
    <div class="mrow"><input class="input" style="max-width:280px" placeholder="Cari nama, email, atau WA" oninput="barisKontak(this.value)" aria-label="Cari kontak">
      <button class="btn btn-primary btn-sm" onclick="formKontak()">${svg('plus')} Kontak</button></div>
    <div class="table-wrap" style="margin-top:12px"><table><thead><tr><th>Nama</th><th>Email</th><th>WhatsApp</th><th>Segmen</th><th class="r">Aksi</th></tr></thead><tbody id="kt-body"></tbody></table></div>`;
  barisKontak('');
}
function barisKontak(q) {
  q = q.toLowerCase();
  const list = KONTAK.filter(k => (k.nama + ' ' + k.email + ' ' + k.wa).toLowerCase().includes(q)).slice(0, 200);
  $('#kt-body').innerHTML = list.map(k => `<tr><td>${esc(k.nama || '-')}${k.optout ? ' <span class="pill bad">Opt-out</span>' : ''}</td><td>${esc(k.email || '-')}</td>
    <td>${k.wa ? `<a target="_blank" rel="noopener" href="https://wa.me/62${esc(k.wa.slice(1))}">${esc(k.wa)}</a>` : '-'}</td><td>${esc(k.segmen)}</td>
    <td class="r"><button class="btn btn-ghost btn-sm" onclick="formKontak('${esc(k.kontak_id)}')">Ubah</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">Belum ada kontak.</td></tr>';
}
function formKontak(id) {
  const k = KONTAK.find(x => x.kontak_id === id) || { nama: '', email: '', wa: '', segmen: 'Pelanggan', catatan: '', optout: false };
  openModal(id ? 'Ubah Kontak' : 'Kontak Baru', `
    <input type="hidden" name="kontak_id" value="${esc(id || '')}">
    ${fieldIdent('Nama', 'nama', k.nama)}${fieldIdent('Email', 'email', k.email, 'email')}${fieldIdent('WhatsApp', 'wa', k.wa, 'tel')}
    ${fieldIdent('Segmen', 'segmen', k.segmen)}${fieldIdent('Catatan', 'catatan', k.catatan)}
    <label class="mrow"><input type="checkbox" name="optout" ${k.optout ? 'checked' : ''}> Jangan dikirimi promo</label>`,
    `<button class="btn btn-ghost" onclick="closeModal()">Batal</button>
     <button class="btn btn-primary" onclick="sRun('saveKontak',[modalData()],()=>{closeModal();toast('Kontak disimpan.');pgDraw();})">Simpan</button>`);
}
