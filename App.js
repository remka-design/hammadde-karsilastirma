
const photo1 = document.getElementById("photo1");
const photo2 = document.getElementById("photo2");

const preview1 = document.getElementById("preview1");
const preview2 = document.getElementById("preview2");

const compareButton = document.getElementById("compare");
const results = document.getElementById("results");

function showPreview(input, preview) {
  input.addEventListener("change", function () {
    const file = input.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Lütfen bir resim dosyası seçin.");
      input.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
      preview.src = event.target.result;
      preview.style.display = "block";
    };

    reader.readAsDataURL(file);
  });
}

showPreview(photo1, preview1);
showPreview(photo2, preview2);

compareButton.addEventListener("click", function () {
  if (!photo1.files.length || !photo2.files.length) {
    alert("Lütfen karşılaştırmak için iki fotoğraf da yükleyin.");
    return;
  }

  results.innerHTML = `
    <h2>Fotoğraflar hazır!</h2>
    <p>Birinci fotoğraf: ${photo1.files[0].name}</p>
    <p>İkinci fotoğraf: ${photo2.files[0].name}</p>
    <p>Fotoğraflar yüklendi. Hammadde okuma ve teknik karşılaştırma modülü bir sonraki aşamada eklenecek.</p>
  `;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.error("PWA kayıt hatası:", error));
  });
}

