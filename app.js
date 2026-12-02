let activePains = [];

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
  }

  const closeBox = document.getElementById('closePhrases');
  closeBox.innerHTML = activePains
    .map(k => `<div class="close-card">💬 ${PAIN_POINTS[k].closePhrase}</div>`)
    .join('');
}

document.getElementById('generateOffer').onclick = () => {
  const name = document.getElementById('clientName').value || 'Клиент';
  const budget = document.getElementById('clientBudget').value || '—';
  const pains = activePains.map(k => PAIN_POINTS[k].label).join(', ');
  const offer = `
    <h3>КП для ${name} (действует только сегодня)</h3>
    <p><strong>Бюджет:</strong> ${budget} ₽</p>
    <p><strong>Закрываем боли:</strong> ${pains || 'не выбраны'}</p>
    <ul>
      <li>Фиксация цены на 24 часа</li>
      <li>Бесплатный замер в удобное время</li>
      <li>Бонус: доводчики Blum в подарок при оформлении сегодня</li>
    </ul>
  `;
  document.getElementById('offerOutput').innerHTML = offer;
};

renderPainButtons();

let seconds = 0;
setInterval(() => {
  seconds++;
  const m = String(Math.floor(seconds/60)).padStart(2,'0');
  const s = String(seconds%60).padStart(2,'0');
  document.getElementById('timer').textContent = `⏱ ${m}:${s}`;
}, 1000);
