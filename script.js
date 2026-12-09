"use strict";

let lists = {
  department: [
    "Руководство",
    "Юридический департамент",
    "Финансовый департамент",
    "Административный отдел",
    "Департамент развития",
    "Департамент продуктов и инноваций",
    "Департамент маркетинга",
    "Операционный департамент",
    "Департамент информационных технологий",
    "Департамент облуживания клиентов ОП Тверь"
  ],
  category: [
    "Заработная плата",
    "Аванс",
    "Премии",
    "Отпускные",
    "Увольнения",
    "Выплата пособия до 1,5 лет",
    "Выплата пособия до 3 лет",
    "Выплата больничного листа за счет работодателя",
    "Материальная помощь",
    "Выдача займов сотрудникам",
    "Олата по договорам подряда",
    "Выдача под авансовый отчет",
    "НДФЛ",
    "Страховые взносы",
    "Страховые взносы (травматизм)",
    "НДС",
    "Налог на прибыль",
    "Госпошлина",
    "Выдачам займом компаниям",
    "Штрафы, пени по налогам",
    "Штрафы, пени по  договорам",
    "Аренда офисных помещений",
    "Аренда прочая",
    "Ремонт помещений",
    "Переодические издания",
    "Правовые системы",
    "Поддержка и сопровождение ПО",
    "Канцтовары, бумага",
    "Офисное оборудование, мебель, хоз.инвентарь",
    "Курьерские услуги, доставка и получение корреспонденции",
    "Услуги по транспортировке _ такси",
    "Мобильная связь",
    "Закупка воды,продуктов питания, хоз товаров",
    "Коммунальные услуги (отпление, освещение)",
    "Аудит",
    "Прочие расходы",
    "Аренда офисных помещений -ОП Тверь",
    "Закупка воды,продуктов питания",
    "Расходы на содержание помещений",
    "Банковские гарантии",
    "Обеспечительный платеж",
    "Неотбитый фрод",
    "Возмещение опротестованных платежей",
    "Взыскание задолженности",
    "Получение наличных из банка",
    "Налог",
    "Ремонт (ТО)",
    "Расходные материалы",
    "бензин",
    "мойка",
    "платная паркова",
    "транспондеры",
    "аренда машиноместа",
    "Дизайн, реклама, печать (ПП)",
    "SEO сайта, аналитика, инстаграм",
    "Конференции , форумы",
    "Сувениры и подарки",
    "Продвижение B2B",
    "Продвижение бренда, публикация статьей и PR",
    "Полиграфия",
    "Дизайнейские услуги",
    "Маркетинговые исследования",
    "Реклама, публикация в СМИ",
    "Вознаграждение агенту (ПФ, Эквайринг, БПА, РИМ)",
    "Каналы связи",
    "Поддержка (сопровождение) системы",
    "SMS-рассылки",
    "Аренда серверов, доменов",
    "Сертификаты, лицензии на ПО ДИТ",
    "Закупка оборудования (серверов, файловых хранилищ и пр)",
    "Лцензии, сертификаты, программы АХО",
    "Услуги телефонии",
    "Картриджи, прочие расходные материалы",
    "Ремонт техники(гарантийный и негарантийный)",
    "ПК и тел. аппараты (оснащ. рабочих мест)",
    "ДМС сотрудников",
    "Членские взносы участника Ассоциации электронных денег",
    "Членские взносы участника Ассоциации ЕИРЦ",
    "Сколково",
    "Обучение кадров и повышение квалификации",
    "Подбор персонала",
    "Коммандировочные расходы",
    "Проведение мероприятий"
  ],
  owner: ["Учебный сотрудник"]
};
const trainingOwners = lists.owner;
const key = "paymentCalendarTraining";
const find = selector => document.querySelector(selector);
const dialog = find("dialog");
const form = find("form");
const fields = form.elements;
const frequencies = new Set(Array.from(fields.frequency.options, option => option.value));
const rows = find("tbody");
const textFields = ["company", "details", "purpose", ...Object.keys(lists), "comment"];
let payments = [];
let editing = null;
let saved;

function validDate(value) {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readPayments(source) {
  let data;
  try {
    data = JSON.parse(source);
  } catch {
    throw Error("Файл повреждён или имеет другой формат. Выберите копию JSON.");
  }
  if (![1, 2, 3].includes(data?.version)) throw Error("Версия файла не поддерживается.");
  if (data.version === 3) {
    for (const name of ["department","category","owner"]) {
      for (const group of [data.lists, data.archived]) {
        if (!Array.isArray(group?.[name]) || group[name].some(v => typeof v !== "string" || !v || v !== v.trim())) {
          throw Error("Повреждён справочник.");
        }
      }
      const values = [...data.lists[name], ...data.archived[name]];
      if (new Set(values.map(v => v.toLowerCase())).size !== values.length) throw Error("Повтор в справочнике.");
    }
  }
  if (!Array.isArray(data.payments)) throw Error("В файле нет списка платежей.");
  const ids = new Set();
  const links = new Set();
  for (const [index, p] of data.payments.entries()) {
    const row = "Платёж № " + (index + 1) + " — ";
    if (typeof p?.id !== "string" || !p.id.trim()) throw Error(row + "нет идентификатора.");
    if (ids.has(p.id)) throw Error(row + "повторяется идентификатор.");
    ids.add(p.id);
    if (!textFields.every(name => typeof p[name] === "string") ||
        !["company", ...Object.keys(lists)].every(name => p[name].trim())) {
      throw Error(row + "проверьте текстовые поля и обязательные значения.");
    }
    if (p.frequency !== undefined && !frequencies.has(p.frequency)) throw Error(row + "неверная периодичность.");
    if (p.status === "В обработке") {
      if (!validDate(p.processingMonth + "-01") || p.paid !== "" || !validDate(p.created) ||
          (p.planned !== "" && !validDate(p.planned)) || p.bankKey !== undefined ||
          (p.amount !== null && (!Number.isSafeInteger(p.amount) || p.amount <= 0))) {
        throw Error(row + "проверьте данные платежа в обработке.");
      }
      continue;
    }
    if (!Number.isSafeInteger(p.amount) || p.amount <= 0) throw Error(row + "неверная сумма.");
    if (!["План", "Факт"].includes(p.status)) throw Error(row + "неизвестный статус.");
    const datesValid = p.status === "План" ? validDate(p.planned) && p.paid === "" :
      validDate(p.paid) && (p.planned === "" || validDate(p.planned));
    if (!validDate(p.created) || !datesValid) throw Error(row + "проверьте даты и статус.");
    if (p.bankKey !== undefined) {
      if (data.version === 1 || !validLink(p) || links.has(p.bankKey)) {
        throw Error(row + "неверная или повторная связь с выпиской.");
      }
      links.add(p.bankKey);
    }
  }
  return {payments:data.payments, lists:data.version === 3 ? data.lists : lists,
    archived:data.version === 3 ? data.archived : archived};
}

function money(amount) {
  const cents = BigInt(amount);
  return (cents / 100n).toLocaleString("ru-RU") + "," + String(cents % 100n).padStart(2, "0");
}

function displayDate(value) {
  return value.split("-").reverse().join(".");
}

const month = find("#month");
const search = find("#search");
const filterStatus = find("#filterStatus");
const department = find("#department");
const category = find("#category");

function resetFilters() {
  month.value = new Date().toLocaleDateString("sv-SE").slice(0, 7);
  for (const input of [search, filterStatus, department, category]) input.value = "";
}

function paymentDate(payment) {
  if (payment.status === "В обработке") return payment.processingMonth;
  return payment.paid || payment.planned;
}

function render() {
  renderBank();
  for (const select of [department, category]) {
    const previous = select.value;
    const values = new Set([...lists[select.id], ...payments.map(p => p[select.id])]);
    select.replaceChildren(new Option("Все", ""));
    for (const value of values) select.add(new Option(value));
    if (values.has(previous)) select.value = previous;
  }
  renderTable();
}

function renderTable() {
  const query = search.value.trim().toLowerCase();
  const matching = payments.filter(p =>
    month.value && paymentDate(p).slice(0, 7) === month.value &&
    p.company.toLowerCase().includes(query) &&
    (!department.value || department.value === p.department) &&
    (!category.value || category.value === p.category));
  const totals = {"План": 0n, "Факт": 0n, "В обработке": 0n};
  let missing = 0;
  for (const p of matching) {
    if (p.amount === null) missing++;
    else totals[p.status] += BigInt(p.amount);
  }
  find("#pendingTotal").textContent = money(totals["В обработке"]) + " ₽";
  find("#missing").textContent = missing ? "Без суммы — " + missing : "";
  find("#planTotal").textContent = money(totals["План"]) + " ₽";
  find("#paidTotal").textContent = money(totals["Факт"]) + " ₽";
  const visible = matching.filter(p => !filterStatus.value || p.status === filterStatus.value);
  visible.sort((a, b) => Number(a.status === "В обработке") - Number(b.status === "В обработке") ||
    paymentDate(a).localeCompare(paymentDate(b)));
  rows.replaceChildren();
  find("#empty").hidden = visible.length > 0;
  find("#empty").textContent = month.value ? "Нет платежей по выбранным условиям" : "Выберите месяц";
  for (const p of visible) {
    const row = rows.insertRow();
    row.insertCell().textContent = displayDate(p.created);
    const status = fields.status.cloneNode(true);
    status.setAttribute("aria-label", "Статус платежа — " + p.company);
    status.className = p.status === "В обработке" ? "pending" : p.status === "План" ? "plan" : "paid";
    status.value = p.status;
    status.onchange = () => {
      const selected = status.value;
      status.value = p.status;
      openForm(p, selected);
    };
    row.insertCell().append(status);
    const frequency = fields.frequency.cloneNode(true);
    frequency.setAttribute("aria-label", "Периодичность оплаты — " + p.company);
    frequency.value = p.frequency ?? "";
    frequency.onchange = () => {
      const updated = {...p, frequency: frequency.value};
      frequency.value = p.frequency ?? "";
      save(payments.map(item => item.id === p.id ? updated : item));
    };
    row.insertCell().append(frequency);
    const company = row.insertCell();
    company.className = "company";
    company.textContent = p.company;
    if (p.bankKey) company.append(document.createElement("br"), "✓ Сверено");
    row.insertCell().textContent = p.amount === null ? "Уточнить сумму" : money(p.amount);
    for (const value of [displayDate(p.planned), displayDate(p.paid),
      p.details, p.purpose, p.category, p.department, p.owner, p.comment]) {
      row.insertCell().textContent = value || "—";
    }
    const actions = row.insertCell();
    function action(name, label, handler) {
      const button = document.createElement("button");
      button.className = name;
      button.textContent = label;
      button.onclick = handler;
      actions.append(button);
    }
    if (p.status === "План") action("pay", "Отметить оплаченным", () => openForm(p, "Факт"));
    action("edit", "Изменить", () => openForm(p));
    action("delete", "Удалить", () => {
      const amount = p.amount === null ? "без суммы" : "на " + money(p.amount) + " ₽";
      if (confirm("Удалить платёж «" + p.company + "» " + amount + "?")) {
        save(payments.filter(item => item.id !== p.id));
      }
    });
  }
}

let archived = {department:[], category:[], owner:[]};
const directory = find("#directory");
const directoryType = find("#directoryType");
function showDirectory() {
  const name = directoryType.value;
  const container = find("#entries");
  container.replaceChildren();
  for (const value of [...lists[name], ...archived[name]]) {
    const inactive = archived[name].includes(value);
    const row = document.createElement("div");
    const label = document.createElement("span");
    label.textContent = value;
    row.append(label);
    if (!inactive) {
      const rename = document.createElement("button");
      rename.textContent = "Переименовать";
      rename.onclick = () => changeDirectory(value, prompt("Новое название. В прежних платежах сохранится старое.", value));
      row.append(rename);
    }
    const toggle = document.createElement("button");
    toggle.textContent = inactive ? "Вернуть из архива" : "В архив";
    toggle.onclick = () => changeDirectory(value, null, true);
    row.append(toggle);
    container.append(row);
  }
}
function changeDirectory(previous, input, toggle = false) {
  const name = directoryType.value;
  const active = lists[name].slice();
  const inactive = archived[name].slice();
  if (toggle) {
    const [from,to] = active.includes(previous) ? [active,inactive] : [inactive,active];
    to.push(from.splice(from.indexOf(previous), 1)[0]);
  } else {
    if (input === null) return;
    const value = input.trim();
    if (!value || [...active,...inactive].some(v => v !== previous && v.toLowerCase() === value.toLowerCase())) {
      find("#directoryError").textContent = "Укажите непустое название без повторов, включая архив.";
      return;
    }
    if (previous) active[active.indexOf(previous)] = value;
    else active.push(value);
  }
  if (save(payments, false, {...lists,[name]:active}, {...archived,[name]:inactive})) {
    find("#directoryError").textContent = "";
    find("#newEntry").value = "";
    showDirectory();
  }
}
find("#manage").onclick = () => {
  showDirectory();
  directory.showModal();
};
directoryType.onchange = () => {
  find("#newEntry").value = "";
  find("#directoryError").textContent = "";
  showDirectory();
};
find("#addEntry").onclick = () => changeDirectory(null, find("#newEntry").value);
find("#closeDirectory").onclick = () => directory.close();

function save(next, restoring = false, nextLists = lists, nextArchive = archived) {
  find("#notice").textContent = "";
  const error = find(directory.open ? "#directoryError" : dialog.open ? "#failure" : "#error");
  try {
    if (localStorage.getItem(key) !== saved) {
      error.textContent = "Данные изменились в другой вкладке. Обновите страницу.";
      return;
    }
    const data = JSON.stringify({version: 3, payments: next, lists:nextLists, archived:nextArchive, examplesAdded: true});
    localStorage.setItem(key, data);
    saved = data;
  } catch {
    error.textContent = "Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера.";
    return;
  }
  payments = next;
  lists = nextLists;
  archived = nextArchive;
  if (restoring) {
    operations = [];
    setLocked(false);
    resetFilters();
  }
  find("#error").textContent = "";
  dialog.close();
  render();
  return true;
}

function setLocked(locked) {
  find("#manage").disabled = locked;
  for (const control of document.querySelectorAll("#add, #preview, #importBank, #download, #filters input, #filters select, #filters button")) {
    control.disabled = locked;
  }
}

function reportRows() {
  return payments.filter(p => p.status !== "В обработке").map(p => ({
    date: paymentDate(p), company: p.company, category: p.category, amount: p.amount, status: p.status
  }));
}

const previewWindow = find("#previewWindow");
const previewFrame = find("#previewWindow iframe");
find("#preview").onclick = () => {
  previewWindow.showModal();
  previewFrame.src = "Report.html#preview";
};
window.addEventListener("message", event => {
  if (previewWindow.open && event.source === previewFrame.contentWindow && event.data === "preview-ready") {
    event.source.postMessage({rows: reportRows(), month: month.value}, "*");
  }
});
find("#closePreview").onclick = () => previewWindow.close();
previewWindow.onclose = () => previewFrame.removeAttribute("src");

find("#download").onclick = () => {
  find("#notice").textContent = "";
  try {
    if (localStorage.getItem(key) !== saved) throw Error();
    const file = new Blob([JSON.stringify({version: 3, payments, lists, archived})], {type: "application/json"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "Платежи-" + new Date().toLocaleDateString("sv-SE") + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    find("#error").textContent = "";
  } catch {
    find("#error").textContent = "Не удалось создать копию. Обновите страницу и повторите попытку.";
  }
};

const backupFile = find("#backupFile");
find("#restore").onclick = () => backupFile.click();
backupFile.onchange = async () => {
  const file = backupFile.files[0];
  if (!file) return;
  backupFile.value = "";
  find("#notice").textContent = "";
  const before = saved;
  find("#restore").disabled = true;
  try {
    const next = readPayments(await file.text());
    if (saved !== before || dialog.open) throw Error("Завершите правки и выберите файл заново.");
    const question = "Платежей в копии — " + next.payments.length +
      (next.lists !== lists ? ". Справочники и архив также будут заменены" : "") +
      ". Все текущие платежи за все месяцы будут заменены данными из файла. Продолжить?";
    if (confirm(question) && save(next.payments, true, next.lists, next.archived)) {
      find("#notice").textContent = "Восстановлено платежей — " + next.payments.length + ". Показан текущий месяц.";
    }
  } catch (error) {
    find("#error").textContent = error instanceof DOMException ? "Не удалось прочитать файл." : error.message;
  } finally {
    find("#restore").disabled = false;
  }
};

function updateStatus() {
  const plan = fields.status.value === "План";
  const pending = fields.status.value === "В обработке";
  const paid = fields.status.value === "Факт";
  fields.processingMonth.parentElement.hidden = !pending;
  fields.processingMonth.disabled = !pending;
  fields.processingMonth.required = pending;
  fields.amount.required = !pending;
  find("#amountStar").hidden = pending;
  fields.planned.required = plan;
  find("#star").hidden = !plan;
  fields.paid.required = paid;
  fields.paid.disabled = !paid;
  fields.paid.parentElement.hidden = !paid;
}

function openForm(payment, selectedStatus, operation = null) {
  pendingOperation = operation;
  const paying = selectedStatus === "Факт";
  editing = payment;
  form.reset();
  find("#failure").textContent = "";
  find("#title").textContent = paying ? "Отметить оплаченным" : payment ? "Изменить платёж" : "Добавить платёж";
  for (const input of fields) input.setCustomValidity("");
  find("#owners").replaceChildren(...lists.owner.map(value => new Option(value, value)));
  for (const name of ["department", "category"]) {
    const values = lists[name];
    const select = fields[name];
    select.replaceChildren(new Option("Выберите из списка", ""));
    for (const value of values) select.add(new Option(value));
    if (payment && !values.includes(payment[name])) select.add(new Option(payment[name]));
    if (!values.length) select.options[0].text = "Нужен список — " + select.parentElement.firstChild.textContent.replace("*", "");
  }
  if (payment) {
    for (const name of [...textFields, "created", "planned", "paid", "status"]) fields[name].value = payment[name];
    fields.amount.value = payment.amount === null ? "" : money(payment.amount).replace(/\s/g, "");
    fields.frequency.value = payment.frequency ?? "";
  } else {
    fields.created.value = new Date().toLocaleDateString("sv-SE");
  }
  fields.processingMonth.value = payment?.processingMonth || month.value || fields.created.value.slice(0,7);
  if (selectedStatus) fields.status.value = selectedStatus;
  fields.status.disabled = Boolean(operation);
  fields.amount.readOnly = fields.paid.readOnly = Boolean(operation);
  if (operation) {
    find("#title").textContent = "Создать факт из выписки";
    fields.company.value = operation.company;
    fields.purpose.value = operation.purpose;
    fields.details.value = "№ " + operation.number;
    fields.paid.value = operation.paid;
    fields.amount.value = money(operation.amount).replace(/\s/g, "");
  }
  updateStatus();
  dialog.showModal();
  const dateField = paying ? fields.paid : fields.planned;
  (operation ? fields.department : selectedStatus ? dateField : fields.company).focus();
}

fields.status.onchange = updateStatus;
find("#add").onclick = () => openForm(null);
find("#cancel").onclick = () => dialog.close();
form.oninput = event => event.target.setCustomValidity("");
form.onsubmit = event => {
  event.preventDefault();
  const data = {paid: "", ...Object.fromEntries(new FormData(form))};
  data.status = fields.status.value;
  for (const name of textFields) data[name] = data[name].trim();
  if (!data.company) fields.company.setCustomValidity("Введите контрагента.");
  if (!data.owner) fields.owner.setCustomValidity("Введите имя ответственного или выберите его из списка.");
  const match = /^(\d+)(?:[,.](\d{1,2}))?$/.exec(data.amount.trim());
  const unknown = data.status === "В обработке" && !data.amount.trim();
  const cents = match ? Number(match[1] + (match[2] || "").padEnd(2, "0")) : 0;
  data.amount = unknown ? null : cents;
  if (!unknown && (!Number.isSafeInteger(data.amount) || data.amount <= 0)) {
    fields.amount.setCustomValidity("Введите положительную сумму с точностью до копеек.");
  }
  for (const name of ["created", "planned", "paid"]) {
    if (data[name] && !validDate(data[name])) fields[name].setCustomValidity("Проверьте дату.");
  }
  if (!form.reportValidity()) return;
  if (editing?.status === "Факт" && data.status !== "Факт" &&
      !confirm("Изменить статус? Дата оплаты и связь с выпиской будут сняты.")) return;
  data.id = editing?.id ?? crypto.randomUUID();
  if (pendingOperation) {
    if (!available(pendingOperation) || data.amount !== pendingOperation.amount || data.paid !== pendingOperation.paid) {
      find("#failure").textContent = "Проверьте операцию в выписке заново.";
      return;
    }
    data.bankKey = pendingOperation.key;
  }
  if (editing?.bankKey && data.status === "Факт") {
    if (["company", "amount", "paid"].some(name => data[name] !== editing[name])) {
      if (!confirm("Связь с выпиской будет снята. Потребуется повторная сверка. Сохранить изменения?")) return;
    } else {
      data.bankKey = editing.bankKey;
    }
  }
  save(editing ? payments.map(p => p.id === data.id ? data : p) : [...payments, data]);
};

let operations = [];
let bankInfo = "";
let pendingOperation = null;

function bankDate(value) {
  const date = (value || "").split(".").reverse().join("-");
  if (!validDate(date)) throw Error("неверная дата");
  return date;
}

function validLink(payment) {
  if (payment.status !== "Факт" || typeof payment.bankKey !== "string") return false;
  try {
    const parts = JSON.parse(payment.bankKey);
    if (!Array.isArray(parts) || parts.length !== 7 || JSON.stringify(parts) !== payment.bankKey) return false;
    const [kind, number, date, from, to, paid, amount] = parts;
    return [kind, number, date, from, to].every(v => typeof v === "string" && v.trim() === v && v) &&
      validDate(date) && /^\d{20}$/.test(from) && /^\d{20}$/.test(to) &&
      paid === payment.paid && amount === payment.amount;
  } catch {
    return false;
  }
}

function parseBank(bytes) {
  const utf = new TextDecoder().decode(bytes);
  const source = utf.includes("ВерсияФормата=") ? utf : new TextDecoder("windows-1251").decode(bytes);
  const lines = source.trim().split(/\r?\n/);
  if (lines[0] !== "1CClientBankExchange" || lines.at(-1) !== "КонецФайла" || source.includes("�")) {
    throw Error("Нужна полная выписка 1С в формате TXT.");
  }
  const result = new Map();
  let expected = 0n;
  let hasTotal = false;
  let documents = 0;
  let incoming = 0;
  let account;
  let doc;
  let start;
  for (let i = 1; i < lines.length - 1; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (line === "КонецДокумента") {
      if (!doc) throw Error("Лишний конец документа в строке " + (i + 1));
      try {
        const from = doc.ПлательщикСчет;
        const to = doc.ПолучательСчет;
        if (!account || !/^\d{20}$/.test(from) || !/^\d{20}$/.test(to) ||
            (from !== account && to !== account)) throw Error("проверьте счета");
        documents++;
        if (from !== account) incoming++;
        if (from === account && !Object.hasOwn(doc, "ДатаСписано")) throw Error("отсутствует поле даты списания");
        if (from === account && doc.ДатаСписано) {
          const paid = bankDate(doc.ДатаСписано);
          const date = bankDate(doc.Дата);
          const number = doc.Номер;
          const company = doc.Получатель;
          if (!number || !company || !doc.СекцияДокумент) throw Error("нет номера, вида или получателя");
          const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(doc.Сумма);
          const amount = match ? Number(match[1] + (match[2] || "").padEnd(2, "0")) : 0;
          if (!Number.isSafeInteger(amount) || amount <= 0) throw Error("неверная сумма");
          const key = JSON.stringify([doc.СекцияДокумент, number, date, from, to, paid, amount]);
          result.set(key, {key, number, paid, amount, company, purpose: doc.НазначениеПлатежа || ""});
        }
      } catch (error) {
        throw Error("Документ со строки " + start + " — " + error.message);
      }
      doc = null;
      continue;
    }
    if (!doc && ["СекцияРасчСчет", "КонецРасчСчет"].includes(line)) continue;
    const split = line.indexOf("=");
    if (split < 1) throw Error("Не удалось прочитать строку " + (i + 1));
    const name = line.slice(0, split);
    const value = line.slice(split + 1).trim();
    if (name === "СекцияДокумент") {
      if (doc) throw Error("Нет конца документа со строки " + start);
      doc = Object.create(null);
      start = i + 1;
    }
    if (doc) {
      if (name in doc) throw Error("Повтор поля в строке " + (i + 1));
      doc[name] = value;
    } else if (name === "ВсегоСписано") {
      const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(value);
      if (!match) throw Error("Неверный итог банка в строке " + (i + 1));
      expected += BigInt(match[1] + (match[2] || "").padEnd(2, "0"));
      hasTotal = true;
    } else if (name === "РасчСчет") {
      if (!/^\d{20}$/.test(value) || (account && account !== value)) throw Error("Выберите выписку по одному счёту.");
      account = value;
    }
  }
  if (doc || !account) throw Error("Проверьте структуру выписки и номер счёта.");
  const entries = [...result.values()];
  const actual = entries.reduce((sum, op) => sum + BigInt(op.amount), 0n);
  const counts = "Документов — " + documents + ". Списаний — " + entries.length +
    ". Поступлений — " + incoming + ". Прочих и повторов — " + (documents - incoming - entries.length) + ". ";
  if (hasTotal && expected !== actual) {
    throw Error(counts + "Банк указал " + money(expected) + " ₽, найдено " + money(actual) + " ₽. Сверка остановлена.");
  }
  bankInfo = counts + "Сумма — " + money(actual) + " ₽. " +
    (hasTotal ? "Итог совпадает с банком." : "В файле нет итога банка. Проверьте сумму вручную.");
  return entries;
}

function available(op) {
  return operations.includes(op) && !payments.some(p => p.bankKey === op.key);
}

function eligible(p, op) {
  return !p.bankKey && p.amount === op.amount && (p.status === "План" || p.paid === op.paid);
}

function connect(op, payment) {
  if (!available(op) || !payments.includes(payment) || !eligible(payment, op)) {
    find("#error").textContent = "Операция или платёж уже изменены. Повторите сверку.";
    return;
  }
  const action = payment.status === "План" ? "Отметить план оплаченным" : "Связать существующий факт";
  if (!confirm(action + " — " + payment.company + ", " + money(op.amount) + " ₽?\n" +
      "Выписка — " + op.company + ", " + displayDate(op.paid) + ", № " + op.number)) return;
  const updated = {...payment, status: "Факт", paid: op.paid, bankKey: op.key};
  save(payments.map(p => p === payment ? updated : p));
}

function renderBank() {
  const container = find("#operations");
  container.replaceChildren();
  find("#bank").hidden = !operations.length;
  const remaining = operations.filter(available).length;
  find("#bankSummary").textContent = bankInfo + " Осталось сверить — " + remaining;
  for (const op of operations) {
    const item = document.createElement("article");
    container.append(item);
    const title = document.createElement("strong");
    title.textContent = [displayDate(op.paid), op.company, money(op.amount) + " ₽", "№ " + op.number].join(" · ");
    const purpose = document.createElement("p");
    purpose.textContent = op.purpose;
    item.append(title, purpose);
    const linked = payments.find(p => p.bankKey === op.key);
    if (linked) {
      const label = document.createElement("strong");
      label.className = "linked";
      label.textContent = "Обработано · " + linked.company;
      item.append(label);
      continue;
    }
    const choices = document.createElement("div");
    function button(parent, label, style, handler) {
      const control = document.createElement("button");
      control.textContent = label;
      control.className = style;
      control.onclick = handler;
      parent.append(control);
    }
    for (const status of ["План", "Факт"]) {
      const matches = payments.filter(p => p.status === status && eligible(p, op));
      const label = status === "План" ? "Выбрать план" : "Выбрать существующий факт";
      button(item, label + " (" + matches.length + ")", status === "План" ? "choosePlan" : "chooseFact", () => {
        choices.replaceChildren();
        if (!matches.length) choices.textContent = status === "План" ? "Нет планов с такой суммой." :
          "Нет свободных фактов с этой датой и суммой. Проверьте данные платежа.";
        for (const p of matches) {
          const description = [displayDate(paymentDate(p)), p.company, money(p.amount) + " ₽", p.purpose, p.details, p.comment];
          button(choices, description.filter(Boolean).join(" · "), "candidate", () => connect(op, p));
        }
      });
    }
    button(item, "Создать факт", "createFact", () => openForm(null, "Факт", op));
    item.append(choices);
  }
}

const bankFile = find("#bankFile");
find("#importBank").onclick = () => bankFile.click();
find("#closeBank").onclick = () => {
  operations = [];
  renderBank();
};
bankFile.onchange = async () => {
  const file = bankFile.files[0];
  if (!file) return;
  bankFile.value = "";
  find("#importBank").disabled = true;
  find("#error").textContent = "";
  find("#notice").textContent = "";
  operations = [];
  renderBank();
  try {
    operations = parseBank(await file.arrayBuffer());
    if (!operations.length) find("#notice").textContent = bankInfo;
    renderBank();
  } catch (error) {
    find("#error").textContent = error instanceof DOMException ? "Не удалось открыть выписку." : error.message;
  } finally {
    find("#importBank").disabled = false;
  }
};

resetFilters();
find("#filters").oninput = renderTable;
find("#reset").onclick = () => {
  resetFilters();
  renderTable();
};

(async function loadTrainingCalendar() {
  try {
    saved = localStorage.getItem(key);
    if (saved !== null) {
      ({payments, lists, archived} = readPayments(saved));
      if (lists.owner.length === 9 && crypto.subtle) {
        const roster = new TextEncoder().encode(JSON.stringify(lists.owner));
        const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", roster));
        const checksum = Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("");
        // Совпадение со старым справочником целиком сохраняет списки, изменённые пользователем.
        if (checksum === "15bf53c12030ed2d2f971c6cda80c623b3f464dff0915f8f2924532e44caa057") {
          render();
          save(payments, false, {...lists, owner: trainingOwners});
          return;
        }
      }
    }
    if (JSON.parse(saved)?.examplesAdded === true) {
      render();
    } else {
      const created = new Date().toLocaleDateString("sv-SE");
      const common = {
        created, details: "", comment: "Вымышленный учебный платёж",
        department: "Учебный отдел", category: "Учебные расходы", owner: "Учебный сотрудник",
        planned: "", paid: ""
      };
      const examples = [
        {...common, id: "training-plan", company: "ООО «Бумажная комета»", purpose: "Канцтовары",
          status: "План", amount: 1250000, planned: month.value + "-25"},
        {...common, id: "training-paid", company: "ООО «Облачный ключ»", purpose: "Подписка на сервис",
          status: "Факт", amount: 480000, paid: created},
        {...common, id: "training-pending", company: "ООО «Мятный маяк»", purpose: "Доставка оборудования",
          status: "В обработке", amount: 790000, processingMonth: month.value}
      ];
      render();
      save([...payments, ...examples.filter(example => !payments.some(payment => payment.id === example.id))]);
    }
  } catch {
    find("#error").textContent = "Не удалось прочитать платежи. Запись заблокирована до восстановления данных из копии.";
    setLocked(true);
    find("#empty").hidden = true;
  }
})();
