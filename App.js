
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

    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  });
}

loadImage(photo1, preview1);
loadImage(photo2, preview2);

async function readImage(file) {
  const worker = await Tesseract.createWorker("tur+eng");

  try {
    const result = await worker.recognize(file);
    return result.data.text;
  } finally {
    await worker.terminate();
  }
}

function parseRecipe(text) {
  const items = [];

  text.split(/\r?\n/).forEach(line => {
    const match = line.match(
      /^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(?:kg|kgs|kilogram)?\s*$/i
    );

    if (!match) return;

    const name = match[1].trim();
    const amount = Number(match[2].replace(",", "."));

    if (name.length < 2 || !Number.isFinite(amount)) return;

    items.push({ name, kg: amount });
  });

  return items;
}

function normalize(name) {
  return name
    .toLocaleLowerCase("tr")
    .replace(/[.,;:()[\]{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.kg, 0);
}

function compareRecipes(first, second) {
  const total1 = calculateTotal(first);
  const total2 = calculateTotal(second);

  const matched = [];
  const missing = [];
  const extra = [];

  const remaining = [...second];

  first.forEach(item => {
    const index = remaining.findIndex(
      other => normalize(item.name) === normalize(other.name)
    );

    if (index === -1) {
      missing.push(item);
      return;
    }

    const other = remaining[index];
    remaining.splice(index, 1);

    const percent1 = total1 ? item.kg / total1 * 100 : 0;
    const percent2 = total2 ? other.kg / total2 * 100 : 0;

    matched.push({
      name: item.name,
      kg1: item.kg,
      kg2: other.kg,
      difference: other.kg - item.kg,
      percent1,
      percent2,
      percentDifference: percent2 - percent1
    });
  });

  extra.push(...remaining);

  return { total1, total2, matched, missing, extra };
}

function showReport(report) {
  results.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = "Reçete Karşılaştırma Raporu";
  results.appendChild(heading);

  const totals = document.createElement("p");
  totals.textContent =
    `Reçete 1 toplamı: ${report.total1.toFixed(2)} kg | ` +
    `Reçete 2 toplamı: ${report.total2.toFixed(2)} kg`;
  results.appendChild(totals);

  const table = document.createElement("table");
  table.style.width = "100%";
  table.style.borderCollapse = "collapse";

  const header = document.createElement("tr");

  [
    "Hammadde",
    "1. Reçete kg",
    "2. Reçete kg",
    "Kg farkı",
    "1. Reçete %",
    "2. Reçete %",
    "% farkı"
  ].forEach(value => {
    const th = document.createElement("th");
    th.textContent = value;
    th.style.borderBottom = "1px solid #ccc";
    th.style.padding = "6px";
    header.appendChild(th);
  });

  table.appendChild(header);

  report.matched.forEach(item => {
    const tr = document.createElement("tr");

    [
      item.name,
      item.kg1.toFixed(2),
      item.kg2.toFixed(2),
      item.difference.toFixed(2),
      item.percent1.toFixed(2),
      item.percent2.toFixed(2),
      item.percentDifference.toFixed(2)
    ].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      td.style.padding = "6px";
      td.style.borderBottom = "1px solid #eee";
      tr.appendChild(td);
    });

    table.appendChild(tr);
  });

  results.appendChild(table);

  function addList(title, items) {
    const h3 = document.createElement("h3");
    h3.textContent = title;
    results.appendChild(h3);

    const ul = document.createElement("ul");

    items.forEach(item => {
      const li = document.createElement("li");
      li.textContent = `${item.name} - ${item.kg} kg`;
      ul.appendChild(li);
    });

    if (!items.length) {
      const li = document.createElement("li");
      li.textContent = "Bulunamadı.";
      ul.appendChild(li);
    }

    results.appendChild(ul);
  }

  addList("Birinci reçetede olup ikincide olmayanlar", report.missing);
  addList("İkinci reçetede olup birincide olmayanlar", report.extra);

  const note = document.createElement("p");
  note.textContent =
    "Yalnızca aynı isimli hammaddeler eşleştirildi. " +
    "Bu rapor teknik kimyasal eşdeğerlik onayı değildir.";
  results.appendChild(note);
}

compareButton.addEventListener("click", async () => {
  const file1 = photo1.files[0];
  const file2 = photo2.files[0];

  if (!file1 || !file2) {
    alert("Lütfen iki reçete fotoğrafını da yükleyin.");
    return;
  }

  compareButton.disabled = true;
  compareButton.textContent = "REÇETELER OKUNUYOR...";

  try {
    const text1 = await readImage(file1);
    const text2 = await readImage(file2);

    const recipe1 = parseRecipe(text1);
    const recipe2 = parseRecipe(text2);

    if (!recipe1.length || !recipe2.length) {
      results.textContent =
        "Hammadde ve kg miktarları okunamadı. " +
        "Fotoğrafların netliğini ve tablo biçimini kontrol edin.";
      return;
    }

    const report = compareRecipes(recipe1, recipe2);
    showReport(report);

  } catch (error) {
    console.error(error);
    results.textContent =
      "İşlem sırasında hata oluştu: " + error.message;
  } finally {
    compareButton.disabled = false;
    compareButton.textContent = "HAMMADDELERİ KARŞILAŞTIR";
  }
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./service-worker.js")
    .catch(console.error);
}
