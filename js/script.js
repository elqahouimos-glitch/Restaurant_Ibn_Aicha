// استخدام اللغة المحفوظة إن كانت مدعومة، والبدء بالعربية خلاف ذلك.
const savedLanguage = localStorage.getItem("ibn_aicha_lang");
let currentLang = savedLanguage === "fr" ? "fr" : "ar";

// رقم واتساب الرسمي الذي تستقبل عليه الطلبات والحجوزات
const whatsappNumber = "212600000000";

// مصفوفة أصناف السلة مع الاسم والسعر والكمية
let cart = loadCart();

// مؤشر الشريحة الحالية في سلايدر الترحيب
let currentSlide = 0;

// معرّف مؤقت التبديل التلقائي للسلايدر
let sliderTimer = null;

// تشغيل جميع ميزات الصفحة بعد اكتمال تحميلها
document.addEventListener("DOMContentLoaded", () => {
  initializeLanguage();
  initializeNavigation();
  initializeSlider();
  initializeFilters();
  initializeCart();
  initializeReservation();
  initializeGallery();
  initializeReveal();
  initializeBackToTop();
});

// تحميل عناصر السلة الصالحة فقط لتجنب تعطل الواجهة بسبب بيانات قديمة أو تالفة.
function loadCart() {
  const savedCart = localStorage.getItem("ibn_aicha_cart");

  if (!savedCart) {
    return [];
  }

  try {
    const parsedCart = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart)) {
      return [];
    }

    return parsedCart.filter(
      (item) =>
        item &&
        typeof item.key === "string" &&
        typeof item.nameAr === "string" &&
        typeof item.nameFr === "string" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch (error) {
    console.error("تعذر قراءة بيانات سلة الطلبات المحفوظة.", error);
    return [];
  }
}

// حفظ السلة الحالية في التخزين المحلي
function saveCart() {
  localStorage.setItem("ibn_aicha_cart", JSON.stringify(cart));
}

// تهيئة تبديل العربية والفرنسية وتطبيق اللغة المحفوظة
function initializeLanguage() {
  const langButton = document.getElementById("langBtn");

  langButton.addEventListener("click", toggleLang);

  applyLanguage();
}

// تبديل اللغة دون تغيير حالة السلة الجانبية
function toggleLang() {
  currentLang = currentLang === "ar" ? "fr" : "ar";
  localStorage.setItem("ibn_aicha_lang", currentLang);
  applyLanguage();
}

// تحديث اتجاه الصفحة والنصوص والزر بحسب اللغة المختارة
function applyLanguage() {
  const htmlRoot = document.getElementById("htmlRoot");
  const langButton = document.getElementById("langBtn");

  htmlRoot.lang = currentLang;
  htmlRoot.dir = currentLang === "ar" ? "rtl" : "ltr";
  langButton.textContent = currentLang === "ar" ? "🌐 Français" : "🌐 العربية";

  document.querySelectorAll("[data-ar]").forEach((element) => {
    const translatedText = element.getAttribute(`data-${currentLang}`);
    if (translatedText) {
      element.textContent = translatedText;
    }
  });

  document.querySelectorAll("[data-ar-placeholder]").forEach((element) => {
    const translatedPlaceholder = element.getAttribute(
      `data-${currentLang}-placeholder`,
    );
    if (translatedPlaceholder) {
      element.setAttribute("placeholder", translatedPlaceholder);
    }
  });

  renderCart();
}

// تهيئة قائمة الهاتف وإغلاقها عند اختيار رابط
function initializeNavigation() {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// إعداد سلايدر الترحيب الآلي ونقاط التنقل وأزرار الاتجاه
function initializeSlider() {
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dotsContainer = document.getElementById("heroDots");
  const previousButton = document.getElementById("heroPrev");
  const nextButton = document.getElementById("heroNext");

  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "hero-dot";
    dot.setAttribute("aria-label", `عرض الشريحة ${index + 1}`);
    dot.addEventListener("click", () => {
      showSlide(index);
      restartSlider();
    });
    dotsContainer.appendChild(dot);
  });

  previousButton.addEventListener("click", () => {
    showSlide(currentSlide - 1);
    restartSlider();
  });

  nextButton.addEventListener("click", () => {
    showSlide(currentSlide + 1);
    restartSlider();
  });

  showSlide(0);
  restartSlider();

  // إيقاف الحركة المؤقتة عندما تكون الصفحة غير مرئية
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearInterval(sliderTimer);
    } else {
      restartSlider();
    }
  });

  // تحديث الواجهة لإظهار الشريحة المطلوبة فقط
  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("active", slideIndex === currentSlide);
    });

    [...dotsContainer.children].forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === currentSlide);
    });
  }

  // إعادة تشغيل المؤقت بعد التفاعل اليدوي
  function restartSlider() {
    window.clearInterval(sliderTimer);
    sliderTimer = window.setInterval(() => {
      showSlide(currentSlide + 1);
    }, 5500);
  }
}

// تصفية أصناف قائمة الطعام بحسب التصنيف المختار
function initializeFilters() {
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const menuItems = [...document.querySelectorAll(".menu-item")];

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.category;

      filterButtons.forEach((filterButton) => {
        filterButton.classList.toggle("active", filterButton === button);
      });

      menuItems.forEach((item) => {
        const isVisible = category === "all" || item.dataset.cat === category;
        item.classList.toggle("hidden", !isVisible);
        // العناصر التي كانت مخفية قبل أول ظهور تحتاج إلى نمط الظهور بعد إظهارها.
        if (isVisible) {
          item.classList.add("visible");
        }
      });
    });
  });
}

// تهيئة السلة وربط أزرار الإضافة والتعديل والإرسال
function initializeCart() {
  const cartTrigger = document.getElementById("cartTrigger");
  const cartClose = document.getElementById("cartClose");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartSubmit = document.getElementById("cartSubmit");
  const cartItems = document.getElementById("cartItems");

  document.querySelectorAll(".add-cart").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button);
      openCart();
    });
  });

  cartTrigger.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  drawerOverlay.addEventListener("click", closeCart);
  cartDrawer.addEventListener("click", (event) => {
    event.stopPropagation();
  });
  // معالج واحد للأزرار المتجددة يمنع إعادة ربط الأحداث بعد كل تحديث للسلة.
  cartItems.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const actionButton = event.target.closest("button[data-action]");
    if (actionButton && cartItems.contains(actionButton)) {
      updateCartItem(actionButton.dataset.key, actionButton.dataset.action);
    }
  });
  cartSubmit.addEventListener("click", sendCartToWhatsApp);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
    }
  });

  renderCart();

  // فتح السلة وإتاحة التنقل من لوحة المفاتيح
  function openCart() {
    cartDrawer.classList.add("active");
    drawerOverlay.classList.add("active");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  // إغلاق السلة وإعادة تمرير الصفحة
  function closeCart() {
    cartDrawer.classList.remove("active", "open");
    drawerOverlay.classList.remove("active", "open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
}

// إضافة صنف إلى السلة أو زيادة كميته إن كان موجوداً
function addToCart(button) {
  const itemKey = `${button.dataset.nameAr}-${button.dataset.price}`;
  const existingItem = cart.find((item) => item.key === itemKey);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      key: itemKey,
      nameAr: button.dataset.nameAr,
      nameFr: button.dataset.nameFr,
      price: Number(button.dataset.price),
      quantity: 1,
    });
  }

  saveCart();
  renderCart();

  const cartCount = document.getElementById("cartCount");
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth;
  cartCount.classList.add("bump");
}

// رسم الأصناف والمجموع والعداد في واجهة السلة
function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartEmpty = document.getElementById("cartEmpty");
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");
  const cartSubmit = document.getElementById("cartSubmit");

  cartItems.replaceChildren();

  cart.forEach((item) => {
    const row = document.createElement("article");
    row.className = "cart-row";
    const itemName = currentLang === "ar" ? item.nameAr : item.nameFr;
    const itemTotal = item.price * item.quantity;
    const details = document.createElement("div");
    const heading = document.createElement("h3");
    heading.textContent = itemName;

    const unitPrice = document.createElement("small");
    unitPrice.textContent = `${item.price} DH × ${item.quantity}`;

    const controls = document.createElement("div");
    controls.className = "cart-controls";

    // إنشاء كل زر كنص وسمات DOM آمنة بدلاً من تفسير بيانات التخزين كـ HTML.
    const decreaseButton = createCartActionButton(
      "decrease",
      item.key,
      "−",
      currentLang === "ar" ? "تقليل الكمية" : "Diminuer la quantité",
    );
    const quantity = document.createElement("span");
    quantity.textContent = String(item.quantity);
    const increaseButton = createCartActionButton(
      "increase",
      item.key,
      "+",
      currentLang === "ar" ? "زيادة الكمية" : "Augmenter la quantité",
    );
    const removeButton = createCartActionButton(
      "remove",
      item.key,
      currentLang === "ar" ? "حذف" : "Supprimer",
      currentLang === "ar" ? "حذف الصنف" : "Supprimer l'article",
    );
    removeButton.className = "remove-item";

    controls.append(decreaseButton, quantity, increaseButton, removeButton);
    details.append(heading, unitPrice, controls);

    const rowPrice = document.createElement("strong");
    rowPrice.className = "cart-row-price";
    rowPrice.textContent = `${itemTotal} DH`;
    row.append(details, rowPrice);

    cartItems.appendChild(row);
  });

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  cartCount.textContent = String(totalQuantity);
  cartTotal.textContent = `${totalPrice} DH`;
  cartEmpty.classList.toggle("hidden", cart.length > 0);
  cartSubmit.disabled = cart.length === 0;
}

// إنشاء زر تحكم بالسلة مع حفظ بيانات الفعل في سمات DOM.
function createCartActionButton(action, key, label, accessibleLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action;
  button.dataset.key = key;
  button.setAttribute("aria-label", accessibleLabel);
  button.textContent = label;
  return button;
}

// تعديل كمية صنف أو حذف الصنف بالكامل
function updateCartItem(key, action) {
  const item = cart.find((cartItem) => cartItem.key === key);

  if (!item) {
    return;
  }

  if (action === "increase") {
    item.quantity += 1;
  } else if (action === "decrease") {
    item.quantity -= 1;
  } else if (action === "remove") {
    cart = cart.filter((cartItem) => cartItem.key !== key);
  }

  if (item.quantity <= 0) {
    cart = cart.filter((cartItem) => cartItem.key !== key);
  }

  saveCart();
  renderCart();
}

// تجهيز تفاصيل الطلب وفتح واتساب للطلب النهائي
function sendCartToWhatsApp() {
  if (cart.length === 0) {
    return;
  }

  const heading = currentLang === "ar" ? "طلب من مطعم ابن عائشة" : "Commande Restaurant Ibn Aicha";
  const lines = cart.map((item) => {
    const name = currentLang === "ar" ? item.nameAr : item.nameFr;
    return `- ${name} × ${item.quantity} = ${item.price * item.quantity} DH`;
  });
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const note = document.getElementById("cartNote").value.trim();
  const noteLabel = currentLang === "ar" ? "ملاحظات" : "Notes";
  const noteLine = note ? `\n${noteLabel}: ${note}` : "";
  const message = `${heading}\n${lines.join("\n")}\nالمجموع / Total: ${total} DH${noteLine}`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

// تهيئة حجز الطاولة وتحديد أقل تاريخ متاح
function initializeReservation() {
  const reservationForm = document.getElementById("reservationForm");
  const reserveDate = document.getElementById("reserveDate");
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);

  reserveDate.min = localDate.toISOString().split("T")[0];

  reservationForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("reserveName").value.trim();
    const people = document.getElementById("reservePeople").value;
    const date = reserveDate.value;
    const time = document.getElementById("reserveTime").value;
    const heading =
      currentLang === "ar" ? "طلب حجز طاولة" : "Demande de réservation";
    const message =
      currentLang === "ar"
        ? `${heading}\nالاسم: ${name}\nعدد الأشخاص: ${people}\nالتاريخ: ${date}\nالوقت: ${time}`
        : `${heading}\nNom: ${name}\nPersonnes: ${people}\nDate: ${date}\nHeure: ${time}`;
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}

// تهيئة معرض الصور وفتح الصورة المختارة في نافذة تكبير
function initializeGallery() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxClose = document.getElementById("lightboxClose");

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      lightboxImage.src = item.dataset.image;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeLightbox();
    }
  });

  // إغلاق نافذة التكبير وإعادة تمرير الصفحة
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImage.src = "";
    document.body.style.overflow = "";
  }
}

// كشف العناصر عند تمرير الصفحة لإضافة حركة ظهور سلسة
function initializeReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("visible"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealElements.forEach((element) => revealObserver.observe(element));
}

// إظهار زر الصعود للأعلى عند النزول في الصفحة
function initializeBackToTop() {
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("visible", window.scrollY > 520);
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
