
const DB_NAME = "DecoritoDatabase";
const DB_VERSION = 3;

let dbInstance = null;

// ایجاد ایندکس در صورت نیاز
function ensureIndex(store, indexName, keyPath) {
  if (!store.indexNames.contains(indexName)) {
    store.createIndex(indexName, keyPath, {
      unique: false
    });
  }
}

// ساخت یا ارتقای ساختار دیتابیس
function openDatabase() {
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // مشتریان
      let customers;

      if (!db.objectStoreNames.contains("customers")) {
        customers = db.createObjectStore("customers", {
          keyPath: "id",
          autoIncrement: true
        });
      } else {
        customers = event.target.transaction.objectStore("customers");
      }

      ensureIndex(customers, "name", "name");
      ensureIndex(customers, "phone", "phone");

      // فاکتورها و پیش‌فاکتورها
      let invoices;

      if (!db.objectStoreNames.contains("invoices")) {
        invoices = db.createObjectStore("invoices", {
          keyPath: "id",
          autoIncrement: true
        });
      } else {
        invoices = event.target.transaction.objectStore("invoices");
      }

      ensureIndex(invoices, "customerId", "customerId");
      ensureIndex(invoices, "type", "type");
      ensureIndex(invoices, "date", "date");

      ensureIndex(
        invoices,
        "customerId_type",
        ["customerId", "type"]
      );

      // پرداخت‌ها
      let payments;

      if (!db.objectStoreNames.contains("payments")) {
        payments = db.createObjectStore("payments", {
          keyPath: "id",
          autoIncrement: true
        });
      } else {
        payments = event.target.transaction.objectStore("payments");
      }

      ensureIndex(payments, "customerId", "customerId");
      ensureIndex(payments, "invoiceId", "invoiceId");
      ensureIndex(payments, "date", "date");

      // خدمات دکوراسیون
      let services;

      if (!db.objectStoreNames.contains("services")) {
        services = db.createObjectStore("services", {
          keyPath: "id",
          autoIncrement: true
        });
      } else {
        services = event.target.transaction.objectStore("services");
      }

      ensureIndex(services, "name", "name");
      ensureIndex(services, "category", "category");

// فروشگاه هزینه‌ها
if (!db.objectStoreNames.contains("expenses")) {
  const expenses = db.createObjectStore("expenses", {
    keyPath: "id",
    autoIncrement: true
  });

  expenses.createIndex("date", "date", {
    unique: false
  });

  expenses.createIndex("category", "category", {
    unique: false
  });

  expenses.createIndex("scope", "scope", {
    unique: false
  });

  expenses.createIndex("customerId", "customerId", {
    unique: false
  });

  expenses.createIndex("invoiceId", "invoiceId", {
    unique: false
  });
}

      // تنظیمات برنامه
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", {
          keyPath: "key"
        });
      }
    };

    request.onsuccess = () => {
      dbInstance = request.result;

      dbInstance.onversionchange = () => {
        dbInstance.close();
        dbInstance = null;
      };

      resolve(dbInstance);
    };

    request.onerror = () => {
      reject(request.error);
    };

    request.onblocked = () => {
      console.warn("Database upgrade is blocked.");
    };
  });
}

// اجرای عملیات با مدیریت صحیح تراکنش
async function runTransaction(storeName, mode, operation) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    let transaction;
    let request;

    try {
      transaction = db.transaction(storeName, mode);
      request = operation(transaction.objectStore(storeName));
    } catch (error) {
      reject(error);
      return;
    }

    let result;

    request.onsuccess = () => {
      result = request.result;
    };

    request.onerror = () => {
      // اجازه می‌دهیم خطا به تراکنش منتقل شود.
      console.error("Database request failed:", request.error);
    };

    transaction.oncomplete = () => {
      resolve(result);
    };

    transaction.onerror = () => {
      reject(transaction.error || request.error);
    };

    transaction.onabort = () => {
      reject(
        transaction.error ||
        request.error ||
        new Error("Database transaction aborted.")
      );
    };
  });
}

// افزودن اطلاعات
async function addRecord(storeName, data) {
  return runTransaction(
    storeName,
    "readwrite",
    store => store.add(data)
  );
}

// دریافت تمام اطلاعات
async function getAllRecords(storeName) {
  return runTransaction(
    storeName,
    "readonly",
    store => store.getAll()
  );
}

// دریافت یک مورد با شناسه
async function getRecord(storeName, id) {
  return runTransaction(
    storeName,
    "readonly",
    store => store.get(id)
  );
}

// دریافت اطلاعات از طریق ایندکس
async function getRecordsByIndex(storeName, indexName, value) {
  return runTransaction(
    storeName,
    "readonly",
    store => store.index(indexName).getAll(value)
  );
}

// ویرایش اطلاعات
async function updateRecord(storeName, data) {
  return runTransaction(
    storeName,
    "readwrite",
    store => store.put(data)
  );
}

// حذف اطلاعات
async function deleteRecord(storeName, id) {
  await runTransaction(
    storeName,
    "readwrite",
    store => store.delete(id)
  );

  return true;
}

console.log("Decorito Database v2 is ready!");


// تهیه نسخه پشتیبان از تمام اطلاعات دیتابیس
async function exportDatabaseData() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const storeNames = Array.from(db.objectStoreNames);
    const transaction = db.transaction(storeNames, "readonly");

    const backup = {};

    storeNames.forEach(storeName => {
      const request = transaction
        .objectStore(storeName)
        .getAll();

      request.onsuccess = () => {
        backup[storeName] = request.result;
      };

      request.onerror = () => {
        console.error(
          "Backup error:",
          storeName,
          request.error
        );
      };
    });

    transaction.oncomplete = () => {
      resolve({
        app: "Decorito Manager",
        backupVersion: 1,
        exportedAt: new Date().toISOString(),
        databaseVersion: db.version,
        data: backup
      });
    };

    transaction.onerror = () => {
      reject(transaction.error);
    };

    transaction.onabort = () => {
      reject(
        transaction.error ||
        new Error("Backup transaction aborted.")
      );
    };
  });
}
