
const photo1 = document.getElementById("photo1");
const photo2 = document.getElementById("photo2");
const preview1 = document.getElementById("preview1");
const preview2 = document.getElementById("preview2");
const compareButton = document.getElementById("compare");
const results = document.getElementById("results");

function showPreview(input, preview) {
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Lütfen resim dosyası seçin.");
      input.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = event => {
      preview.src = event.target.result;
      preview.style.display = "block";
    };

    reader.readAsDataURL(file);
  });
}

showPreview(photo1, preview1);
showPreview(photo2, preview2);

compareButton.addEventListener("click", () => {
  if (!photo1.files[0] || !photo2.files[0]) {
    results.innerHTML =
      "<h2>Eksik fotoğraf</h2><p>Lütfen iki fotoğrafı da yükleyin.</p>";
    return;
  }

  results.innerHTML = `
    <h2>Fotoğraflar başarıyla yüklendi</h2>
    <p>Birinci belge: ${photo1.files[0].name}</p>
    <p>İkinci belge: ${photo2.files[0].name}</p>
    <p>Fotoğraflar karşılaştırma için hazır.</p>
    <p><strong>Hammadde analizi henüz etkinleştirilmedi.</strong></p>
  `;

  results.scrollIntoView({ behavior: "smooth" });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.error(error));
  });
}


