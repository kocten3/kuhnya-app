// === 1. ЛОГИКА СОХРАНЕНИЯ КЛИЕНТОВ ===
let activePains = [];
let clientsDB = JSON.parse(localStorage.getItem('kuhnya_clients') || '[]');
let currentClientId = null;

function updateClientSelect() {
  const select = document.getElementById('savedClientsSelect');
  select.innerHTML = '<option value="">-- Сохраненные клиенты --</option>';
  clientsDB.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name + (c.phone ? ` (${c.phone})` : '');
    select.appendChild(opt);
  });
}

document.getElementById('btnNewClient').onclick = () => {
  currentClientId = null;
  document.getElementById('clientName').value = '';
  document.getElementById('clientPhone').value = '';
  document.getElementById('clientBudget').value = '';
  document.getElementById('clientNotes').value = '';
  activePains = [];
  updateUI();
};

document.getElementById('btnSaveClient').onclick = () => {
  const name = document.getElementById('clientName').value;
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
    clientsDB[index] = clientData;
  } else {
    clientsDB.push(clientData);
    currentClientId = clientData.id;
  }

  localStorage.setItem('kuhnya_clients', JSON.stringify(clientsDB));
  updateClientSelect();
  alert('Клиент сохранен!');
};

document.getElementById('savedClientsSelect').onchange = (e) => {
  const id = e.target.value;
  if (!id) return;
  const client = clientsDB.find(c => c.id === id);
  if (client) {
    currentClientId = client.id;
    document.getElementById('clientName').value = client.name;
    document.getElementById('clientPhone').value = client.phone;
    document.getElementById('clientBudget').value = client.budget;
    document.getElementById('clientNotes').value = client.notes;
    activePains = client.pains || [];
    updateUI();
  }
};

// === 2. ЛОГИКА БОЛЕВЫХ ТОЧЕК ===
function renderPainButtons() {
  const container = document.getElementById('painButtons');
  container.innerHTML = '';
  for (const key in PAIN_POINTS) {
    const btn = document.createElement('button');
    btn.textContent = PAIN_POINTS[key].label;
    btn.className = 'pain-btn';
    btn.onclick = () => addPain(key);
    container.appendChild(btn);
  }
}

function addPain(key) {
  if (!activePains.includes(key)) {
    activePains.push(key);
    updateUI();
  }
}

function updateUI() {
  const list = document.getElementById('activePains');
  list.innerHTML = activePains
    .map(k => `<li>${PAIN_POINTS[k].label} <small>(${PAIN_POINTS[k].hidden})</small></li>`)
    .join('');

  const hintBox = document.getElementById('hintBox');
  if (activePains.length > 0) {
    const last = PAIN_POINTS[activePains[activePains.length - 1]];
    hintBox.innerHTML = `
      <p><strong>Скрытая боль:</strong> ${last.hidden}</p>
      <p><strong>Следующий вопрос:</strong> ${last.nextQuestion}</p>
    `;
  } else {
    hintBox.innerHTML = 'Выберите болевую точку слева — появится сценарий.';
  }

  const closeBox = document.getElementById('closePhrases');
  closeBox.innerHTML = activePains
    .map(k => `<div class="close-card">💬 ${PAIN_POINTS[k].closePhrase}</div>`)
    .join('');
}

// === 3. ДВИГАТЕЛЬ СДЕЛКИ (Таймер и КП) ===
// Таймер обратного отсчета
let timeLeft = 15 * 60; // 15 минут
setInterval(() => {
  if (timeLeft <= 0) return;
  timeLeft--;
  const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const s = String(timeLeft % 60).padStart(2, '0');
  document.getElementById('countdown').textContent = `${m}:${s}`;
}, 1000);

// Бронирование слота
document.getElementById('btnBookSlot').onclick = () => {
  const btn = document.getElementById('btnBookSlot');
  btn.textContent = '✅ Слот забронирован!';
  btn.style.background = '#34c759';
  btn.disabled = true;
};

// Формирование КП для WhatsApp
document.getElementById('generateOffer').onclick = () => {
  const name = document.getElementById('clientName').value || 'Клиент';
  const budget = document.getElementById('clientBudget').value || '—';
  const pains = activePains.map(k => PAIN_POINTS[k].label).join(', ');
  
  const offerText = `Здравствуйте, ${name}!\n\nПо вашему бюджету (${budget} ₽) подготовили специальное предложение, которое действует только сегодня.\n\nМы учли ваши пожелания: ${pains || 'индивидуальный подход'}.\n\n🎁 Бонус при оформлении сегодня: доводчики Blum в подарок + фиксация цены на 24 часа.\n\nДавайте забронируем замер на удобное время?`;

  const output = document.getElementById('offerOutput');
  output.style.display = 'block';
  output.innerText = offerText;
  
  // Копируем в буфер
  navigator.clipboard.writeText(offerText).then(() => {
    alert('Текст скопирован! Вставьте его в WhatsApp.');
  });
};

// Запуск
renderPainButtons();
updateClientSelect();
