
const welcomeTitle = document.querySelector(".welcome h2");
const welcomeText = document.querySelector(".welcome p");
const menuButtons = document.querySelectorAll(".menu button");

const pages = {
  "مدیریت مشتریان": {
    title: "مدیریت مشتریان",
    description: "در این بخش می‌توانیم مشتریان دکوریتو را ثبت و اطلاعات آن‌ها را مدیریت کنیم."
  },
  "فاکتورها": {
    title: "فاکتورهای شما",
    description: "در این بخش فاکتورهای صادرشده و سوابق آن‌ها نمایش داده می‌شوند."
  },
  "پیش‌فاکتورها": {
    title: "پیش‌فاکتورها",
    description: "اینجا می‌توانیم پیش‌فاکتور بسازیم و بعداً آن را به فاکتور تبدیل کنیم."
  },
  "تنظیمات": {
    title: "تنظیمات برنامه",
    description: "اطلاعات کسب‌وکار، لوگو، قالب فاکتور و تنظیمات برنامه در این قسمت قرار می‌گیرند."
  }
};

menuButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const page = pages[button.textContent.trim()];

    if (!page) return;

    welcomeTitle.textContent = page.title;
    welcomeText.textContent = page.description;

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
});

console.log("Decorito Manager is running!");


// ثبت Service Worker برای اجرای آفلاین
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js");

      console.log("Service Worker registered:", registration.scope);
    } catch (error) {
      console.error("Service Worker registration failed:", error);
    }
  });
}

                          
