const ADMIN = { user: "ADMIN", pass: "1234" };

// ===== تسجيل الدخول =====
function login(){
  const u = document.getElementById("adminUser").value;
  const p = document.getElementById("adminPass").value;

  if(u === ADMIN.user && p === ADMIN.pass){
    document.getElementById("login-screen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    loadAll();
  } else {
    alert("Identifiants incorrects");
  }
}

// ===== تغيير الصفحات =====
function showSection(id, btn){
  document.querySelectorAll(".section").forEach(s => s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  document.getElementById("pageTitle").textContent = btn.textContent;
}

// ===== قاعدة البيانات المحلية =====
const db = {
  get: (k, def) => JSON.parse(localStorage.getItem(k) || JSON.stringify(def)),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
};

function uid(){
  return Math.floor(10000 + Math.random() * 90000);
}

// ===== إضافة شخص =====
function addPerson(){
  const name = document.getElementById("pName").value;
  const card = document.getElementById("pCard").value;
  const note = document.getElementById("pNote").value;

  if(!name) return alert("Nom requis");

  const persons = db.get("persons", []);
  persons.push({ id: uid(), name, card, note });
  db.set("persons", persons);

  document.getElementById("pName").value = "";
  document.getElementById("pCard").value = "";
  document.getElementById("pNote").value = "";

  renderPersons();
  loadStats();
}

function renderPersons(){
  const list = db.get("persons", []);
  const tbody = document.getElementById("personsList");

  tbody.innerHTML = list.map((p, i) => `
    <tr>
      <td>${p.name}</td>
      <td>${p.card || ""}</td>
      <td>${p.note || ""}</td>
      <td><button onclick="delPerson(${i})">Supprimer</button></td>
    </tr>
  `).join("");
}

function delPerson(i){
  const persons = db.get("persons", []);
  persons.splice(i,1);
  db.set("persons", persons);
  renderPersons();
  loadStats();
}

// ===== إضافة عامل =====
function addWorker(){
  const name = document.getElementById("wName").value;
  const pass = document.getElementById("wPass").value;
  const rate = document.getElementById("wRate").value;
  const file = document.getElementById("wFile").value;

  if(!name || !pass) return alert("Nom + mot de passe requis");

  const workers = db.get("workers", []);
  workers.push({ id: uid(), name, pass, rate, file });
  db.set("workers", workers);

  document.getElementById("wName").value = "";
  document.getElementById("wPass").value = "";
  document.getElementById("wRate").value = "";
  document.getElementById("wFile").value = "";

  renderWorkers();
  loadStats();
}

function renderWorkers(){
  const list = db.get("workers", []);
  const tbody = document.getElementById("workersList");

  tbody.innerHTML = list.map((w, i) => `
    <tr>
      <td>${w.name}</td>
      <td>${w.pass}</td>
      <td>${w.rate || "-"}</td>
      <td>${w.file || ""}</td>
      <td><button onclick="delWorker(${i})">Supprimer</button></td>
    </tr>
  `).join("");
}

function delWorker(i){
  const workers = db.get("workers", []);
  workers.splice(i,1);
  db.set("workers", workers);
  renderWorkers();
  loadStats();
}

// ===== إضافة خدمة + توليد PDF =====
async function addService(){
  const title = document.getElementById("sTitle").value;
  const type = document.getElementById("sType").value;
  const people = document.getElementById("sPeople").value
    .split(",")
    .map(x => x.trim())
    .filter(x => x);

  if(!title) return alert("Nom mission requis");

  const services = db.get("services", []);
  const obj = {
    num: uid(),
    title,
    type,
    people,
    date: new Date().toLocaleString("fr-DZ")
  };

  services.push(obj);
  db.set("services", services);

  renderServices();
  loadStats();
  generatePDF(obj);

  document.getElementById("sTitle").value = "";
  document.getElementById("sPeople").value = "";
}

function renderServices(){
  const list = db.get("services", []);
  const tbody = document.getElementById("servicesList");

  tbody.innerHTML = list.map((s, i) => `
    <tr>
      <td>${s.num}</td>
      <td>${s.title}</td>
      <td>${s.type}</td>
      <td>${s.people.join(" , ")}</td>
      <td><button onclick="generatePDF(db.get('services',[])[${i}])">PDF</button></td>
    </tr>
  `).join("");
}

async function generatePDF(s){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("MIDO WAVE - Fiche de mission", 15, 20);

  doc.setFontSize(12);
  doc.text(`Numéro: ${s.num}`, 15, 35);
  doc.text(`Mission: ${s.title}`, 15, 45);
  doc.text(`Type: ${s.type}`, 15, 55);
  doc.text(`Date: ${s.date}`, 15, 65);
  doc.text("Personnes concernées:", 15, 75);

  s.people.forEach((p, i) => {
    doc.text(`- ${p}`, 20, 85 + i*8);
  });

  doc.save(`mission_${s.num}.pdf`);
}

// ===== تحديث الإحصائيات =====
function loadStats(){
  document.getElementById("statPersons").textContent = db.get("persons", []).length;
  document.getElementById("statWorkers").textContent = db.get("workers", []).length;

  const today = new Date().toDateString();
  const count = db.get("services", [])
    .filter(s => new Date(s.date).toDateString() === today).length;

  document.getElementById("statServices").textContent = count;
}

function loadAll(){
  renderPersons();
  renderWorkers();
  renderServices();
  loadStats();
}
