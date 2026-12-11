
// عناصر اصلی صفحات
const dashboardView = document.getElementById("dashboard-view");
const customersView = document.getElementById("customers-view");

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

// راه‌اندازی دیتابیس و برنامه
async function initializeApp() {
  try {
    await openDatabase();
    console.log("Database is ready");
    await loadCustomers();
  } catch (error) {
    console.error("Database error:", error);
    alert("خطا در راه‌اندازی پایگاه داده. برنامه را دوباره باز کنید.");
  }
}

// نمایش صفحات
function showPage(page) {
  dashboardView.hidden = true;
  customersView.hidden = true;

  document.getElementById("invoices-view").hidden = true;
  document.getElementById("preinvoices-view").hidden = true;
  document.getElementById("settings-view").hidden = true;

  if (page === "dashboard") {
    dashboardView.hidden = false;
  } else {
    const target = document.getElementById(page + "-view");
    if (target) target.hidden = false;
  }
}

// دکمه‌های منوی اصلی
document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;
    showPage(page);

    if (page === "customers") {
      loadCustomers();
    }
  });
});

// بازگشت به صفحه اصلی
document.getElementById("back-to-dashboard").addEventListener("click", () => {
  showPage("dashboard");
});

// دریافت مشتریان از دیتابیس
async function loadCustomers() {
  try {
    customers = await getAllRecords("customers");
    renderCustomers();
  } catch (error) {
    console.error("Load customers error:", error);
    alert("دریافت فهرست مشتریان با مشکل مواجه شد.");
  }
}

// نمایش فهرست مشتریان
function renderCustomers() {
  const searchText = customerSearch.value.trim().toLowerCase();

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
      "background:#fafbfc;border:1px solid #e8ebf0;border-radius:12px;padding:15px;";

    const name = document.createElement("h4");
    name.textContent = customer.name;
    name.style.margin = "0 0 10px";

    const phone = document.createElement("p");
    phone.textContent = customer.phone
      ? "تماس: " + customer.phone
      : "شماره تماس ثبت نشده";
    phone.style.cssText = "font-size:13px;color:#687386;margin:5px 0;";

    const address = document.createElement("p");
    address.textContent = customer.address || "آدرس ثبت نشده";
    address.style.cssText = "font-size:12px;color:#8992a1;margin:5px 0;";

    card.append(name, phone, address);
    customerList.appendChild(card);
  });
}

// ثبت مشتری جدید
customerForm.addEventListener("submit", async event => {
  event.preventDefault();

  const name = customerName.value.trim();

  if (!name) {
    alert("لطفاً نام مشتری را وارد کنید.");
    return;
  }

  const customerData = {
    name: name,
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
    } else {
      customerData.createdAt = new Date().toISOString();
      await addRecord("customers", customerData);
    }

    resetCustomerForm();
    await loadCustomers();

    alert(id ? "اطلاعات مشتری ویرایش شد." : "مشتری با موفقیت ثبت شد.");

  } catch (error) {
    console.error("Save customer error:", error);
    alert("ذخیره اطلاعات با مشکل مواجه شد.");
  }
});

// جستجوی مشتری
customerSearch.addEventListener("input", renderCustomers);

// پاک کردن فرم
function resetCustomerForm() {
  customerForm.reset();
  customerId.value = "";
  formTitle.textContent = "ثبت مشتری جدید";
  saveButton.textContent = "ثبت مشتری";
  cancelEditButton.hidden = true;
}

// انصراف از ویرایش
cancelEditButton.addEventListener("click", resetCustomerForm);

// شروع برنامه
initializeApp();

// ثبت Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
      console.log("Service Worker registered");
    } catch (error) {
      console.error("Service Worker registration failed:", error);
    }
  });
}
