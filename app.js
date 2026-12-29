"use strict";

const icons = {
  sparkles: '<path d="M12 2l1.9 5.7L20 10l-6.1 2.3L12 18l-1.9-5.7L4 10l6.1-2.3L12 2zM5 15v6m-3-3h6m12-5v6m-3-3h6"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18m-12 0v12"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
  moon: '<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/>',
  list: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m8 10 2 2 5-5m-6 9h6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-3-1.4-5.5-3-7-.2 2-1 3-2 3 0-4-1.5-7-4-9 .1 4-2 6.4-3.5 8.3A7.4 7.4 0 0 0 5 15c0 4 3 7 7 7Z"/><path d="M12 22a3 3 0 0 0 3-3c0-1.4-1-2.8-3-4-2 1.2-3 2.6-3 4a3 3 0 0 0 3 3Z"/>',
  quote: '<path d="M10 7H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h3l-2 4m15-12h-5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h3l-2 4"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  pen: '<path d="m15 5 4 4m-1-6 3 3a1 1 0 0 1 0 1.4L9 19l-5 1 1-5L16.6 3a1 1 0 0 1 1.4 0ZM13 21h8"/>',
  wallet: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18m-6 5h3"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a4 4 0 0 0 8 0M9 10h.01M15 10h.01"/>',
  camera: '<rect x="3" y="6" width="18" height="15" rx="3"/><path d="m8 6 1-3h6l1 3"/><circle cx="12" cy="13" r="3"/>',
};

const portableTemplate = document.documentElement.hasAttribute("data-portable")
  ? document.documentElement.cloneNode(true)
  : null;

function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
}

document.querySelectorAll("[data-icon]").forEach((element) => {
  element.innerHTML = icon(element.dataset.icon);
});

const byId = (id) => document.getElementById(id);
const storageKey = "roma-journal-v1";
const storageStatus = byId("storage-status");
const emptyState = () => ({ days: {}, goals: {}, smokeSince: "" });
const embeddedGift = JSON.parse(byId("gift-customization").textContent);
const defaultGreeting = byId("gift-message").textContent;
const sections = {
  goals: { title: "Цели", description: "Планы на неделю, месяц и год", icon: "target", tone: "iris", wish: "Ром, вспомни, чего ты сам хочешь от этого года. Начать можно с одной цели, которая тебе и правда важна." },
  tasks: { title: "Задачи", description: "Дела на выбранный день", icon: "list", tone: "peach", wish: "Когда дел навалится, выбери одно важное. Я верю, что ты с ним справишься." },
  money: { title: "Деньги", description: "Сколько заработал и потратил", icon: "wallet", tone: "sage", wish: "Желаю, чтобы в этом году денег хватало и на планы, и на то, что радует прямо сейчас." },
  sleep: { title: "Сон", description: "Отбой, подъём и длительность сна", icon: "moon", tone: "blue", wish: "Ром, береги силы. Выспись как следует, особенно когда впереди важный день." },
  habits: { title: "Без никотина", description: "Серия, отметки и заметки", icon: "flame", tone: "mint", wish: "Если решишь бросить, я за тебя. В трудный день можешь написать мне — вместе его переживём." },
  mood: { title: "Настроение", description: "Как ты себя чувствовал сегодня", icon: "smile", tone: "pink", wish: "Желаю тебе больше дней, когда ты просыпаешься в хорошем настроении. А если день тяжёлый, это тоже можно записать." },
  evening: { title: "Итог дня", description: "Оценка дня и два вопроса на вечер", icon: "pen", tone: "gold", wish: "Ром, я верю, что ты можешь многое. Сегодня вспомни хотя бы одну вещь, которую сделал чуть лучше, чем вчера." },
};

function storageError() {
  storageStatus.textContent = "Браузер не смог сохранить записи. Они доступны до закрытия страницы.";
  storageStatus.hidden = false;
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return saved ? { ...emptyState(), ...saved } : emptyState();
  } catch {
    storageError();
    return emptyState();
  }
}

let state = load();
let selected = new Date();
let goalPeriod = "week";
const capitalize = (value) => value[0].toUpperCase() + value.slice(1);
const format = (date, options) => new Intl.DateTimeFormat("ru-RU", options).format(date);
const plural = (number, words) => words[new Intl.PluralRules("ru-RU").select(number)] ?? words.many;
const pad = (value) => String(value).padStart(2, "0");

for (const [route, section] of Object.entries(sections)) {
  const link = document.createElement("a");
  link.href = "#" + route;
  link.className = "section-link";
  link.dataset.tone = section.tone;
  link.innerHTML = '<span class="tile">' + icon(section.icon) + '</span><strong>' + section.title +
    '</strong><small>' + section.description + '</small><span class="section-arrow" aria-hidden="true">↗</span>';
  byId("section-grid").append(link);
}

for (let rating = 1; rating <= 10; rating++) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.choice = String(rating);
  button.textContent = rating;
  button.setAttribute("aria-label", rating + " из 10");
  button.setAttribute("aria-pressed", "false");
  byId("rating-buttons").append(button);
}

function dateKey(date) {
  return [String(date.getFullYear()).padStart(4, "0"), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}

function dateFromKey(key) {
  return new Date(key + "T12:00:00");
}

function addDays(date, count) {
  const result = dateFromKey(dateKey(date));
  result.setDate(result.getDate() + count);
  return result;
}

function monday(date) {
  return addDays(date, -((date.getDay() + 6) % 7));
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageStatus.hidden = true;
  } catch {
    storageError();
  }
}

function dayData(create = false) {
  const key = dateKey(selected);
  if (create && !state.days[key]) state.days[key] = {};
  return state.days[key] ?? {};
}

function goalKey() {
  const key = dateKey(selected);
  if (goalPeriod === "week") return "week:" + dateKey(monday(selected));
  if (goalPeriod === "month") return "month:" + key.slice(0, 7);
  return "year:" + key.slice(0, 4);
}

function renderWeek(restoreFocus = false) {
  const start = monday(selected);
  const todayKey = dateKey(new Date());
  const selectedKey = dateKey(selected);
  byId("month-label").textContent = capitalize(format(selected, { month: "long", year: "numeric" }).replace(/ г\.$/, ""));
  byId("header-date").textContent = format(selected, { day: "numeric", month: "long" });

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index);
    const key = dateKey(date);
    const entry = state.days[key];
    const button = document.createElement("button");
    const weekday = document.createElement("span");
    const number = document.createElement("strong");
    button.type = "button";
    button.className = "day-button";
    button.setAttribute("aria-label", capitalize(format(date, { weekday: "long", day: "numeric", month: "long" })));
    if (key === todayKey) button.setAttribute("aria-current", "date");
    button.setAttribute("aria-pressed", String(key === selectedKey));
    if (entry && Object.values(entry).some((value) => Array.isArray(value) ? value.length : value?.trim())) {
      button.classList.add("has-entry");
    }
    weekday.textContent = capitalize(format(date, { weekday: "short" }));
    number.textContent = date.getDate();
    button.append(weekday, number);
    button.addEventListener("click", () => selectDay(date, true));
    return button;
  });
  byId("week-days").replaceChildren(...days);
  if (restoreFocus) days.find((button) => button.getAttribute("aria-pressed") === "true")?.focus();
}

function timeInMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function renderSleepFeedback() {
  const { bedtime, wake } = dayData();
  const output = byId("sleep-message");
  if (!bedtime || !wake) {
    output.textContent = bedtime || wake
      ? "Укажи второе время, чтобы увидеть длительность сна."
      : "Запиши время сна и подъёма — здесь появится заметка от Егора.";
    return;
  }

  const bed = timeInMinutes(bedtime);
  const duration = (timeInMinutes(wake) - bed + 1440) % 1440;
  if (duration === 0) {
    output.textContent = "Время сна и подъёма совпало. Проверь запись.";
    return;
  }

  const advice = bed < 300
    ? "Ром, снова после полуночи. Попробуй сегодня лечь пораньше. Я в тебя верю."
    : duration < 420
      ? "Ром, сегодня сна вышло мало. Давай вечером выделим на него побольше времени."
      : "Ром, держи режим. Завтра попробуй встать примерно в то же время.";
  output.textContent = "Сон · " + Math.floor(duration / 60) + " ч " + pad(duration % 60) + " мин. " + advice;
}

function listFor(kind, create = false) {
  if (kind === "task") {
    const day = dayData(create);
    if (create) day.tasks ??= [];
    return day.tasks ?? [];
  }
  const key = goalKey();
  if (create) state.goals[key] ??= [];
  return state.goals[key] ?? [];
}

function updateTaskCount(items) {
  byId("task-count").textContent = items.filter((item) => item.done).length + " из " + items.length;
}

function renderList(kind) {
  const items = listFor(kind);
  const list = byId(kind + "-list");
  if (kind === "task") updateTaskCount(items);

  if (!items.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = kind === "task" ? "Добавь первое дело на этот день." : "Добавь первую цель на этот период.";
    list.replaceChildren(empty);
    return;
  }

  const rows = items.map((item, index) => {
    const row = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const name = document.createElement("span");
    const remove = document.createElement("button");
    row.className = "item-row";
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    label.classList.toggle("done", item.done);
    name.textContent = item.text;
    label.append(checkbox, name);
    checkbox.addEventListener("change", () => {
      item.done = checkbox.checked;
      label.classList.toggle("done", item.done);
      save();
      if (kind === "task") updateTaskCount(items);
    });

    remove.type = "button";
    remove.className = "icon-button";
    remove.setAttribute("aria-label", "Удалить: " + item.text);
    remove.innerHTML = icon("close");
    remove.addEventListener("click", () => {
      items.splice(index, 1);
      save();
      renderList(kind);
      if (kind === "task") renderWeek();
      (list.children[Math.min(index, items.length - 1)]?.querySelector("button") ?? byId(kind + "-input")).focus();
    });
    row.append(label, remove);
    return row;
  });
  list.replaceChildren(...rows);
}

function renderGoals() {
  const range = goalPeriod === "week"
    ? new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", year: "numeric" }).formatRange(monday(selected), addDays(monday(selected), 6))
    : format(selected, goalPeriod === "month" ? { month: "long", year: "numeric" } : { year: "numeric" });
  byId("goal-period").textContent = capitalize(range);
  document.querySelectorAll("[data-period]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.period === goalPeriod));
  });
  renderList("goal");
}

function renderSmoke() {
  const started = Boolean(state.smokeSince);
  byId("smoke-start-label").textContent = started ? "Изменить дату" : "Начать отсчёт";
  byId("smoke-reset").hidden = !started;
  const today = dateKey(new Date());
  const lastUse = Object.keys(state.days).filter((key) => (
    key >= state.smokeSince && key <= today && state.days[key].nicotine === "used"
  )).sort().at(-1);
  const start = lastUse ? dateKey(addDays(dateFromKey(lastUse), 1)) : state.smokeSince;
  const days = started ? Math.max(0, (Date.parse(today) - Date.parse(start)) / 86400000) : 0;
  byId("smoke-days").textContent = started ? days : "—";
  byId("smoke-unit").textContent = plural(days, { one: "день подряд", few: "дня подряд", many: "дней подряд" });

  let tip = "Если решишь отказаться от никотина, выбери дату начала.";
  if (started && days === 0) tip = "Первый день. Подумай, чем заменишь привычный перекур.";
  if (started && days > 0) tip = "Если потянет на перекур, попробуй выйти на короткую прогулку или написать Егору.";
  if (started && days >= 7) tip = "Уже как минимум неделя. Запомни, что помогало тебе в моменты, когда хотелось закурить.";
  if (started && days >= 30) tip = "Уже 30 дней или больше. Придумай, как отметить этот рубеж.";
  if (started && lastUse === today) tip = "Сегодня серия прервалась. Завтра можно начать снова. Подумай, что поможет в следующий раз.";
  if (started && lastUse && lastUse < today) {
    tip += " Новая серия с " + format(dateFromKey(start), { day: "numeric", month: "long", year: "numeric" }) + ".";
  }
  byId("smoke-tip").textContent = tip;
}

function selectDay(date, focusDay = false) {
  selected = date;
  const day = dayData();
  for (const [id, field] of Object.entries(dayFields)) byId(id).value = day[field] ?? "";
  renderChoices();
  byId("task-input").value = "";
  byId("goal-input").value = "";
  byId("money-form").reset();
  byId("money-amount").setCustomValidity("");
  renderWeek(focusDay);
  renderSleepFeedback();
  renderList("task");
  renderGoals();
  renderMoney();
}

const dayFields = {
  bedtime: "bedtime",
  wake: "wake",
  reflection: "reflection",
  tomorrow: "tomorrow",
  "nicotine-note": "nicotineNote",
  "mood-note": "moodNote",
};

for (const [id, field] of Object.entries(dayFields)) {
  byId(id).addEventListener("input", (event) => {
    dayData(true)[field] = event.target.value;
    save();
    renderWeek();
    if (field === "bedtime" || field === "wake") renderSleepFeedback();
  });
}

const checkins = { "nicotine-choice": "nicotine", "mood-choice": "mood", "rating-choice": "rating" };

function renderChoices() {
  const day = dayData();
  const future = dateKey(selected) > dateKey(new Date());
  for (const [id, field] of Object.entries(checkins)) {
    byId(id).querySelectorAll("[data-choice]").forEach((button) => {
      button.setAttribute("aria-pressed", String(day[field] === button.dataset.choice));
      button.disabled = field === "nicotine" && future;
    });
  }
}

for (const [id, field] of Object.entries(checkins)) {
  byId(id).addEventListener("click", (event) => {
    const button = event.target.closest("[data-choice]");
    if (!button || button.disabled) return;
    const day = dayData(true);
    if (day[field] === button.dataset.choice) delete day[field];
    else day[field] = button.dataset.choice;
    save();
    renderChoices();
    renderWeek();
    if (field === "nicotine") renderSmoke();
  });
}

const rubles = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", minimumFractionDigits: 0 });

function renderMoney() {
  const entries = dayData().money ?? [];
  const totals = { income: 0, expense: 0 };
  const list = byId("money-list");
  const rows = entries.map((entry, index) => {
    totals[entry.kind] += entry.cents;
    const row = document.createElement("li");
    const label = document.createElement("span");
    const amount = document.createElement("strong");
    const remove = document.createElement("button");
    row.className = "item-row";
    label.textContent = entry.note || (entry.kind === "income" ? "Доход" : "Расход");
    amount.dataset.kind = entry.kind;
    amount.textContent = (entry.kind === "income" ? "+" : "−") + rubles.format(entry.cents / 100);
    remove.type = "button";
    remove.className = "icon-button";
    remove.setAttribute("aria-label", "Удалить операцию: " + label.textContent);
    remove.innerHTML = icon("close");
    remove.addEventListener("click", () => {
      entries.splice(index, 1);
      save();
      renderMoney();
      renderWeek();
      (list.children[Math.min(index, entries.length - 1)]?.querySelector("button") ?? byId("money-amount")).focus();
    });
    row.append(label, amount, remove);
    return row;
  });
  if (!rows.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "За выбранный день операций пока нет.";
    rows.push(empty);
  }
  list.replaceChildren(...rows);
  byId("income-total").textContent = rubles.format(totals.income / 100);
  byId("expense-total").textContent = rubles.format(totals.expense / 100);
  byId("balance-total").textContent = rubles.format((totals.income - totals.expense) / 100);
}

byId("money-amount").addEventListener("input", (event) => event.target.setCustomValidity(""));
byId("money-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = byId("money-amount");
  const cents = Math.round(Number(amount.value.replace(",", ".")) * 100);
  if (!(cents > 0)) {
    amount.setCustomValidity("Введи сумму больше нуля.");
    amount.reportValidity();
    return;
  }
  const day = dayData(true);
  day.money ??= [];
  day.money.push({ kind: byId("money-kind").value, cents, note: byId("money-note").value.trim() });
  amount.value = "";
  byId("money-note").value = "";
  save();
  renderMoney();
  renderWeek();
  amount.focus();
});

for (const kind of ["task", "goal"]) {
  byId(kind + "-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = byId(kind + "-input");
    const value = input.value.trim();
    if (!value) {
      input.value = "";
      input.reportValidity();
      return;
    }
    listFor(kind, true).push({ text: value, done: false });
    input.value = "";
    save();
    renderList(kind);
    if (kind === "task") renderWeek();
    input.focus();
  });
}

document.querySelectorAll("[data-period]").forEach((button) => {
  button.addEventListener("click", () => {
    goalPeriod = button.dataset.period;
    byId("goal-input").value = "";
    renderGoals();
  });
});

byId("prev-week").addEventListener("click", () => selectDay(addDays(selected, -7)));
byId("next-week").addEventListener("click", () => selectDay(addDays(selected, 7)));
byId("jump-today").addEventListener("click", () => selectDay(new Date()));

const dateDialog = byId("date-dialog");
byId("date-button").addEventListener("click", () => {
  dateDialog.returnValue = "";
  byId("pick-date").value = dateKey(selected);
  dateDialog.showModal();
});
dateDialog.addEventListener("close", () => {
  if (dateDialog.returnValue === "save") selectDay(dateFromKey(byId("pick-date").value));
});

const smokeDialog = byId("smoke-dialog");
byId("smoke-start").addEventListener("click", () => {
  smokeDialog.returnValue = "";
  byId("smoke-date").max = dateKey(new Date());
  byId("smoke-date").value = state.smokeSince || dateKey(new Date());
  smokeDialog.showModal();
});
smokeDialog.addEventListener("close", () => {
  if (smokeDialog.returnValue !== "save") return;
  state.smokeSince = byId("smoke-date").value;
  save();
  renderSmoke();
});

const resetDialog = byId("reset-dialog");
byId("smoke-reset").addEventListener("click", () => {
  resetDialog.returnValue = "";
  resetDialog.showModal();
});
resetDialog.addEventListener("close", () => {
  if (resetDialog.returnValue !== "reset") return;
  state.smokeSince = "";
  save();
  renderSmoke();
  byId("smoke-start").focus();
});

function updateNavigation(moveFocus = false) {
  const route = location.hash.slice(1);
  const section = Object.hasOwn(sections, route) ? sections[route] : null;
  byId("home-screen").hidden = Boolean(section);
  byId("detail-screen").hidden = !section;
  byId("date-button").hidden = !section;
  document.querySelector(".home-link").hidden = !section;
  document.querySelector(".year-mark").hidden = Boolean(section);
  if (section) {
    byId("detail-cover").dataset.tone = section.tone;
    byId("detail-title").textContent = section.title;
    byId("detail-wish").textContent = section.wish;
    byId("cover-icon").innerHTML = icon(section.icon);
    document.querySelectorAll("[data-screen]").forEach((panel) => {
      panel.hidden = panel.dataset.screen !== route;
    });
    byId("evening-link").hidden = route === "evening";
  }
  document.title = section ? section.title + " · Дневник Ромы" : "Дневник Ромы";
  if (route === "letter") {
    byId("letter").scrollIntoView();
  } else {
    window.scrollTo(0, 0);
    if (moveFocus) byId(section ? "detail-title" : "greeting").focus({ preventScroll: true });
  }
}

const giftDialog = byId("gift-dialog");

function giftContent() {
  return embeddedGift.prepared ? embeddedGift : state.gift ?? embeddedGift;
}

function renderGift() {
  const { message, photo } = giftContent();
  byId("gift-message").textContent = message || defaultGreeting;
  const image = byId("gift-photo");
  if (photo) image.src = photo;
  else image.removeAttribute("src");
  image.hidden = !photo;
  byId("photo-placeholder").hidden = Boolean(photo);
  byId("edit-gift").hidden = Boolean(embeddedGift.prepared);
  byId("download-gift").hidden = !portableTemplate || Boolean(embeddedGift.prepared);
}

byId("edit-gift").addEventListener("click", () => {
  const { message, photo } = giftContent();
  byId("gift-text").value = message || defaultGreeting;
  byId("gift-file").value = "";
  byId("remove-photo-row").hidden = !photo;
  byId("remove-photo").checked = false;
  byId("gift-error").hidden = true;
  giftDialog.showModal();
});
byId("cancel-gift").addEventListener("click", () => giftDialog.close());

async function preparePhoto(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext("2d");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.87);
  } finally {
    bitmap.close();
  }
}

byId("gift-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = byId("gift-file").files[0];
  const message = byId("gift-text").value.trim();
  const error = byId("gift-error");
  const submit = byId("save-gift");
  let photo = byId("remove-photo").checked ? "" : giftContent().photo;
  submit.disabled = true;
  error.hidden = true;
  try {
    if (file) photo = await preparePhoto(file);
    if (!giftDialog.open) return;
    state.gift = { message, photo };
    save();
    giftDialog.close();
    renderGift();
  } catch {
    error.textContent = "Не удалось открыть фотографию. Попробуй файл JPG, PNG или WebP.";
    error.hidden = false;
  } finally {
    submit.disabled = false;
  }
});

byId("download-gift").addEventListener("click", () => {
  if (!portableTemplate) return;
  const copy = portableTemplate.cloneNode(true);
  const customization = { ...giftContent(), prepared: true };
  copy.querySelector("#gift-customization").textContent = JSON.stringify(customization).replaceAll("<", "\\u003c");
  const file = new Blob(["<!doctype html>\n", copy.outerHTML], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Роме от Егора.html";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 15000);
});

window.addEventListener("hashchange", () => updateNavigation(true));
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey) return;
  state = load();
  selectDay(selected);
  renderSmoke();
  renderGift();
});
let lastToday = dateKey(new Date());
window.setInterval(() => {
  const nextToday = dateKey(new Date());
  if (nextToday === lastToday) return;
  lastToday = nextToday;
  renderWeek();
  renderChoices();
  renderSmoke();
}, 30000);

selectDay(selected);
renderSmoke();
renderGift();
updateNavigation();
