const PLACES = [
  {
    name: "Сыроварня", type: "Ресторан", cuisine: "Русская кухня", price: "$$$", dist: "450 м",
    img: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=900&q=80",
    desc: "Просторный зал с живой зеленью под потолком и открытой сыроварней. Свежая бурата и халуми каждый день, печь на дровах и большая летняя веранда.",
    addr: "Кутузовский просп., 12", hours: "Ежедневно 10:00 – 00:00"
  },
  {
    name: "Гнездо", type: "Кафе", cuisine: "Завтраки весь день", price: "$$", dist: "800 м",
    img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=900&q=80",
    desc: "Маленькое кафе с фирменными сырниками, кофе на альтернативном молоке и полкой книг, которые можно брать домой.",
    addr: "ул. Лесная, 5", hours: "Пн–Вс 8:00 – 22:00"
  },
  {
    name: "Икура", type: "Ресторан", cuisine: "Японская кухня", price: "$$$", dist: "1,2 км",
    img: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=900&q=80",
    desc: "Омакасе-сеты от шефа, свежая рыба дважды в неделю и тихий зал на восемь посадок у бара.",
    addr: "Малый пер., 3", hours: "Вт–Вс 13:00 – 23:00"
  },
  {
    name: "Терраса 12", type: "Ресторан", cuisine: "Европейская кухня", price: "$$$$", dist: "2,1 км",
    img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=80",
    desc: "Панорамный вид на город, сезонное меню из шести блюд и винная карта на триста позиций.",
    addr: "наб. Реки, 12, 8 этаж", hours: "Ежедневно 12:00 – 01:00"
  },
  {
    name: "Пекарня №1", type: "Пекарня", cuisine: "Выпечка и кофе", price: "$", dist: "300 м",
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80",
    desc: "Хлеб на закваске, круассаны из печи каждые два часа и фильтр-кофе за символическую цену до 10 утра.",
    addr: "ул. Садовая, 27", hours: "Ежедневно 7:30 – 21:00"
  },
  {
    name: "Дым", type: "Бар", cuisine: "Гриль • Коктейли", price: "$$", dist: "950 м",
    img: "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?w=900&q=80",
    desc: "Мясо на открытом огне, авторские коктейли на копчёных сиропах и виниловые сеты по пятницам.",
    addr: "Кузнечный пер., 9", hours: "Ср–Вс 18:00 – 02:00"
  }
];

const deck = document.getElementById('deck');
const emptyEl = document.getElementById('empty');
const likeBadge = document.getElementById('likeBadge');
const likedList = document.getElementById('likedList');
let queue = [], liked = [], topCard = null, seenCount = 0;

function buildCard(place) {
  const el = document.createElement('div');
  el.className = 'card';
  el.innerHTML = `
    <img class="photo" src="${place.img}" alt="${place.name}" draggable="false">
    <div class="scrim"></div>
    <div class="stamp like">НРАВИТСЯ</div>
    <div class="stamp nope">ПРОПУСК</div>
    <div class="info">
      <div class="name">${place.name}</div>
      <div class="type">${place.type}</div>
      <div class="meta">
        <span>${place.cuisine} • ${place.price}</span>
        <span class="dist">${place.dist}</span>
      </div>
    </div>`;
  el._place = place;
  return el;
}

function renderDeck() {
  deck.querySelectorAll('.card').forEach(c => c.remove());
  if (!queue.length) { emptyEl.classList.add('show'); topCard = null; return; }
  emptyEl.classList.remove('show');
  // show at most 2: behind first, top last in DOM
  const visible = queue.slice(0, 2).reverse();
  visible.forEach((p, i) => {
    const c = buildCard(p);
    if (i < visible.length - 1) c.classList.add('behind');
    deck.appendChild(c);
  });
  topCard = deck.querySelector('.card:not(.behind)');
  attachDrag(topCard);
}

/* ---------- Drag ---------- */
function attachDrag(card) {
  if (!card) return;
  let startX = 0, startY = 0, dx = 0, dy = 0, dragging = false;
  const likeStamp = card.querySelector('.stamp.like');
  const nopeStamp = card.querySelector('.stamp.nope');

  const onDown = e => {
    dragging = true;
    startX = e.clientX; startY = e.clientY;
    card.style.transition = 'none';
    card.setPointerCapture(e.pointerId);
  };
  const onMove = e => {
    if (!dragging) return;
    dx = e.clientX - startX;
    dy = e.clientY - startY;
    const rot = dx / 18;
    card.style.transform = `translate(${dx}px, ${dy * .35}px) rotate(${rot}deg)`;
    const p = Math.min(Math.abs(dx) / 110, 1);
    likeStamp.style.opacity = dx > 0 ? p : 0;
    nopeStamp.style.opacity = dx < 0 ? p : 0;
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    if (dx > 110) swipe(1);
    else if (dx < -110) swipe(-1);
    else {
      card.style.transition = 'transform .35s cubic-bezier(.2,.8,.3,1)';
      card.style.transform = '';
      likeStamp.style.opacity = 0;
      nopeStamp.style.opacity = 0;
    }
    dx = 0; dy = 0;
  };
  card.addEventListener('pointerdown', onDown);
  card.addEventListener('pointermove', onMove);
  card.addEventListener('pointerup', onUp);
  card.addEventListener('pointercancel', onUp);
}

function swipe(dir) {
  if (!topCard) return;
  const card = topCard;
  const place = card._place;
  const stamp = card.querySelector(dir > 0 ? '.stamp.like' : '.stamp.nope');
  stamp.style.opacity = 1;
  card.style.transition = 'transform .45s cubic-bezier(.4,0,.7,.4), opacity .45s';
  card.style.transform = `translate(${dir * 620}px, -60px) rotate(${dir * 24}deg)`;
  card.style.opacity = '0';
  topCard = null;
  seenCount++;
  const statSeen = document.getElementById('statSeen');
  if (statSeen) statSeen.textContent = seenCount;
  if (dir > 0) { liked.push(place); updateBadge(); }
  queue.shift();
  setTimeout(renderDeck, 320);
}

function updateBadge() {
  likeBadge.textContent = liked.length;
  likeBadge.classList.toggle('show', liked.length > 0);
  const statLiked = document.getElementById('statLiked');
  if (statLiked) statLiked.textContent = liked.length;
  likedList.innerHTML = liked.length
    ? liked.map((p, i) => `
      <div class="liked-item">
        <img src="${p.img}" alt="">
        <div class="li-text">
          <div class="li-name">${p.name}</div>
          <div class="li-sub">${p.cuisine} • ${p.price} · ${p.dist}</div>
        </div>
        <button class="li-remove" data-i="${i}" aria-label="Убрать из избранного">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>`).join('')
    : `<div class="liked-empty">Пока пусто.<br>Свайпайте вправо места, которые нравятся ❤️</div>`;
}

function removeLiked(i) {
  liked.splice(i, 1);
  updateBadge();
}
likedList.addEventListener('click', e => {
  const btn = e.target.closest('.li-remove');
  if (btn) removeLiked(Number(btn.dataset.i));
});

/* ---------- Buttons ---------- */
document.getElementById('btnLike').onclick = () => swipe(1);
document.getElementById('btnNope').onclick = () => swipe(-1);
document.getElementById('restart').onclick = start;

/* keyboard */
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') swipe(1);
  if (e.key === 'ArrowLeft') swipe(-1);
  if (e.key === 'ArrowUp' || e.key === 'i') openSheet();
  if (e.key === 'Escape') { closeSheet(); closeCitySheet(); closeNameSheet(); showPanel(false); }
});

/* ---------- Sheet ---------- */
const sheet = document.getElementById('sheet');
const backdrop = document.getElementById('backdrop');
function openSheet(place) {
  const p = (place && place.name) ? place : (topCard && topCard._place);
  if (!p) return;
  document.getElementById('shName').textContent = p.name;
  document.getElementById('shSub').textContent = `${p.type} · ${p.cuisine} · ${p.price} · ${p.dist}`;
  document.getElementById('shDesc').textContent = p.desc;
  document.getElementById('shAddr').textContent = p.addr;
  document.getElementById('shHours').textContent = p.hours;
  sheet.classList.add('open');
  backdrop.classList.add('open');
}
function closeSheet() {
  sheet.classList.remove('open');
  backdrop.classList.remove('open');
}
document.getElementById('btnInfo').onclick = openSheet;
backdrop.onclick = closeSheet;

/* ---------- View router ---------- */
const likedPanel = document.getElementById('likedPanel');
const fortunePage = document.getElementById('fortune');
const navFeed = document.getElementById('navFeed');
const navProfile = document.getElementById('navProfile');
const navRandom = document.getElementById('navRandom');

function setView(view) {
  const app = document.querySelector('.app');
  app.classList.toggle('on-fortune', view === 'fortune');
  app.classList.toggle('on-profile', view === 'profile');
  likedPanel.classList.toggle('open', view === 'profile');
  fortunePage.classList.toggle('open', view === 'fortune');
  navFeed.classList.toggle('active', view === 'feed');
  navProfile.classList.toggle('active', view === 'profile');
  navRandom.classList.toggle('active', view === 'fortune');
  if (view === 'fortune') syncFortuneUI();
}
// kept for backwards use elsewhere
function showPanel(show) { setView(show ? 'profile' : 'feed'); }

navFeed.onclick = () => setView('feed');
navProfile.onclick = () => setView(likedPanel.classList.contains('open') ? 'feed' : 'profile');
navRandom.onclick = () => playPortalThen(() => setView('fortune'));

/* ---------- Magic portal transition ---------- */
const portal = document.getElementById('portal');
function playPortalThen(cb) {
  portal.classList.remove('fire');
  void portal.offsetWidth;        // restart animation
  portal.classList.add('fire');
  setTimeout(cb, 300);            // swap view mid-portal (hidden behind it)
  portal.addEventListener('animationend', () => portal.classList.remove('fire'), { once: true });
}

/* ---------- Fortune: once-a-day random pick ---------- */
const orb = document.getElementById('orb');
const reel = document.getElementById('reel');
const castBtn = document.getElementById('castBtn');
const fNote = document.getElementById('fNote');
const fActions = document.getElementById('fActions');
const FKEY = 'kuda_fortune';
let fortuneResult = null;

function slotHTML(p) {
  return `<div class="slot"><img src="${p.img}" alt=""><div class="cap"><b>${p.name}</b><span>${p.cuisine} · ${p.price} · ${p.dist}</span></div></div>`;
}
function todayStr() { return new Date().toISOString().slice(0, 10); }

// storage with graceful fallback (works in a real browser, degrades in sandbox)
let memStore = null;
function loadFortune() {
  try { const v = localStorage.getItem(FKEY); return v ? JSON.parse(v) : null; }
  catch { return memStore; }
}
function saveFortune(obj) {
  memStore = obj;
  try { localStorage.setItem(FKEY, JSON.stringify(obj)); } catch {}
}

function syncFortuneUI() {
  const saved = loadFortune();
  if (saved && saved.date === todayStr()) {
    // already used today — show the result
    const p = PLACES.find(x => x.name === saved.name) || saved.place;
    fortuneResult = p;
    reel.style.transition = 'none';
    reel.innerHTML = slotHTML(p);
    reel.style.transform = 'translateY(0)';
    orb.classList.add('reveal');
    castBtn.disabled = true;
    castBtn.textContent = 'Судьба уже решена';
    fNote.innerHTML = `Сегодня фортуна выбрала <b>${p.name}</b>. Возвращайтесь завтра за новым знаком.`;
    fActions.classList.add('show');
  } else {
    fortuneResult = null;
    orb.classList.remove('reveal');
    reel.style.transition = 'none';
    reel.innerHTML = slotHTML(PLACES[0]);
    reel.style.transform = 'translateY(0)';
    castBtn.disabled = false;
    castBtn.textContent = 'Бросить кости судьбы';
    fNote.textContent = 'Один бросок в сутки. Готовы?';
    fActions.classList.remove('show');
  }
}

let spinning = false;
function castFortune() {
  const saved = loadFortune();
  if (spinning || (saved && saved.date === todayStr())) return;
  spinning = true;
  castBtn.disabled = true;
  fActions.classList.remove('show');
  orb.classList.remove('reveal');
  fNote.textContent = 'Судьба тасует места…';

  // pick the winner
  const winner = PLACES[Math.floor(Math.random() * PLACES.length)];

  // build a long reel: many random slots, winner last
  const loops = 18;
  const strip = [];
  for (let i = 0; i < loops; i++) strip.push(PLACES[Math.floor(Math.random() * PLACES.length)]);
  strip.push(winner);
  reel.style.transition = 'none';
  reel.innerHTML = strip.map(slotHTML).join('');
  reel.style.transform = 'translateY(0)';
  orb.classList.add('spinning');

  // animate to the last slot
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const target = (strip.length - 1) * orb.clientHeight;
    reel.style.transition = 'transform 3.1s cubic-bezier(.15,.85,.2,1)';
    reel.style.transform = `translateY(-${target}px)`;
  }));

  setTimeout(() => {
    orb.classList.remove('spinning');
    orb.classList.add('reveal');
    fortuneResult = winner;
    saveFortune({ date: todayStr(), name: winner.name, place: winner });
    fNote.innerHTML = `Ваш знак судьбы — <b>${winner.name}</b>. Приятного вечера!`;
    fActions.classList.add('show');
    castBtn.textContent = 'Судьба уже решена';
    spinning = false;
  }, 3250);
}
castBtn.onclick = castFortune;
document.getElementById('fDetailsBtn').onclick = () => { if (fortuneResult) openSheet(fortuneResult); };
document.getElementById('fSaveBtn').onclick = () => {
  if (fortuneResult && !liked.some(p => p.name === fortuneResult.name)) {
    liked.push(fortuneResult);
    updateBadge();
    fNote.innerHTML = `<b>${fortuneResult.name}</b> добавлен в избранное ❤️`;
  }
};

/* ---------- City picker ---------- */
const CITIES = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск', 'Краснодар', 'Сочи', 'Нижний Новгород'];
const CITY_KEY = 'kuda_city';
const cityVal = document.getElementById('cityVal');
const cityRow = document.getElementById('cityRow');
const cityList = document.getElementById('cityList');
const citySheet = document.getElementById('citySheet');
const cityBackdrop = document.getElementById('cityBackdrop');
let cityMem = null;

function loadCity() {
  try { return localStorage.getItem(CITY_KEY) || cityMem || CITIES[0]; }
  catch { return cityMem || CITIES[0]; }
}
function saveCity(c) {
  cityMem = c;
  try { localStorage.setItem(CITY_KEY, c); } catch {}
}
function renderCityList(current) {
  cityList.innerHTML = CITIES.map(c => `
    <button class="city-opt${c === current ? ' sel' : ''}" data-city="${c}">
      <span>${c}</span>
      <svg class="tick" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
    </button>`).join('');
}
function openCitySheet() {
  renderCityList(cityVal.textContent);
  citySheet.classList.add('open');
  cityBackdrop.classList.add('open');
}
function closeCitySheet() {
  citySheet.classList.remove('open');
  cityBackdrop.classList.remove('open');
}
cityRow.onclick = openCitySheet;
cityBackdrop.onclick = closeCitySheet;
cityList.addEventListener('click', e => {
  const btn = e.target.closest('.city-opt');
  if (!btn) return;
  const c = btn.dataset.city;
  cityVal.textContent = c;
  saveCity(c);
  renderCityList(c);
  setTimeout(closeCitySheet, 180);
});
cityVal.textContent = loadCity();

/* ---------- Name editing ---------- */
const NAME_KEY = 'kuda_name';
const profName = document.getElementById('profName');
const nameRow = document.getElementById('nameRow');
const nameSheet = document.getElementById('nameSheet');
const nameBackdrop = document.getElementById('nameBackdrop');
const nameInput = document.getElementById('nameInput');
const nameSave = document.getElementById('nameSave');
let nameMem = null;

function loadName() {
  try { return localStorage.getItem(NAME_KEY) || nameMem || 'Гость'; }
  catch { return nameMem || 'Гость'; }
}
function saveName(n) {
  nameMem = n;
  try { localStorage.setItem(NAME_KEY, n); } catch {}
}
function openNameSheet() {
  nameInput.value = profName.textContent === 'Гость' ? '' : profName.textContent;
  nameSheet.classList.add('open');
  nameBackdrop.classList.add('open');
  setTimeout(() => nameInput.focus(), 250);
}
function closeNameSheet() {
  nameSheet.classList.remove('open');
  nameBackdrop.classList.remove('open');
}
function commitName() {
  const n = nameInput.value.trim() || 'Гость';
  profName.textContent = n;
  saveName(n);
  closeNameSheet();
}
nameRow.onclick = openNameSheet;
nameBackdrop.onclick = closeNameSheet;
nameSave.onclick = commitName;
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') commitName(); });
profName.textContent = loadName();

/* ---------- Start ---------- */
function start() {
  queue = [...PLACES];
  renderDeck();
}
updateBadge();
start();