// === 1. ЛОГИКА СОХРАНЕНИЯ КЛИЕНТОВ ===
let activePains = [];
let clientsDB = [];

// Пытаемся загрузить базу при старте
try {
  const saved = localStorage.getItem('kuhnya_clients');
  if (saved) clientsDB = JSON.parse(saved);
} catch (e) { console.log('Ошибка загрузки базы', e); }

let currentClientId = null;

function updateClientSelect() {
  const select = document.getElementById('savedClientsSelect');
  select.innerHTML = '<option value="">-- Сохраненные клиенты --</option>';
  clientsDB.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name + (c.phone ? ` (${c.phone})` : '');
    // Выделяем текущего клиента
    if (c.id === currentClientId) opt.selected = true;
    select.appendChild(opt);
  });
}

// Сброс полей при создании нового клиента
document.getElementById('btnNewClient').onclick = () => {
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

// Сохранение
document.getElementById('btnSaveClient').onclick = () => {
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

  if (currentClientId) {
    const index = clientsDB.findIndex(c => c.id === currentClientId);
    if (index !== -1) clientsDB[index] = clientData;
  } else {
    clientsDB.push(clientData);
    currentClientId = clientData.id;
  }

  // СОХРАНЕНИЕ В ПАМЯТЬ
  try {
    localStorage.setItem('kuhnya_clients', JSON.stringify(clientsDB));
    alert('✅ Клиент сохранен!');
    updateClientSelect();
  } catch (e) {
    alert('❌ Ошибка сохранения. Возможно, переполнена память браузера.');
  }
};

// Выбор из списка
document.getElementById('savedClientsSelect').onchange = (e) => {
  const id = e.target.value;
  if (!id) {
    currentClientId = null;
    return;
  }
  const client = clientsDB.find(c => c.id === id);
  if (client) {
    currentClientId = client.id;
    document.getElementById('clientName').value = client.name;
    document.getElementById('clientPhone').value = client.phone || '';
    document.getElementById('clientBudget').value = client.budget || '';
    document.getElementById('clientNotes').value = client.notes || '';
    activePains = client.pains || [];
    updateUI();
  }
};

// === 2. ЛОГИКА БОЛЕВЫХ ТОЧЕК ===
function renderPainButtons() {
  const container = document.getElementById('painButtons');
  container.innerHTML = '';
  // Сортируем по алфавиту для удобства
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
  // Список активных болей
  const list = document.getElementById('activePains');
  list.innerHTML = activePains
    .map(k => `
      <li>
        <strong>${PAIN_POINTS[k].label}</strong>
        <button class="remove-pain" onclick="removePain('${k}')" style="color:red; background:none; border:none; cursor:pointer; float:right;">✕</button>
      </li>`)
    .join('');

  // Панель подсказок
  const hintBox = document.getElementById('hintBox');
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

  // Фразы для закрытия
  const closeBox = document.getElementById('closePhrases');
  closeBox.innerHTML = activePains
    .map(k => `<div class="close-card">💬 <b>${PAIN_POINTS[k].label}:</b><br>${PAIN_POINTS[k].closePhrase}</div>`)
    .join('');
}

// Функция удаления боли
window.removePain = (key) => {
  activePains = activePains.filter(k => k !== key);
  updateUI();
};

// === 3. ДВИГАТЕЛЬ СДЕЛКИ ===
let timeLeft = 15 * 60;
setInterval(() => {
  if (timeLeft <= 0) return;
  timeLeft--;
  const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const s = String(timeLeft % 60).padStart(2, '0');
  document.getElementById('countdown').textContent = `${m}:${s}`;
}, 1000);

document.getElementById('btnBookSlot').onclick = () => {
  const btn = document.getElementById('btnBookSlot');
  btn.textContent = '✅ Слот забронирован!';
  btn.style.background = '#34c759';
  btn.disabled = true;
};

// Формирование развернутого КП для WhatsApp
document.getElementById('generateOffer').onclick = () => {
  const name = document.getElementById('clientName').value || 'Клиент';
  const budget = document.getElementById('clientBudget').value || '—';
  const phone = document.getElementById('clientPhone').value;
  
  // Собираем развернутые фразы по болям
  const painDetails = activePains.map(k => `• ${PAIN_POINTS[k].label}: ${PAIN_POINTS[k].closePhrase}`).join('\n');
  
  const offerText = `Здравствуйте, ${name}!\n\nБлагодарим за уделённое время. Мы проанализировали ваши пожелания и подготовили специальное предложение, которое действует только сегодня.\n\nВаш бюджет: ${budget} ₽.\n\nЧто мы учли:\n${painDetails || '• Индивидуальный подход к вашему проекту'}\n\n🎁 Бонус при оформлении сегодня: доводчики Blum в подарок + фиксация цены на 24 часа.\n\nДавайте забронируем замер на удобное для вас время?`;

  const output = document.getElementById('offerOutput');
  output.style.display = 'block';
  output.innerText = offerText;
  
  // Копируем
  navigator.clipboard.writeText(offerText).then(() => {
    alert('✅ Текст скопирован! Вставьте его в WhatsApp.');
  }).catch(() => {
    alert('Текст готов, но скопировать не удалось. Выделите его вручную.');
  });
};

// Запуск
renderPainButtons();
updateClientSelect();
