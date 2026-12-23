import { entity, metadata, transact } from "./db.js";

export function cents(text) {
  if (!/^-?[0-9]+([.,][0-9]{1,2})?$/.test(text)) return NaN;
  const [whole, fraction = ""] = text.split(/[.,]/);
  const value = Number(whole + fraction.padEnd(2,"0"));
  return Number.isSafeInteger(value) ? value : NaN;
}

export function saveAccount(db, original, fields, accounts) {
  return transact(db, ["accounts","transactions"], "readwrite", tx => {
    const store = tx.objectStore("accounts");
    if (!original) {
      store.add({...entity(accounts[0].user_id), sort_order:accounts.length, ...fields});
      return;
    }
    store.get(original.id).onsuccess = e => {
      const current = e.target.result;
      if (!current || current.updated_at !== original.updated_at ||
          current.balance !== original.balance) return tx.abort();
      function update() {
        store.put({...current, ...fields, ...metadata()});
      }
      if (fields.currency === current.currency) return update();
      const count = tx.objectStore("transactions").index("account_id").count(current.id);
      count.onsuccess = () => count.result ? tx.abort() : update();
    };
  });
}
