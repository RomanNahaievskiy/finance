import { defaults } from "./categories.js";

export const metadata = () => ({
  updated_at: Date.now(), sync_status: "pending", is_deleted: false,
});
export const entity = user_id => ({ id: crypto.randomUUID(), user_id, ...metadata() });

export function openDatabase(blocked) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("finance-demo", 2);
    request.onblocked = blocked;
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onupgradeneeded = ({oldVersion}) => {
      const db = request.result;
      const legacy = oldVersion && request.transaction.objectStore("transactions");
      if (legacy) legacy.name = "legacy_v1";
      const create = name => db.createObjectStore(name, {keyPath:"id"});
      const user = {id:crypto.randomUUID(), base_currency:"UAH", ...metadata()};
      create("users").add(user);
      create("exchange_rates");
      const accounts = create("accounts");
      const categories = create("categories");
      const transactions = create("transactions");
      transactions.createIndex("account_id", "account_id");
      transactions.createIndex("tx_date", "tx_date");
      const cats = defaults().map(c => ({...entity(user.id), ...c}));
      cats.forEach(c => categories.add(c));
      const cards = ["Основна картка","Готівка"].map((name,sort_order) => ({
        ...entity(user.id), name, sort_order, balance:0, currency:"UAH", bucket:"spending",
      }));
      function initialize(rows) {
        // v1 записувала п'ять прикладів у зворотному порядку перед першою операцією.
        const samples = [
          ["Дім",-580000,"Оренда",0], ["Зарплата",3200000,"Зарплата",0],
          ["Транспорт",-23500,"Таксі",0], ["Кафе",-12000,"Кава",1],
          ["Продукти",-85450,"Сільпо",0],
        ];
        const seeded = rows.length > 5 && samples.every(([name,value,text,index],i) => {
          const r = rows[i];
          return r.category === name && r.value === value && r.comment === text &&
            r.account === index && !r.file;
        });
        rows.slice(seeded ? 5 : 0).forEach((r,i) => {
          const card = cards[r.account];
          card.balance += r.value;
          const type = r.value < 0 ? "expense" : "income";
          const category = cats.find(c => c.type === type && c.name === r.category);
          transactions.add({...entity(user.id), type, account_id:card.id,
            category_id:category.id, amount:Math.abs(r.value), currency:"UAH",
            exchange_rate:1, amount_base:Math.abs(r.value), tx_date:r.date,
            comment:r.comment, receipt_blob:r.file, created_at:i});
        });
        cards.forEach(card => accounts.add(card));
      }
      if (legacy) legacy.getAll().onsuccess = e => initialize(e.target.result);
      else initialize([]);
    };
  });
}

export function transact(db, stores, mode, run) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction(stores, mode);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error("Запис скасовано"));
    run(tx);
  });
}

export async function snapshot(db) {
  const data = {};
  await transact(db, ["accounts","transactions","categories"], "readonly", tx => {
    for (const name of tx.objectStoreNames) {
      tx.objectStore(name).getAll().onsuccess = e => {
        data[name] = e.target.result.filter(r => !r.is_deleted);
      };
    }
  });
  return data;
}
