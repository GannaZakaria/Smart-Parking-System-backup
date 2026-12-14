/* ===== البيانات: Array ثابت للأماكن ===== */
const ZONES = ['A', 'B', 'C', 'D'];
const PER_ZONE = 15;
let slots = [];
let role = 'client';
let zone = 'A';
let selected = null;

const $ = id => document.getElementById(id);
const count = s => slots.filter(x => x.status === s).length;


async function loadSlotsFromAPI() {
    try {
        const response = await fetch('/api/slots');

        if (!response.ok) {
            throw new Error('Failed to load slots');
        }

        const data = await response.json();

        slots.length = 0;

        data.forEach(item => {
            slots.push({
                id: item.id,
                zone: item.zone,
                status: String(item.status).toLowerCase(),
                plate: item.plateNumber || null
            });
        });

        render();

    } catch (error) {
        console.error('API Error:', error);
        toast('Could not connect to server');
    }
}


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

  // القايمة المنسدلة (الأدمن يشوف الكل، العميل المتاح بس)
  const list = slots.filter(s => s.status === 'available');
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

  // زرار Book Now
  const cur = slots.find(s => s.id === selected);
  $('bookBtn').disabled = !cur || cur.status !== 'available';
  $('cancelBtn').disabled = !cur || cur.status !== 'reserved';

  $('bookBtn').disabled =
    !cur || cur.status !== 'available';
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
  if (e.key === 'Escape') closeProfileModal();
});

$('pickSel').onchange = e => {
  selected = e.target.value || null;

  if (selected)
    zone = slots.find(s => s.id === selected).zone;

  render();
};

$('bookBtn').onclick = async () => {
    if (!selected) return;

    const id = selected;
    selected = null;
    render();

    await ParkingApp.onBook(id);
};

$('cancelBtn').onclick = async () => {
    if (!selected) return;

    const slot = slots.find(s => s.id === selected);

    if (!slot || slot.status !== 'reserved') return;

    const id = selected;

    const success = await ParkingApp.releaseSlot(id);

    if (success) {
        selected = null;
        render();
        toast('Reservation cancelled successfully');
    }
};


function setRole(r) {
  role = r;
  selected = null;
  document.body.classList.toggle('admin', r === 'admin');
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

/* ===== الدوال اللي باقي التيم هيستخدمها ===== */

const ParkingApp = {
    getSlots: () => slots,

    async assignSlot(plate) {
        try {
            const response = await fetch(
                `/api/slots/assign/${encodeURIComponent(plate)}`,
                { method: 'POST' }
            );

            if (!response.ok) {
                toast('Garage full');
                return null;
            }

            const slot = await response.json();
            await loadSlotsFromAPI();
            return slot;

        } catch (error) {
            toast('Server connection error');
            return null;
        }
    },

    async releaseSlot(id) {
        try {
            const response = await fetch(`/api/slots/${id}/release`, {
                method: 'POST'
            });

            if (!response.ok) return false;

            await loadSlotsFromAPI();
            return true;

        } catch (error) {
            toast('Server connection error');
            return false;
        }
    },

    async reserveSlot(id) {
        try {
            const response = await fetch(`/api/slots/${id}/reserve`, {
                method: 'POST'
            });

            if (!response.ok) {
                toast('Slot is not available');
                await loadSlotsFromAPI();
                return false;
            }

            await loadSlotsFromAPI();
            toast('Slot ' + id + ' booked');
            return true;

        } catch (error) {
            toast('Server connection error');
            return false;
        }
    },

    async setStatus(id, status) {
        try {
            const response = await fetch(
                `/api/slots/${id}/status/${status}`,
                { method: 'POST' }
            );

            if (!response.ok) {
                toast('Could not update slot');
                return;
            }

            await loadSlotsFromAPI();
            toast(id + ' → ' + status);

        } catch (error) {
            toast('Server connection error');
        }
    },

    async onBook(id) {
        await this.reserveSlot(id);
    },

    onNavigate(page, r) {
        console.log("Clicked navigation:", page);

        if (page.trim().toLowerCase() === "history") {
            window.location.assign("/SearchVehicle/index.html");
            return;
        }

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


// Vehicle Entry
$('entryBtn').onclick = async () => {
    const plate = $('plateInput').value.trim();

    if (!plate) {
        toast('Enter plate number');
        return;
    }

    try {
        const response = await fetch(
            `/api/slots/assign/${encodeURIComponent(plate)}`,
            { method: 'POST' }
        );

        if (!response.ok) {
            const error = await response.text();
            toast(error || 'Vehicle entry failed');
            return;
        }

        const result = await response.json();

        toast(`Vehicle entered: ${result.slotId}`);

        $('plateInput').value = '';

        await loadSlotsFromAPI();

    } catch (error) {
        console.error(error);
        toast('Server connection error');
    }
};


// Vehicle Exit
function showInvoice(record) {
    const modal = $('invoiceModal');

    const entry = new Date(record.entryTime);
    const exit = new Date(record.exitTime);

    const minutes = Math.round(
        Number(record.durationHours) * 60
    );

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    $('invPlate').textContent = record.plateNumber;
    $('invSlot').textContent = record.slotId;

    $('invEntry').textContent = entry.toLocaleString();
    $('invExit').textContent = exit.toLocaleString();

    $('invDuration').textContent =
        `${hours} hours, ${remainingMinutes} minutes`;

    $('invFee').textContent =
        Number(record.fee).toFixed(2);

    modal.hidden = false;
}

function closeInvoice() {
    $('invoiceModal').hidden = true;
}

$('closeInvoice').onclick = closeInvoice;
$('invoiceDone').onclick = closeInvoice;

$('exitBtn').onclick = async () => {
    const plate = $('exitPlateInput').value.trim();

    if (!plate) {
        toast('Enter plate number');
        return;
    }

    try {
        const response = await fetch(
            `/api/history/exit/${encodeURIComponent(plate)}`,
            { method: 'POST' }
        );

        if (!response.ok) {
            const error = await response.text();
            toast(error || 'Vehicle exit failed');
            return;
        }

        const result = await response.json();

       showInvoice(result);
        $('exitPlateInput').value = '';

        await loadSlotsFromAPI();

    } catch (error) {
        console.error(error);
        toast('Server connection error');
    }
};

 
setRole('client');
loadSlotsFromAPI();

setInterval(loadSlotsFromAPI, 3000);