import { $, icon, badge, money, symbols, showBalance, haptic, showToast } from "./js/ui.js";
import { openDatabase, snapshot } from "./js/db.js";
import { cents, saveAccount } from "./js/accounts.js";
import { post } from "./js/transactions.js";

let db, accounts = [], cats = [], records = [];
const selected = () => accounts.find(a => a.id === $("#account").value);
const byOrder = (a,b) => a.sort_order - b.sort_order;
const statusLine = $("#quick [role=status]");
const today = new Date();
const localDate = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
let period = new Date(today.getFullYear(), today.getMonth(), 1);
let page = "home";

$("#date").value = localDate(today);
async function refresh(change = 0) {
  const data = await snapshot(db);
  accounts = data.accounts.sort(byOrder);
  cats = data.categories.sort(byOrder);
  records = data.transactions.map(r => ({
    ...r, date:r.tx_date, file:r.receipt_blob,
    category:cats.find(c => c.id === r.category_id)?.name || "Інше",
    value:r.type === "expense" ? -r.amount : r.amount,
  })).sort((a,b) => b.date.localeCompare(a.date) || b.created_at-a.created_at);
  const previous = $("#account").value;
  $("#account").replaceChildren(...accounts.map(a =>
    new Option(a.name + " · " + a.currency, a.id)));
  if (accounts.some(a => a.id === previous)) $("#account").value = previous;
  $("#currency").replaceChildren(...Array.from(new Set(accounts.map(a => a.currency)), c => new Option(c,c)));
  categories();
  render(change);
}
function entry(name, description, value, category, file, currency, card) {
  const row = document.createElement(card ? "button" : "div");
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
    (value > 0 && page !== "cards" ? "+" : "") + money(value, currency);
  if (value > 0 && page !== "cards") row.lastChild.className = "positive";
  if (card) {
    row.onclick = () => edit(card);
    row.title = "Редагувати рахунок";
  }
  $("#items").append(row);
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

  $("#addCard").hidden = page !== "cards";
  const currency = (page === "stats" && $("#currency").value) || selected()?.currency || "UAH";
  $("#symbol").textContent = symbols[currency];
  if (page !== "stats") $("#currency").value = currency;
  $("#currency").hidden = page !== "stats";
  const monthly = records.filter(r => r.date.startsWith(localDate(period).slice(0,7))
    && (page === "history" || r.currency === currency));
  const sum = rows => rows.reduce((s,r) => s+r.value,0);
  const balance = accounts.filter(a => a.currency === currency).reduce((s,a) => s+a.balance,0);
  showBalance(balance, home ? balanceChange : 0, currency);
  $("#income").textContent = money(sum(monthly.filter(r => r.value > 0)),currency);
  const expenses = monthly.filter(r => r.value < 0);
  $("#expense").textContent = money(-sum(expenses),currency);
  $("#items").replaceChildren();
  $("#list h2").textContent = {
    home: "Останні операції",
    history: "Історія операцій",
    cards: "Рахунки",
    stats: "Витрати за категоріями",
  }[page];
  if (page === "cards") {

    for (const [bucket,title] of [["spending","Поточні картки"],["savings","Мої заощадження"]]) {
      const heading = document.createElement("h3");
      heading.textContent = title;
      $("#items").append(heading);
      const cards = accounts.filter(a => a.bucket === bucket);
      for (const a of cards) entry(a.name,a.currency+" · Редагувати",a.balance,"card",null,a.currency,a);
      if (!cards.length) $("#items").insertAdjacentHTML("beforeend","<p>Рахунків ще немає</p>");
    }
  } else if (page === "stats") {
    cats.filter(c => c.type === "expense").forEach(({name:category}) => {
      const value = sum(expenses.filter((r) => r.category === category));
      if (value)
        entry(
          category, null, currency,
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
        date + " · " + accounts.find(a => a.id === r.account_id)?.name,
        r.value,
        r.category,
        r.file, r.currency,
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
  $("#categories").replaceChildren(...cats.filter(c =>
    c.type === form.elements.type.value && !c.is_archived).map(c => {
    const button = document.createElement("button");
    button.value = c.id;
    button.innerHTML = badge(c.icon);
    button.append(c.name);
    return button;
  }));
}
$(".switch").onchange = categories;
$("#file").onchange = () =>
  ($("#photo").textContent = $("#file").files.length
    ? "Чек додано"
    : "Додати чек");
form.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.matches("#amount, #comment")) {
    event.preventDefault();
    $("#categories button")?.focus();
  }
});

$("#account").onchange = () => render();
$("#currency").onchange = () => render();

form.onsubmit = async e => {
  e.preventDefault();
  const amount = cents($("#amount").value);
  const category = cats.find(c => c.id === e.submitter?.value);
  if (!category || !(amount > 0)) {
    statusLine.textContent = "Введіть додатну суму та виберіть категорію";
    return;
  }
  if (form.inert) return;
  form.inert = true;
  const account = selected();
  const date = $("#date").value;
  const value = category.type === "expense" ? -amount : amount;
  try {
    await post(db, account, category, amount, date, $("#comment").value.trim(), $("#file").files[0]);
  } catch {
    haptic([50,60,50]);
    statusLine.textContent = "Запис не виконано. Оновіть сторінку й перевірте рахунок.";
    return;
  } finally {
    form.inert = false;
  }
  haptic();
  showToast(category.name + " · " + money(value, account.currency));
  period = new Date(date.slice(0,7)+"-01T12:00");
  $("#amount").value = $("#comment").value = $("#file").value = "";
  $("#photo").textContent = "Додати чек";
  statusLine.textContent = "Збережено · " + category.name + " · " + money(value,account.currency);
  await reload(value);
};

const editor = $("#editor");
const fields = $("#cardForm").elements;
let editing;
function edit(card) {
  editing = card;
  $("#editorTitle").textContent = card ? "Редагувати рахунок" : "Новий рахунок";
  fields.title.value = card?.name || "";
  fields.bucket.value = card?.bucket || "spending";
  fields.unit.value = card?.currency || "UAH";
  fields.unit.disabled = !!card && records.some(r => r.account_id === card.id);
  $("#locked").hidden = !fields.unit.disabled;
  fields.balance.value = ((card?.balance ?? 0)/100).toFixed(2);
  $("#error").textContent = "";
  editor.showModal();
}
$("#addCard").onclick = () => edit();
$("#cancel").onclick = () => editor.close();
$("#cardForm").onsubmit = async e => {
  e.preventDefault();
  const name = fields.title.value.trim();
  const balance = cents(fields.balance.value);
  if (!name || !Number.isSafeInteger(balance)) {
    $("#error").textContent = "Вкажіть назву та баланс із точністю до двох знаків.";
    return;
  }
  fields.save.disabled = true;
  try {
    await saveAccount(db,editing,{name,balance,currency:fields.unit.value,bucket:fields.bucket.value},accounts);
  } catch {
    $("#error").textContent = "Зміни не збережено. Оновіть сторінку й перевірте баланс.";
    return;
  } finally {
    fields.save.disabled = false;
  }
  editor.close();
  showToast("Рахунок збережено");
  await reload();
};

async function reload(change) {
  try { await refresh(change); }
  catch { statusLine.textContent = "Не вдалося прочитати дані. Оновіть сторінку."; }
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
$("#addCard").disabled = true;
try {
  db = await openDatabase(() => statusLine.textContent = "Закрийте інші вкладки застосунку для оновлення");
  await refresh();
  statusLine.textContent = "Натисніть категорію, щоб зберегти";
  $("#addCard").disabled = false;
} catch {
  statusLine.textContent = "Локальне сховище недоступне";
}
