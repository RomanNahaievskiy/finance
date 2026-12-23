import { colors } from "./categories.js";
export const $ = (selector) => document.querySelector(selector);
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
export const icon = (key) =>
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

export function badge(name) {
  const [bg, fg] = colors(name);
  return '<i style="--bg:#' + bg + ";--fg:#" + fg + '">' + icon(name) + "</i>";
}
export const money = (cents, currency = "UAH") =>
  (cents / 100).toLocaleString("uk-UA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " " + symbols[currency];
export const symbols = {UAH:"₴", USD:"$", EUR:"€"};
let balanceFrame;
let balancePulse;

export function showBalance(total, change, currency) {
  const element = $("#total");
  // Попередня анімація не повинна перезаписати баланс після нового render().
  cancelAnimationFrame(balanceFrame);
  balancePulse?.cancel();

  // При звичайному перегляді або вимкнених анімаціях одразу показуємо підсумок.
  if (
    !change ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    element.textContent = money(total, currency);
    return;
  }

  // Суми зберігаємо в копійках. Анімація змінює лише текст на екрані.
  const previous = total - change;
  const start = performance.now();
  const duration = 650;
  element.textContent = money(previous, currency);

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
    element.textContent = money(progress === 1 ? total : current, currency);
    if (progress < 1) balanceFrame = requestAnimationFrame(tick);
  }

  balanceFrame = requestAnimationFrame(tick);
}

// Анімаційне повідомлення статусу
let toastTimer;

// Число задає тривалість вібрації в мс. У масиві імпульси чергуються з паузами.
export function haptic(pattern = 30) {
  // Оператор ?. пропускає виклик, якщо браузер не підтримує вібрацію.
  navigator.vibrate?.(pattern);
}

export function showToast(message) {
  clearTimeout(toastTimer);

  $("#toast-message").textContent = message;
  $("#toast").classList.add("show");

  toastTimer = setTimeout(() => {
    $("#toast").classList.remove("show");
  }, 2500);
}

