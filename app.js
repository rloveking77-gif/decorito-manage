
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

// تغییر صفحه
function showPage(page) {
  dashboardView.hidden = true;
  customersView.hidden = true;

  document.getElementById("invoices-view").hidden = true;
  document.getElementById("preinvoices-view").hidden = true;
  document.getElementById("settings-view").hidden = true;

  const target = document.getElementById(page + "-view");

  if (target) {
    target.hidden = false;
  }
}

// منوی اصلی
document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;
    showPage(page);

    if (page === "customers") {
      loadCustomers();
    }
  });
});

// بازگشت
document.getElementById("back-to-dashboard").addEventListener("click", () => {
  showPage("dashboard");
});

// دریافت اطلاعات مشتریان
async function loadCustomers() {
  try {
    customers = await getAllRecords("customers");
    renderCustomers();
  } catch (error) {
    console.error(error);
    alert("دریافت اطلاعات مشتریان ناموفق بود.");
  }
}

// نمایش فهرست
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
      "display:flex;gap:8px;margin-top:14px;";

    const editButton = document.createElement("button");
    editButton.textContent = "ویرایش";
    editButton.style.cssText =
      "flex:1;padding:10px;border:0;border-radius:8px;background:#172033;color:white;font-size:13px;";

    editButton.addEventListener("click", () => {
      editCustomer(customer.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "حذف";
    deleteButton.style.cssText =
      "flex:1;padding:10px;border:0;border-radius:8px;background:#fbe9e9;color:#b42318;font-size:13px;";

    deleteButton.addEventListener("click", () => {
      removeCustomer(customer.id, customer.name);
    });

    buttons.append(editButton, deleteButton);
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

// ورود به حالت ویرایش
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

