/* Café Terras: show current stock after settlement deductions; do not subtract old orders twice. */
import { getApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

const terrasDb = getDatabase(getApp());
const terrasStockRef = ref(terrasDb, "stock");

window.generateShoppingList = () => {
  onValue(terrasStockRef, snapshot => {
    const stockData = snapshot.val() || {};
    const warnings = [];
    Object.values(stockData).forEach(stock => {
      if (!stock || !stock.name) return;
      const quantity = Number(stock.quantity) || 0;
      const threshold = Number(stock.threshold) || 0;
      if (quantity < threshold) {
        warnings.push(`${stock.name}: ${quantity.toFixed(2)} ${stock.unit || ""} (کمتر از آستانه ${threshold.toFixed(2)} ${stock.unit || ""})`);
      }
    });
    if (!warnings.length) return alert("هیچ ماده اولیه‌ای به سطح هشدار نرسیده است.");
    const listText = `لیست خرید:\n${warnings.join("\n")}`;
    if (navigator.share) navigator.share({ title: "لیست خرید کافه تراس", text: listText }).catch(() => alert(listText));
    else alert(listText);
  }, { onlyOnce: true });
};

window.loadInventoryModal = () => {
  document.getElementById("overlay").style.display = "block";
  const modal = document.getElementById("reportModal");
  modal.style.display = "block";
  modal.innerHTML = `<h3>وضعیت موجودی فعلی</h3><button onclick="closeAllModals()">بستن</button><button onclick="loadInventoryModal()">به‌روزرسانی</button>`;
  onValue(terrasStockRef, snapshot => {
    const stockData = snapshot.val() || {};
    const rows = Object.values(stockData).filter(stock => stock && stock.name);
    if (!rows.length) {
      modal.innerHTML += "<p>هنوز ماده اولیه‌ای ثبت نشده است.</p>";
      return;
    }
    rows.forEach(stock => {
      const quantity = Number(stock.quantity) || 0;
      const threshold = Number(stock.threshold) || 0;
      modal.innerHTML += `
        <div class="inventory-card">
          <strong>${stock.name}</strong>
          <div>موجودی فعلی: ${quantity.toFixed(2)} ${stock.unit || ""}</div>
          <div>آستانه هشدار: ${threshold.toFixed(2)} ${stock.unit || ""}</div>
          ${quantity < threshold ? `<div style="color:red;">هشدار: موجودی کمتر از آستانه است!</div>` : ""}
        </div>`;
    });
  }, { onlyOnce: true });
};
