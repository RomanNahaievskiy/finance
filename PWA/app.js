const $ = (selector) => document.querySelector(selector);
const paths = {
  logo: "M3 17 9 11l4 4 8-10m-7 0h7v7M3 22l6-6",
  home: "M3 10 12 3l9 7v11h-7v-7h-4v7H3Z",
  history: "M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v6l4 2",
  card: "M2 5h20v14H2ZM2 10h20M6 15h3",
  chart: "M4 20v-7h3v7ZM11 20V4h3v16ZM18 20V9h3v11Z",
  down: "M19 5 5 19M5 8v11h11",
  up: "M5 19 19 5M8 5h11v11",
  calendar: "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4",
  camera: "M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  Продукти: "M2 4h3l3 12h11l3-9H6M10 20h.2M18 20h.2",
  Транспорт: "M3 17v-6l3-6h12l3 6v6H3ZM3 11h18M6 17v3m12-3v3M7 14h1m8 0h1",
  Кафе: "M3 8h14v6q0 6-7 6t-7-6ZM17 9q9 0 0 7M7 3v2m5-2v2",
  Покупки: "M5 7h14l2 14H3ZM9 10V6a3 3 0 0 1 6 0v4",
  Дім: "M3 10 12 3l9 7v11h-7v-7h-4v7H3Z",
  "Здоров’я": "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z",
  Розваги: "M3 6h18v14H3ZM3 11h18M8 6l-3 5m9-5-3 5m9-5-3 5",
  Інше: "M5 12h.5M12 12h.5M19 12h.5",
  Зарплата: "M3 7h18v13H3ZM9 7V4h6v3M3 12h18m-9 0v2",
  Подарунок:
    "M3 8h18v4H3ZM5 12v9h14v-9M12 8v13M12 8Q2 8 6 3q4-2 6 5 2-7 6-5 4 5-6 5",
};
const icon = (key) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[key] +
  '"/></svg>';
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
for (let n = 0; n < 28; n++) {
  $("#waves").innerHTML +=
    '<path d="M' +
    (95 + n * 6) +
    " 245 C330 " +
    (160 + n * 5) +
    " 185 " +
    (20 + n * 6) +
    " 420 " +
    (-20 + n * 5) +
    '"/>';
}

const palette = [
  "dff3df 28774b",
  "e1edff 3766b1",
  "ffebd7 a75a29",
  "f1e5ff 8049ac",
  "fff2cc 98711c",
  "ffe3e6 be4557",
  "d9f4f3 177e80",
  "ebefef 536962",
];
const groups = {
  expense: [
    "Продукти",
    "Транспорт",
    "Кафе",
    "Покупки",
    "Дім",
    "Здоров’я",
    "Розваги",
    "Інше",
  ],
  income: ["Зарплата", "Подарунок", "Інше"],
};
function badge(name) {
  const index = groups.expense.indexOf(name);
  const [bg, fg] = palette[index < 0 ? 0 : index].split(" ");
  return '<i style="--bg:#' + bg + ";--fg:#" + fg + '">' + icon(name) + "</i>";
}
const money = (cents) =>
  (cents / 100).toLocaleString("uk-UA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " ₴";
const today = new Date();
const localDate = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
let period = new Date(today.getFullYear(), today.getMonth(), 1);
let page = "home";
const accounts = ["Основна картка", "Готівка"];
const opening = [1400000, 320000];
accounts.forEach((name, i) => $("#account").add(new Option(name, i)));
$("#date").value = localDate(today);
const demo = [
  ["Продукти", -85450, "Сільпо", 0],
  ["Кафе", -12000, "Кава", 1],
  ["Транспорт", -23500, "Таксі", 0],
  ["Зарплата", 3200000, "Зарплата", 0],
  ["Дім", -580000, "Оренда", 0],
].map(([category, value, comment, account], i) => ({
  category,
  value,
  comment,
  account,
  date: localDate(
    new Date(
      today.getFullYear(),
      today.getMonth(),
      Math.max(1, today.getDate() - i),
    ),
  ),
}));
let records = demo;
function entry(name, description, value, category, file) {
  const row = document.createElement("div");
  row.className = "entry";
  row.innerHTML = badge(category) + "<span></span><b></b>";
  const title = row.querySelector("span");
  title.textContent = name;
  const detail = document.createElement("em");
  detail.textContent = description;
  title.append(detail);
  if (file) {
    const button = document.createElement("button");
    button.innerHTML = icon("camera");
    button.ariaLabel = "Переглянути чек";
    button.onclick = () => {
      const dialog = $("dialog");
      const url = URL.createObjectURL(file);
      $("dialog img").src = url;
      dialog.onclose = () => URL.revokeObjectURL(url);
      dialog.showModal();
    };
    row.insertBefore(button, row.lastChild);
  }
  row.lastChild.textContent =
    (value > 0 && page !== "cards" ? "+" : "") + money(value);
  if (value > 0 && page !== "cards") row.lastChild.className = "positive";
  $("#items").append(row);
}
let balanceFrame;
let balancePulse;

function showBalance(total, change) {
  const element = $("#total");
  // Попередня анімація не повинна перезаписати баланс після нового render().
  cancelAnimationFrame(balanceFrame);
  balancePulse?.cancel();

  // При звичайному перегляді або вимкнених анімаціях одразу показуємо підсумок.
  if (!change || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = money(total);
    return;
  }

  // Суми зберігаємо в копійках. Анімація змінює лише текст на екрані.
  const previous = total - change;
  const start = performance.now();
  const duration = 650;
  element.textContent = money(previous);

  // Світлі відтінки добре видно на темному фоні картки.
  const color = change > 0 ? "#b8ffad" : "#ffb9ae";
  balancePulse = element.animate(
    [{ color: "white" }, { color, offset: 0.2 }, { color: "white" }],
    800,
  );

  function tick(now) {
    // Час визначає прогрес від 0 до 1 незалежно від частоти кадрів екрана.
    const progress = Math.min(1, Math.max(0, (now - start) / duration));
    // easeOutCubic спочатку швидко змінює цифри, а наприкінці сповільнюється.
    const eased = 1 - (1 - progress) ** 3;
    const current = Math.round(previous + change * eased);
    element.textContent = money(progress === 1 ? total : current);
    if (progress < 1) balanceFrame = requestAnimationFrame(tick);
  }

  balanceFrame = requestAnimationFrame(tick);
}

function render(balanceChange = 0) {
  const home = page === "home";
  document.querySelectorAll("nav button").forEach((btn) => {
    btn.removeAttribute("aria-current");
    if (btn.dataset.page === page) {
      btn.setAttribute("aria-current", "page");
      $("h1").textContent = btn.textContent;
    }
  });
  $("#balance").hidden = $("#quick").hidden = $("#more").hidden = !home;
  $(".period").hidden = page === "cards";
  $("#month").textContent =
    period.toLocaleString("uk-UA", { month: "long" }) +
    " " +
    period.getFullYear();
  const monthly = records.filter((r) =>
    r.date.startsWith(localDate(period).slice(0, 7)),
  );
  const sum = (rows) => rows.reduce((a, r) => a + r.value, 0);
  showBalance(opening[0] + opening[1] + sum(records), home ? balanceChange : 0);
  $("#income").textContent = money(sum(monthly.filter((r) => r.value > 0)));
  const expenses = monthly.filter((r) => r.value < 0);
  $("#expense").textContent = money(-sum(expenses));
  $("#items").replaceChildren();
  $("#list h2").textContent = {
    home: "Останні операції",
    history: "Історія операцій",
    cards: "Поточні рахунки",
    stats: "Витрати за категоріями",
  }[page];
  if (page === "cards") {
    accounts.forEach((name, i) =>
      entry(
        name,
        "UAH",
        opening[i] + sum(records.filter((r) => r.account === i)),
        "card",
      ),
    );
  } else if (page === "stats") {
    groups.expense.forEach((category) => {
      const value = sum(expenses.filter((r) => r.category === category));
      if (value)
        entry(
          category,
          Math.round((value / sum(expenses)) * 100) + "%",
          -value,
          category,
        );
    });
  } else {
    monthly.slice(0, home ? 4 : monthly.length).forEach((r) => {
      const date = new Date(r.date + "T12:00").toLocaleDateString("uk-UA", {
        day: "numeric",
        month: "short",
      });
      entry(
        r.comment || r.category,
        date + " · " + accounts[r.account],
        r.value,
        r.category,
        r.file,
      );
    });
  }
  if (!$("#items").children.length)
    $("#items").innerHTML = "<p>За цей місяць записів немає</p>";
}
function navigate(to) {
  page = to;
  render();
  window.scrollTo(0, 0);
}

// Анімаційне повідомлення статусу
let toastTimer;

// Число задає тривалість вібрації в мс. У масиві імпульси чергуються з паузами.
function haptic(pattern = 30) {
  // Оператор ?. пропускає виклик, якщо браузер не підтримує вібрацію.
  navigator.vibrate?.(pattern);
}

function showToast(message) {
  clearTimeout(toastTimer);

  $("#toast-message").textContent = message;
  $("#toast").classList.add("show");

  toastTimer = setTimeout(() => {
    $("#toast").classList.remove("show");
  }, 2500);
}

document
  .querySelectorAll("nav button")
  .forEach((btn) => (btn.onclick = () => navigate(btn.dataset.page)));
$("#more").onclick = () => navigate("history");
for (const [id, delta] of [
  ["#prev", -1],
  ["#next", 1],
]) {
  $(id).onclick = () => {
    period.setMonth(period.getMonth() + delta);
    render();
  };
}
const form = $("#quick");
function categories() {
  $("#categories").innerHTML = groups[form.elements.type.value]
    .map(
      (name) =>
        '<button value="' + name + '">' + badge(name) + name + "</button>",
    )
    .join("");
}
$(".switch").onchange = categories;
$("#file").onchange = () =>
  ($("#photo").textContent = $("#file").files.length
    ? "Чек додано"
    : "Додати чек");
categories();
render();

const statusLine = $("[role=status]");
let db;
const request = indexedDB.open("finance-demo", 1);
request.onupgradeneeded = () =>
  request.result.createObjectStore("transactions", { autoIncrement: true });
request.onerror = () =>
  (statusLine.textContent = "Локальне сховище недоступне");
request.onsuccess = () => {
  db = request.result;
  const read = db
    .transaction("transactions")
    .objectStore("transactions")
    .getAll();
  read.onsuccess = () => {
    records = read.result.length ? read.result.reverse() : demo;
    records.sort((a, b) => b.date.localeCompare(a.date));
    render();
  };
};
form.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.matches("#amount, #comment")) {
    event.preventDefault();
    $("#categories button").focus();
  }
});
form.onsubmit = (e) => {
  e.preventDefault();
  const amount = Math.round(Number($("#amount").value.replace(",", ".")) * 100);
  if (!Number.isSafeInteger(amount) || amount <= 0 || !e.submitter) {
    statusLine.textContent =
      "Введіть суму, більшу за нуль, і виберіть категорію";
    return;
  }
  if (!db) {
    statusLine.textContent = "Сховище недоступне";
    return;
  }
  const record = {
    value: form.elements.type.value === "expense" ? -amount : amount,
    category: e.submitter.value,
    account: Number($("#account").value),
    comment: $("#comment").value.trim(),
    date: $("#date").value,
    file: $("#file").files[0],
  };
  const tx = db.transaction("transactions", "readwrite");
  if (records === demo)
    [...demo].reverse().forEach((r) => tx.objectStore("transactions").add(r));
  tx.objectStore("transactions").add(record);
  $("#categories").inert = true;
  tx.onabort = () => {
    // Два імпульси по 50 мс з паузою 60 мс означають помилку запису.
    haptic([50, 60, 50]);
    $("#categories").inert = false;
    statusLine.textContent = "Не вдалося зберегти операцію";
  };
  tx.oncomplete = () => {
    // Один короткий імпульс, коли IndexedDB підтвердила збереження.
    haptic();
    showToast(record.category + " · " + money(record.value));
    $("#categories").inert = false;
    records = [record, ...records].sort((a, b) => b.date.localeCompare(a.date));
    period = new Date(record.date.slice(0, 7) + "-01T12:00");
    $("#amount").value = $("#comment").value = $("#file").value = "";
    $("#photo").textContent = "Додати чек";
    statusLine.textContent =
      "Збережено · " + record.category + " · " + money(record.value);
    // Передаємо суму для анімації лише після успішного запису в IndexedDB.
    render(record.value);
  };
};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
