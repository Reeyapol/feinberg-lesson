"use strict";

const byId = (id) => document.getElementById(id);
const donorGroups = [
  { key: "with", label: "โต๊ะ ก · มีสัญลักษณ์บัตร", actual: 13 },
  { key: "without", label: "โต๊ะ ข · ไม่มีสัญลักษณ์บัตร", actual: 5 }
];
const groupSize = 15;
const silhouette = '<svg aria-hidden="true" viewBox="0 0 16 24"><circle cx="8" cy="4" r="3"/><path d="M3 22v-7H2v-4c0-2 1.5-3 3.5-3h5c2 0 3.5 1 3.5 3v4h-1v7H9l-1-6-1 6z"/></svg>';

function updatePick(card) {
  const checked = card.querySelector("input:checked");
  const count = checked ? Number(checked.value) : null;
  card.querySelector("output").textContent = count === null ? "ยังไม่ได้เลือกจำนวนคน" : `คุณทายว่า ${count} จาก ${groupSize} คนจะบริจาค`;
  for (const input of card.querySelectorAll("input")) {
    input.parentElement.classList.toggle("filled", count !== null && +input.value > 0 && +input.value <= count);
  }
}

for (const group of donorGroups) {
  const card = document.createElement("fieldset");
  card.className = "table-card";
  card.innerHTML = `<legend>${group.label}</legend><output class="count"></output><div class="picks"></div>`;
  const picks = card.querySelector(".picks");
  for (const count of [...Array.from({length: groupSize}, (_, n) => n + 1), 0]) {
    const label = document.createElement("label");
    if (count === 0) label.className = "zero";
    label.innerHTML = `<input type="radio" required name="${group.key}" value="${count}" aria-label="${count} คน">${count ? silhouette : "0 คน"}`;
    picks.append(label);
  }
  card.addEventListener("change", () => updatePick(card));
  updatePick(card);
  byId("tables").append(card);
}

function showAnswer(form, answer) {
  form.hidden = true;
  answer.hidden = false;
  answer.querySelector("h3").focus();
}

const donorForm = byId("donor-form");
function revealDonations(guesses) {
  byId("donor-rows").innerHTML = donorGroups.map((group, i) =>
    `<tr><th scope="row">${group.label}</th><td>${guesses ? guesses[i] + " คน" : "—"}</td><td><strong>${group.actual} คน</strong></td></tr>`
  ).join("");
  let prediction = "";
  if (guesses) {
    const gap = guesses[0] - guesses[1];
    prediction = gap === 0 ? "คุณทายว่าทั้งสองโต๊ะจะมีคนให้เงินเท่ากัน " :
      `คุณทายว่าโต๊ะ ${gap > 0 ? "ก" : "ข"} จะมีคนให้เงินมากกว่า ${Math.abs(gap)} คน `;
  }
  byId("donor-comparison").textContent = prediction + "ในการทดลอง โต๊ะ ก มีคนบริจาคมากกว่าโต๊ะ ข อยู่ 8 คน";
  showAnswer(donorForm, byId("donor-answer"));
}
byId("donor-skip").addEventListener("click", () => revealDonations(null));
donorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(donorForm);
  revealDonations(donorGroups.map(group => Number(data.get(group.key))));
});
byId("donor-retry").addEventListener("click", () => {
  donorForm.reset();
  for (const card of donorForm.querySelectorAll(".table-card")) updatePick(card);
  byId("donor-answer").hidden = true;
  donorForm.hidden = false;
  donorForm.querySelector("input").focus();
});

const lampForm = byId("lamp-form");
const dollars = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
const priceInput = byId("price");
const bahtRate = Number(byId("baht-rate").textContent);
const baht = new Intl.NumberFormat("th-TH", {minimumFractionDigits: 2, maximumFractionDigits: 2});
function readPrice() {
  const raw = priceInput.value.trim().replace(/[๐-๙]/g, digit => String(digit.charCodeAt(0) - 0x0e50));
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw)) return null;
  const value = Number(raw.replace(/,/g, ""));
  return Number.isFinite(value * bahtRate) ? value : null;
}
function bahtEstimate(price) {
  return `ประมาณ ${baht.format(price * bahtRate)} บาท`;
}
function updateBahtEstimate() {
  const value = readPrice();
  const invalid = priceInput.value.length > 0 && value === null;
  const hint = "ใช้ตัวเลขตั้งแต่ 0 และทศนิยมไม่เกิน 2 ตำแหน่ง";
  priceInput.setCustomValidity(invalid ? hint : "");
  byId("price-baht").textContent = value === null
    ? (invalid ? hint : "กรอกราคาเพื่อดูเงินบาท")
    : bahtEstimate(value);
}
priceInput.addEventListener("input", updateBahtEstimate);
priceInput.addEventListener("change", updateBahtEstimate);
window.addEventListener("pageshow", updateBahtEstimate);
for (const amount of byId("lamp-answer").querySelectorAll("data[value]")) {
  amount.nextElementSibling.textContent = bahtEstimate(Number(amount.value));
}
function revealPrices(price) {
  byId("your-price").parentElement.hidden = price === null;
  byId("your-price").textContent = price === null ? "" : [dollars.format(price), bahtEstimate(price)].filter(Boolean).join(" · ");
  showAnswer(lampForm, byId("lamp-answer"));
}
byId("lamp-skip").addEventListener("click", () => revealPrices(null));
lampForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateBahtEstimate();
  if (lampForm.reportValidity()) revealPrices(readPrice());
});
byId("lamp-retry").addEventListener("click", () => {
  byId("lamp-answer").hidden = true;
  lampForm.hidden = false;
  byId("price").focus();
  byId("price").select();
});

const cases = [
  {
    title: "บอกราคาโคมไฟ",
    clue: "นักศึกษาดูภาพโคมไฟแล้วเขียนราคาที่เต็มใจจ่าย กลุ่มที่เห็นสัญลักษณ์บัตรเขียนเฉลี่ย 40.41 ดอลลาร์ อีกกลุ่มเขียน 28.36 ดอลลาร์",
    options: ["กลุ่มที่เห็นสัญลักษณ์บัตรยอมจ่ายค่าโคมไฟมากกว่าโดยเฉลี่ย", "กลุ่มที่เห็นสัญลักษณ์บัตรซื้อโคมไฟในราคาที่แพงกว่า"],
    overclaim: 1,
    reason: "คำว่า “ซื้อ” เกินหลักฐาน ผู้วิจัยวัดราคาที่ผู้เข้าร่วมบอกว่าเต็มใจจ่าย ไม่มีใครจ่ายเงินซื้อโคมไฟในการทดลองนี้",
    page: "350"
  },
  {
    title: "ทิปในร้านอาหาร",
    clue: "ในร้านอาหารแห่งหนึ่ง ลูกค้าที่เลือกจ่ายด้วยบัตรให้ทิปเฉลี่ย 16.95% ของยอดบิล ส่วนลูกค้าที่เลือกจ่ายเงินสดให้ 14.95%",
    options: ["ถ้าให้ลูกค้าคนเดิมเปลี่ยนจากเงินสดมาใช้บัตร เขาจะให้ทิปมากขึ้น", "ในร้านที่สังเกต ลูกค้าสองกลุ่มให้ทิปเฉลี่ยต่างกัน"],
    overclaim: 0,
    reason: "ลูกค้าเลือกวิธีจ่ายเอง ผู้วิจัยจึงเห็นความสัมพันธ์ (association) ระหว่างวิธีจ่ายกับทิป แต่ไม่ได้ทดสอบว่าลูกค้าคนเดิมจะเปลี่ยนพฤติกรรมอย่างไรเมื่อเปลี่ยนวิธีจ่าย",
    page: "349–350"
  },
  {
    title: "ตัดสินใจให้เงินจริง",
    clue: "เมื่อมีคนมาขอรับบริจาค กลุ่มที่มีสัญลักษณ์บัตรบนโต๊ะบริจาค 13 จาก 15 คน ส่วนอีกกลุ่มบริจาค 5 จาก 15 คน",
    options: ["ในการทดลองนี้ โต๊ะที่มีสัญลักษณ์บัตรมีผู้บริจาคมากกว่า 8 คน", "วางสัญลักษณ์บัตรที่จุดรับบริจาคครั้งหน้า จะได้ผู้บริจาคเพิ่มอีก 8 คนแน่นอน"],
    overclaim: 1,
    reason: "จำนวนที่ต่างกัน 8 คนเป็นผลจากนักศึกษา 30 คนในการทดลองครั้งนี้ การคาดว่าครั้งหน้าจะได้ผลเท่าเดิมต้องมีหลักฐานเพิ่มจากกลุ่มคนและสถานการณ์อื่น",
    page: "354"
  }
];

let caseIndex = 0;
let score = 0;
const caseForm = byId("case-form");
function openCase() {
  const item = cases[caseIndex];
  byId("case-counter").textContent = `ข้อ ${caseIndex + 1} จาก ${cases.length} · ต้นฉบับหน้า ${item.page}`;
  byId("case-title").textContent = item.title;
  byId("case-clue").textContent = item.clue;
  byId("case-options").innerHTML = item.options.map((option, i) =>
    `<label><input type="radio" name="claim" value="${i}" required> ${option}</label>`
  ).join("");
  byId("case-answer").hidden = true;
  caseForm.hidden = false;
}
caseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (caseForm.hidden) return;
  const item = cases[caseIndex];
  const correct = Number(new FormData(caseForm).get("claim")) === item.overclaim;
  if (correct) score++;
  byId("case-verdict").textContent = correct ? "ใช่ ข้อนี้พูดเกินหลักฐาน" : "ข้อที่คุณเลือกยังอยู่ในขอบเขตของหลักฐาน";
  byId("case-reason").textContent = `ข้อที่เกินหลักฐานคือ “${item.options[item.overclaim]}” ${item.reason}`;
  const finished = caseIndex === cases.length - 1;
  byId("case-score").textContent = finished ? `คุณจับข้อสรุปที่เกินหลักฐานได้ ${score} จาก ${cases.length} ข้อ` : "";
  byId("case-next").textContent = finished ? "เล่นกิจกรรมนี้อีกครั้ง" : "ดูหลักฐานข้อต่อไป";
  showAnswer(caseForm, byId("case-answer"));
});
byId("case-next").addEventListener("click", () => {
  caseIndex = (caseIndex + 1) % cases.length;
  if (caseIndex === 0) score = 0;
  openCase();
  byId("case-title").focus();
});
openCase();
