const STORAGE_KEY = "casalup_tarefas_v1";

function id() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const initial = {
  partner1: [
    { id: id(), text: "Conferir óleo do carro", datetime: "", urgent: false, notify: false, done: false },
    { id: id(), text: "Fazer compras do mercado", datetime: "", urgent: false, notify: false, done: false },
    { id: id(), text: "Atualizar agenda familiar", datetime: "", urgent: false, notify: false, done: false }
  ],
  partner2: [
    { id: id(), text: "Lavar roupas e dobrar", datetime: "", urgent: false, notify: false, done: false },
    { id: id(), text: "Levar as crianças à escola", datetime: "", urgent: false, notify: false, done: false },
    { id: id(), text: "Organizar material escolar", datetime: "", urgent: false, notify: false, done: false }
  ],
  archives: { partner1: [], partner2: [] }
};

let state = loadState() || initial;
const scheduled = {};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// === Notificações ===
if ("Notification" in window) {
  if (Notification.permission === "default") {
    Notification.requestPermission();
  }
}

function renderAll() {
  renderList("partner1");
  renderList("partner2");
  renderArchives("partner1");
  renderArchives("partner2");
  scheduleAllNotifications();
}

// === Renderização de listas ===
function renderList(partner) {
  const ul = document.getElementById("list-" + partner);
  ul.innerHTML = "";
  (state[partner] || []).forEach(task => {
    ul.appendChild(createTaskElement(task, partner));
  });
}

function renderArchives(partner) {
  const container = document.getElementById("arch-list-" + partner);
  container.innerHTML = "";
  (state.archives[partner] || []).forEach(task => {
    const box = document.createElement("div");
    box.className = "archived-task";
    box.innerHTML = `
      <span>${task.text} ${task.datetime ? "— " + new Date(task.datetime).toLocaleString() : ""}</span>
      <div>
        <button class="restore-btn">↩</button>
        <button class="trash-btn">🗑</button>
      </div>
    `;
    box.querySelector(".restore-btn").addEventListener("click", () => {
      state[partner].push({ ...task, done: false });
      state.archives[partner] = state.archives[partner].filter(t => t.id !== task.id);
      saveState();
      renderAll();
    });
    box.querySelector(".trash-btn").addEventListener("click", () => {
      if (confirm("Excluir tarefa arquivada?")) {
        state.archives[partner] = state.archives[partner].filter(t => t.id !== task.id);
        saveState();
        renderAll();
      }
    });
    container.appendChild(box);
  });
}

// === Criação de tarefas ===
function createTaskElement(task, partner) {
  const li = document.createElement("li");
  li.className = "task";
  li.draggable = true;
  if (task.done) li.classList.add("done");
  if (task.urgent) li.classList.add("urgent");
  li.dataset.id = task.id;
  li.dataset.partner = partner;

  const left = document.createElement("div");
  left.className = "task-left";

  const title = document.createElement("div");
  title.className = "task-title";
  title.textContent = task.text;

  const meta = document.createElement("div");
  meta.className = "meta";

  if (task.datetime) {
    const d = new Date(task.datetime);
    const dateChip = document.createElement("span");
    dateChip.className = "chip";
    dateChip.textContent =
      d.toLocaleDateString() +
      " • " +
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    meta.appendChild(dateChip);
  }

  if (task.urgent) {
    const urg = document.createElement("span");
    urg.className = "chip urgent";
    urg.textContent = "⚠️ Urgente";
    meta.appendChild(urg);
  }

  if (task.notify) {
    const n = document.createElement("span");
    n.className = "chip notify";
    n.textContent = "🔔 Notificar";
    meta.appendChild(n);
  }

  left.appendChild(title);
  if (meta.children.length) left.appendChild(meta);

  const actions = document.createElement("div");
  actions.className = "actions";

  const doneBtn = document.createElement("button");
  doneBtn.className = "done-btn";
  doneBtn.title = "Marcar como feita";
  doneBtn.innerHTML = "✔";
  doneBtn.addEventListener("click", () => toggleDone(task.id, partner));

  const editBtn = document.createElement("button");
  editBtn.className = "edit-btn";
  editBtn.title = "Editar tarefa";
  editBtn.innerHTML = "✏️";
  editBtn.addEventListener("click", () => editTask(task.id, partner));

  const archiveBtn = document.createElement("button");
  archiveBtn.className = "archive-btn";
  archiveBtn.title = "Arquivar";
  archiveBtn.innerHTML = "📦";
  archiveBtn.addEventListener("click", () => archiveTask(task.id, partner));

  const notifyBtn = document.createElement("button");
  notifyBtn.className = "notify-btn";
  notifyBtn.title = "Alternar notificação";
  notifyBtn.innerHTML = "⏰";
  notifyBtn.addEventListener("click", () => toggleNotify(task.id, partner));

  const trashBtn = document.createElement("button");
  trashBtn.className = "trash-btn";
  trashBtn.title = "Excluir";
  trashBtn.innerHTML = "🗑";
  trashBtn.addEventListener("click", () => {
    if (confirm("Excluir tarefa?")) deleteTask(task.id, partner);
  });

  actions.append(doneBtn, editBtn, archiveBtn, notifyBtn, trashBtn);
  li.append(left, actions);

  li.addEventListener("dragstart", (e) => {
    li.classList.add("dragging");
    e.dataTransfer.setData("text/plain", task.id);
  });
  li.addEventListener("dragend", () => li.classList.remove("dragging"));

  return li;
}

// === Funções principais ===
function addTask(partner, text, datetime, urgent, notify) {
  const task = { id: id(), text, datetime, urgent, notify, done: false };
  state[partner].push(task);
  saveState();
  renderAll();
}

function toggleDone(taskId, partner) {
  const arr = state[partner];
  const t = arr.find(x => x.id === taskId);
  if (t) {
    t.done = !t.done;

    // 🔹 Atualiza contador no localStorage
    const key = partner === "partner1" ? "partner1Completed" : "partner2Completed";
    let count = Number(localStorage.getItem(key)) || 0;
    if (t.done) count++;
    else if (count > 0) count--;
    localStorage.setItem(key, count);

    if (t.done) cancelScheduled(taskId);
    else if (t.notify) scheduleNotification(t);

    saveState();
    renderAll();
  }
}

function editTask(taskId, partner) {
  const arr = state[partner];
  const t = arr.find(x => x.id === taskId);
  if (!t) return;
  const novoTexto = prompt("Edite a tarefa:", t.text);
  if (novoTexto !== null && novoTexto.trim() !== "") {
    t.text = novoTexto.trim();
    saveState();
    renderAll();
  }
}

function archiveTask(taskId, partner) {
  const arr = state[partner];
  const idx = arr.findIndex(x => x.id === taskId);
  if (idx !== -1) {
    const [task] = arr.splice(idx, 1);
    state.archives[partner].push(task);
    cancelScheduled(taskId);
    saveState();
    renderAll();
  }
}

function deleteTask(taskId, partner) {
  const arr = state[partner];
  const idx = arr.findIndex(x => x.id === taskId);
  if (idx !== -1) {
    arr.splice(idx, 1);
    cancelScheduled(taskId);
    saveState();
    renderAll();
  }
}

function toggleNotify(taskId, partner) {
  const arr = state[partner];
  const t = arr.find(x => x.id === taskId);
  if (t) {
    t.notify = !t.notify;
    if (t.notify && t.datetime && !t.done) scheduleNotification(t);
    else cancelScheduled(taskId);
    saveState();
    renderAll();
  }
}

// === Notificações e agendamentos ===
function scheduleNotification(task) {
  cancelScheduled(task.id);
  if (!task.notify || !task.datetime || task.done) return;
  const delay = new Date(task.datetime).getTime() - Date.now();
  if (delay <= 0) return;
  const to = setTimeout(() => {
    if (Notification.permission === "granted") {
      new Notification("Casal Up — Lembrete", { body: task.text });
      flashTask(task.id);
    }
    delete scheduled[task.id];
  }, delay);
  scheduled[task.id] = to;
}

function cancelScheduled(taskId) {
  if (scheduled[taskId]) {
    clearTimeout(scheduled[taskId]);
    delete scheduled[taskId];
  }
}

function scheduleAllNotifications() {
  Object.keys(scheduled).forEach(cancelScheduled);
  ["partner1", "partner2"].forEach(p => {
    state[p].forEach(t => {
      if (t.notify && t.datetime && !t.done) scheduleNotification(t);
    });
  });
}

function flashTask(taskId) {
  const el = document.querySelector(`[data-id="${taskId}"]`);
  if (el) {
    el.style.boxShadow = "0 0 0 4px rgba(255,200,0,0.2)";
    setTimeout(() => el.style.boxShadow = "", 2500);
  }
}

// === Formulários ===
document.querySelectorAll(".task-form").forEach(form => {
  form.addEventListener("submit", e => {
    e.preventDefault();
    const partner = form.dataset.partner;
    const text = form.querySelector('input[name="text"]').value;
    const date = form.querySelector('input[name="date"]').value;
    const time = form.querySelector('input[name="time"]').value;
    const urgent = form.querySelector('input[name="urgent"]').checked;
    const notify = form.querySelector('input[name="notify"]').checked;
    let datetime = "";
    if (date && time) datetime = new Date(date + "T" + time).toISOString();
    else if (date) datetime = new Date(date).toISOString();
    else if (time) {
      const now = new Date();
      const [h, m] = time.split(":");
      now.setHours(h, m, 0, 0);
      datetime = now.toISOString();
    }
    addTask(partner, text, datetime, urgent, notify);
    form.reset();
  });
});

// === Drag & Drop entre parceiros ===
document.querySelectorAll(".tasks").forEach(listEl => {
  listEl.addEventListener("dragover", e => e.preventDefault());
  listEl.addEventListener("drop", e => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain");
    if (!taskId) return;
    const toPartner = listEl.closest(".column").dataset.partner;
    const fromPartner = state.partner1.some(t => t.id === taskId) ? "partner1" : "partner2";
    if (fromPartner !== toPartner) {
      const idx = state[fromPartner].findIndex(t => t.id === taskId);
      if (idx !== -1) {
        const [task] = state[fromPartner].splice(idx, 1);
        state[toPartner].push(task);
        saveState();
        renderAll();
      }
    }
  });
});

// === Mostrar arquivadas ===
document.querySelectorAll(".show-archives-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const tgt = btn.dataset.target;
    const block = document.getElementById("archive-" + tgt);
    block.style.display = block.style.display === "none" || block.style.display === "" ? "block" : "none";
  });
});

renderAll();
window.casalup = { state, saveState, renderAll };
