// === Shared utilities for Vendor Billing System ===

const VB_STATE_KEY = 'vb_state_v1';

// Load sample data on first run
async function loadInitialData() {
  let state = localStorage.getItem(VB_STATE_KEY);
  if (state) return JSON.parse(state);
  try {
    const r = await fetch('data/sample-packets.json');
    const data = await r.json();
    localStorage.setItem(VB_STATE_KEY, JSON.stringify(data));
    return data;
  } catch (e) {
    console.error('Failed to load sample data', e);
    return { packets: [], vendors: [], discrepancies: [] };
  }
}

function saveState(state) {
  localStorage.setItem(VB_STATE_KEY, JSON.stringify(state));
}

function resetState() {
  localStorage.removeItem(VB_STATE_KEY);
  location.reload();
}

// Money formatter
const fmtMoney = (n) => '฿' + (n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtNum = (n) => (n || 0).toLocaleString('en-US');

// Buddhist year date
function fmtThaiDate(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-');
  const months = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  return `${parseInt(d)} ${months[parseInt(m)-1]} ${y.slice(-2)}`;
}

// Days between dates
function daysBetween(iso1, iso2) {
  const toAD = (s) => { const [y,m,d] = s.split('-').map(Number); return new Date(y-543, m-1, d); };
  return Math.round((toAD(iso2) - toAD(iso1)) / (1000 * 60 * 60 * 24));
}

// Status badge
function statusBadge(status) {
  const map = {
    'approved': { txt: '✓ ผ่าน', cls: 'bg-emerald-100 text-emerald-800' },
    'review':   { txt: '⚠ Review', cls: 'bg-amber-100 text-amber-800' },
    'pending':  { txt: '◷ รออนุมัติ', cls: 'bg-stone-100 text-stone-700' },
    'paid':     { txt: '💰 จ่ายแล้ว', cls: 'bg-blue-100 text-blue-800' },
    'drawn':    { txt: '✏ เขียนเช็คแล้ว', cls: 'bg-purple-100 text-purple-800' },
    'cleared':  { txt: '✓ เคลียร์', cls: 'bg-emerald-100 text-emerald-800' },
  };
  const m = map[status] || { txt: status, cls: 'bg-stone-100 text-stone-700' };
  return `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${m.cls}">${m.txt}</span>`;
}

// Common header HTML
function renderHeader(title, subtitle) {
  return `
    <header class="bg-stone-900 text-stone-100 px-8 py-6 flex items-center justify-between">
      <div class="flex items-center gap-5">
        <a href="index.html" class="bg-white p-2 rounded-lg hover:scale-105 transition-transform">
          <img src="assets/brand/logo-horizontal.png" alt="One Vela" class="h-10 w-auto"/>
        </a>
        <div>
          <div class="text-[11px] uppercase tracking-[0.2em] text-stone-400">Two Build Development · Finance V4</div>
          <h1 class="text-2xl font-bold text-stone-100" style="font-family:'Playfair Display',serif">${title}</h1>
          ${subtitle ? `<div class="text-xs text-stone-400 mt-0.5">${subtitle}</div>` : ''}
        </div>
      </div>
      <nav class="flex items-center gap-1 text-xs">
        <a href="index.html" class="px-3 py-1.5 rounded hover:bg-stone-800">🏠 Hub</a>
        <a href="01-packet-upload.html" class="px-3 py-1.5 rounded hover:bg-stone-800">📥 รับ Packet</a>
        <a href="02-cheque-schedule.html" class="px-3 py-1.5 rounded hover:bg-stone-800">📋 ตารางเช็ค</a>
        <a href="03-discrepancy-review.html" class="px-3 py-1.5 rounded hover:bg-stone-800">⚠️ Review</a>
        <a href="04-ap-aging.html" class="px-3 py-1.5 rounded hover:bg-stone-800">📊 AP Aging</a>
        <a href="05-packet-history.html" class="px-3 py-1.5 rounded hover:bg-stone-800">📚 ประวัติ</a>
      </nav>
    </header>
  `;
}

// Common footer
function renderFooter() {
  return `
    <footer class="mt-12 px-8 py-6 border-t border-stone-200 bg-stone-50 text-xs text-stone-500 flex items-center justify-between">
      <div>Two Build Development · Vendor Billing System v1.0 · Standalone Mode</div>
      <div class="flex items-center gap-3">
        <button onclick="resetState()" class="text-stone-400 hover:text-red-500" title="Reset sample data">↻ Reset demo</button>
        <span>คุณไอซ์ · ผู้บริหาร</span>
      </div>
    </footer>
  `;
}

// Calculate AP Aging buckets
function calcAging(packets) {
  const today = '2569-05-26'; // simulate today for demo
  const buckets = { current: 0, d_1_30: 0, d_31_60: 0, d_60_plus: 0, total: 0 };
  packets.filter(p => p.status !== 'paid').forEach(p => {
    const days = daysBetween(p.cheque_due_date, today);
    const amt = p.net_payable;
    buckets.total += amt;
    if (days < 0) buckets.current += amt;
    else if (days <= 30) buckets.d_1_30 += amt;
    else if (days <= 60) buckets.d_31_60 += amt;
    else buckets.d_60_plus += amt;
  });
  return buckets;
}
