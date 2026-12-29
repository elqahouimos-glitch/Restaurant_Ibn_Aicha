// إضافة الخريطة ورابط الاتجاهات بعد تجهيز عناصر الصفحة
document.addEventListener("DOMContentLoaded", () => {
  const mapContainer = document.getElementById("kasbah-map-container");

  // لا ننشئ محتوى الخريطة إن لم يكن قسمها موجوداً في الصفحة.
  if (!mapContainer) {
    return;
  }

  // تحميل الخريطة مباشرةً لتفادي تأخر ظهورها داخل حاوية متحركة على الهاتف.
  const mapWrapper = document.createElement("div");
  mapWrapper.className = "map-wrapper";

  const mapFrame = document.createElement("iframe");
  mapFrame.loading = "eager";
  mapFrame.src =
    "https://www.openstreetmap.org/export/embed.html?bbox=-7.3940%2C33.6955%2C-7.3795%2C33.7035&layer=mapnik&marker=33.6994%2C-7.3868";
  mapFrame.title = "خريطة مطعم ابن عائشة";
  mapWrapper.appendChild(mapFrame);

  // تجهيز رابط الاتجاهات وسماته الثنائية لتحديث لغته مع بقية الموقع.
  const directionsLink = document.createElement("a");
  directionsLink.className = "btn btn-primary map-link";
  directionsLink.href =
    "https://www.google.com/maps/search/?api=1&query=33.6994,-7.3868";
  directionsLink.target = "_blank";
  directionsLink.rel = "noopener noreferrer";
  directionsLink.dataset.ar = "فتح الاتجاهات";
  directionsLink.dataset.fr = "Ouvrir l'itinéraire";

  // مزامنة نص الرابط مع لغة الصفحة الحالية.
  const updateDirectionsText = () => {
    directionsLink.textContent =
      document.documentElement.dir === "rtl"
        ? directionsLink.dataset.ar
        : directionsLink.dataset.fr;
  };

  updateDirectionsText();
  mapContainer.append(mapWrapper, directionsLink);
  // إظهار الحاوية بعد إضافة محتواها كي لا تبقى شفافة إذا أخفق رصد التقاطع.
  mapContainer.classList.add("visible");

  // إعادة قراءة اتجاه الصفحة بعد تبديل اللغة في شريط التنقل.
  document.getElementById("langBtn").addEventListener("click", () => {
    window.setTimeout(updateDirectionsText, 0);
  });
});
