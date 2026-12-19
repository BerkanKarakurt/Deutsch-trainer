/* Yüklenen fotoğraf/PDF'i okur. ad = { sayfa, belge } dosya ve sayfa adlarının dili */
window.DTC = window.DTC || {};
DTC.belge = function (ad) {
  let pdfJsLoader = null;
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsLoader) return pdfJsLoader;
    pdfJsLoader = new Promise(resolve => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      s.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
          resolve(window.pdfjsLib);
        } else {
          pdfJsLoader = null;
          resolve(null);
        }
      };
      s.onerror = () => { pdfJsLoader = null; try { s.remove(); } catch (e) {} resolve(null); };
      document.head.appendChild(s);
    });
    return pdfJsLoader;
  }
  async function extractPdfText(buffer) {
    try {
      const pdfjs = await loadPdfJs();
      if (!pdfjs) return "";
      const doc = await pdfjs.getDocument({ data: buffer }).promise;
      const pages = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        const text = content.items.map(it => it.str || "").join(" ").replace(/\s+/g, " ").trim();
        if (text) pages.push(`--- PDF ${ad.sayfa} ${i} ---\n${text}`);
      }
      return pages.join("\n\n");
    } catch {
      return "";
    }
  }
  function readUploadedItem(file) {
    return new Promise((resolve, reject) => {
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || "");
        const idx = dataUrl.indexOf(",");
        const base64 = idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
        let pdfText = "";
        if (isPdf && file.arrayBuffer) {
          try {
            pdfText = await extractPdfText(await file.arrayBuffer());
          } catch {}
        }
        resolve({
          id: `up_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: file.name || (isPdf ? ad.belge + ".pdf" : ad.sayfa + ".jpg"),
          mimeType: file.type || (isPdf ? "application/pdf" : "image/jpeg"),
          base64,
          previewUrl: isPdf ? "" : dataUrl,
          isPdf,
          pdfText
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  return { readUploadedItem };
};
