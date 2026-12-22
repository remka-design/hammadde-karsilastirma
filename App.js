
const photo1 = document.getElementById("photo1");
const photo2 = document.getElementById("photo2");

const preview1 = document.getElementById("preview1");
const preview2 = document.getElementById("preview2");

const compareButton = document.getElementById("compare");
const results = document.getElementById("results");

function loadImage(input, preview) {
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Lütfen bir fotoğraf seçin.");
      input.value = "";
      return;
    }

    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  });
}

loadImage(photo1, preview1);
loadImage(photo2, preview2);

async function readImage(file, label) {
  results.textContent = label + " okunuyor...";

  const worker = await Tesseract.createWorker("tur+eng");

  try {
    const result = await worker.recognize(file);
    return result.data.text;
  } finally {
    await worker.terminate();
  }
}

compareButton.addEventListener("click", async () => {
  const file1 = photo1.files[0];
  const file2 = photo2.files[0];

  if (!file1 || !file2) {
    results.textContent = "Lütfen iki fotoğrafı da yükleyin.";
    return;
  }

  if (!window.Tesseract) {
    results.textContent =
      "OCR motoru yüklenemedi. İnternet bağlantınızı kontrol edin.";
    return;
  }

  compareButton.disabled = true;
  compareButton.textContent = "FOTOĞRAFLAR OKUNUYOR...";

  try {
    const text1 = await readImage(file1, "Birinci fotoğraf");
    const text2 = await readImage(file2, "İkinci fotoğraf");

    results.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = "OCR Okuma Sonuçları";
    results.appendChild(heading);

    function addResult(title, content) {
      const h3 = document.createElement("h3");
      h3.textContent = title;

      const pre = document.createElement("pre");
      pre.textContent = content || "Metin okunamadı.";

      results.append(h3, pre);
    }

    addResult("Birinci fotoğraf", text1);
    addResult("İkinci fotoğraf", text2);

    const note = document.createElement("p");
    note.textContent =
      "Metinler okundu. Hammadde eşleştirme aşaması henüz eklenmedi.";
    results.appendChild(note);

  } catch (error) {
    console.error(error);
    results.textContent =
      "Fotoğraf okunurken hata oluştu. Daha net bir fotoğraf deneyin.";
  } finally {
    compareButton.disabled = false;
    compareButton.textContent = "HAMMADDELERİ KARŞILAŞTIR";
  }
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js")
    .catch(error => console.error(error));
}
