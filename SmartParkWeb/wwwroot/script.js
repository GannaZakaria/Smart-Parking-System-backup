/* ===== البيانات: Array ثابت للأماكن ===== */
const ZONES = ['A', 'B', 'C', 'D'];
const PER_ZONE = 15;
const slots = [];

ZONES.forEach(z => {
  for (let i = 1; i <= PER_ZONE; i++) {
    slots.push({ id: z + i, zone: z, status: 'available', plate: null });
  }
});

// بيانات تجريبية
[1, 3, 6, 8, 11].forEach(i => slots[i - 1].status = 'occupied');
[2, 9, 14].forEach(i => slots[i - 1].status = 'reserved');
[16, 19, 22, 31, 33].forEach(i => slots[i - 1].status = 'occupied');
[18, 40].forEach(i => slots[i - 1].status = 'reserved');

let role = 'client';
let zone = 'A';
let selected = null;
let activeBooking = null; // الجلسة النشطة لتحويل الزرار إلى Exit

const HOURLY_RATE = 50; // 50 EGP / hour

const $ = id => document.getElementById(id);
const count = s => slots.filter(x => x.status === s).length;

/* ===== القوائم ===== */
const MENUS = {
  client: {
    top: ['Dashboard', 'Reservations', 'History', 'Favorites'],
    side: [
      ['▦', 'Dashboard'],
      ['🚗', 'Vehicle Entry'],
      ['🚘', 'Vehicle Exit'],
      ['🔍', 'Find Parking'],
      ['🔄', 'My Reservations'],
      ['🕘', 'History'],
      ['↪', 'Log out']
    ]
  },
  admin: {
    top: ['Dashboard', 'Reservations', 'History', 'Reports'],
    side: [
      ['▦', 'Dashboard'],
      ['🅿', 'Manage Slots'],
      ['🚘', 'Vehicle Exit'],
      ['👥', 'Users'],
      ['📈', 'Reports'],
      ['↪', 'Log out']
    ]
  }
};

function renderMenus() {
  const m = MENUS[role];

  $('topnav').innerHTML = m.top
    .map((t, i) => `<button class="pill ${i == 0 ? 'on' : ''}" data-nav="${t}">${t}</button>`).join('');

  $('sidenav').innerHTML = m.side
    .map((s, i) => `<button class="${i == 0 ? 'on' : ''}" data-nav="${s[1]}"><span class="ico">${s[0]}</span>${s[1]}</button>`).join('');
}

/* ===== تحديث حالة زرار Book Now / Exit ===== */
function updateActionButton() {
  const btn = $('bookBtn');
  if (!btn) return;

  const cur = slots.find(s => s.id === selected);

  // لو المستخدم اختار مكان جديد متاح، نجهز الزرار للحجز
  if (cur && cur.status === 'available') {
    btn.disabled = false;
    btn.classList.remove('exit-mode');
    btn.innerHTML = '📅 Book Now';
    return;
  }

  // لو فيه حجز نشط حالياً (والمستخدم ما اختارش مكان جديد متاح)، الزرار يبقى Exit
  if (activeBooking) {
    btn.disabled = false;
    btn.classList.add('exit-mode');
    btn.innerHTML = `🚪 Exit (${activeBooking.slotId})`;
    return;
  }

  // الحالة الافتراضية
  btn.disabled = true;
  btn.classList.remove('exit-mode');
  btn.innerHTML = '📅 Book Now';
}

/* ===== الرسم ===== */
function render() {
  const A = count('available'),
        O = count('occupied'),
        R = count('reserved'),
        T = slots.length;

  $('cA').textContent = A;
  $('cO').textContent = O;
  $('cR').textContent = R;
  $('sT').textContent = T;

  $('sP').textContent =
    Math.round((O + R) / T * 100) + '%';

  $('parkedTxt').innerHTML =
    `Current parked<br>${O} cars`;

  // شريط الأعمدة
  const N = 30,
        used = Math.round((O + R) / T * N);

  $('bars').innerHTML = Array.from({ length: N }, (_, i) => {
    const c = i < used
      ? (i < N * 0.65 ? '#4cc24c' : '#f6b21b')
      : '';

    return `<i style="${c ? 'background:' + c : ''}"></i>`;
  }).join('');

  // الزونات
  $('zones').innerHTML = ZONES
    .map(z => `<button class="zone ${z == zone ? 'on' : ''}" data-zone="${z}">Zone ${z}</button>`).join('');

  // شبكة الأماكن
  $('grid').innerHTML = slots
    .filter(s => s.zone === zone)
    .map(s => {
      const col = {
        available: 'var(--green)',
        occupied: 'var(--red)',
        reserved: 'var(--blue)'
      }[s.status];

      return `<div class="slot ${s.status} ${selected === s.id ? 'sel' : ''}" data-id="${s.id}">
        <svg style="color:${col}"><use href="#car"/></svg>
        <span>${s.id}</span>
      </div>`;
    }).join('');

  // القائمة المنسدلة
  const list = role === 'admin'
    ? slots
    : slots.filter(s => s.status === 'available');

  const key = role + list.map(s => s.id).join();
  const sel = $('pickSel');

  if (sel.dataset.key !== key) {
    sel.innerHTML = '<option value="">--</option>' +
      ZONES.map(z => {
        const items = list.filter(s => s.zone === z);

        return items.length
          ? `<optgroup label="Zone ${z}">${items.map(s => `<option value="${s.id}">${s.id}</option>`).join('')}</optgroup>`
          : '';
      }).join('');

    sel.dataset.key = key;
  }

  sel.value = selected &&
    list.some(s => s.id === selected)
    ? selected : '';

  // تحديث زرار Book Now / Exit
  updateActionButton();
}

/* ===== بيانات المستخدم والـ My Profile ===== */
function getRegisteredUser() {
  const candidateKeys = [
    'smartParkUser',
    'currentUser',
    'loggedInUser',
    'activeUser',
    'user',
    'smartParkCurrentUser',
    'users',
    'registeredUsers'
  ];

  const storages = [sessionStorage, localStorage];

  for (const store of storages) {
    for (const k of candidateKeys) {
      const raw = store.getItem(k);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed[parsed.length - 1];
        }
        if (parsed && typeof parsed === 'object') {
          return parsed.user || parsed;
        }
      } catch (_) {
        // تجاهل القيم غير JSON
      }
    }
  }

  return {
    fullName:
      sessionStorage.getItem('fullName') ||
      localStorage.getItem('fullName') ||
      localStorage.getItem('name') ||
      'Guest User',
    username:
      sessionStorage.getItem('username') ||
      localStorage.getItem('username') ||
      'guest',
    email:
      sessionStorage.getItem('email') ||
      sessionStorage.getItem('emailAddress') ||
      localStorage.getItem('email') ||
      'Not provided'
  };
}

function getReservedInfo() {
  const reservedSlots = slots.filter(s => s.status === 'reserved').map(s => s.id);
  const storedReservations = JSON.parse(localStorage.getItem('myReservations') || 'null')
    || JSON.parse(localStorage.getItem('reservations') || 'null');

  if (Array.isArray(storedReservations) && storedReservations.length > 0) {
    return {
      count: storedReservations.length,
      ids: storedReservations.map(r => (typeof r === 'string' ? r : (r.slotId || r.id))).filter(Boolean)
    };
  }

  return {
    count: reservedSlots.length,
    ids: reservedSlots
  };
}

function applySavedProfileMedia() {
  const avatarData = localStorage.getItem('sp_profile_avatar');
  const bannerData = localStorage.getItem('sp_profile_banner');
  const avatarBox = $('profileAvatarBox');
  const avatarImg = $('profileAvatarImg');
  const bannerEl = $('profileBanner');

  if (bannerEl && bannerData) {
    if (bannerData.startsWith('data:image')) {
      bannerEl.style.backgroundImage = `url("${bannerData}")`;
      bannerEl.style.background = `url("${bannerData}") center/cover no-repeat`;
    } else {
      bannerEl.style.backgroundImage = '';
      bannerEl.style.background = bannerData;
    }
  }

  if (avatarBox && avatarImg) {
    if (avatarData) {
      avatarImg.src = avatarData;
      avatarBox.classList.add('has-img');
    } else {
      avatarImg.removeAttribute('src');
      avatarBox.classList.remove('has-img');
    }
  }
}

function openProfileModal() {
  const user = getRegisteredUser() || {};
  const fullName = user.fullName || user.FullName || user.name || user.Name || 'Guest User';
  const username = user.username || user.Username || user.userName || 'guest';
  const email = user.email || user.Email || user.emailAddress || 'Not provided';

  const reserved = getReservedInfo();

  $('profDisplayName').textContent = fullName;
  $('profUsernameSub').textContent = '@' + username;
  $('profFullName').textContent = fullName;
  $('profUsername').textContent = username;
  $('profEmail').textContent = email;
  $('profReservedCount').textContent = reserved.count;
  $('profReservedSlotsText').textContent = reserved.ids.length
    ? `(${reserved.ids.slice(0, 6).join(', ')}${reserved.ids.length > 6 ? '...' : ''})`
    : '';

  applySavedProfileMedia();

  const modal = $('profileModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeProfileModal() {
  const modal = $('profileModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

/* ===== دوال إيصال الخروج Parking Receipt ===== */
function formatReceiptDate(dateObj) {
  return dateObj.toLocaleString('en-US', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

function openReceiptModal(booking) {
  const entryDate = new Date(booking.entryTime);
  const exitDate = new Date();

  const diffMs = Math.max(exitDate - entryDate, 60 * 1000); // حد أدنى دقيقة للتجربة السريعة
  const totalMinutes = Math.max(1, Math.round(diffMs / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const durationText = `${hours} ${hours === 1 ? 'hour' : 'hours'}, ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  const fee = ((totalMinutes / 60) * HOURLY_RATE).toFixed(2);

  $('recPlate').textContent = booking.plate || 'ABC123';
  $('recSlot').textContent = booking.slotId;
  $('recEntry').textContent = formatReceiptDate(entryDate);
  $('recExit').textContent = formatReceiptDate(exitDate);
  $('recDuration').textContent = durationText;
  $('recRate').textContent = `${HOURLY_RATE} EGP / hour`;
  $('recTotalFee').textContent = fee;

  const modal = $('receiptModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeReceiptModal() {
  const modal = $('receiptModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function readFileAsDataUrl(file, callback) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => callback(reader.result);
  reader.readAsDataURL(file);
}

/* ===== الأحداث ===== */
document.addEventListener('click', e => {
  if (e.target.closest('#myProfileBtn')) {
    e.stopPropagation();
    openProfileModal();
    return;
  }

  if (e.target.id === 'closeProfileBtn' || e.target.id === 'profileModal') {
    closeProfileModal();
    return;
  }

  if (e.target.id === 'closeReceiptBtn' || e.target.id === 'closeReceiptX' || e.target.id === 'receiptModal') {
    closeReceiptModal();
    return;
  }

  const swatch = e.target.closest('.banner-swatch');
  if (swatch) {
    const bg = swatch.dataset.banner;
    localStorage.setItem('sp_profile_banner', bg);
    applySavedProfileMedia();
    toast('Banner updated');
    return;
  }

  if (e.target.id === 'removeAvatarBtn') {
    localStorage.removeItem('sp_profile_avatar');
    applySavedProfileMedia();
    toast('Profile photo removed');
    return;
  }

  const z = e.target.closest('[data-zone]');

  if (z) {
    zone = z.dataset.zone;
    selected = null;
    render();
    return;
  }

  const s = e.target.closest('.slot');

  if (s) {
    selected = s.dataset.id;
    render();
    return;
  }

  const n = e.target.closest('[data-nav]');

  if (n) {
    n.parentElement.querySelectorAll('.on')
      .forEach(x => x.classList.remove('on'));

    n.classList.add('on');

    ParkingApp.onNavigate(n.dataset.nav, role);
  }

  const st = e.target.closest('[data-set]');

  if (st && selected)
    ParkingApp.setStatus(selected, st.dataset.set);
});

$('avatarFileInput')?.addEventListener('change', e => {
  const file = e.target.files?.[0];
  readFileAsDataUrl(file, dataUrl => {
    localStorage.setItem('sp_profile_avatar', dataUrl);
    applySavedProfileMedia();
    toast('Profile photo saved');
  });
});

$('bannerFileInput')?.addEventListener('change', e => {
  const file = e.target.files?.[0];
  readFileAsDataUrl(file, dataUrl => {
    localStorage.setItem('sp_profile_banner', dataUrl);
    applySavedProfileMedia();
    toast('Banner image saved');
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeProfileModal();
    closeReceiptModal();
  }
});

$('pickSel').onchange = e => {
  selected = e.target.value || null;

  if (selected)
    zone = slots.find(s => s.id === selected).zone;

  render();
};

$('bookBtn').onclick = () => {
  const cur = slots.find(s => s.id === selected);

  // الحالة 1: المستخدم مختار مكان متاح -> حجز وتغيير الزرار لـ Exit
  if (cur && cur.status === 'available') {
    const user = getRegisteredUser() || {};
    const plate =
      user.carPlate ||
      user.plateNumber ||
      localStorage.getItem('carPlate') ||
      'ABC123';

    ParkingApp.onBook(selected, plate);
    selected = null;
    render();
    return;
  }

  // الحالة 2: المستخدم ضغط على Exit -> تحرير المكان وعرض إيصال الخروج
  if (activeBooking) {
    const completedBooking = { ...activeBooking };
    ParkingApp.releaseSlot(completedBooking.slotId);
    activeBooking = null;
    selected = null;
    render();
    openReceiptModal(completedBooking);
  }
};

function setRole(r) {
  role = r;
  selected = null;

  document.body.classList.toggle(
    'admin', r === 'admin'
  );

  renderMenus();
  render();

  toast(r === 'admin'
    ? 'Admin dashboard'
    : 'Client dashboard');
}

function toast(t) {
  const x = $('toast');

  x.textContent = t;
  x.classList.add('show');

  setTimeout(() =>
    x.classList.remove('show'), 1800);
}

/* ===== الدوال المشتركة بين التيم ===== */
const ParkingApp = {

  getSlots: () => slots,

  // Member 3 - Vehicle Entry
  assignSlot(plate) {
    const s = slots.find(x => x.status === 'available');

    if (!s) return null;

    s.status = 'occupied';
    s.plate = plate;

    render();
    return s;
  },

  // Member 4 - Vehicle Exit
  releaseSlot(id) {
    const s = slots.find(x => x.id === id);

    if (!s) return false;

    s.status = 'available';
    s.plate = null;

    render();
    return true;
  },

  // Member 6 - Reservations
  reserveSlot(id) {
    const s = slots.find(
      x => x.id === id && x.status === 'available'
    );

    if (!s) return false;

    s.status = 'reserved';

    render();
    return true;
  },

  setStatus(id, status) {
    const s = slots.find(x => x.id === id);

    if (!s) return;

    s.status = status;

    if (status === 'available')
      s.plate = null;

    render();
    toast(id + ' → ' + status);
  },

  onBook(id, plate = 'ABC123') {
    if (this.reserveSlot(id)) {
      const s = slots.find(x => x.id === id);
      if (s) s.plate = plate;

      activeBooking = {
        slotId: id,
        plate: plate,
        entryTime: new Date().toISOString()
      };

      toast('Slot ' + id + ' booked — Click Exit when leaving');
    }
  },

  onNavigate(page, r) {

    if (page === 'Profile') {
      openProfileModal();
      return;
    }

    if (page === 'Vehicle Entry') {
      window.location.href = '/VehicleEntry/index.html';
      return;
    }

    if (page === 'Vehicle Exit') {
      window.location.href = '/VehicleExit/index.html';
      return;
    }

    if (page === 'Find Parking') {
      window.location.href = 'vehicle-search.html';
      return;
    }

    if (page === 'History') {
      window.location.href = 'parking-history.html';
      return;
    }

    if (page === 'My Reservations' || page === 'Reservations') {
      window.location.href = 'reservations.html';
      return;
    }

    if (page === 'Reports') {
      window.location.href = 'reports.html';
      return;
    }

    console.log('navigate:', page, r);
    toast(page);
  },

  refresh: render
};

window.ParkingApp = ParkingApp;

// مزامنة السيارات المسجلة
function syncVehicles() {

  const vehicles = JSON.parse(
    localStorage.getItem("parkingVehicles")
  ) || [];

  vehicles.forEach(vehicle => {

    const alreadyAssigned = slots.some(
      slot => slot.plate === vehicle.plateNumber
    );

    if (!alreadyAssigned) {
      ParkingApp.assignSlot(vehicle.plateNumber);
    }
  });
}

syncVehicles();
setRole('client');
setInterval(render, 3000);