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

export function defaults() {
  return Object.entries(groups).flatMap(([type,names]) =>
    names.map((name,sort_order) => ({
      name, type, sort_order, icon:name, is_archived:false,
      color:"#"+palette[type === "income" ? 0 : sort_order].split(" ")[0],
    }))
  );
}
export function colors(name) {
  return palette[Math.max(0,groups.expense.indexOf(name))].split(" ");
}
