/* Struk: model teks (bisa diubah owner), PNG, WhatsApp, dan printer thermal (RawBT / Bluetooth). */
const STRUK_BAWAAN = `[C][B]{{TOKO}}
[C]{{ALAMAT}}
[C]{{TELEPON}}
[-]
[LR]No.||{{NOTA}}
[LR]Waktu||{{WAKTU}}
[LR]Pelanggan||{{PELANGGAN}}
[LR]Meja||{{MEJA}}
[-]
{{#ITEM}}
{{NAMA}}
[LR]  {{QTY}} x {{HARGA}}||{{SUB}}
{{CATATAN}}
{{/ITEM}}
[-]
[LR]Subtotal||{{SUBTOTAL}}
[LR]Diskon||{{DISKON}}
[LR]Service||{{SERVICE}}
[LR]Pajak||{{PAJAK}}
[B][LR]TOTAL||{{TOTAL}}
[-]
{{#BAYAR}}
[LR]{{METODE}}||{{JUMLAH}}
{{/BAYAR}}
[LR]Kembalian||{{KEMBALI}}
[-]
[C]{{CATATAN_KAKI}}`;

function dataStrukTeks(d) {
  const s = AppState.set || {};
  return {
    TOKO: s.nama_kafe || 'El Haqi', ALAMAT: s.alamat || '', TELEPON: s.telepon || '', NOTA: d.kode, WAKTU: jam(d.waktu),
    PELANGGAN: d.nama, MEJA: d.meja, SUBTOTAL: nf(d.subtotal), DISKON: d.diskon ? '-' + nf(d.diskon) : '', SERVICE: nf(d.service), PAJAK: nf(d.pajak),
    TOTAL: rp(d.total), KEMBALI: d.kembalian ? rp(d.kembalian) : '', CATATAN_KAKI: s.struk_footer || 'Terima kasih!',
    ITEM: (d.items || []).map(i => ({ NAMA: i.nama_menu, QTY: i.qty, HARGA: nf(i.harga_satuan), SUB: nf(i.qty * i.harga_satuan), CATATAN: i.catatan ? '  (' + i.catatan + ')' : '' })),
    BAYAR: (d.pembayaran || []).map(p => ({ METODE: p.metode, JUMLAH: nf(p.jumlah) }))
  };
}

/** Menghasilkan baris teks selebar kertas: [{t, tebal, tengah}] */
function renderStruk(tpl, data, kolom) {
  const blok = tpl.replace(/\{\{#(ITEM|BAYAR)\}\}\n?([\s\S]*?)\{\{\/\1\}\}\n?/g, (m, k, isi) =>
    (data[k] || []).map(it => isi.replace(/\{\{(\w+)\}\}/g, (x, n) => (it[n] !== undefined ? String(it[n]).replace(/\{\{/g, '') : x))).join(''));
  const out = [];
  const bungkus = (t, w) => { const r = []; let s = t; while (s.length > w) { let i = s.lastIndexOf(' ', w); if (i < w / 2) i = w; r.push(s.slice(0, i)); s = s.slice(i).trimStart(); } r.push(s); return r; };
  blok.split('\n').forEach(raw => {
    let adaTanda = false, hasil = '';
    let line = raw.replace(/\{\{(\w+)\}\}/g, (m, k) => { adaTanda = true; const v = data[k] == null ? '' : String(data[k]); hasil += v; return v; });
    if (adaTanda && !hasil) return;
    if (!adaTanda && !line.trim()) return;
    const o = { tebal: false, tengah: false };
    let lr = false, m;
    while ((m = line.match(/^\[(C|B|LR|-)\]/))) {
      line = line.slice(m[0].length);
      if (m[1] === 'C') o.tengah = true; else if (m[1] === 'B') o.tebal = true; else if (m[1] === 'LR') lr = true; else line = '-'.repeat(kolom);
    }
    if (lr) {
      const [a, b = ''] = line.split('||');
      const kiri = bungkus(a, Math.max(1, kolom - b.length - 1));
      kiri.forEach((k, i) => out.push(Object.assign({ t: i === kiri.length - 1 ? k + ' '.repeat(Math.max(1, kolom - k.length - b.length)) + b : k }, o)));
    } else bungkus(line, kolom).forEach(t => out.push(Object.assign({ t }, o)));
  });
  return out;
}

const lebarStruk = () => { const el = $('#struk-w'); return Number(el ? el.value : (AppState.set || {}).struk_lebar) === 58 ? 58 : 80; };
const barisStruk = () => renderStruk((AppState.set || {}).struk_model || STRUK_BAWAAN, dataStrukTeks(AppState.strukData), lebarStruk() === 58 ? 32 : 48);
const teksStruk = () => barisStruk().map(l => l.tengah ? ' '.repeat(Math.max(0, Math.floor(((lebarStruk() === 58 ? 32 : 48) - l.t.length) / 2))) + l.t : l.t).join('\n');

/** Tanpa model khusus, tampilan struk sama persis seperti sebelumnya. */
function strukPratinjau(d) {
  const w = Number((AppState.set || {}).struk_lebar) === 58 ? 58 : 80;
  if (!(AppState.set || {}).struk_model) return strukHtml(d, w);
  const kol = w === 58 ? 32 : 48;
  const baris = renderStruk(AppState.set.struk_model, dataStrukTeks(d), kol)
    .map(l => { const t = l.tengah ? ' '.repeat(Math.max(0, Math.floor((kol - l.t.length) / 2))) + l.t : l.t; return l.tebal ? '<b>' + esc(t) + '</b>' : esc(t); }).join('\n');
  return `<div class="struk w${w}" id="struk-area"><pre style="font-size:${w === 58 ? 10 : 9}px">${baris}</pre></div>`;
}
function gantiLebarStruk(v) {
  if ((AppState.set || {}).struk_model) {
    const lama = AppState.set.struk_lebar;
    AppState.set.struk_lebar = Number(v);
    $('#struk-area').outerHTML = strukPratinjau(AppState.strukData);
    AppState.set.struk_lebar = lama;
  } else $('#struk-area').className = 'struk w' + v;
}

function strukAksi() {
  return `<div class="mrow" style="justify-content:center;margin-top:10px">
    <button class="btn btn-ghost btn-sm" onclick="strukPng()">Unduh PNG</button>
    <button class="btn btn-ghost btn-sm" onclick="strukWa()">Kirim WA</button>
    <button class="btn btn-ghost btn-sm" onclick="strukRawbt()">RawBT</button>
    <button class="btn btn-ghost btn-sm" onclick="strukBluetooth()">Bluetooth</button></div>`;
}
function strukPng() {
  const kol = lebarStruk() === 58 ? 32 : 48, lines = barisStruk();
  const c = document.createElement('canvas'), fs = 20, lh = 27, cw = fs * 0.6;
  c.width = Math.ceil(kol * cw) + 40; c.height = lines.length * lh + 40;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#111'; x.textBaseline = 'top';
  lines.forEach((l, i) => {
    x.font = (l.tebal ? 'bold ' : '') + fs + 'px "Courier New", monospace';
    x.textAlign = l.tengah ? 'center' : 'left';
    x.fillText(l.t, l.tengah ? c.width / 2 : 20, 20 + i * lh, c.width - 40);
  });
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png'); a.download = 'struk-' + AppState.strukData.kode + '.png';
  document.body.appendChild(a); a.click(); a.remove();
}
function strukWa() { window.open('https://wa.me/?text=' + encodeURIComponent('```\n' + teksStruk() + '\n```'), '_blank', 'noopener'); }

function escpos() {
  const out = [27, 64];
  const ascii = s => Array.from(String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')).map(ch => { const n = ch.charCodeAt(0); return n >= 32 && n < 127 ? n : 45; });
  barisStruk().forEach(l => { out.push(27, 97, l.tengah ? 1 : 0, 27, 69, l.tebal ? 1 : 0, ...ascii(l.t), 10); });
  out.push(27, 100, 4, 29, 86, 66, 0);
  return new Uint8Array(out);
}
function strukRawbt() {
  const b64 = btoa(String.fromCharCode.apply(null, escpos()));
  location.href = 'intent:base64,' + b64 + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';
}
let btChar = null;
async function strukBluetooth() {
  if (!navigator.bluetooth) return toast('Browser ini tidak mendukung Bluetooth. Pakai tombol Cetak.', 'warn');
  try {
    if (!btChar || !btChar.service.device.gatt.connected) {
      const servis = ['000018f0-0000-1000-8000-00805f9b34fb', '0000ff00-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455'];
      const dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: servis });
      const gatt = await dev.gatt.connect();
      btChar = null;
      for (const s of await gatt.getPrimaryServices()) {
        btChar = (await s.getCharacteristics()).find(c => c.properties.write || c.properties.writeWithoutResponse) || null;
        if (btChar) break;
      }
      if (!btChar) throw new Error('Printer tidak dikenali.');
    }
    const data = escpos();
    for (let i = 0; i < data.length; i += 180) {
      await btChar.writeValue(data.slice(i, i + 180));
      await new Promise(r => setTimeout(r, 20));
    }
    toast('Struk dikirim ke printer.');
  } catch (e) { btChar = null; toast('Gagal cetak Bluetooth: ' + e.message, 'danger'); }
}

/* ---------- Pengaturan struk (owner) ---------- */
function drawStrukSet(s) {
  AppState.set = Object.assign({}, AppState.set, { struk_model: s.struk_model, struk_lebar: s.struk_lebar });
  $('#pg-body').innerHTML = `
    <form class="card" onsubmit="event.preventDefault();simpanStruk()">
      <label class="field"><span>Lebar kertas bawaan</span><select class="select" id="st-lebar"><option value="58" ${Number(s.struk_lebar) === 58 ? 'selected' : ''}>58 mm</option><option value="80" ${Number(s.struk_lebar) === 80 ? 'selected' : ''}>80 mm</option></select></label>
      <label class="field"><span>Model struk (kosongkan untuk tampilan bawaan)</span><textarea class="input" id="st-model" rows="14" style="font-family:monospace" placeholder="${esc(STRUK_BAWAAN)}">${esc(s.struk_model || '')}</textarea></label>
      <p class="small muted">[C] tengah, [B] tebal, [-] garis, [LR]kiri||kanan. Penanda: {{TOKO}} {{NOTA}} {{WAKTU}} {{TOTAL}}, blok {{#ITEM}}…{{/ITEM}}.</p>
      <div class="mrow"><button class="btn btn-primary">Simpan</button>
        <button type="button" class="btn btn-ghost" onclick="document.getElementById('st-model').value=STRUK_BAWAAN">Salin contoh</button></div>
    </form>`;
}
function simpanStruk() {
  const p = { struk_model: $('#st-model').value.trim(), struk_lebar: Number($('#st-lebar').value) };
  sRun('savePengaturan', [p], () => { Object.assign(AppState.set, p); toast('Pengaturan struk disimpan.'); });
}
