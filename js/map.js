// إضافة الخريطة ورابط الاتجاهات بعد تجهيز عناصر الصفحة
document.addEventListener("DOMContentLoaded", () => {
  const mapContainer = document.getElementById("kasbah-map-container");

  // إحداثيات المطعم: الرقم الأول هو خط العرض (Latitude)، والثاني خط الطول (Longitude).
  // لتغيير موضع الدبوس الأخضر حدّث الرقمين هنا: زِد خط الطول للتحرك شرقاً (يميناً على الخريطة)،
  // أو أنقصه للتحرك غرباً (يساراً)، وزِد خط العرض للتحرك شمالاً (أعلى)، أو أنقصه للتحرك جنوباً (أسفل).
  const restaurantCoordinates = {
    latitude: 33.69873771288394,
    longitude: -7.387799596903984,
  };

  // لا ننشئ محتوى الخريطة إن لم يكن قسمها موجوداً في الصفحة.
  if (!mapContainer) {
    return;
  }

  // تحميل الخريطة مباشرةً لتفادي تأخر ظهورها داخل حاوية متحركة على الهاتف.
  // يُحرّك هذا النطاق الخريطة حول الدبوس مع الإبقاء على مستوى التقريب الحالي.
  const mapBounds = {
    west: restaurantCoordinates.longitude - 0.00725,
    south: restaurantCoordinates.latitude - 0.004,
    east: restaurantCoordinates.longitude + 0.00725,
    north: restaurantCoordinates.latitude + 0.004,
  };
  const mapWrapper = document.createElement("div");
  mapWrapper.className = "map-wrapper";

  const mapFrame = document.createElement("iframe");
  mapFrame.loading = "eager";
  mapFrame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${mapBounds.west}%2C${mapBounds.south}%2C${mapBounds.east}%2C${mapBounds.north}&layer=mapnik&marker=${restaurantCoordinates.latitude}%2C${restaurantCoordinates.longitude}`;
  mapFrame.title = "خريطة مطعم ابن عائشة";
  mapWrapper.appendChild(mapFrame);

  // تجهيز رابط الاتجاهات وسماته الثنائية لتحديث لغته مع بقية الموقع.
  const directionsLink = document.createElement("a");
  directionsLink.className = "btn btn-primary map-link";
  directionsLink.href = `https://www.google.com/maps/search/?api=1&query=${restaurantCoordinates.latitude},${restaurantCoordinates.longitude}`;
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
