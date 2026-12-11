

const DB_NAME = "DecoritoDatabase";
const DB_VERSION = 1;

let dbInstance = null;

// باز کردن یا ساخت دیتابیس
function openDatabase() {
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // مشتریان
      if (!db.objectStoreNames.contains("customers")) {
        const customers = db.createObjectStore("customers", {
          keyPath: "id",
          autoIncrement: true
        });

        customers.createIndex("name", "name", {
          unique: false
        });

        customers.createIndex("phone", "phone", {
          unique: false
        });
      }

      // فاکتورها
      if (!db.objectStoreNames.contains("invoices")) {
        db.createObjectStore("invoices", {
          keyPath: "id",
          autoIncrement: true
        });
      }

      // پرداخت‌ها
      if (!db.objectStoreNames.contains("payments")) {
        db.createObjectStore("payments", {
          keyPath: "id",
          autoIncrement: true
        });
      }

      // خدمات دکوراسیون
      if (!db.objectStoreNames.contains("services")) {
        db.createObjectStore("services", {
          keyPath: "id",
          autoIncrement: true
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
  });
}

// افزودن اطلاعات
async function addRecord(storeName, data) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const request = transaction.objectStore(storeName).add(data);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// دریافت تمام اطلاعات
async function getAllRecords(storeName) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const request = transaction.objectStore(storeName).getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// دریافت یک مورد با شناسه
async function getRecord(storeName, id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const request = transaction.objectStore(storeName).get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ویرایش اطلاعات
async function updateRecord(storeName, data) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const request = transaction.objectStore(storeName).put(data);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// حذف اطلاعات
async function deleteRecord(storeName, id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const request = transaction.objectStore(storeName).delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

console.log("Decorito Database is ready!");
