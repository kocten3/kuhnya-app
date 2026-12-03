// === 1. БАЗА ДАННЫХ (IndexedDB) ===
let db;
const request = indexedDB.open("KuhnyaDB", 1);

request.onupgradeneeded = (e) => {
  db = e.target.result;
  if (!db.objectStoreNames.contains("clients")) {
    db.createObjectStore("clients", { keyPath: "id" });
  }
};

request.onsuccess = (e) => {
  db = e.target.result;
  updateClientSelect();
};

function saveClientToDB(client) {
  if(!db) return alert("База данных еще загружается. Подождите секунду.");
  const tx = db.transaction("clients", "readwrite");
  const store = tx.objectStore("clients");
  store.put(client);
  tx.oncomplete = () => alert('✅ Клиент сохранен!');
}

function getAllClients(callback) {
  if(!db) return;
  const tx = db.transaction("clients", "readonly");
  const store = tx.objectStore("clients");
  const req = store.getAll();
  req.onsuccess = () => callback(req.result);
}

// === 2. ЛОГИКА ИНТЕРФЕЙСА ===
let activePains = [];
let currentClientId = null;

function updateClientSelect() {
  const select = document.getElementById('savedClientsSelect');
  if(!select) return;
  select.innerHTML = '<option value="">-- Сохраненные клиенты --</option>';
  
  getAllClients((clients) => {
    clients.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name + (c.phone ? ` (${c.phone})` : '');
      if (c.id === currentClientId) opt.selected = true;
      select.appendChild(opt);
    });
  });
}

const btnNewClient = document.getElementById('btnNewClient');
if(btnNewClient) {
  btnNewClient.onclick = () => {
    currentClientId = null;
    document.getElementById('clientName').value = '';
    document.getElementById('clientPhone').value = '';
    document.getElementById('clientBudget').value = '';
    document.getElementById('clientNotes').value = '';
    document.getElementById('offerOutput').style.display = 'none';
    activePains = [];
    updateUI();
    updateClientSelect();
  };
}

const btnSave = document.getElementById('btnSaveClient');
if(btnSave) {
  btnSave.onclick = () => {
    const name = document.getElementById('clientName').value.trim();
    if (!name) return alert('Введите имя клиента!');
    
    const clientData = {
      id: currentClientId || Date.now().toString(),
      name: name,
      phone: document.getElementById('clientPhone').value,
      budget: document.getElementById('clientBudget').value,
      notes: document.getElementById('clientNotes').value,
      pains: activePains
    };

    currentClientId = clientData.id;
    saveClientToDB(clientData);
    updateClientSelect();
  };
}

const selectSaved = document.getElementById('savedClientsSelect');
if(selectSaved) {
  selectSaved.onchange = (e) => {
    const id = e.target.value;
    if (!id) return;
    getAllClients((clients) => {
      const client = clients.find(c => c.id === id);
      if (client) {
        currentClientId = client.id;
        document.getElementById('clientName').value = client.name;
        document.getElementById('clientPhone').value = client.phone || '';
        document.getElementById('clientBudget').value = client.budget || '';
        document.getElementById('clientNotes').value = client.notes || '';
        activePains = client.pains || [];
        updateUI();
      }
    });
  };
}

// === 3. БОЛЕВЫЕ ТОЧКИ ===
function renderPainButtons() {
  const container = document.getElementById('painButtons');
  if(!container) return;
  container.innerHTML = '';
  const sortedKeys = Object.keys(PAIN_POINTS).sort((a, b) => PAIN_POINTS[a].label.localeCompare(PAIN_POINTS[b].label));
  
  sortedKeys.forEach(key => {
    const btn = document.createElement('button');
    btn.textContent = PAIN_POINTS[key].label;
    btn.className = 'pain-btn';
    btn.onclick = () => addPain(key);
    container.appendChild(btn);
  });
}

function addPain(key) {
  if (!activePains.includes(key)) {
    activePains.push(key);
    updateUI();
  }
}

function updateUI() {
  const list = document.getElementById('activePains');
  if(list) {
    list.innerHTML = activePains
      .map(k => `
        <li>
          <strong>${PAIN_POINTS[k].label}</strong>
          <button class="remove-pain" onclick="removePain('${k}')" style="color:red; background:none; border:none; cursor:pointer; float:right;">✕</button>
        </li>`)
      .join('');
  }

  const hintBox = document.getElementById('hintBox');
  if (hintBox) {
    if (activePains.length > 0) {
      const last = PAIN_POINTS[activePains[activePains.length - 1]];
      hintBox.innerHTML = `
        <div style="margin-bottom:10px;">
          <span style="color:#ff3b30; font-weight:bold;">Скрытая боль:</span> ${last.hidden}
        </div>
        <div style="background:#fff; padding:10px; border-radius:6px; margin-bottom:10px;">
          <span style="font-weight:bold;">Что спросить:</span> «${last.nextQuestion}»
        </div>
        <div>
          <span style="font-weight:bold; color:#34c759;">Как закрыть:</span> ${last.closePhrase}
        </div>
      `;
    } else {
      hintBox.innerHTML = 'Выберите болевую точку слева — появится сценарий.';
    }
  }

  const closeBox = document.getElementById('closePhrases');
  if (closeBox) {
    closeBox.innerHTML = activePains
      .map(k => `<div class="close-card">💬 <b>${PAIN_POINTS[k].label}:</b><br>${PAIN_POINTS[k].closePhrase}</div>`)
      .join('');
  }
}

window.removePain = (key) => {
  activePains = activePains.filter(k => k !== key);
  updateUI();
};

// === 4. ДВИГАТЕЛЬ СДЕЛКИ ===
let timeLeft = 15 * 60;
setInterval(() => {
  if (timeLeft <= 0) return;
  timeLeft--;
  const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const s = String(timeLeft % 60).padStart(2, '0');
  const countdownEl = document.getElementById('countdown');
  if(countdownEl) countdownEl.textContent = `${m}:${s}`;
}, 1000);

const btnBook = document.getElementById('btnBookSlot');
if(btnBook) {
  btnBook.onclick = () => {
    btnBook.textContent = '✅ Слот забронирован!';
    btnBook.style.background = '#34c759';
    btnBook.disabled = true;
  };
}

const btnOffer = document.getElementById('generateOffer');
if(btnOffer) {
  btnOffer.onclick = () => {
    const name = document.getElementById('clientName').value || 'Клиент';
    const budget = document.getElementById('clientBudget').value || '—';
    const painDetails = activePains.map(k => `• ${PAIN_POINTS[k].label}: ${PAIN_POINTS[k].closePhrase}`).join('\n');
    
    const offerText = `Здравствуйте, ${name}!\n\nБлагодарим за уделённое время. Мы проанализировали ваши пожелания и подготовили специальное предложение, которое действует только сегодня.\n\nВаш бюджет: ${budget} ₽.\n\nЧто мы учли:\n${painDetails || '• Индивидуальный подход к вашему проекту'}\n\n🎁 Бонус при оформлении сегодня: доводчики Blum в подарок + фиксация цены на 24 часа.\n\nДавайте забронируем замер на удобное для вас время?`;

    const output = document.getElementById('offerOutput');
    if(output) {
      output.style.display = 'block';
      output.innerText = offerText;
      navigator.clipboard.writeText(offerText).then(() => {
        alert('✅ Текст скопирован! Вставьте его в WhatsApp.');
      });
    }
  };
}

renderPainButtons();
