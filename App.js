
const photo1 = document.getElementById("photo1");
const photo2 = document.getElementById("photo2");

const preview1 = document.getElementById("preview1");
const preview2 = document.getElementById("preview2");

const results = document.getElementById("results");
const compareButton = document.getElementById("compare");

function loadImage(input, preview) {
  input.addEventListener("change", function () {
    const file = this.files && this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Lütfen bir fotoğraf seçin.");
      return;
    }

    const imageURL = URL.createObjectURL(file);

    preview.onload = function () {
      preview.style.display = "block";
    };

    preview.onerror = function () {
      alert("Fotoğraf görüntülenemedi.");
    };

    preview.src = imageURL;
  });
}

loadImage(photo1, preview1);
loadImage(photo2, preview2);

compareButton.addEventListener("click", function () {
  if (!photo1.files.length || !photo2.files.length) {
    results.innerHTML = "<h2>İki fotoğrafı da yükleyin.</h2>";
    return;
  }

  results.innerHTML = `
    <h2>Fotoğraflar başarıyla yüklendi!</h2>
    <p>Birinci fotoğraf: ${photo1.files[0].name}</p>
    <p>İkinci fotoğraf: ${photo2.files[0].name}</p>
    <p>Teknik karşılaştırma modülü hazırlanıyor.</p>
  `;
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js")
    .catch(error => console.error("Service Worker:", error));
}
