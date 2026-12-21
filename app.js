alert("نسخه جدید app.js بارگذاری شد");
alert("فایل app.js اجرا شد");
"use strict";


const APP_VERSION = "1.0.0";

function showAppVersion() {
  const versionElement = document.getElementById("app-version");
  const statusElement = document.getElementById("app-status");

  if (versionElement) {
    versionElement.textContent = APP_VERSION;
  }

  if (statusElement) {
    statusElement.textContent = "به‌روز";
    statusElement.style.color = "#16803c";
  }
}


// ==========================================
// 1. دسترسی به عناصر HTML
// ==========================================

const $ = (id) => document.getElementById(id);

const dashboardView = $("dashboard-view");
const customerForm = $("customer-form");
const customerList = $("customer-list");
// عناصر بخش فاکتورها
const invoiceForm = $("invoice-form");
const invoiceCustomer = $("invoice-customer");
const invoiceDate = $("invoice-date");
const invoiceItems = $("invoice-items");
const addInvoiceItemButton = $("add-invoice-item");
const invoiceDiscount = $("invoice-discount");
const invoiceSubtotal = $("invoice-subtotal");
const invoiceDiscountPercent = $("invoice-discount-percent");
const invoiceFinalTotal = $("invoice-final-total");

let invoiceItemCounter = 0;
let editingInvoiceId = null;
let activeCustomerId = null;
// متغیرهای مدیریت پیش‌فاکتور
let preinvoiceItemCounter = 0;
let editingPreinvoiceId = null;
const preinvoiceCustomer = $("preinvoice-customer");
const preinvoiceDate = $("preinvoice-date");
const preinvoiceDiscount = $("preinvoice-discount");

const preinvoiceSubtotal = $("preinvoice-subtotal");
const preinvoiceDiscountPercent = $("preinvoice-discount-percent");
const preinvoiceFinalTotal = $("preinvoice-final-total");

const preinvoiceItems = $("preinvoice-items");
const preinvoiceForm = $("preinvoice-form");
const customerSearch = $("customer-search");

const customerId = $("customer-id");
const customerName = $("customer-name");
const customerPhone = $("customer-phone");
const customerPhone2 = $("customer-phone2");
const customerAddress = $("customer-address");
const customerNotes = $("customer-notes");

const saveButton = $("save-customer");
const cancelEditButton = $("cancel-edit");
const formTitle = $("customer-form-title");

const expenseForm = $("expense-form");
const expenseList = $("expense-list");

const expenseTitle = $("expense-title");
const expenseScope = $("expense-scope");
const expenseCategory = $("expense-category");
const expenseAmount = $("expense-amount");
const expenseDate = $("expense-date");
const expenseNotes = $("expense-notes");

let customers = [];

// ==========================================
// 2. ابزارهای عمومی
// ==========================================

function on(id, event, callback) {
  const element = $(id);

  if (element) {
    element.addEventListener(event, callback);
  } else {
    console.warn("عنصر HTML پیدا نشد:", id);
  }
}

function showMessage(message) {
  alert(message);
}

function formatAmount(amount) {
  return Number(amount || 0).toLocaleString("fa-IR") + " تومان";
}

function formatPersianDate(dateString) {
  if (!dateString) return "-";

  const parts = dateString.split("-");

  if (parts.length !== 3) return dateString;

  const date = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2]),
    12
  );

  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

// ==========================================
// سیستم افزودن خدمات به فاکتور
// ==========================================

// ساخت یک ورودی
function createInvoiceInput(labelText, type, placeholder) {
  const wrapper = document.createElement("div");
  wrapper.style.cssText = "flex:1;min-width:110px;";

  const label = document.createElement("label");
  label.textContent = labelText;
  label.style.display = "block";

  const input = document.createElement("input");
  input.type = type;
  input.placeholder = placeholder || "";
  input.style.width = "100%";
  input.style.boxSizing = "border-box";

  if (type === "number") {
    input.min = "0";
    input.step = "any";
  }

  wrapper.append(label, input);

  return { wrapper, input };
}

// افزودن یک خدمت به فاکتور
function addInvoiceItem() {
  if (!invoiceItems) return;
if (!invoiceItems.querySelector(".invoice-item-card")) {
  invoiceItems.replaceChildren();
}

  invoiceItemCounter++;

  const card = document.createElement("div");
  card.className = "invoice-item-card";
  card.dataset.itemId = invoiceItemCounter;

  card.style.cssText =
    "background:#fafbfc;border:1px solid #e8ebf0;" +
    "border-radius:12px;padding:14px;margin-bottom:12px;";

  const heading = document.createElement("div");
  heading.style.cssText =
    "display:flex;justify-content:space-between;" +
    "align-items:center;margin-bottom:12px;";

  const title = document.createElement("strong");
  title.textContent = "خدمت شماره " + invoiceItemCounter;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "حذف";
  removeButton.style.cssText =
    "background:#fbe9e9;color:#b42318;border:0;" +
    "border-radius:8px;padding:7px 12px;";

  removeButton.addEventListener("click", () => {
    card.remove();
    calculateInvoiceTotal();
  });

  heading.append(title, removeButton);

  const nameField = createInvoiceInput(
    "نام خدمت",
    "text",
    "مثلاً نصب ماربل‌شیت"
  );

  nameField.input.className = "invoice-item-name";

  const unitWrapper = document.createElement("div");
  unitWrapper.style.cssText = "flex:1;min-width:110px;";

  const unitLabel = document.createElement("label");
  unitLabel.textContent = "واحد محاسبه";

  const unitSelect = document.createElement("select");
  unitSelect.className = "invoice-item-unit";
  unitSelect.style.width = "100%";

  [
    ["meter", "متر"],
    ["roll", "رول"],
    ["count", "تعداد"],
    ["agreed", "توافقی"]
  ].forEach(([value, text]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    unitSelect.appendChild(option);
  });

  unitWrapper.append(unitLabel, unitSelect);

  const quantityField = createInvoiceInput(
    "مقدار",
    "number",
    "مثلاً ۲۰"
  );

  quantityField.input.className = "invoice-item-quantity";
  quantityField.input.value = "1";

  const priceField = createInvoiceInput(
    "قیمت هر واحد (تومان)",
    "number",
    "مثلاً ۵۰۰۰۰۰"
  );

  priceField.input.className = "invoice-item-price";

  const agreedField = createInvoiceInput(
    "مبلغ توافقی (تومان)",
    "number",
    "مبلغ کل خدمت"
  );

  agreedField.input.className = "invoice-item-agreed";
  agreedField.wrapper.hidden = true;

  const total = document.createElement("div");
  total.style.cssText =
    "margin-top:12px;padding-top:10px;" +
    "border-top:1px solid #e8ebf0;font-weight:bold;";

  const totalLabel = document.createElement("span");
  totalLabel.textContent = "مبلغ خدمت: ";

  const totalValue = document.createElement("strong");
  totalValue.className = "invoice-item-total";
  totalValue.textContent = formatAmount(0);

  total.append(totalLabel, totalValue);

  const fields = document.createElement("div");
  fields.style.cssText =
    "display:flex;flex-wrap:wrap;gap:10px;";

  fields.append(
    nameField.wrapper,
    unitWrapper,
    quantityField.wrapper,
    priceField.wrapper,
    agreedField.wrapper
  );

  card.append(heading, fields, total);
  invoiceItems.appendChild(card);

  // تغییر حالت بین واحدها
  unitSelect.addEventListener("change", () => {
    const isAgreed = unitSelect.value === "agreed";

    quantityField.wrapper.hidden = isAgreed;
    priceField.wrapper.hidden = isAgreed;
    agreedField.wrapper.hidden = !isAgreed;

    calculateInvoiceTotal();
  });

  [
    quantityField.input,
    priceField.input,
    agreedField.input
  ].forEach(input => {
    input.addEventListener("input", calculateInvoiceTotal);
  });

  calculateInvoiceTotal();
}
function addPreinvoiceItem() {
  if (!preinvoiceItems) return;

  if (!preinvoiceItems.querySelector(".preinvoice-item-card")) {
    preinvoiceItems.replaceChildren();
  }

  preinvoiceItemCounter++;

  const card = document.createElement("div");
  card.className = "preinvoice-item-card";
  card.style.cssText =
    "background:#fafbfc;border:1px solid #e8ebf0;" +
    "border-radius:12px;padding:14px;margin-bottom:12px;";

  const heading = document.createElement("div");
  heading.style.cssText =
    "display:flex;justify-content:space-between;" +
    "align-items:center;margin-bottom:12px;";

  const title = document.createElement("strong");
  title.textContent = "خدمت شماره " + preinvoiceItemCounter;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.textContent = "حذف";
  removeButton.style.cssText =
    "background:#fbe9e9;color:#b42318;border:0;" +
    "border-radius:8px;padding:7px 12px;";

  removeButton.addEventListener("click", () => {
    card.remove();
    calculatePreinvoiceTotal();
  });

  heading.append(title, removeButton);

  const nameField = createInvoiceInput(
    "نام خدمت",
    "text",
    "مثلاً نصب ماربل‌شیت"
  );

  nameField.input.className = "preinvoice-item-name";

  const unitWrapper = document.createElement("div");
  unitWrapper.style.cssText = "flex:1;min-width:110px;";

  const unitLabel = document.createElement("label");
  unitLabel.textContent = "واحد محاسبه";

  const unitSelect = document.createElement("select");
  unitSelect.className = "preinvoice-item-unit";
  unitSelect.style.width = "100%";

  [
    ["meter", "متر"],
    ["roll", "رول"],
    ["count", "تعداد"],
    ["agreed", "توافقی"]
  ].forEach(([value, text]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    unitSelect.appendChild(option);
  });

  unitWrapper.append(unitLabel, unitSelect);

  const quantityField = createInvoiceInput(
    "مقدار",
    "number",
    "مثلاً ۲۰"
  );

  quantityField.input.className = "preinvoice-item-quantity";
  quantityField.input.value = "1";

  const priceField = createInvoiceInput(
    "قیمت هر واحد (تومان)",
    "number",
    "مثلاً ۵۰۰۰۰۰"
  );

  priceField.input.className = "preinvoice-item-price";

  const agreedField = createInvoiceInput(
    "مبلغ توافقی (تومان)",
    "number",
    "مبلغ کل خدمت"
  );

  agreedField.input.className = "preinvoice-item-agreed";
  agreedField.wrapper.hidden = true;

  const total = document.createElement("div");
  total.style.cssText =
    "margin-top:12px;padding-top:10px;" +
    "border-top:1px solid #e8ebf0;font-weight:bold;";

  const totalLabel = document.createElement("span");
  totalLabel.textContent = "مبلغ خدمت: ";

  const totalValue = document.createElement("strong");
  totalValue.className = "preinvoice-item-total";
  totalValue.textContent = formatAmount(0);

  total.append(totalLabel, totalValue);

  const fields = document.createElement("div");
  fields.style.cssText =
    "display:flex;flex-wrap:wrap;gap:10px;";

  fields.append(
    nameField.wrapper,
    unitWrapper,
    quantityField.wrapper,
    priceField.wrapper,
    agreedField.wrapper
  );

  card.append(heading, fields, total);
  preinvoiceItems.appendChild(card);

  unitSelect.addEventListener("change", () => {
    const isAgreed = unitSelect.value === "agreed";

    quantityField.wrapper.hidden = isAgreed;
    priceField.wrapper.hidden = isAgreed;
    agreedField.wrapper.hidden = !isAgreed;

    calculatePreinvoiceTotal();
  });

  [
    quantityField.input,
    priceField.input,
    agreedField.input
  ].forEach(input => {
    input.addEventListener("input", calculatePreinvoiceTotal);
  });

  calculatePreinvoiceTotal();
}

// محاسبه مبلغ هر خدمت و مبلغ کل فاکتور
function calculateInvoiceTotal() {
  if (!invoiceItems) return;

  let subtotal = 0;

  const cards = invoiceItems.querySelectorAll(".invoice-item-card");

  cards.forEach(card => {
    const unit = card.querySelector(".invoice-item-unit").value;

    const quantity = Number(
      card.querySelector(".invoice-item-quantity").value
    ) || 0;

    const price = Number(
      card.querySelector(".invoice-item-price").value
    ) || 0;

    const agreedAmount = Number(
      card.querySelector(".invoice-item-agreed").value
    ) || 0;

    let itemTotal = 0;

    if (unit === "agreed") {
      itemTotal = agreedAmount;
    } else {
      itemTotal = quantity * price;
    }

    itemTotal = Math.max(0, itemTotal);

    card.querySelector(".invoice-item-total").textContent =
      formatAmount(itemTotal);

    subtotal += itemTotal;
  });

  const discount = Math.max(0, Number(invoiceDiscount?.value) || 0);
  const validDiscount = Math.min(discount, subtotal);

  const finalTotal = subtotal - validDiscount;

  const discountPercent = subtotal > 0
    ? (validDiscount / subtotal) * 100
    : 0;

  if (invoiceSubtotal) {
    invoiceSubtotal.textContent = formatAmount(subtotal);
  }

  if (invoiceDiscountPercent) {
    invoiceDiscountPercent.textContent =
      discountPercent.toLocaleString("fa-IR", {
        maximumFractionDigits: 2
      }) + "٪";
  }

  if (invoiceFinalTotal) {
    invoiceFinalTotal.textContent = formatAmount(finalTotal);
  }
}


function calculatePreinvoiceTotal() {
  if (!preinvoiceItems) return;

  let subtotal = 0;

  const cards = preinvoiceItems.querySelectorAll(
    ".preinvoice-item-card"
  );

  cards.forEach(card => {
    const unit = card.querySelector(
      ".preinvoice-item-unit"
    ).value;

    const quantity = Number(
      card.querySelector(".preinvoice-item-quantity").value
    ) || 0;

    const price = Number(
      card.querySelector(".preinvoice-item-price").value
    ) || 0;

    const agreedAmount = Number(
      card.querySelector(".preinvoice-item-agreed").value
    ) || 0;

    let itemTotal = 0;

    if (unit === "agreed") {
      itemTotal = agreedAmount;
    } else {
      itemTotal = quantity * price;
    }

    itemTotal = Math.max(0, itemTotal);

    card.querySelector(".preinvoice-item-total").textContent =
      formatAmount(itemTotal);

    subtotal += itemTotal;
  });

  const discount = Math.max(
    0,
    Math.floor(Number(preinvoiceDiscount?.value) || 0)
  );

  const validDiscount = Math.min(discount, subtotal);
  const finalTotal = subtotal - validDiscount;

  const discountPercent = subtotal > 0
    ? (validDiscount / subtotal) * 100
    : 0;

  if (preinvoiceSubtotal) {
    preinvoiceSubtotal.textContent = formatAmount(subtotal);
  }

  if (preinvoiceDiscountPercent) {
    preinvoiceDiscountPercent.textContent =
      discountPercent.toLocaleString("fa-IR", {
        maximumFractionDigits: 2
      }) + "٪";
  }

  if (preinvoiceFinalTotal) {
    preinvoiceFinalTotal.textContent = formatAmount(finalTotal);
  }
}


// دکمه افزودن خدمت
on("add-invoice-item", "click", addInvoiceItem);

on("add-preinvoice-item", "click", addPreinvoiceItem);

on("cancel-preinvoice-edit", "click", cancelPreinvoiceEdit);

on("preinvoice-discount", "input", calculatePreinvoiceTotal);

// محاسبه مجدد هنگام تغییر تخفیف
on("invoice-discount", "input", calculateInvoiceTotal);


// ==========================================
// ثبت و نمایش فاکتورها
// ==========================================

// نمایش فهرست فاکتورهای ثبت‌شده

// ==========================================
// آماده‌سازی اطلاعات فاکتور برای چاپ
// ==========================================

async function printInvoice(invoiceId, printWindow) {
  try {
    const invoice = await getRecord(
      "invoices",
      Number(invoiceId)
    );

    if (!invoice || invoice.type !== "invoice") {
      showMessage("فاکتور موردنظر پیدا نشد.");
      return;
    }

    // دریافت تنظیمات فروشگاه
    const stamp = await getRecord("settings", "stampImage");
    const signature = await getRecord("settings", "signatureImage");
    const address = await getRecord("settings", "storeAddress");
    const phone = await getRecord("settings", "storePhone");

    const printData = {
  invoice: invoice,
  stamp: stamp?.value || "",
  signature: signature?.value || "",
  address: address?.value || "",
  phone: phone?.value || ""
      
    };

    console.log("اطلاعات کامل چاپ:", printData);

// آزمایش باز شدن پنجره چاپ

const unitNames = {
  meter: "متر",
  roll: "رول",
  count: "تعداد",
  agreed: "توافقی"
};

const itemsHtml = (invoice.items || []).map((item, index) => `
  <tr>
    <td>${index + 1}</td>
    <td>${item.name || "-"}</td>
    <td>${unitNames[item.unit] || item.unit || "-"}</td>
    <td>${item.unit === "agreed" ? "-" : item.quantity}</td>
    <td>${formatAmount(
      item.unit === "agreed" ? item.agreedAmount : item.unitPrice
    )}</td>
    <td>${formatAmount(item.total)}</td>
  </tr>
`).join("");

printWindow.document.write(`
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>فاکتور دکوریتو</title>

<style>
  * {
  ;;
    font-size: 15px;  box-sizing: border-box;
  }

  body {
    font-family: Tahoma, sans-serif;
    direction: rtl;
    max-width: 900px;
    margin: 0 auto;
    padding: 30px;
    color: #222;
    font-size: 14px;
    line-height: 2;
  }

  .header {
  width: 100%;
  margin-bottom: 25px;
  padding-bottom: 18px;
  border-bottom: 2px solid #222;
}

.invoice-header-top {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  width: 100%;
}

.brand-info {
  text-align: right;
}

.brand-info h1 {
  font-size: 32px;
  font-weight: bold;
  margin: 0;
  letter-spacing: 1px;
}

.brand-info p {
  font-size: 11px;
  margin: 5px 0 0;
  color: #555;
}

.invoice-heading {
  text-align: left;
  font-size: 12px;
  line-height: 2.2;
}

.invoice-heading h2 {
  font-size: 17px;
  margin: 0 0 8px;
  font-weight: bold;
}

.invoice-heading div {
  margin-top: 3px;
}

.store-header-info {
  margin-top: 15px;
  padding: 8px 12px;
  border-top: 1px solid #aaa;
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: right;
  font-size: 11px;
  line-height: 1.8;
}

  .info {
    margin: 25px 0;
    line-height: 2.5
    background: #f7f7f7;
    padding: 15px;
    border-radius: 8px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 25px;
  }

  th, td {
    border: 1px solid #aaa;
    padding: 12px 7px;
    text-align: center;
    font-size: 13px;
  }

  th {
    background: #eee;
    font-weight: bold;
  }

  .total {
    margin-top: 30px;
    padding: 15px;
    border: 1px solid #ccc;
    line-height: 2.8;
    font-weight: bold
  }

  .description {
    margin-top: 25px;
    padding: 15px;
    border: 1px solid #ddd;
  }

  @page {
    size: A4;
    margin: 15mm;
  }

  @media print {
    body {
      max-width: none;
      padding: 0;
      font-size: 12px;
    }

    button {
      display: none !important;
    }


* {
  box-sizing: border-box;
}

body {
  font-family: Tahoma, sans-serif;
  direction: rtl;
  max-width: 900px;
  margin: 0 auto;
  padding: 35px;
  color: #111;
  background: #fff;
  font-size: 13px;
  line-height: 2;
}

.header {
  text-align: center;
  padding: 0 0 18px;
  margin-bottom: 25px;
  border-bottom: 2px solid #111;
}

.header h1 {
  font-size: 30px;
  font-weight: bold;
  margin: 0;
  letter-spacing: 1px;
}

.header h2 {
  font-size: 15px;
  font-weight: normal;
  margin: 5px 0 0;
}

.store-header-info {
  width: 100%;
  margin-top: 15px;
  padding: 10px 15px;
  border: 1px solid #888;
  border-radius: 8px;
  background: #f8f8f8;
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: right;
  font-size: 12px;
  line-height: 2;
}

.store-header-info div {
  padding: 2px 0;
}

.info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 25px;
  margin: 20px 0;
  padding: 15px 18px;
  border: 1px solid #999;
  border-radius: 5px;
  line-height: 2.2;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 25px;
}

th,
td {
  border: 1px solid #888;
  padding: 10px 7px;
  text-align: center;
  font-size: 12px;
}

th {
  background: #eee;
  color: #111;
  font-weight: bold;
}

.total {
  margin-top: 22px;
  padding: 15px 18px;
  border: 1px solid #888;
  border-radius: 5px;
  line-height: 2.5;
  font-size: 13px;
}

.total br:last-child {
  display: none;
}

.description {
  margin-top: 20px;
  padding: 12px 15px;
  border: 1px solid #aaa;
  border-radius: 5px;
}

.print-controls {
  margin-top: 25px;
  padding: 15px;
  border: 1px solid #ccc;
  background: #f7f7f7;
}

.print-controls label {
  display: block;
  margin: 10px 0;
}


.print-extra {
  margin-top: 20px;
  padding: 10px;
  line-height: 2;
}



#print-signatures-row {
  width: 100%;
  margin: 25px auto;
  padding: 15px;
  border: 1px solid #888;
  border-radius: 10px;
  page-break-inside: avoid;
  break-inside: avoid;
}

#print-signatures-row:not([hidden]) {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 35px;
}

#print-signatures-row #print-stamp,
#print-signatures-row #print-signature {
  display: flex;
  flex: 0 0 150px;
  width: 150px;
  height: 120px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

#print-signatures-row #print-stamp img,
#print-signatures-row #print-signature img {
  display: block !important;
  width: 120px !important;
  height: 90px !important;
  max-width: 120px !important;
  max-height: 90px !important;
  object-fit: contain !important;
  margin: 5px auto !important;
}

<style>
* {
  box-sizing: border-box;
}

body {
  font-family: Tahoma, sans-serif;
  direction: rtl;
  max-width: 900px;
  margin: 0 auto;
  padding: 30px;
  color: #222;
  font-size: 13px;
  line-height: 2;
}

.header {
  text-align: center;
  border-bottom: 2px solid #222;
  padding-bottom: 20px;
  margin-bottom: 25px;
}

.header h1 {
  font-size: 28px;
  margin: 0;
}

.header h2 {
  font-size: 17px;
  font-weight: normal;
  margin-top: 8px;
}

.store-header-info {
  width: 100%;
  margin-top: 15px;
  padding: 10px 15px;
  border: 1px solid #888;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: right;
  font-size: 12px;
  line-height: 2;
}

.info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 25px;
  margin: 20px 0;
  padding: 15px;
  border: 1px solid #999;
  border-radius: 5px;
}

.customer-info-title {
  grid-column: 1 / -1;
  font-size: 13px;
  font-weight: bold;
  padding-bottom: 8px;
  border-bottom: 1px solid #bbb;
  margin-bottom: 3px;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
  border: 1px solid #777;
}

th, td {
  border: 1px solid #aaa;
  padding: 12px 8px;
  text-align: center;
  font-size: 12px;
  line-height: 1.8;
}

td:nth-child(2) {
  text-align: right;
  padding-right: 12px;
}

th {
  background: #e8e8e8;
  font-weight: bold;
  color: #222;
}

th {
  background: #eee;
  font-weight: bold;
}

.total {
  margin-top: 20px;
  padding: 15px 18px;
  border: 1px solid #777;
  border-radius: 5px;
  background: #f5f5f5;
  font-weight: bold;
  line-height: 2.2;
}

.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 0;
  font-size: 12px;
}

.final-total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  padding: 12px 0 0;
  border-top: 2px solid #333;
  font-size: 16px;
  font-weight: bold;
}

.total strong {
  font-size: 15px;
}

.total br:last-of-type {
  display: none;
}

.description {
  margin-top: 20px;
  padding: 12px 15px;
  border: 1px solid #999;
  border-radius: 5px;
  font-size: 12px;
  line-height: 2;
  background: #fafafa;
}

.description strong {
  display: block;
  margin-bottom: 5px;
  font-size: 13px;
}

.print-controls {
  margin-top: 25px;
  padding: 15px;
  border: 1px solid #ccc;
  background: #f7f7f7;
}

.print-controls label {
  display: block;
  margin: 10px 0;
}

.print-extra {
  margin-top: 20px;
  padding: 10px;
}

#print-signatures-row {
  width: 100%;
  margin: 25px auto;
  padding: 15px;
  border: 1px solid #888;
  border-radius: 10px;
  page-break-inside: avoid;
  break-inside: avoid;
}

#print-signatures-row:not([hidden]) {
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 35px;
}

#print-signatures-row #print-stamp,
#print-signatures-row #print-signature {
  display: flex;
  flex: 0 0 150px;
  width: 150px;
  height: 120px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

#print-signatures-row #print-stamp img,
#print-signatures-row #print-signature img {
  display: block !important;
  width: 80px !important;
  height: 60px !important;
  max-width: 80px !important;
  max-height: 60px !important;
  object-fit: contain !important;
  margin: 5px auto !important;
}

[hidden] {
  display: none !important;
}

@page {
  size: A4;
  margin: 15mm;
}

@media print {
  body {
    max-width: none;
    padding: 0;
    font-size: 12px;
    color: #000;
  }

  button,
  .print-controls {
    display: none !important;
  }

  th {
    background: #eee !important;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  .info,
  .total,
  .description {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  .header,
  .info,
  table,
  .total,
  .description,
  #print-signatures-row {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  #print-signatures-row {
    display: flex !important;
  }

  #print-stamp[hidden],
  #print-signature[hidden] {
    display: none !important;
  }
}

#print-signatures-row {
  display: flex !important;
  flex-direction: row !important;
  justify-content: center !important;
  align-items: center !important;
  width: 100% !important;
  min-height: 120px !important;
}

#print-stamp[hidden],
#print-signature[hidden] {
  display: none !important;
}

@media print {
  #print-signatures-row {
    display: flex !important;
  }
}

</style>
</head>

<body>

  
<div class="header">

  <div class="invoice-header-top">

    <div class="brand-info">
      <h1>دکوریتو</h1>
      <p>خدمات طراحی و اجرای دکوراسیون داخلی</p>
    </div>

    <div class="invoice-heading">
      <h2>فاکتور فروش خدمات</h2>

      <div>
        <strong>شماره فاکتور:</strong>
        ${invoice.invoiceNumber || invoice.id}
      </div>

      <div>
        <strong>تاریخ صدور:</strong>
        ${formatPersianDate(invoice.date)}
      </div>
    </div>

  </div>

  <div id="print-address" hidden class="store-header-info">
    <div>
      <strong>آدرس:</strong>
      ${printData.address || "ثبت نشده"}
    </div>

    <div>
      <strong>تلفن:</strong>
      ${printData.phone || "ثبت نشده"}
    </div>
  </div>

</div>


  <div class="info">
  <div class="customer-info-title">مشخصات مشتری</div>

  <div>
    <strong>نام مشتری:</strong>
    ${invoice.customerSnapshot?.name || "نامشخص"}
  </div>

  <div>
    <strong>شماره تماس:</strong>
    ${invoice.customerSnapshot?.phone || "ثبت نشده"}
  </div>
</div>

  <table>
    <thead>
      <tr>
        <th>ردیف</th>
        <th>شرح خدمات</th>
        <th>واحد</th>
        <th>مقدار</th>
        <th>قیمت واحد</th>
        <th>مبلغ کل</th>
      </tr>
    </thead>

    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="total">
  <div class="total-row">
    <span>جمع کل:</span>
    <span>${formatAmount(invoice.subtotal)} تومان</span>
  </div>

  <div class="total-row">
    <span>تخفیف:</span>
    <span>${formatAmount(invoice.discount)} تومان</span>
  </div>

  <div class="final-total-row">
    <span>مبلغ نهایی قابل پرداخت:</span>
    <span>${formatAmount(invoice.finalTotal)} تومان</span>
  </div>
</div>

  ${invoice.description ? `
    <div class="description">
      <strong>توضیحات:</strong>
      ${invoice.description}
    </div>
  ` : ""}

  
  <div class="print-controls">
  <h3>تنظیمات چاپ</h3>

  <label>
    <input
      type="checkbox"
      onchange="
        document.getElementById('print-address').hidden = !this.checked
      "
    >
    نمایش آدرس و شماره تماس فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.stamp ? "" : "disabled"}
      onchange="
        document.getElementById('print-stamp').hidden = !this.checked;
        document.getElementById('print-signatures-row').hidden =
          document.getElementById('print-stamp').hidden &&
          document.getElementById('print-signature').hidden;
      "
    >
    نمایش مهر فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.signature ? "" : "disabled"}
      onchange="
        document.getElementById('print-signature').hidden = !this.checked;
      "
    >
    نمایش امضا
  </label>
</div>
</div>

<div

<div
  id="print-signatures-row"
  class="print-extra"
  
  style="
    display:flex;
    flex-direction:row !important;
    flex-wrap:nowrap !important;
    justify-content:center !important;
    align-items:center !important;
    direction:ltr !important;
    width:100% !important;
    gap:50px !important;
    margin:30px auto !important;
    padding:20px !important;
    border:1px solid #888;
    border-radius:10px;
  "
>

  <div
    id="print-stamp"
    hidden
    style="
      display:flex;
      flex-direction:column !important;
      align-items:center !important;
      justify-content:center !important;
      width:150px !important;
      flex:0 0 150px !important;
      text-align:center !important;
    "

<div class="print-controls">
  <h3>تنظیمات چاپ</h3>

  <label>
    <input
      type="checkbox"
      onchange="
        document.getElementById('print-address').hidden = !this.checked
      "
    >
    نمایش آدرس و شماره تماس فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.stamp ? "" : "disabled"}
      onchange="
        document.getElementById('print-stamp').hidden = !this.checked;
      "
    >
    نمایش مهر فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.signature ? "" : "disabled"}
      onchange="
        document.getElementById('print-signature').hidden = !this.checked;
      "
    >
    نمایش امضا
  </label>
</div>

<div
  id="print-signatures-row"
  class="print-extra"
  style="
    display:flex;
    flex-direction:row !important;
    flex-wrap:nowrap !important;
    justify-content:center !important;
    align-items:center !important;
    direction:ltr !important;
    width:100% !important;
    gap:50px !important;
    margin:30px auto !important;

<div class="print-controls">
  <h3>تنظیمات چاپ</h3>

  <label>
    <input
      type="checkbox"
      onchange="
        document.getElementById('print-address').hidden = !this.checked
      "
    >
    نمایش آدرس و شماره تماس فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.stamp ? "" : "disabled"}
      onchange="
        document.getElementById('print-stamp').hidden = !this.checked;
      "
    >
    نمایش مهر فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.signature ? "" : "disabled"}
      onchange="
        document.getElementById('print-signature').hidden = !this.checked;
      "
    >
    نمایش امضا
  </label>
</div>

<div
  id="print-signatures-row"
  class="print-extra"
  style="
    display:flex;
    flex-direction:row !important;
    flex-wrap:nowrap !important;
    justify-content:center !important;
    align-items:center !important;
    direction:ltr !important;
    width:100% !important;
    gap:50px !important;
    margin:30px auto !important;
    padding:20px !important;
    border:1px solid #888;
    border-radius:10px;
    min-height:130px;
  "
>

  <div
    id="print-stamp"
    hidden
    style="
      display:flex;
      flex-direction:column !important;
      align-items:center !important;
      justify-content:center !important;
      width:150px !important;
      flex:0 0 150px !important;
      text-align:center !important;
    "
  >
    <strong>مهر فروشگاه</strong>

    <img
      src="${printData.stamp}"
      alt="مهر فروشگاه"
      style="
        display:block !important;
        width:120px !important;
        height:90px !important;

<div class="print-controls">
  <h3>تنظیمات چاپ</h3>

  <label>
    <input
      type="checkbox"
      onchange="
        document.getElementById('print-address').hidden = !this.checked;
      "
    >
    نمایش آدرس و شماره تماس فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.stamp ? "" : "disabled"}
      onchange="
        document.getElementById('print-stamp').hidden = !this.checked;
      "
    >
    نمایش مهر فروشگاه
  </label>

  <label>
    <input
      type="checkbox"
      ${printData.signature ? "" : "disabled"}
      onchange="
        document.getElementById('print-signature').hidden = !this.checked;
      "
    >
    نمایش امضا
  </label>
</div>

<div
  id="print-signatures-row"
  class="print-extra"
  style="
    display:flex;
    flex-direction:row !important;
    flex-wrap:nowrap !important;
    justify-content:center !important;
    align-items:center !important;
    direction:ltr !important;
    width:100% !important;
    gap:50px !important;
    margin:30px auto !important;
    padding:20px !important;
    border:1px solid #888;
    border-radius:10px;
    min-height:130px;
  "
>
  <div
    id="print-stamp"
    hidden
    style="
      display:flex;
      flex-direction:column !important;
      align-items:center !important;
      justify-content:center !important;
      width:150px !important;
      flex:0 0 150px !important;
      text-align:center !important;
    "
  >
    <strong>مهر فروشگاه</strong>

    <img
      src="${printData.stamp}"
      alt="مهر فروشگاه"
      style="
        display:block !important;
        width:120px !important;
        height:90px !important;
        object-fit:contain !important;
      "
    >
  </div>

  <div
    id="print-signature"
    hidden
    style="
      display:flex;
      flex-direction:column !important;
      align-items:center !important;
      justify-content:center !important;
      width:150px !important;
      flex:0 0 150px !important;
      text-align:center !important;
    "
  >
    <strong>امضای مسئول</strong>

    <img
      src="${printData.signature}"
      alt="امضای مسئول"
      style="
        display:block !important;
        width:120px !important;
        height:90px !important;
        object-fit:contain !important;
      "
    >
  </div>
</div>

  <button onclick="window.print()">چاپ فاکتور</button>


</body>
</html>
`);

printWindow.document.close();

    setTimeout(() => {
  const stampImg = printWindow.document.querySelector(
    "#print-stamp img"
  );

  const signatureImg = printWindow.document.querySelector(
    "#print-signature img"
  );

  console.log("مهر:", stampImg ? {
    width: stampImg.getBoundingClientRect().width,
    height: stampImg.getBoundingClientRect().height,
    naturalWidth: stampImg.naturalWidth,
    naturalHeight: stampImg.naturalHeight,
    style: stampImg.getAttribute("style")
  } : "پیدا نشد");

  console.log("امضا:", signatureImg ? {
    width: signatureImg.getBoundingClientRect().width,
    height: signatureImg.getBoundingClientRect().height,
    naturalWidth: signatureImg.naturalWidth,
    naturalHeight: signatureImg.naturalHeight,
    style: signatureImg.getAttribute("style")
  } : "پیدا نشد");
}, 1000);

    showMessage("اطلاعات فاکتور و تنظیمات چاپ دریافت شد.");

  } catch (error) {
    console.error("خطا در آماده‌سازی چاپ:", error);
    showMessage("آماده‌سازی فاکتور برای چاپ ناموفق بود.");
  }
}
async function loadInvoices() {
  const invoiceList = $("invoice-list");
  if (!invoiceList) return;

  try {
    const allInvoices = await getAllRecords("invoices");

    const invoices = allInvoices
      .filter(invoice => invoice.type === "invoice")
      .sort((a, b) => b.id - a.id);

    invoiceList.replaceChildren();

    if (invoices.length === 0) {
      invoiceList.textContent = "هنوز فاکتوری ثبت نشده است.";
      return;
    }

    invoices.forEach(invoice => {
      const card = document.createElement("div");

      card.style.cssText =
        "background:#fafbfc;border:1px solid #e8ebf0;" +
        "border-radius:12px;padding:15px;margin-bottom:12px;";

      const title = document.createElement("h4");
      title.textContent =
        "فاکتور شماره " + (invoice.invoiceNumber || invoice.id);
      title.style.margin = "0 0 12px";

      const customer = document.createElement("p");
      customer.textContent =
        "مشتری: " + (invoice.customerSnapshot?.name || "نامشخص");

      const date = document.createElement("p");
      date.textContent = "تاریخ: " + formatPersianDate(invoice.date);

      const items = Array.isArray(invoice.items) ? invoice.items : [];

      const details = document.createElement("p");
      details.textContent = "تعداد خدمات: " + items.length;

      const total = document.createElement("p");
      total.textContent =
        "مبلغ نهایی: " + formatAmount(invoice.finalTotal);

      total.style.cssText =
        "font-weight:bold;color:#167647;margin:12px 0;";

      [customer, date, details].forEach(item => {
        item.style.cssText =
          "font-size:13px;color:#687386;margin:6px 0;";
      });

      const detailBox = document.createElement("div");
      detailBox.hidden = true;

      detailBox.style.cssText =
        "margin-top:15px;padding-top:12px;" +
        "border-top:1px solid #e8ebf0;";

      const customerInfo = document.createElement("p");
      customerInfo.textContent =
        "شماره تماس: " +
        (invoice.customerSnapshot?.phone || "ثبت نشده");

      detailBox.appendChild(customerInfo);

      if (invoice.description) {
        const description = document.createElement("p");
        description.textContent =
          "توضیحات: " + invoice.description;
        detailBox.appendChild(description);
      }

      const itemsTitle = document.createElement("h4");
      itemsTitle.textContent = "جزئیات خدمات";
      itemsTitle.style.margin = "15px 0 10px";

      detailBox.appendChild(itemsTitle);

      const unitNames = {
        meter: "متر",
        roll: "رول",
        count: "تعداد",
        agreed: "توافقی"
      };

      items.forEach((item, index) => {
        const itemBox = document.createElement("div");

        itemBox.style.cssText =
          "background:white;border:1px solid #e8ebf0;" +
          "border-radius:9px;padding:12px;margin-bottom:10px;";

        const itemName = document.createElement("strong");
        itemName.textContent =
          (index + 1) + ". " + (item.name || "بدون نام");

        const unit = document.createElement("p");
        unit.textContent =
          "واحد: " + (unitNames[item.unit] || item.unit || "-");

        const quantity = document.createElement("p");
        quantity.textContent =
          "مقدار: " +
          (item.unit === "agreed" ? "-" : item.quantity);

        const price = document.createElement("p");
        price.textContent =
          item.unit === "agreed"
            ? "مبلغ توافقی: " + formatAmount(item.agreedAmount)
            : "قیمت هر واحد: " + formatAmount(item.unitPrice);

        const itemTotal = document.createElement("p");
        itemTotal.textContent =
          "مبلغ خدمت: " + formatAmount(item.total);

        [unit, quantity, price, itemTotal].forEach(element => {
          element.style.cssText =
            "font-size:13px;margin:7px 0;color:#687386;";
        });

        itemTotal.style.fontWeight = "bold";

        itemBox.append(itemName, unit, quantity, price, itemTotal);
        detailBox.appendChild(itemBox);
      });

      const subtotal = document.createElement("p");
      subtotal.textContent =
        "جمع کل: " + formatAmount(invoice.subtotal);

      const discount = document.createElement("p");
      discount.textContent =
        "مبلغ تخفیف: " + formatAmount(invoice.discount);

      const discountPercent = document.createElement("p");
      discountPercent.textContent =
        "درصد تخفیف: " +
        Number(invoice.discountPercent || 0).toLocaleString("fa-IR", {
          maximumFractionDigits: 2
        }) + "٪";

      const finalTotal = document.createElement("p");
      finalTotal.textContent =
        "مبلغ نهایی: " + formatAmount(invoice.finalTotal);

      finalTotal.style.cssText =
        "font-weight:bold;color:#167647;font-size:16px;";

      detailBox.append(subtotal, discount, discountPercent, finalTotal);

      const detailButton = document.createElement("button");
      detailButton.type = "button";
      detailButton.textContent = "مشاهده جزئیات";

      detailButton.style.cssText =
        "width:100%;padding:11px;border:0;border-radius:8px;" +
        "background:#172033;color:white;margin-top:10px;";

      detailButton.addEventListener("click", () => {
        detailBox.hidden = !detailBox.hidden;

        detailButton.textContent = detailBox.hidden
          ? "مشاهده جزئیات"
          : "بستن جزئیات";
      });


const editButton = document.createElement("button");
editButton.type = "button";
editButton.textContent = "ویرایش فاکتور";

editButton.style.cssText =
  "width:100%;padding:11px;border:0;border-radius:8px;" +
  "background:#e8eefc;color:#234b91;margin-top:10px;";

editButton.addEventListener("click", () => {
  editInvoice(invoice.id);
});


      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "حذف فاکتور";

      deleteButton.style.cssText =
        "width:100%;padding:11px;border:0;border-radius:8px;" +
        "background:#fbe9e9;color:#b42318;margin-top:8px;";

      deleteButton.addEventListener("click", () => {
        removeInvoice(
          invoice.id,
          invoice.invoiceNumber || invoice.id
        );
      });

            // دکمه چاپ فاکتور
      const printButton = document.createElement("button");
      printButton.type = "button";
      printButton.textContent = "چاپ فاکتور";

      printButton.style.cssText =
        "width:100%;padding:11px;border:0;border-radius:8px;" +
        "background:#172f4f;color:white;margin-top:8px;";

      printButton.addEventListener("click", () => {
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    showMessage("مرورگر اجازه باز شدن پنجره چاپ را نداد.");
    return;
  }

  printInvoice(invoice.id, printWindow);
});

      card.append(
        title,
        customer,
        date,
        details,
        total,
        detailButton,
        editButton,
        deleteButton,
        printButton,
        detailBox
      );

      invoiceList.appendChild(card);

    });

  } catch (error) {
  console.error("خطا در بارگذاری فاکتورها:", error);
  showMessage("خطای دریافت فاکتورها: " + error.message);
}
}

// انتخاب مشتری هنگام تبدیل پیش‌فاکتور
async function chooseCustomerForPreinvoice() {
  const allCustomers = await getAllRecords("customers");

  if (allCustomers.length === 0) {
    showMessage("هنوز هیچ مشتری‌ای ثبت نشده است.");
    return null;
  }

  return new Promise(resolve => {
    const overlay = document.createElement("div");

    overlay.style.cssText =
      "position:fixed;inset:0;background:#0008;" +
      "z-index:9999;display:flex;align-items:center;" +
      "justify-content:center;padding:20px;";

    const box = document.createElement("div");

    box.style.cssText =
      "background:white;padding:20px;border-radius:14px;" +
      "width:100%;max-width:400px;";

    const title = document.createElement("h3");
    title.textContent = "انتخاب مشتری برای فاکتور";

    const select = document.createElement("select");
    select.style.cssText =
      "width:100%;padding:12px;margin:15px 0;";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "انتخاب مشتری";
    select.appendChild(defaultOption);

    allCustomers.forEach(customer => {
      const option = document.createElement("option");
      option.value = customer.id;
      option.textContent = customer.name || "بدون نام";
      select.appendChild(option);
    });

    const confirmButton = document.createElement("button");
    confirmButton.textContent = "تأیید و تبدیل";

    const cancelButton = document.createElement("button");
    cancelButton.textContent = "انصراف";

    confirmButton.style.cssText =
      "padding:10px;margin:5px;background:#172033;color:white;";

    cancelButton.style.cssText =
      "padding:10px;margin:5px;";

    confirmButton.addEventListener("click", () => {
      if (!select.value) {
        showMessage("لطفاً یک مشتری انتخاب کنید.");
        return;
      }

      const selectedId = Number(select.value);
      overlay.remove();
      resolve(selectedId);
    });

    cancelButton.addEventListener("click", () => {
      overlay.remove();
      resolve(null);
    });

    box.append(title, select, confirmButton, cancelButton);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  });
}

// تبدیل پیش‌فاکتور به فاکتور قطعی
async function convertPreinvoice(id) {
  try {
    const preinvoice = await getRecord("invoices", Number(id));

    if (!preinvoice || preinvoice.type !== "preinvoice") {
      showMessage("پیش‌فاکتور پیدا نشد.");
      return;
    }

    if (preinvoice.status === "converted") {
      showMessage("این پیش‌فاکتور قبلاً تبدیل شده است.");
      return;
    }

// بررسی وجود فاکتور ساخته‌شده از این پیش‌فاکتور
const allInvoices = await getAllRecords("invoices");

const existingInvoice = allInvoices.find(
  item =>
    item.type === "invoice" &&
    Number(item.convertedFromPreinvoiceId) === Number(preinvoice.id)
);

if (existingInvoice) {
  preinvoice.status = "converted";
  preinvoice.convertedInvoiceId = existingInvoice.id;

  await updateRecord("invoices", preinvoice);

  showMessage("این پیش‌فاکتور قبلاً به فاکتور تبدیل شده است.");

  await loadPreinvoices();
  return;
}

    let selectedCustomerId = preinvoice.customerId;

if (!selectedCustomerId) {
  selectedCustomerId = await chooseCustomerForPreinvoice();

  if (!selectedCustomerId) {
    return;
  }
}

    const customer = await getRecord(
  "customers",
  Number(selectedCustomerId)
);

    if (!customer) {
      showMessage("اطلاعات مشتری پیدا نشد.");
      return;
    }

    const invoiceData = {
      type: "invoice",
      customerId: selectedCustomerId,
      customerSnapshot: {
        name: customer.name || "",
        phone: customer.phone || "",
        phone2: customer.phone2 || "",
        address: customer.address || ""
      },
      date: preinvoice.date,
      description: preinvoice.description || "",
      items: preinvoice.items || [],
      subtotal: preinvoice.subtotal || 0,
      discount: preinvoice.discount || 0,
      discountPercent: preinvoice.discountPercent || 0,
      finalTotal: preinvoice.finalTotal || 0,
      createdAt: new Date().toISOString(),
      convertedFromPreinvoiceId: preinvoice.id
    };

    const newId = await addRecord("invoices", invoiceData);

    invoiceData.id = newId;
    invoiceData.invoiceNumber =
      "D-" + String(newId).padStart(5, "0");

    await updateRecord("invoices", invoiceData);

console.log("فاکتور ساخته‌شده:", invoiceData);
await loadInvoices();

    preinvoice.status = "converted";
    preinvoice.convertedInvoiceId = newId;

    await updateRecord("invoices", preinvoice);

    showMessage("پیش‌فاکتور با موفقیت به فاکتور تبدیل شد.");

await loadPreinvoices();
await loadInvoices();

  } catch (error) {
    console.error("خطا در تبدیل پیش‌فاکتور:", error);
    showMessage("تبدیل پیش‌فاکتور ناموفق بود.");
  }
}


async function loadPreinvoices() {
  try {
    const allRecords = await getAllRecords("invoices");

const oldPreinvoices = allRecords.filter(
  item =>
    item.type === "preinvoice" &&
    item.status === "converted"
);

const allFinalInvoices = allRecords.filter(
  item => item.type === "invoice"
);

console.log("پیش‌فاکتورهای تبدیل‌شده قدیمی:", oldPreinvoices);

console.log("فاکتورهای قطعی موجود:", allFinalInvoices);

    const preinvoices = allRecords
  .filter(item => item.type === "preinvoice")
  .sort((a, b) => b.id - a.id);

    const list = $("preinvoice-list");
    if (!list) return;

    list.innerHTML = "";

    if (preinvoices.length === 0) {
      list.innerHTML = "<p>هنوز پیش‌فاکتوری ثبت نشده است.</p>";
      return;
    }

    preinvoices.forEach(preinvoice => {
      const card = document.createElement("div");
      card.className = "invoice-card";

      const title = document.createElement("h3");
      title.textContent =
        "پیش‌فاکتور " + (preinvoice.preinvoiceNumber || preinvoice.id);

      const date = document.createElement("p");
      date.textContent = "تاریخ: " + formatPersianDate(preinvoice.date);

      const total = document.createElement("p");
      total.textContent =
        "مبلغ نهایی: " + formatAmount(preinvoice.finalTotal);

      const customer = document.createElement("p");
      customer.textContent =
        "مشتری: " +
        (preinvoice.customerSnapshot?.name || "بدون نام مشتری");

      const status = document.createElement("p");

      const statusLabels = {
        pending: "در انتظار",
        converted: "تبدیل‌شده"
      };

      status.textContent =
        "وضعیت: " + (statusLabels[preinvoice.status] || "نامشخص");

      // دکمه مشاهده جزئیات
      const detailButton = document.createElement("button");
      detailButton.type = "button";
      detailButton.textContent = "مشاهده جزئیات";

      const detailBox = document.createElement("div");
      detailBox.hidden = true;

      detailButton.addEventListener("click", () => {
        detailBox.hidden = !detailBox.hidden;
        detailButton.textContent = detailBox.hidden
          ? "مشاهده جزئیات"
          : "بستن جزئیات";
      });

      const description = document.createElement("p");
      description.textContent =
        "توضیحات: " + (preinvoice.description || "-");

      detailBox.appendChild(description);

      (preinvoice.items || []).forEach(item => {
        const itemText = document.createElement("p");

        const unitLabels = {
          meter: "متر",
          roll: "رول",
          count: "عدد",
          agreed: "توافقی"
        };

        itemText.textContent =
          (item.name || "خدمت بدون نام") +
          " | واحد: " + (unitLabels[item.unit] || item.unit || "-") +
          " | مقدار: " +
          (item.unit === "agreed" ? "-" : item.quantity) +
          " | مبلغ: " +
          formatAmount(
            item.unit === "agreed"
              ? item.agreedAmount
              : item.price
          ) +
          " | جمع: " + formatAmount(item.total);

        detailBox.appendChild(itemText);
      });

      const subtotal = document.createElement("p");
      subtotal.textContent =
        "جمع خدمات: " + formatAmount(preinvoice.subtotal);

      const discount = document.createElement("p");
      discount.textContent =
        "تخفیف: " + formatAmount(preinvoice.discount);

      const discountPercent = document.createElement("p");
      discountPercent.textContent =
        "درصد تخفیف: " + (preinvoice.discountPercent || 0) + "٪";

      const finalTotal = document.createElement("p");
      finalTotal.textContent =
        "مبلغ نهایی: " + formatAmount(preinvoice.finalTotal);

      detailBox.append(
        subtotal,
        discount,
        discountPercent,
        finalTotal
      );

      card.append(
        title,
        date,
        total,
        customer,
        status,
        detailButton,
        detailBox
      );

      // پیش‌فاکتورهای تبدیل‌نشده
      if (preinvoice.status !== "converted") {

        const convertButton = document.createElement("button");
        convertButton.type = "button";
        convertButton.textContent = "تبدیل به فاکتور";

        convertButton.addEventListener("click", () => {
          convertPreinvoice(preinvoice.id);
        });

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "ویرایش";

        editButton.addEventListener("click", () => {
          editPreinvoice(preinvoice.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "حذف";

        deleteButton.addEventListener("click", () => {
          removePreinvoice(
            preinvoice.id,
            preinvoice.preinvoiceNumber || preinvoice.id
          );
        });

        card.append(
          convertButton,
          editButton,
          deleteButton
        );
      }

      list.appendChild(card);
    });

  } catch (error) {
    console.error("خطا در بارگذاری پیش‌فاکتورها:", error);
    showMessage("دریافت فهرست پیش‌فاکتورها ناموفق بود.");
  }
}


function cancelInvoiceEdit() {
  editingInvoiceId = null;

  invoiceForm.reset();
  invoiceItems.replaceChildren();

  const placeholder = document.createElement("p");
  placeholder.textContent = "هنوز خدمتی اضافه نشده است.";
  invoiceItems.appendChild(placeholder);

  invoiceItemCounter = 0;

  calculateInvoiceTotal();

  const saveButton = $("save-invoice");
  const cancelButton = $("cancel-invoice-edit");

  if (saveButton) {
    saveButton.textContent = "ثبت فاکتور";
  }

  if (cancelButton) {
    cancelButton.hidden = true;
  }

  showMessage("ویرایش فاکتور لغو شد.");
}

// اتصال دکمه لغو ویرایش
on("cancel-invoice-edit", "click", cancelInvoiceEdit);

// ثبت پرداخت مشتری
on("payment-form", "submit", async event => {
  event.preventDefault();

  if (!activeCustomerId) {
    showMessage("ابتدا پرونده یک مشتری را باز کنید.");
    return;
  }

  const amount = Number($("payment-amount").value);
  const date = $("payment-date").value;
  const method = $("payment-method").value;
  const notes = $("payment-notes").value.trim();

  const selectedInvoiceId = $("payment-invoice").value;
  const invoiceId = selectedInvoiceId
    ? Number(selectedInvoiceId)
    : null;

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    showMessage("مبلغ پرداخت معتبر نیست.");
    return;
  }

  if (!date) {
    showMessage("تاریخ پرداخت را وارد کنید.");
    return;
  }

  if (invoiceId !== null) {
    const invoice = await getRecord("invoices", invoiceId);

    if (
      !invoice ||
      Number(invoice.customerId) !== activeCustomerId ||
      invoice.type !== "invoice"
    ) {
      showMessage("فاکتور انتخاب‌شده معتبر نیست.");
      return;
    }
  }

  try {
    const paymentData = {
      customerId: activeCustomerId,
      invoiceId,
      amount,
      date,
      method,
      notes,
      createdAt: new Date().toISOString()
    };

    await addRecord("payments", paymentData);

    $("payment-form").reset();

    await openCustomerDetail(activeCustomerId);

    showMessage("پرداخت با موفقیت ثبت شد.");

  } catch (error) {
    console.error("خطا در ثبت پرداخت:", error);
    showMessage("ثبت پرداخت ناموفق بود.");
  }
});

// حذف فاکتور
async function removeInvoice(id, invoiceNumber) {
  const confirmed = confirm(
    "آیا از حذف فاکتور شماره " +
    invoiceNumber +
    " مطمئن هستید؟\nاین عملیات قابل بازگشت نیست."
  );

  if (!confirmed) return;

  try {
    await deleteRecord("invoices", Number(id));

    showMessage("فاکتور با موفقیت حذف شد.");

    await loadInvoices();

  } catch (error) {
    console.error("خطا در حذف فاکتور:", error);
    showMessage("حذف فاکتور ناموفق بود.");
  }
}

// ==========================================
// بارگذاری فاکتور برای ویرایش
// ==========================================

async function editInvoice(id) {
  try {
    const invoice = await getRecord("invoices", Number(id));

    if (!invoice || invoice.type !== "invoice") {
      showMessage("فاکتور موردنظر پیدا نشد.");
      return;
    }

    editingInvoiceId = invoice.id;

    // بارگذاری اطلاعات اصلی فاکتور
    invoiceCustomer.value = String(invoice.customerId);
    invoiceDate.value = invoice.date || "";
    $("invoice-description").value = invoice.description || "";
    invoiceDiscount.value = invoice.discount || 0;

    // پاک کردن خدمات قبلی از فرم
    invoiceItems.replaceChildren();
    invoiceItemCounter = 0;

    // بارگذاری خدمات فاکتور
    (invoice.items || []).forEach(item => {
      addInvoiceItem();

      const card = invoiceItems.querySelector(
        ".invoice-item-card:last-child"
      );

      if (!card) return;

      const unitField = card.querySelector(".invoice-item-unit");

      unitField.value = item.unit || "meter";
      unitField.dispatchEvent(
        new Event("change", { bubbles: true })
      );

      card.querySelector(".invoice-item-name").value =
        item.name || "";

      card.querySelector(".invoice-item-quantity").value =
        item.quantity ?? "";

      card.querySelector(".invoice-item-price").value =
        item.unitPrice ?? "";

      card.querySelector(".invoice-item-agreed").value =
        item.agreedAmount ?? "";
    });

    // محاسبه دوباره مبالغ
    calculateInvoiceTotal();

    // تغییر عنوان دکمه ذخیره
    const saveButton = $("save-invoice");

    if (saveButton) {
      saveButton.textContent = "ذخیره تغییرات";
    }

const cancelButton = $("cancel-invoice-edit");

if (cancelButton) {
  cancelButton.hidden = false;
}

    // رفتن به صفحه فاکتورها
    showPage("invoices");

    showMessage(
      "فاکتور شماره " +
      (invoice.invoiceNumber || invoice.id) +
      " برای ویرایش آماده است."
    );

  } catch (error) {
    console.error("خطا در بارگذاری فاکتور برای ویرایش:", error);
    showMessage("بارگذاری فاکتور برای ویرایش ناموفق بود.");
  }
}




// ثبت فاکتور جدید

      
on("invoice-form", "submit", async event => {
  event.preventDefault();

  const customerId = Number(invoiceCustomer.value);
  const customer = customers.find(
    item => Number(item.id) === customerId
  );

  if (!customer) {
    showMessage("لطفاً مشتری فاکتور را انتخاب کنید.");
    return;
  }

  const date = invoiceDate.value;

  if (!date) {
    showMessage("لطفاً تاریخ فاکتور را وارد کنید.");
    return;
  }

  const cards = invoiceItems.querySelectorAll(".invoice-item-card");

  if (cards.length === 0) {
    showMessage("حداقل یک خدمت به فاکتور اضافه کنید.");
    return;
  }

  const items = [];
  let subtotal = 0;

  for (const card of cards) {
    const name = card.querySelector(".invoice-item-name").value.trim();
    const unit = card.querySelector(".invoice-item-unit").value;

    const quantity = Number(
      card.querySelector(".invoice-item-quantity").value
    ) || 0;

    const price = Number(
      card.querySelector(".invoice-item-price").value
    ) || 0;

    const agreedAmount = Number(
      card.querySelector(".invoice-item-agreed").value
    ) || 0;

    if (!name) {
      showMessage("نام تمام خدمات را وارد کنید.");
      return;
    }

    let itemTotal = 0;

    if (unit === "agreed") {
      if (!Number.isSafeInteger(agreedAmount) || agreedAmount <= 0) {
        showMessage("مبلغ توافقی هر خدمت باید بیشتر از صفر باشد.");
        return;
      }

      itemTotal = agreedAmount;

    } else {
      if (
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !Number.isSafeInteger(price) ||
        price <= 0
      ) {
        showMessage("مقدار و قیمت هر خدمت را به‌درستی وارد کنید.");
        return;
      }

      itemTotal = quantity * price;
    }

    if (!Number.isSafeInteger(itemTotal) || itemTotal <= 0) {
      showMessage("مبلغ یکی از خدمات معتبر نیست.");
      return;
    }

    items.push({
      name,
      unit,
      quantity: unit === "agreed" ? null : quantity,
      unitPrice: unit === "agreed" ? null : price,
      agreedAmount: unit === "agreed" ? agreedAmount : null,
      total: itemTotal
    });

    subtotal += itemTotal;
  }

  if (!Number.isSafeInteger(subtotal)) {
    showMessage("مجموع مبلغ فاکتور بیش از حد مجاز است.");
    return;
  }

  const discount = Math.max(
    0,
    Math.floor(Number(invoiceDiscount.value) || 0)
  );

  const validDiscount = Math.min(discount, subtotal);
  const finalTotal = subtotal - validDiscount;

  const discountPercent = subtotal > 0
    ? (validDiscount / subtotal) * 100
    : 0;

  const invoiceData = {
    type: "invoice",
    customerId,
    customerSnapshot: {
      name: customer.name || "",
      phone: customer.phone || "",
      phone2: customer.phone2 || "",
      address: customer.address || ""
    },
    date,
    description: $("invoice-description").value.trim(),
    items,
    subtotal,
    discount: validDiscount,
    discountPercent,
    finalTotal
  };

  const saveButton = $("save-invoice");

  try {
    if (saveButton) {
      saveButton.disabled = true;
      saveButton.textContent = "در حال ذخیره...";
    }

    if (editingInvoiceId !== null) {

      // ویرایش فاکتور قبلی
      const existingInvoice = await getRecord(
        "invoices",
        Number(editingInvoiceId)
      );

      if (!existingInvoice || existingInvoice.type !== "invoice") {
        throw new Error("فاکتور موردنظر برای ویرایش پیدا نشد.");
      }

      const updatedInvoice = {
        ...existingInvoice,
        ...invoiceData,
        id: existingInvoice.id,
        invoiceNumber: existingInvoice.invoiceNumber,
        createdAt: existingInvoice.createdAt
      };

      await updateRecord("invoices", updatedInvoice);

      showMessage(
        "فاکتور شماره " +
        updatedInvoice.invoiceNumber +
        " با موفقیت ویرایش شد."
      );

    } else {

      // ثبت فاکتور جدید
      invoiceData.createdAt = new Date().toISOString();

      const newId = await addRecord("invoices", invoiceData);

      invoiceData.id = newId;
      invoiceData.invoiceNumber =
        "D-" + String(newId).padStart(5, "0");

      await updateRecord("invoices", invoiceData);

      showMessage(
        "فاکتور شماره " +
        invoiceData.invoiceNumber +
        " با موفقیت ثبت شد."
      );
    }

    // بازنشانی فرم
    invoiceForm.reset();
    invoiceItems.replaceChildren();

    const placeholder = document.createElement("p");
    placeholder.textContent = "هنوز خدمتی اضافه نشده است.";
    invoiceItems.appendChild(placeholder);

    invoiceItemCounter = 0;
    editingInvoiceId = null;
const cancelButton = $("cancel-invoice-edit");

if (cancelButton) {
  cancelButton.hidden = true;
}

    calculateInvoiceTotal();

    await loadInvoices();

  } catch (error) {
    console.error("خطا در ذخیره فاکتور:", error);
    showMessage("ذخیره فاکتور ناموفق بود. اطلاعات را بررسی کنید.");

  } finally {
    if (saveButton) {
      saveButton.disabled = false;
      saveButton.textContent = "ثبت فاکتور";
    }
  }
});


on("preinvoice-form", "submit", async event => {
  event.preventDefault();

  const saveButton = $("save-preinvoice");

  if (saveButton) {
    saveButton.disabled = true;
    saveButton.textContent = "در حال ثبت...";
  }

  try {
    const date = preinvoiceDate.value;

    if (!date) {
      showMessage("لطفاً تاریخ پیش‌فاکتور را وارد کنید.");
      return;
    }

    const customerId = preinvoiceCustomer.value
      ? Number(preinvoiceCustomer.value)
      : null;

    let customerSnapshot = null;

    if (customerId !== null) {
      const customer = customers.find(
        item => Number(item.id) === customerId
      );

      if (!customer) {
        showMessage("مشتری انتخاب‌شده پیدا نشد.");
        return;
      }

      customerSnapshot = {
        name: customer.name || "",
        phone: customer.phone || "",
        phone2: customer.phone2 || "",
        address: customer.address || ""
      };
    }

    const cards = [
      ...preinvoiceItems.querySelectorAll(".preinvoice-item-card")
    ];

    if (cards.length === 0) {
      showMessage("حداقل یک خدمت به پیش‌فاکتور اضافه کنید.");
      return;
    }

    const items = [];

    for (const card of cards) {
      const name = card.querySelector(".preinvoice-item-name").value.trim();
      const unit = card.querySelector(".preinvoice-item-unit").value;
      const quantity = Number(
        card.querySelector(".preinvoice-item-quantity").value
      ) || 0;
      const price = Number(
        card.querySelector(".preinvoice-item-price").value
      ) || 0;
      const agreedAmount = Number(
        card.querySelector(".preinvoice-item-agreed").value
      ) || 0;

      if (!name) {
        showMessage("نام تمام خدمات را وارد کنید.");
        return;
      }

      let itemTotal = 0;

      if (unit === "agreed") {
        if (!Number.isSafeInteger(agreedAmount) || agreedAmount <= 0) {
          showMessage("مبلغ توافقی باید عددی صحیح و بیشتر از صفر باشد.");
          return;
        }

        itemTotal = agreedAmount;
      } else {
        if (
          !Number.isFinite(quantity) ||
          quantity <= 0 ||
          !Number.isSafeInteger(price) ||
          price <= 0
        ) {
          showMessage("مقدار و قیمت خدمات باید معتبر و بیشتر از صفر باشند.");
          return;
        }

        itemTotal = quantity * price;

        if (!Number.isSafeInteger(itemTotal) || itemTotal <= 0) {
          showMessage("مبلغ یکی از خدمات معتبر نیست.");
          return;
        }
      }

      items.push({
        name,
        unit,
        quantity: unit === "agreed" ? 0 : quantity,
        price: unit === "agreed" ? 0 : price,
        agreedAmount: unit === "agreed" ? agreedAmount : 0,
        total: itemTotal
      });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + item.total,
      0
    );

    if (!Number.isSafeInteger(subtotal)) {
      showMessage("مبلغ کل پیش‌فاکتور بیش از حد مجاز است.");
      return;
    }

    const discount = Math.max(
      0,
      Math.floor(Number(preinvoiceDiscount.value) || 0)
    );

    const validDiscount = Math.min(discount, subtotal);
    const finalTotal = subtotal - validDiscount;

    const discountPercent = subtotal > 0
      ? (validDiscount / subtotal) * 100
      : 0;

    const preinvoiceData = {
      type: "preinvoice",
      status: "pending",
      customerId,
      customerSnapshot,
      date,
      description: $("preinvoice-description").value.trim(),
      items,
      subtotal,
      discount: validDiscount,
      discountPercent,
      finalTotal,
      createdAt: new Date().toISOString()
    };

    
if (editingPreinvoiceId !== null) {

  // ویرایش پیش‌فاکتور قبلی
  const existingPreinvoice = await getRecord(
    "invoices",
    Number(editingPreinvoiceId)
  );

  if (
    !existingPreinvoice ||
    existingPreinvoice.type !== "preinvoice" ||
    existingPreinvoice.status === "converted"
  ) {
    showMessage("این پیش‌فاکتور قابل ویرایش نیست.");
    return;
  }

  const updatedPreinvoice = {
    ...existingPreinvoice,
    ...preinvoiceData,
    id: existingPreinvoice.id,
    preinvoiceNumber: existingPreinvoice.preinvoiceNumber,
    createdAt: existingPreinvoice.createdAt
  };

  await updateRecord("invoices", updatedPreinvoice);

} else {

  // ثبت پیش‌فاکتور جدید
  const newId = await addRecord("invoices", preinvoiceData);

  preinvoiceData.id = newId;

  preinvoiceData.preinvoiceNumber =
    "P-" + String(newId).padStart(5, "0");

  await updateRecord("invoices", preinvoiceData);
}


    preinvoiceForm.reset();

preinvoiceItems.innerHTML =
  "<p>هنوز خدمتی اضافه نشده است.</p>";

preinvoiceItemCounter = 0;
editingPreinvoiceId = null;

$("preinvoice-form-title").textContent =
  "ثبت پیش‌فاکتور جدید";

$("save-preinvoice").textContent =
  "ثبت پیش‌فاکتور";

$("cancel-preinvoice-edit").hidden = true;

calculatePreinvoiceTotal();

    showMessage("پیش‌فاکتور با موفقیت ثبت شد.");

  } catch (error) {
    console.error("خطا در ثبت پیش‌فاکتور:", error);
    showMessage("ثبت پیش‌فاکتور با مشکل مواجه شد.");
  } finally {
    if (saveButton) {
      saveButton.disabled = false;
      saveButton.textContent =
  editingPreinvoiceId !== null
    ? "ذخیره تغییرات"
    : "ثبت پیش‌فاکتور";
}
  }
});


async function editPreinvoice(id) {
  try {
    const preinvoice = await getRecord("invoices", Number(id));

    if (!preinvoice || preinvoice.type !== "preinvoice") {
      showMessage("پیش‌فاکتور موردنظر پیدا نشد.");
      return;
    }

    if (preinvoice.status === "converted") {
      showMessage("پیش‌فاکتور تبدیل‌شده قابل ویرایش نیست.");
      return;
    }

    editingPreinvoiceId = preinvoice.id;

    // بارگذاری اطلاعات اصلی
    preinvoiceCustomer.value =
      preinvoice.customerId ? String(preinvoice.customerId) : "";

    preinvoiceDate.value = preinvoice.date || "";

    $("preinvoice-description").value =
      preinvoice.description || "";

    preinvoiceDiscount.value = preinvoice.discount || 0;

    // پاک کردن خدمات قبلی
    preinvoiceItems.replaceChildren();
    preinvoiceItemCounter = 0;

    // بارگذاری خدمات
    (preinvoice.items || []).forEach(item => {
      addPreinvoiceItem();

      const card = preinvoiceItems.querySelector(
        ".preinvoice-item-card:last-child"
      );

      if (!card) return;

      const unitField = card.querySelector(".preinvoice-item-unit");

      unitField.value = item.unit || "meter";

      unitField.dispatchEvent(
        new Event("change", { bubbles: true })
      );

      card.querySelector(".preinvoice-item-name").value =
        item.name || "";

      card.querySelector(".preinvoice-item-quantity").value =
        item.quantity ?? "";

      card.querySelector(".preinvoice-item-price").value =
        item.price ?? "";

      card.querySelector(".preinvoice-item-agreed").value =
        item.agreedAmount ?? "";
    });

    calculatePreinvoiceTotal();

    // تغییر عنوان دکمه ذخیره
    const saveButton = $("save-preinvoice");

    if (saveButton) {
      saveButton.textContent = "ذخیره تغییرات";
    }

    // نمایش دکمه لغو
    const cancelButton = $("cancel-preinvoice-edit");

    if (cancelButton) {
      cancelButton.hidden = false;
    }

    showPage("preinvoices");

    showMessage(
      "پیش‌فاکتور شماره " +
      (preinvoice.preinvoiceNumber || preinvoice.id) +
      " برای ویرایش آماده است."
    );

  } catch (error) {
    console.error("خطا در بارگذاری پیش‌فاکتور:", error);
    showMessage("بارگذاری پیش‌فاکتور برای ویرایش ناموفق بود.");
  }
}

async function removePreinvoice(id, number) {
  try {
    const preinvoice = await getRecord("invoices", Number(id));

    if (!preinvoice || preinvoice.type !== "preinvoice") {
      showMessage("پیش‌فاکتور پیدا نشد.");
      return;
    }

    if (preinvoice.status === "converted") {
      showMessage("پیش‌فاکتور تبدیل‌شده قابل حذف نیست.");
      return;
    }

    const confirmed = confirm(
      "آیا از حذف پیش‌فاکتور شماره " + number + " مطمئن هستید؟"
    );

    if (!confirmed) return;

    await deleteRecord("invoices", Number(id));

    showMessage("پیش‌فاکتور با موفقیت حذف شد.");

    await loadPreinvoices();

  } catch (error) {
    console.error("خطا در حذف پیش‌فاکتور:", error);
    showMessage("حذف پیش‌فاکتور ناموفق بود.");
  }
}

function cancelPreinvoiceEdit() {
  preinvoiceForm.reset();

  preinvoiceItems.innerHTML =
    "<p>هنوز خدمتی اضافه نشده است.</p>";

  preinvoiceItemCounter = 0;
  editingPreinvoiceId = null;

  $("preinvoice-form-title").textContent =
    "ثبت پیش‌فاکتور جدید";

  $("save-preinvoice").textContent =
    "ثبت پیش‌فاکتور";

  $("cancel-preinvoice-edit").hidden = true;

  calculatePreinvoiceTotal();

  showMessage("ویرایش پیش‌فاکتور لغو شد.");
}

// ==========================================
// 3. راه‌اندازی برنامه
// ==========================================

async function initializeApp() {
  try {
    await openDatabase();
    await loadCustomers();

    console.log("Decorito Manager is ready");
  } catch (error) {
    console.error("خطا در راه‌اندازی برنامه:", error);
    showMessage("خطا در راه‌اندازی پایگاه داده. لطفاً اتصال برنامه را بررسی کنید.");
  }
}

// ==========================================
// 4. مدیریت صفحات
// ==========================================

function showPage(page) {
  const pageIds = [
    "dashboard-view",
    "customers-view",
    "customer-detail-view",
    "invoices-view",
    "preinvoices-view",
    "settings-view",
    "expenses-view"
  ];

  pageIds.forEach(id => {
    const element = $(id);

    if (element) {
      element.hidden = true;
    }
  });

  const target = $(page + "-view");

  if (target) {
    target.hidden = false;
    window.scrollTo(0, 0);
  } else {
    console.error("صفحه پیدا نشد:", page + "-view");
  }
}

// منوی اصلی و دکمه‌های بازگشت


document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", async () => {
    const page = button.dataset.page;

    showPage(page);

    if (page === "customers") {
      await loadCustomers();
    }

    if (page === "expenses") {
      await loadExpenses();
    }

        if (page === "invoices") {
      await loadInvoices();
    }

    if (page === "preinvoices") {
      await loadPreinvoices();
    }

if (page === "settings") {
  await loadPrintSettings();
}

  });
});


// بازگشت به صفحه اصلی

on("back-to-dashboard", "click", () => {
  showPage("dashboard");
});

// بازگشت از پرونده مشتری

on("back-to-customers", "click", async () => {
  showPage("customers");
  await loadCustomers();
});

invoiceCustomer.value = "";
invoiceDate.value = "";
$("invoice-description").value = "";
invoiceDiscount.value = 0;

// ==========================================
// 5. مدیریت مشتریان
// ==========================================


// نمایش مشتریان در فهرست انتخاب فاکتور
function renderInvoiceCustomerOptions() {
  if (!invoiceCustomer) return;

  invoiceCustomer.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "انتخاب مشتری";
  invoiceCustomer.appendChild(defaultOption);

  customers.forEach(customer => {
    const option = document.createElement("option");

    option.value = customer.id;
    option.textContent = customer.name;

    invoiceCustomer.appendChild(option);
  });
}

// نمایش گزینه‌های مشتری در پیش‌فاکتور
function renderPreinvoiceCustomerOptions() {
  const select = $("preinvoice-customer");
  if (!select) return;

  select.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "بدون انتخاب مشتری";
  select.appendChild(defaultOption);

  customers.forEach(customer => {
    const option = document.createElement("option");
    option.value = customer.id;
    option.textContent = customer.name || "بدون نام";

    select.appendChild(option);
  });
}

// بارگذاری مشتریان
async function loadCustomers() {
  try {
    customers = await getAllRecords("customers");

    renderCustomers();
    renderInvoiceCustomerOptions();
    renderPreinvoiceCustomerOptions();

  } catch (error) {
    console.error("خطا در دریافت مشتریان:", error);
    showMessage("دریافت اطلاعات مشتریان ناموفق بود.");
  }
}


// ایجاد دکمه‌های عملیاتی

function createActionButton(label, background, color, callback) {
  const button = document.createElement("button");

  button.type = "button";
  button.textContent = label;

  button.style.cssText =
    `flex:1;padding:10px;border:0;border-radius:8px;
    background:${background};color:${color};font-size:13px;`;

  button.addEventListener("click", callback);

  return button;
}

// نمایش فهرست مشتریان

function renderCustomers() {
  if (!customerList) return;

  const searchText = customerSearch
    ? customerSearch.value.trim().toLowerCase()
    : "";

  const filteredCustomers = customers.filter(customer => {
    const name = (customer.name || "").toLowerCase();
    const phone = customer.phone || "";
    const phone2 = customer.phone2 || "";

    return (
      name.includes(searchText) ||
      phone.includes(searchText) ||
      phone2.includes(searchText)
    );
  });

  customerList.replaceChildren();

  if (filteredCustomers.length === 0) {
    const message = document.createElement("p");

    message.textContent = searchText
      ? "مشتری‌ای با این مشخصات پیدا نشد."
      : "هنوز مشتری‌ای ثبت نشده است.";

    customerList.appendChild(message);
    return;
  }

  filteredCustomers.forEach(customer => {
    const card = document.createElement("div");

    card.style.cssText =
      "background:#fafbfc;border:1px solid #e8ebf0;" +
      "border-radius:12px;padding:15px;margin-bottom:10px;";

    const name = document.createElement("h4");
    name.textContent = customer.name || "بدون نام";
    name.style.margin = "0 0 10px";

    const phone = document.createElement("p");
    phone.textContent = customer.phone
      ? "تماس: " + customer.phone
      : "شماره تماس ثبت نشده";

    const phone2 = document.createElement("p");
    phone2.textContent = customer.phone2
      ? "تماس دوم: " + customer.phone2
      : "";

    const address = document.createElement("p");
    address.textContent = customer.address || "آدرس ثبت نشده";

    [phone, phone2, address].forEach(item => {
      item.style.cssText =
        "font-size:13px;color:#687386;margin:5px 0;";
    });

    const buttons = document.createElement("div");

    buttons.style.cssText =
      "display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;";

    const detailButton = createActionButton(
      "مشاهده پرونده",
      "#eee8dc",
      "#806333",
      () => openCustomerDetail(customer.id)
    );

    const editButton = createActionButton(
      "ویرایش",
      "#172033",
      "white",
      () => editCustomer(customer.id)
    );

    const deleteButton = createActionButton(
      "حذف",
      "#fbe9e9",
      "#b42318",
      () => removeCustomer(customer.id, customer.name)
    );

    buttons.append(detailButton, editButton, deleteButton);

    card.append(name, phone, phone2, address, buttons);

    customerList.appendChild(card);
  });
}

// ثبت مشتری جدید و ویرایش مشتری

on("customer-form", "submit", async event => {
  event.preventDefault();

  const name = customerName.value.trim();

  if (!name) {
    showMessage("لطفاً نام مشتری را وارد کنید.");
    return;
  }

  const now = new Date().toISOString();

  const customerData = {
    name,
    phone: customerPhone.value.trim(),
    phone2: customerPhone2.value.trim(),
    address: customerAddress.value.trim(),
    notes: customerNotes.value.trim(),
    updatedAt: now
  };

  try {
    const id = customerId.value;

    if (id) {
      customerData.id = Number(id);

      await updateRecord("customers", customerData);

      showMessage("اطلاعات مشتری با موفقیت ویرایش شد.");
    } else {
      customerData.createdAt = now;

      await addRecord("customers", customerData);

      showMessage("مشتری با موفقیت ثبت شد.");
    }

    resetCustomerForm();
    await loadCustomers();

  } catch (error) {
    console.error("خطا در ذخیره مشتری:", error);
    showMessage("ذخیره اطلاعات مشتری ناموفق بود.");
  }
});

// ویرایش مشتری

function editCustomer(id) {
  const customer = customers.find(
    item => Number(item.id) === Number(id)
  );

  if (!customer) {
    showMessage("اطلاعات مشتری پیدا نشد.");
    return;
  }

  customerId.value = customer.id;
  customerName.value = customer.name || "";
  customerPhone.value = customer.phone || "";
  customerPhone2.value = customer.phone2 || "";
  customerAddress.value = customer.address || "";
  customerNotes.value = customer.notes || "";

  if (formTitle) {
    formTitle.textContent = "ویرایش اطلاعات مشتری";
  }

  if (saveButton) {
    saveButton.textContent = "ذخیره تغییرات";
  }

  if (cancelEditButton) {
    cancelEditButton.hidden = false;
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// حذف مشتری

async function removeCustomer(id, name) {
  const confirmed = confirm(
    "آیا مطمئن هستید که می‌خواهید مشتری «" +
    name +
    "» را حذف کنید؟"
  );

  if (!confirmed) return;

  try {
    await deleteRecord("customers", Number(id));

    if (Number(customerId.value) === Number(id)) {
      resetCustomerForm();
    }

    await loadCustomers();

    showMessage("مشتری حذف شد.");

  } catch (error) {
    console.error("خطا در حذف مشتری:", error);
    showMessage("حذف مشتری ناموفق بود.");
  }
}

// بازنشانی فرم مشتری

function resetCustomerForm() {
  if (customerForm) {
    customerForm.reset();
  }

  if (customerId) {
    customerId.value = "";
  }

  if (formTitle) {
    formTitle.textContent = "ثبت مشتری جدید";
  }

  if (saveButton) {
    saveButton.textContent = "ثبت مشتری";
  }

  if (cancelEditButton) {
    cancelEditButton.hidden = true;
  }
}

on("cancel-edit", "click", resetCustomerForm);

// جستجوی مشتریان

on("customer-search", "input", renderCustomers);

// ==========================================
// 6. پرونده اختصاصی مشتری
// ==========================================

async function openCustomerDetail(id) {
  try {
    const customer = await getRecord("customers", Number(id));

    if (!customer) {
      showMessage("اطلاعات این مشتری پیدا نشد.");
      return;
    }

activeCustomerId = Number(customer.id);

    // نمایش اطلاعات اصلی مشتری
    const detailFields = {
      "detail-customer-name": customer.name || "-",
      "detail-customer-phone": customer.phone || "-",
      "detail-customer-phone2": customer.phone2 || "-",
      "detail-customer-address": customer.address || "-",
      "detail-customer-notes": customer.notes || "-"
    };

    Object.entries(detailFields).forEach(([fieldId, value]) => {
      const element = $(fieldId);
      if (element) element.textContent = value;
    });

    // تاریخ ثبت مشتری
    let createdDate = "-";

    if (customer.createdAt) {
      const date = new Date(customer.createdAt);

      if (!Number.isNaN(date.getTime())) {
        createdDate = new Intl.DateTimeFormat("fa-IR", {
          year: "numeric",
          month: "long",
          day: "numeric"
        }).format(date);
      }
    }

    const createdElement = $("detail-customer-created");

    if (createdElement) {
      createdElement.textContent = createdDate;
    }

    // دریافت فاکتورها و پیش‌فاکتورها
    const allDocuments = await getAllRecords("invoices");

    const customerDocuments = allDocuments.filter(item =>
      Number(item.customerId) === Number(customer.id)
    );

    const customerInvoices = customerDocuments.filter(
      item => item.type === "invoice"
    );

    const customerPreinvoices = customerDocuments.filter(
      item => item.type === "preinvoice"
    );

// آماده‌سازی فهرست فاکتورهای قابل اتصال به پرداخت
const paymentInvoiceSelect = $("payment-invoice");

if (paymentInvoiceSelect) {
  paymentInvoiceSelect.replaceChildren();

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "پرداخت کلی مشتری";

  paymentInvoiceSelect.appendChild(defaultOption);

  customerInvoices.forEach(invoice => {
    const option = document.createElement("option");

    option.value = invoice.id;
    option.textContent =
      (invoice.invoiceNumber || invoice.id) +
      " | " +
      (invoice.date || "-") +
      " | " +
      formatAmount(invoice.finalTotal || 0);

    paymentInvoiceSelect.appendChild(option);
  });
}

// دریافت پرداخت‌های مشتری
const allPayments = await getAllRecords("payments");

const customerPayments = allPayments.filter(
  payment =>
    Number(payment.customerId) === Number(customer.id)
);

const paymentTotal = customerPayments.reduce(
  (sum, payment) => sum + (Number(payment.amount) || 0),
  0
);

    // نمایش سوابق فاکتور
    const invoiceContainer = $("detail-invoices");

    let invoiceTotal = 0;

    if (invoiceContainer) {
      invoiceContainer.replaceChildren();

      if (customerInvoices.length === 0) {
        invoiceContainer.textContent = "هنوز فاکتوری ثبت نشده است.";
      } else {
        customerInvoices.sort((a, b) => Number(b.id) - Number(a.id));

        customerInvoices.forEach(invoice => {
          invoiceTotal += Number(invoice.finalTotal) || 0;

          const card = document.createElement("div");
          card.className = "section-card";

          const title = document.createElement("h4");
          title.textContent =
            "فاکتور شماره " +
            (invoice.invoiceNumber || invoice.id);

          const date = document.createElement("p");
          date.textContent = formatPersianDate(invoice.date);

          const amount = document.createElement("p");
          amount.textContent =
            "مبلغ نهایی: " + formatAmount(invoice.finalTotal || 0);

          const detailButton = document.createElement("button");
          detailButton.type = "button";
          detailButton.textContent = "مشاهده جزئیات";

          const details = document.createElement("div");
          details.hidden = true;

          detailButton.addEventListener("click", () => {
            details.hidden = !details.hidden;
            detailButton.textContent = details.hidden
              ? "مشاهده جزئیات"
              : "بستن جزئیات";
          });

          (invoice.items || []).forEach(item => {
            const itemRow = document.createElement("p");

            itemRow.textContent =
              (item.name || "خدمت") +
              " | مقدار: " +
              (item.unit === "agreed" ? "توافقی" : item.quantity) +
              " | مبلغ: " +
              formatAmount(item.total || 0);

            details.appendChild(itemRow);
          });

          const description = document.createElement("p");
          description.textContent =
            "توضیحات: " + (invoice.description || "-");

          details.appendChild(description);

          card.append(
            title,
            date,
            amount,
            detailButton,
            details
          );

          invoiceContainer.appendChild(card);
        });
      }
    }

    // نمایش سوابق پیش‌فاکتور
    const preinvoiceContainer = $("detail-preinvoices");

    if (preinvoiceContainer) {
      preinvoiceContainer.replaceChildren();

      if (customerPreinvoices.length === 0) {
        preinvoiceContainer.textContent =
          "هنوز پیش‌فاکتوری ثبت نشده است.";
      } else {
        customerPreinvoices.sort((a, b) => Number(b.id) - Number(a.id));

        customerPreinvoices.forEach(preinvoice => {
          const card = document.createElement("div");
          card.className = "section-card";

          const title = document.createElement("h4");
          title.textContent =
            "پیش‌فاکتور شماره " +
            (preinvoice.preinvoiceNumber || preinvoice.id);

          const date = document.createElement("p");
          date.textContent = "تاریخ: " + (preinvoice.date || "-");

          const amount = document.createElement("p");
          amount.textContent =
            "مبلغ نهایی: " + formatAmount(preinvoice.finalTotal || 0);

          const status = document.createElement("p");
          status.textContent =
            "وضعیت: " +
            (preinvoice.status === "converted"
              ? "تبدیل‌شده به فاکتور"
              : "در انتظار");

          card.append(title, date, amount, status);

          preinvoiceContainer.appendChild(card);
        });
      }
    }

// نمایش سوابق پرداخت
const paymentContainer = $("detail-payments");

if (paymentContainer) {
  paymentContainer.replaceChildren();

  if (customerPayments.length === 0) {
    paymentContainer.textContent = "هنوز پرداختی ثبت نشده است.";
  } else {
    customerPayments.sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    );

    customerPayments.forEach(payment => {
      const card = document.createElement("div");
      card.className = "section-card";

      const amount = document.createElement("p");
      amount.textContent =
        "مبلغ پرداخت: " + formatAmount(payment.amount);

      const date = document.createElement("p");
date.textContent = "تاریخ پرداخت: " + formatPersianDate(payment.date);

      const methods = {
        cash: "نقدی",
        card: "کارت‌به‌کارت",
        transfer: "واریز بانکی",
        other: "سایر"
      };

      const method = document.createElement("p");
      method.textContent =
        "روش پرداخت: " + (methods[payment.method] || "نامشخص");

      const notes = document.createElement("p");
      notes.textContent =
        "توضیحات: " + (payment.notes || "-");

      const invoice = document.createElement("p");
      invoice.textContent = payment.invoiceId
        ? "اتصال به فاکتور شماره " + payment.invoiceId
        : "پرداخت کلی مشتری";

      const deleteButton = createActionButton(
  "حذف پرداخت",
  "#fbe9e9",
  "#b42318",
  () => removePayment(payment.id)
);

card.append(
  amount,
  date,
  method,
  notes,
  invoice,
  deleteButton
);

paymentContainer.appendChild(card);
    });
  }
}

    // به‌روزرسانی خلاصه حساب
    const totalInvoicesElement = $("detail-total-invoices");

    if (totalInvoicesElement) {
      totalInvoicesElement.textContent = formatAmount(invoiceTotal);
    }

// به‌روزرسانی مجموع پرداخت‌ها و مانده حساب
const paymentsElement = $("detail-total-payments");
const balanceElement = $("detail-balance");

if (paymentsElement) {
  paymentsElement.textContent = formatAmount(paymentTotal);
}

if (balanceElement) {
  balanceElement.textContent = formatAmount(
    invoiceTotal - paymentTotal
  );
}

    showPage("customer-detail");

  } catch (error) {
    console.error("خطا در باز کردن پرونده مشتری:", error);
    showMessage("باز کردن پرونده مشتری ناموفق بود.");
  }
}

// حذف پرداخت مشتری
async function removePayment(id) {
  const confirmed = confirm(
    "آیا از حذف این پرداخت مطمئن هستید؟"
  );

  if (!confirmed) return;

  try {
    await deleteRecord("payments", Number(id));

    await openCustomerDetail(activeCustomerId);

    showMessage("پرداخت با موفقیت حذف شد.");

  } catch (error) {
    console.error("خطا در حذف پرداخت:", error);
    showMessage("حذف پرداخت ناموفق بود.");
  }
}


// ==========================================
// 7. پشتیبان‌گیری اطلاعات
// ==========================================

on("backup-database", "click", async event => {
  const backupButton = event.currentTarget;

  try {
    backupButton.disabled = true;
    backupButton.textContent = "در حال تهیه نسخه پشتیبان...";

    const backup = await exportDatabaseData();

    const json = JSON.stringify(backup, null, 2);

    const blob = new Blob(
      [json],
      { type: "application/json;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `decorito-backup-${date}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showMessage("نسخه پشتیبان با موفقیت تهیه شد.");

  } catch (error) {
    console.error("خطا در پشتیبان‌گیری:", error);
    showMessage("تهیه نسخه پشتیبان ناموفق بود.");

  } finally {
    backupButton.disabled = false;
    backupButton.textContent = "تهیه نسخه پشتیبان";
  }
});


// ==========================================
// بارگذاری تنظیمات چاپ
// ==========================================

async function loadPrintSettings() {
  try {
    const stamp = await getRecord("settings", "stampImage");
    const signature = await getRecord("settings", "signatureImage");
    const address = await getRecord("settings", "storeAddress");
    const phone = await getRecord("settings", "storePhone");

    const stampPreview = $("stamp-preview");
    const signaturePreview = $("signature-preview");
    const addressInput = $("settings-store-address");
    const phoneInput = $("settings-store-phone");

    stampPreview.replaceChildren();
    signaturePreview.replaceChildren();

    if (stamp && stamp.value) {
      const image = document.createElement("img");
      image.src = stamp.value;
      image.style.cssText =
        "max-width:180px;max-height:120px;object-fit:contain;margin-top:10px;";
      stampPreview.appendChild(image);
    }

    if (signature && signature.value) {
      const image = document.createElement("img");
      image.src = signature.value;
      image.style.cssText =
        "max-width:180px;max-height:120px;object-fit:contain;margin-top:10px;";
      signaturePreview.appendChild(image);
    }

    if (addressInput) {
      addressInput.value = address?.value || "";
    }

    if (phoneInput) {
      phoneInput.value = phone?.value || "";
    }

  } catch (error) {
    console.error("خطا در بارگذاری تنظیمات چاپ:", error);
    showMessage("بارگذاری تنظیمات چاپ ناموفق بود.");
  }
}


// ==========================================
// انتخاب و پیش‌نمایش تصاویر مهر و امضا
// ==========================================

let selectedStampImage = null;
let selectedSignatureImage = null;

function previewPrintImage(file, previewId, type) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showMessage("لطفاً یک فایل تصویری انتخاب کنید.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    showMessage("حجم تصویر نباید بیشتر از ۲ مگابایت باشد.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const imageData = reader.result;

    if (type === "stamp") {
      selectedStampImage = imageData;
    } else {
      selectedSignatureImage = imageData;
    }

    const preview = $(previewId);
    preview.replaceChildren();

    const image = document.createElement("img");
    image.src = imageData;

    image.style.cssText =
      "max-width:180px;max-height:120px;" +
      "object-fit:contain;margin-top:10px;";

    preview.appendChild(image);
  };

  reader.onerror = () => {
    showMessage("خواندن تصویر ناموفق بود.");
  };

  reader.readAsDataURL(file);
}

on("settings-stamp", "change", event => {
  previewPrintImage(
    event.target.files[0],
    "stamp-preview",
    "stamp"
  );
});

on("settings-signature", "change", event => {
  previewPrintImage(
    event.target.files[0],
    "signature-preview",
    "signature"
  );
});

// ==========================================
// ذخیره دائمی تنظیمات چاپ
// ==========================================

on("save-print-settings", "click", async event => {
  const saveButton = event.currentTarget;

  try {
    saveButton.disabled = true;
    saveButton.textContent = "در حال ذخیره...";

    // ذخیره تصویر مهر
    if (selectedStampImage !== null) {
      await updateRecord("settings", {
        key: "stampImage",
        value: selectedStampImage
      });
    }

    // ذخیره تصویر امضا
    if (selectedSignatureImage !== null) {
      await updateRecord("settings", {
        key: "signatureImage",
        value: selectedSignatureImage
      });
    }

    // دریافت آدرس و شماره تماس
    const address = $("settings-store-address").value.trim();
    const phone = $("settings-store-phone").value.trim();

    // ذخیره آدرس فروشگاه
    await updateRecord("settings", {
      key: "storeAddress",
      value: address
    });

    // ذخیره شماره تماس فروشگاه
    await updateRecord("settings", {
      key: "storePhone",
      value: phone
    });

    showMessage("تنظیمات چاپ با موفقیت ذخیره شد.");

    await loadPrintSettings();

  } catch (error) {
    console.error("خطا در ذخیره تنظیمات چاپ:", error);
    showMessage("خطا: " + error.message);

  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "ذخیره تنظیمات چاپ";
  }
});

// ==========================================
// 8. مدیریت هزینه‌های دکوریتو
// ==========================================

const expenseCategoryNames = {
  materials: "خرید متریال",
  transport: "حمل‌ونقل",
  labor: "دستمزد و اجرا",
  tools: "ابزار و تجهیزات",
  rent: "اجاره",
  advertising: "تبلیغات",
  utilities: "قبوض و اینترنت",
  other: "سایر هزینه‌ها"
};

// نمایش هزینه‌ها

async function loadExpenses() {
  if (!expenseList) return;

  try {
    const expenses = await getAllRecords("expenses");

    expenseList.replaceChildren();

    if (expenses.length === 0) {
      const message = document.createElement("p");
      message.textContent = "هنوز هزینه‌ای ثبت نشده است.";

      expenseList.appendChild(message);
      return;
    }

    expenses.sort((a, b) => {
      return new Date(b.date) - new Date(a.date);
    });

    expenses.forEach(expense => {
      const card = document.createElement("div");

      card.style.cssText =
        "background:#fafbfc;border:1px solid #e8ebf0;" +
        "border-radius:12px;padding:15px;margin-bottom:10px;";

      const title = document.createElement("h4");
      title.textContent = expense.title || "بدون عنوان";
      title.style.margin = "0 0 10px";

      const amount = document.createElement("p");
      amount.textContent = formatAmount(expense.amount);

      amount.style.cssText =
        "font-size:16px;font-weight:bold;color:#b42318;margin:8px 0;";

      const scope = document.createElement("p");

      scope.textContent =
        expense.scope === "project"
          ? "نوع: هزینه پروژه‌ای"
          : "نوع: هزینه عمومی";

      const category = document.createElement("p");

      category.textContent =
        "دسته‌بندی: " +
        (expenseCategoryNames[expense.category] || "نامشخص");

      const date = document.createElement("p");
      date.textContent = formatPersianDate(expense.date);

      const notes = document.createElement("p");
      notes.textContent = expense.notes || "";

      [scope, category, date, notes].forEach(item => {
        item.style.cssText =
          "font-size:13px;color:#687386;margin:6px 0;";
      });

      const deleteButton = createActionButton(
        "حذف هزینه",
        "#fbe9e9",
        "#b42318",
        () => removeExpense(expense.id, expense.title)
      );

      card.append(
        title,
        amount,
        scope,
        category,
        date,
        notes,
        deleteButton
      );

      expenseList.appendChild(card);
    });

  } catch (error) {
    console.error("خطا در دریافت هزینه‌ها:", error);
    showMessage("دریافت فهرست هزینه‌ها ناموفق بود.");
  }
}

// ثبت هزینه

on("expense-form", "submit", async event => {
  event.preventDefault();

  const amount = Number(expenseAmount.value);

  if (
    !expenseTitle.value.trim() ||
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    !expenseDate.value
  ) {
    showMessage("لطفاً اطلاعات هزینه را به‌درستی وارد کنید.");
    return;
  }

  const expenseData = {
    title: expenseTitle.value.trim(),
    scope: expenseScope.value,
    category: expenseCategory.value,
    amount,
    date: expenseDate.value,
    notes: expenseNotes.value.trim(),
    createdAt: new Date().toISOString()
  };

  try {
    await addRecord("expenses", expenseData);

    showMessage("هزینه با موفقیت ثبت شد.");

    expenseForm.reset();

    await loadExpenses();

  } catch (error) {
    console.error("خطا در ثبت هزینه:", error);
    showMessage("ثبت هزینه ناموفق بود.");
  }
});

// حذف هزینه

async function removeExpense(id, title) {
  const confirmed = confirm(
    "آیا از حذف هزینه «" + title + "» مطمئن هستید؟"
  );

  if (!confirmed) return;

  try {
    await deleteRecord("expenses", Number(id));

    await loadExpenses();

    showMessage("هزینه حذف شد.");

  } catch (error) {
    console.error("خطا در حذف هزینه:", error);
    showMessage("حذف هزینه ناموفق بود.");
  }
}


// ==========================================
// 9. سیستم به‌روزرسانی خودکار دکوریتو
// ==========================================

let appRegistration = null;
let shouldReloadAfterUpdate = false;

const updateNotice = $("update-notice");
const updateButton = $("update-app");

// نمایش اعلان نسخه جدید

function showUpdateNotice() {
  if (updateNotice) {
    updateNotice.hidden = false;
  }
}

// بررسی آماده بودن نسخه جدید

function checkWaitingWorker() {
  if (appRegistration && appRegistration.waiting) {
    showUpdateNotice();
  }
}

// بررسی تغییرات Service Worker

function watchServiceWorker(registration) {
  registration.addEventListener("updatefound", () => {
    const newWorker = registration.installing;

    if (!newWorker) return;

    newWorker.addEventListener("statechange", () => {
      if (
        newWorker.state === "installed" &&
        navigator.serviceWorker.controller
      ) {
        showUpdateNotice();
      }
    });
  });
}

// ثبت و بررسی نسخه جدید

async function registerAppWorker() {
  if (!("serviceWorker" in navigator)) return;

  try {
    appRegistration =
      await navigator.serviceWorker.register("./sw.js");

    console.log("Service Worker registered");

    watchServiceWorker(appRegistration);

    checkWaitingWorker();

    // بررسی وجود نسخه جدید
    await appRegistration.update();

    checkWaitingWorker();

  } catch (error) {
    console.error(
      "خطا در بررسی به‌روزرسانی:",
      error
    );
  }
}

// دکمه دریافت نسخه جدید

on("update-app", "click", () => {
  if (!appRegistration || !appRegistration.waiting) {
    return;
  }

  updateButton.disabled = true;
  updateButton.textContent = "در حال به‌روزرسانی...";

  shouldReloadAfterUpdate = true;

  appRegistration.waiting.postMessage("SKIP_WAITING");
});

// بارگذاری مجدد بعد از فعال شدن نسخه جدید

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      if (shouldReloadAfterUpdate) {
        window.location.reload();
      }
    }
  );

  window.addEventListener("load", () => {
    registerAppWorker();
  });
}


// ==========================================
// 10. شروع برنامه
// ==========================================
window.addEventListener("error", function(event) {
  alert(
    "خطای برنامه:\n" +
    event.message +
    "\nخط: " +
    event.lineno
  );
});
showAppVersion();
initializeApp();
