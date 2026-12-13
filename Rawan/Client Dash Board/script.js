/* ===== البيانات: Array ثابت للأماكن ===== */
const ZONES = ['A', 'B', 'C', 'D'];
const PER_ZONE = 15;
const slots = [];

ZONES.forEach(z => {
  for (let i = 1; i <= PER_ZONE; i++) {
    slots.push({ id: z + i, zone: z, status: 'available', plate: null });
  }
});

// بيانات تجريبية (امسحها لما تربط بالباك إند)
[1, 3, 6, 8, 11].forEach(i => slots[i - 1].status = 'occupied');
[2, 9, 14].forEach(i => slots[i - 1].status = 'reserved');
[16, 19, 22, 31, 33].forEach(i => slots[i - 1].status = 'occupied');
[18, 40].forEach(i => slots[i - 1].status = 'reserved');

let role = 'client';
let zone = 'A';
let selected = null;

const $ = id => document.getElementById(id);
const count = s => slots.filter(x => x.status === s).length;

/* ===== القوائم ===== */
const MENUS = {
  client: {
    top: ['Dashboard', 'Reservations', 'History', 'Favorites'],
    side: [['▦', 'Dashboard'], ['🔍', 'Find Parking'], ['🔄', 'My Reservations'], ['🕘', 'History'], ['↪', 'Log out']]
  },
  admin: {
    top: ['Dashboard', 'Reservations', 'History', 'Reports'],
    side: [['▦', 'Dashboard'], ['🅿', 'Manage Slots'], ['👥', 'Users'], ['📈', 'Reports'], ['↪', 'Log out']]
  }
};

function renderMenus() {
  const m = MENUS[role];
  $('topnav').innerHTML = m.top
    .map((t, i) => `<button class="pill ${i == 0 ? 'on' : ''}" data-nav="${t}">${t}</button>`).join('');
  $('sidenav').innerHTML = m.side
    .map((s, i) => `<button class="${i == 0 ? 'on' : ''}" data-nav="${s[1]}"><span class="ico">${s[0]}</span>${s[1]}</button>`).join('');
}

/* ===== الرسم ===== */
function render() {
  const A = count('available'), O = count('occupied'), R = count('reserved'), T = slots.length;

  $('cA').textContent = A;
  $('cO').textContent = O;
  $('cR').textContent = R;
  $('sT').textContent = T;
  $('sP').textContent = Math.round((O + R) / T * 100) + '%';
  $('parkedTxt').innerHTML = `Current parked<br>${O} cars`;

  // شريط الأعمدة
  const N = 30, used = Math.round((O + R) / T * N);
  $('bars').innerHTML = Array.from({ length: N }, (_, i) => {
    const c = i < used ? (i < N * 0.65 ? '#4cc24c' : '#f6b21b') : '';
    return `<i style="${c ? 'background:' + c : ''}"></i>`;
  }).join('');

  // الزونات
  $('zones').innerHTML = ZONES
    .map(z => `<button class="zone ${z == zone ? 'on' : ''}" data-zone="${z}">Zone ${z}</button>`).join('');

  // شبكة الأماكن
  $('grid').innerHTML = slots.filter(s => s.zone === zone).map(s => {
    const col = { available: 'var(--green)', occupied: 'var(--red)', reserved: 'var(--blue)' }[s.status];
    return `<div class="slot ${s.status} ${selected === s.id ? 'sel' : ''}" data-id="${s.id}">
      <svg style="color:${col}"><use href="#car"/></svg><span>${s.id}</span></div>`;
  }).join('');

  // القايمة المنسدلة (الأدمن يشوف الكل، العميل المتاح بس)
  const list = role === 'admin' ? slots : slots.filter(s => s.status === 'available');
  const key = role + list.map(s => s.id).join();
  const sel = $('pickSel');
  if (sel.dataset.key !== key) {
    sel.innerHTML = '<option value="">--</option>' + ZONES.map(z => {
      const items = list.filter(s => s.zone === z);
      return items.length
        ? `<optgroup label="Zone ${z}">${items.map(s => `<option value="${s.id}">${s.id}</option>`).join('')}</optgroup>`
        : '';
    }).join('');
    sel.dataset.key = key;
  }
  sel.value = selected && list.some(s => s.id === selected) ? selected : '';

  // زرار Book Now
  const cur = slots.find(s => s.id === selected);
  $('bookBtn').disabled = !cur || cur.status !== 'available';
}

/* ===== الأحداث ===== */
document.addEventListener('click', e => {
  const z = e.target.closest('[data-zone]');
  if (z) { zone = z.dataset.zone; selected = null; render(); return; }

  const s = e.target.closest('.slot');
  if (s) { selected = s.dataset.id; render(); return; }

  const n = e.target.closest('[data-nav]');
  if (n) {
    n.parentElement.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
    n.classList.add('on');
    ParkingApp.onNavigate(n.dataset.nav, role);
  }

  const st = e.target.closest('[data-set]');
  if (st && selected) ParkingApp.setStatus(selected, st.dataset.set);
});

$('pickSel').onchange = e => {
  selected = e.target.value || null;
  if (selected) zone = slots.find(s => s.id === selected).zone;
  render();
};

$('bookBtn').onclick = () => {
  if (selected) { ParkingApp.onBook(selected); selected = null; render(); }
};

$('adminBtn').onclick = () => setRole(role === 'client' ? 'admin' : 'client');

function setRole(r) {
  role = r;
  selected = null;
  document.body.classList.toggle('admin', r === 'admin');
  $('adminBtn').classList.toggle('on', r === 'admin');
  renderMenus();
  render();
  toast(r === 'admin' ? 'Admin dashboard' : 'Client dashboard');
}

function toast(t) {
  const x = $('toast');
  x.textContent = t;
  x.classList.add('show');
  setTimeout(() => x.classList.remove('show'), 1800);
}

/* ===== الدوال اللي باقي التيم هيستخدمها ===== */
const ParkingApp = {
  getSlots: () => slots,

  assignSlot(plate) {            // Member 3 - دخول عربية
    const s = slots.find(x => x.status === 'available');
    if (!s) return null;
    s.status = 'occupied'; s.plate = plate; render();
    return s;
  },
  releaseSlot(id) {              // Member 4 - خروج عربية
    const s = slots.find(x => x.id === id);
    if (!s) return false;
    s.status = 'available'; s.plate = null; render();
    return true;
  },
  reserveSlot(id) {              // Member 6 - حجز
    const s = slots.find(x => x.id === id && x.status === 'available');
    if (!s) return false;
    s.status = 'reserved'; render();
    return true;
  },
  setStatus(id, status) {
    const s = slots.find(x => x.id === id);
    if (!s) return;
    s.status = status;
    if (status === 'available') s.plate = null;
    render();
    toast(id + ' → ' + status);
  },
  onBook(id) { if (this.reserveSlot(id)) toast('Slot ' + id + ' booked'); },
  onNavigate(page, r) { console.log('navigate:', page, r); toast(page); },
  refresh: render
};
window.ParkingApp = ParkingApp;

setRole('client');
setInterval(render, 3000);