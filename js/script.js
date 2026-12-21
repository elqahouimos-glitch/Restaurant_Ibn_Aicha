let currentLang = localStorage.getItem("ibn_aicha_lang") || "ar";

window.addEventListener("DOMContentLoaded", () => {
  applyLanguage();
});

function toggleLang() {
  currentLang = currentLang === "ar" ? "fr" : "ar";
  localStorage.setItem("ibn_aicha_lang", currentLang);
  applyLanguage();
}

function applyLanguage() {
  const htmlRoot = document.getElementById("htmlRoot");
  const langBtn = document.getElementById("langBtn");

  htmlRoot.lang = currentLang;
  htmlRoot.dir = currentLang === "ar" ? "rtl" : "ltr";
  langBtn.textContent = currentLang === "ar" ? "🌐 Français" : "🌐 العربية";

  document.querySelectorAll("[data-ar]").forEach((el) => {
    el.textContent = el.getAttribute(`data-${currentLang}`);
  });
}


function filterMenu(category, btn) {
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  document.querySelectorAll(".menu-item").forEach((item) => {
    if (category === "all" || item.getAttribute("data-cat") === category) {
      item.style.display = "block";
    } else {
      item.style.display = "none";
    }
  });
}

function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("active");
}

function handleSubscribe(e) {
  e.preventDefault();
  const msg =
    currentLang === "ar"
      ? "✅ شكراً لاشتراكك! ستصلك عروض مطعم ابن عائشة بالمحمدية قريباً."
      : "✅ Merci pour votre inscription ! Vous recevrez bientôt les offres du Restaurant Ibn Aicha.";
  alert(msg);
  e.target.reset();
}

// تشغيل زر الصعود للأعلى
const scrollTopBtn = document.getElementById("scrollTopBtn");
window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    scrollTopBtn.classList.add("show");
  } else {
    scrollTopBtn.classList.remove("show");
  }
});
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}
