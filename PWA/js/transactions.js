import { entity, metadata, transact } from "./db.js";

export function post(db, account, category, amount, tx_date, comment, receipt_blob) {
  return transact(db, ["transactions","accounts"], "readwrite", tx => {
    const store = tx.objectStore("accounts");
    store.get(account.id).onsuccess = e => {
      const card = e.target.result;
      if (!card || card.is_deleted || card.currency !== account.currency ||
          !Number.isSafeInteger(amount) || amount <= 0) return tx.abort();
      const type = category.type;
      const balance = card.balance + (type === "expense" ? -amount : amount);
      if (!Number.isSafeInteger(balance)) return tx.abort();
      store.put({...card, balance, ...metadata()});
      tx.objectStore("transactions").add({
        ...entity(card.user_id), account_id:card.id, category_id:category.id,
        type, amount, currency:card.currency, tx_date, comment, receipt_blob,
        created_at:Date.now(),
        exchange_rate:card.currency === "UAH" ? 1 : null,
        amount_base:card.currency === "UAH" ? amount : null,
      });
    };
  });
}
