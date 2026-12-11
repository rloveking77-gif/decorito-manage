
const dashboardView = document.getElementById("dashboard-view");
const customersView = document.getElementById("customers-view");
const detailView = document.getElementById("customer-detail-view");

const customerForm = document.getElementById("customer-form");
const customerList = document.getElementById("customer-list");
const customerSearch = document.getElementById("customer-search");

const customerId = document.getElementById("customer-id");
const customerName = document.getElementById("customer-name");
const customerPhone = document.getElementById("customer-phone");
const customerPhone2 = document.getElementById("customer-phone2");
const customerAddress = document.getElementById("customer-address");
const customerNotes = document.getElementById("customer-notes");

const saveButton = document.getElementById("save-customer");
const cancelEditButton = document.getElementById("cancel-edit");
const formTitle = document.getElementById("customer-form-title");

let customers = [];

// راه‌اندازی برنامه
async function initializeApp() {
  try {
    await openDatabase();
    await loadCustomers();
    console.log("Database is ready");
  } catch (error) {
    console.error(error);
    alert("خطا در راه‌اندازی پایگاه داده.");
  }
}

// نمایش صفحات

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
// مخفی کردن تمام صفحات موجود
  pageIds.forEach(id => {
    const element = document.getElementById(id);

    if (element) {
      element.hidden = true;
    }
  });

  // نمایش صفحه انتخاب‌شده
  const target = document.getElementById(page + "-view");

  if (target) {
    target.hidden = false;
  } else {
    console.error("صفحه پیدا نشد:", page + "-view");
  }
}

  document.getElementById("invoices-view").hidden = true;
  document.getElementById("preinvoices-view").hidden = true;
  document.getElementById("settings-view").hidden = true;
  document.getElementById("expenses-view").hidden = true;

  const target = document.getElementById(page + "-view");

  if (target) {
    target.hidden = false;
  }
}


// منوی اصلی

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
  });
});


// بازگشت به صفحه اصلی
document.getElementById("back-to-dashboard").addEventListener("click", () => {
  showPage("dashboard");
});

// بازگشت از پرونده به فهرست مشتریان
document.getElementById("back-to-customers").addEventListener("click", () => {
  showPage("customers");
  loadCustomers();
});

// دریافت مشتریان
async function loadCustomers() {
  try {
    customers = await getAllRecords("customers");
    renderCustomers();
  } catch (error) {
    console.error(error);
    alert("دریافت اطلاعات مشتریان ناموفق بود.");
  }
}

// ساخت دکمه
function createActionButton(label, background, color, callback) {
  const button = document.createElement("button");

  button.type = "button";
  button.textContent = label;
  button.style.cssText =
    `flex:1;padding:10px;border:0;border-radius:8px;background:${background};color:${color};font-size:13px;`;

  button.addEventListener("click", callback);

  return button;
}

// نمایش فهرست مشتریان
function renderCustomers() {
  const searchText = customerSearch.value.trim().toLowerCase();

  const filteredCustomers = customers.filter(customer => {
    const name = (customer.name || "").toLowerCase();
    const phone = customer.phone || "";
    const phone2 = customer.phone2 || "";

    return name.includes(searchText) ||
      phone.includes(searchText) ||
      phone2.includes(searchText);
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
      "background:#fafbfc;border:1px solid #e8ebf0;border-radius:12px;padding:15px;margin-bottom:10px;";

    const name = document.createElement("h4");
    name.textContent = customer.name;
    name.style.margin = "0 0 10px";

    const phone = document.createElement("p");
    phone.textContent = customer.phone
      ? "تماس: " + customer.phone
      : "شماره تماس ثبت نشده";

    phone.style.cssText =
      "font-size:13px;color:#687386;margin:5px 0;";

    const phone2 = document.createElement("p");
    phone2.textContent = customer.phone2
      ? "تماس دوم: " + customer.phone2
      : "";

    phone2.style.cssText =
      "font-size:13px;color:#687386;margin:5px 0;";

    const address = document.createElement("p");
    address.textContent = customer.address || "آدرس ثبت نشده";

    address.style.cssText =
      "font-size:12px;color:#8992a1;margin:5px 0;";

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

// ثبت مشتری
customerForm.addEventListener("submit", async event => {
  event.preventDefault();

  const name = customerName.value.trim();

  if (!name) {
    alert("لطفاً نام مشتری را وارد کنید.");
    return;
  }

  const customerData = {
    name,
    phone: customerPhone.value.trim(),
    phone2: customerPhone2.value.trim(),
    address: customerAddress.value.trim(),
    notes: customerNotes.value.trim(),
    updatedAt: new Date().toISOString()
  };

  try {
    const id = customerId.value;

    if (id) {
      customerData.id = Number(id);
      await updateRecord("customers", customerData);
      alert("اطلاعات مشتری با موفقیت ویرایش شد.");
    } else {
      customerData.createdAt = new Date().toISOString();
      await addRecord("customers", customerData);
      alert("مشتری با موفقیت ثبت شد.");
    }

    resetCustomerForm();
    await loadCustomers();

  } catch (error) {
    console.error(error);
    alert("ذخیره اطلاعات با مشکل مواجه شد.");
  }
});

// ویرایش مشتری
function editCustomer(id) {
  const customer = customers.find(item => item.id === id);

  if (!customer) {
    alert("اطلاعات مشتری پیدا نشد.");
    return;
  }

  customerId.value = customer.id;
  customerName.value = customer.name || "";
  customerPhone.value = customer.phone || "";
  customerPhone2.value = customer.phone2 || "";
  customerAddress.value = customer.address || "";
  customerNotes.value = customer.notes || "";

  formTitle.textContent = "ویرایش اطلاعات مشتری";
  saveButton.textContent = "ذخیره تغییرات";
  cancelEditButton.hidden = false;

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
    await deleteRecord("customers", id);

    if (Number(customerId.value) === id) {
      resetCustomerForm();
    }

    await loadCustomers();
    alert("مشتری حذف شد.");

  } catch (error) {
    console.error(error);
    alert("حذف مشتری با مشکل مواجه شد.");
  }
}

// بازنشانی فرم
function resetCustomerForm() {
  customerForm.reset();
  customerId.value = "";

  formTitle.textContent = "ثبت مشتری جدید";
  saveButton.textContent = "ثبت مشتری";
  cancelEditButton.hidden = true;
}

// انصراف از ویرایش
cancelEditButton.addEventListener("click", resetCustomerForm);

// نمایش اطلاعات پرونده مشتری
async function openCustomerDetail(id) {
  try {
    const customer = await getRecord("customers", id);

    if (!customer) {
      alert("اطلاعات این مشتری پیدا نشد.");
      return;
    }

    document.getElementById("detail-customer-name").textContent =
      customer.name || "-";

    document.getElementById("detail-customer-phone").textContent =
      customer.phone || "-";

    document.getElementById("detail-customer-phone2").textContent =
      customer.phone2 || "-";

    document.getElementById("detail-customer-address").textContent =
      customer.address || "-";

    document.getElementById("detail-customer-notes").textContent =
      customer.notes || "-";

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

    document.getElementById("detail-customer-created").textContent =
      createdDate;

    // بخش مالی تا زمان ساخت سیستم فاکتور موقت است
    document.getElementById("detail-total-invoices").textContent =
      "۰ تومان";

    document.getElementById("detail-total-payments").textContent =
      "۰ تومان";

    document.getElementById("detail-balance").textContent =
      "۰ تومان";

    showPage("customer-detail");

  } catch (error) {
    console.error(error);
    alert("باز کردن پرونده مشتری با مشکل مواجه شد.");
  }
}

// جستجو
customerSearch.addEventListener("input", renderCustomers);

// شروع برنامه
initializeApp();

// ثبت Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
      console.log("Service Worker registered");
    } catch (error) {
      console.error(error);
    }
  });
}


// تهیه و دانلود فایل پشتیبان
const backupButton = document.getElementById("backup-database");

backupButton.addEventListener("click", async () => {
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

    alert("نسخه پشتیبان با موفقیت تهیه شد.");

  } catch (error) {
    console.error(error);
    alert("تهیه نسخه پشتیبان ناموفق بود.");

  } finally {
    backupButton.disabled = false;
    backupButton.textContent = "تهیه نسخه پشتیبان";
  }
});


// =====================================
// مدیریت هزینه‌های دکوریتو
// =====================================

const expenseForm = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");

const expenseTitle = document.getElementById("expense-title");
const expenseScope = document.getElementById("expense-scope");
const expenseCategory = document.getElementById("expense-category");
const expenseAmount = document.getElementById("expense-amount");
const expenseDate = document.getElementById("expense-date");
const expenseNotes = document.getElementById("expense-notes");

// نام دسته‌بندی‌ها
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

// فرمت مبلغ
function formatExpenseAmount(amount) {
  return Number(amount).toLocaleString("fa-IR") + " تومان";
}

// نمایش فهرست هزینه‌ها
async function loadExpenses() {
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
        "background:#fafbfc;border:1px solid #e8ebf0;border-radius:12px;padding:15px;margin-bottom:10px;";

      const title = document.createElement("h4");
      title.textContent = expense.title;
      title.style.margin = "0 0 10px";

      const amount = document.createElement("p");
      amount.textContent = formatExpenseAmount(expense.amount);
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
      date.textContent = "تاریخ: " + expense.date;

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
    console.error(error);
    alert("دریافت فهرست هزینه‌ها ناموفق بود.");
  }
}

// ثبت هزینه جدید
expenseForm.addEventListener("submit", async event => {
  event.preventDefault();

  const amount = Number(expenseAmount.value);

  if (
    !expenseTitle.value.trim() ||
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    !expenseDate.value
  ) {
    alert("لطفاً اطلاعات هزینه را به‌درستی وارد کنید.");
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

    alert("هزینه با موفقیت ثبت شد.");

    expenseForm.reset();
    await loadExpenses();

  } catch (error) {
    console.error(error);
    alert("ثبت هزینه با مشکل مواجه شد.");
  }
});

// حذف هزینه
async function removeExpense(id, title) {
  const confirmed = confirm(
    "آیا از حذف هزینه «" + title + "» مطمئن هستید؟"
  );

  if (!confirmed) return;

  try {
    await deleteRecord("expenses", id);
    await loadExpenses();

    alert("هزینه حذف شد.");

  } catch (error) {
    console.error(error);
    alert("حذف هزینه ناموفق بود.");
  }
}

