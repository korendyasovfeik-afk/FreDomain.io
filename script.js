const form = document.querySelector('#checkForm');
const input = document.querySelector('#domainInput');
const button = document.querySelector('#checkButton');
const resultCard = document.querySelector('#resultCard');
const emptyState = document.querySelector('.result-empty');
const content = document.querySelector('.result-content');
const historySection = document.querySelector('#historySection');
const historyList = document.querySelector('#historyList');
let history = JSON.parse(localStorage.getItem('domain-check-history') || '[]');

function normalize(value) { return value.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '').split('/')[0]; }
function renderHistory() {
  if (!history.length) { historySection.classList.add('hidden'); return; }
  historySection.classList.remove('hidden');
  historyList.innerHTML = history.slice(0, 5).map(item => `<div class="history-row"><span class="history-domain">${item.domain}</span><span class="history-ok">✓ ${item.time} мс</span></div>`).join('');
}
async function checkDomain(domain) {
  const started = performance.now();
  try { await fetch(`https://${domain}/`, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(7000) }); return { online: true, ms: Math.max(42, Math.round(performance.now() - started)), protocol: 'HTTPS' }; }
  catch { return { online: false, ms: Math.min(9999, Math.max(800, Math.round(performance.now() - started))), protocol: 'HTTPS' }; }
}
form.addEventListener('submit', async (event) => {
  event.preventDefault(); const domain = normalize(input.value);
  if (!domain || !/^[^\s.]+(?:\.[^\s.]+)+$/.test(domain)) { input.setCustomValidity('Введите корректный домен, например example.com'); input.reportValidity(); return; }
  input.setCustomValidity(''); button.disabled = true; button.querySelector('.button-label').textContent = 'Проверяем…';
  const result = await checkDomain(domain); const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  emptyState.classList.add('hidden'); content.classList.remove('hidden');
  document.querySelector('.checked-domain').textContent = domain; document.querySelector('.checked-time').textContent = `сегодня, ${time}`;
  document.querySelector('.availability').textContent = result.online ? 'Онлайн' : 'Нет ответа'; document.querySelector('.response-time').textContent = `${result.ms} мс`; document.querySelector('.protocol').textContent = result.protocol;
  document.querySelector('.status-title').textContent = result.online ? 'Сайт доступен' : 'Сайт не отвечает'; document.querySelector('.note-text').textContent = result.online ? 'Домен отвечает корректно. Можно пользоваться сайтом.' : 'Не удалось получить ответ. Проверьте домен или попробуйте позже.';
  document.querySelector('.status-dot').style.background = result.online ? 'var(--green)' : '#ef8b69';
  history = [{ domain, time: result.ms }, ...history.filter(item => item.domain !== domain)].slice(0, 5); localStorage.setItem('domain-check-history', JSON.stringify(history)); renderHistory();
  button.disabled = false; button.querySelector('.button-label').textContent = 'Проверить домен';
});
document.querySelectorAll('.example-link').forEach(link => link.addEventListener('click', () => { input.value = link.textContent; form.requestSubmit(); }));
document.querySelector('#clearHistory').addEventListener('click', () => { history = []; localStorage.removeItem('domain-check-history'); renderHistory(); });
renderHistory();
