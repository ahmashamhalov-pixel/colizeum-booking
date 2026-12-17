const computers = [
  {id:"PC-01",zone:"Standard",spec:"RTX 4060 · 16 GB RAM · 144 Hz",price:150,status:"available"},
  {id:"PC-02",zone:"Standard",spec:"RTX 4060 · 16 GB RAM · 144 Hz",price:150,status:"occupied"},
  {id:"PC-03",zone:"Pro",spec:"RTX 4070 · 32 GB RAM · 240 Hz",price:200,status:"available"},
  {id:"PC-04",zone:"Pro",spec:"RTX 4070 · 32 GB RAM · 240 Hz",price:200,status:"available"},
  {id:"PC-05",zone:"VIP",spec:"RTX 4080 · 32 GB RAM · 240 Hz",price:300,status:"occupied"},
  {id:"PC-06",zone:"VIP",spec:"RTX 4080 · 32 GB RAM · 240 Hz",price:300,status:"available"}
];

let selectedComputer = null;
let activeFilter = "all";
let bookings = JSON.parse(localStorage.getItem("colizeumBookings") || "[]");

const pcGrid = document.getElementById("pcGrid");
const selectedPcInput = document.getElementById("selectedPc");
const durationInput = document.getElementById("duration");
const totalPrice = document.getElementById("totalPrice");
const bookingDate = document.getElementById("bookingDate");
const bookingForm = document.getElementById("bookingForm");
const successMessage = document.getElementById("successMessage");

function renderComputers() {
  const visible = computers.filter(pc => activeFilter === "all" || pc.status === activeFilter);
  pcGrid.innerHTML = visible.map(pc => `
    <article class="pc-item ${pc.status === "occupied" ? "is-occupied" : ""} ${selectedComputer === pc.id ? "selected" : ""}"
      data-id="${pc.id}" ${pc.status === "occupied" ? 'aria-disabled="true"' : 'tabindex="0" role="button"'}>
      <div class="pc-item-head"><span class="pc-name">${pc.id}</span>
      <span class="status ${pc.status === "available" ? "free" : "busy"}">${pc.status === "available" ? "Свободен" : "Занят"}</span></div>
      <div class="pc-visual">▣</div>
      <div class="pc-spec">${pc.zone} зона<br>${pc.spec}</div>
      <div class="pc-price">${pc.price} ₽ <span class="muted">/ час</span></div>
    </article>`).join("");
  pcGrid.querySelectorAll(".pc-item:not(.is-occupied)").forEach(card => {
    card.addEventListener("click", () => selectComputer(card.dataset.id));
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") selectComputer(card.dataset.id); });
  });
}

function selectComputer(id) {
  selectedComputer = id;
  const pc = computers.find(item => item.id === id);
  selectedPcInput.value = `${pc.id} — ${pc.zone}`;
  updatePrice();
  renderComputers();
}

function updatePrice() {
  const pc = computers.find(item => item.id === selectedComputer);
  totalPrice.textContent = pc ? `${pc.price * Number(durationInput.value)} ₽` : "—";
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderComputers();
  });
});

durationInput.addEventListener("change", updatePrice);

function saveBookings() {
  localStorage.setItem("colizeumBookings", JSON.stringify(bookings));
  renderBookings();
}

function renderBookings() {
  const list = document.getElementById("bookingList");
  if (!bookings.length) {
    list.innerHTML = '<p class="muted empty-state">Пока бронирований нет. Выбери свободный компьютер выше.</p>';
    return;
  }
  list.innerHTML = bookings.map(item => `
    <div class="booking-row">
      <div><strong>${item.pc} · ${item.name}</strong><span class="muted">${item.date} · ${item.time} · ${item.duration} ч. · ${item.price} ₽</span></div>
      <button class="cancel-btn" data-booking="${item.id}">Отменить</button>
    </div>`).join("");
  list.querySelectorAll(".cancel-btn").forEach(button => {
    button.addEventListener("click", () => {
      bookings = bookings.filter(item => item.id !== button.dataset.booking);
      saveBookings();
      successMessage.className = "success-message show";
      successMessage.textContent = "Бронирование отменено в демонстрационной истории.";
    });
  });
}

bookingForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!selectedComputer) {
    successMessage.className = "success-message show";
    successMessage.textContent = "Сначала выбери свободный компьютер.";
    document.querySelector("#pcGrid").scrollIntoView({behavior:"smooth",block:"center"});
    return;
  }
  const pc = computers.find(item => item.id === selectedComputer);
  const date = bookingDate.value;
  const time = document.getElementById("startTime").value;
  const duration = Number(durationInput.value);
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  if (!date || !name || !phone) return;
  const newBooking = {
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
    pc: pc.id, name, phone, date, time, duration, price: pc.price * duration
  };
  bookings.unshift(newBooking);
  saveBookings();
  successMessage.className = "success-message show";
  successMessage.textContent = `Готово, ${name}! Компьютер ${pc.id} добавлен в твои бронирования. Это учебная демонстрация, реальная бронь в клуб не отправляется.`;
  bookingForm.reset();
  selectedComputer = null;
  selectedPcInput.value = "";
  updatePrice();
  renderComputers();
  document.querySelector("#bookingList").scrollIntoView({behavior:"smooth",block:"center"});
});

document.getElementById("clearBookings").addEventListener("click", () => {
  if (confirm("Удалить всю историю бронирований в этом браузере?")) {
    bookings = [];
    saveBookings();
  }
});

const dateInput = document.getElementById("bookingDate");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
dateInput.min = localToday;
dateInput.value = localToday;

document.getElementById("menuBtn").addEventListener("click", () => {
  document.getElementById("nav").classList.toggle("open");
});
document.querySelectorAll(".nav a").forEach(link => link.addEventListener("click", () => document.getElementById("nav").classList.remove("open")));

renderComputers();
renderBookings();
updatePrice();
