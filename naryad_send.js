const GAS_URL = 'https://' + 'script.google' + '.com/macros/s/AKfycbyeHWKmbbvUtTkhXHeXSmJn9Zby9qfhziAqXFg0K0ACnE6dpIRxnVzZdZjDg912HVsXrg/exec';
let deliveryMode = '';

function setDeliveryMode(mode) {
  deliveryMode = mode;
  const cBtn = $('delivCourierBtn'), sBtn = $('delivSelfBtn');
  if (cBtn) {
    cBtn.className = mode === 'courier' ? 'btn-green' : 'btn-out';
    cBtn.style.margin = '0';
  }
  if (sBtn) {
    sBtn.className = mode === 'self' ? 'btn-dark' : 'btn-out';
    sBtn.style.margin = '0';
  }
  if ($('fAddr')) $('fAddr').style.display = mode === 'courier' ? 'block' : 'none';
}

function buildNaryadSummary() {
  const num = localStorage.getItem('naryad_num') || '1';
  const dateStr = new Date().toLocaleDateString('ru-RU');
  const teeth = typeof getSelectedTeethStr === 'function' ? getSelectedTeethStr() : '';
  const deliv = deliveryMode === 'courier'
    ? ($('fAddr').value.trim() ? 'Курьер: ' + $('fAddr').value.trim() : 'Нужен курьер')
    : (deliveryMode === 'self' ? 'Сами привезём' : 'Не указано');
  return [
    `ЗАКАЗ-НАРЯД № ${num} от ${dateStr}`,
    `Врач / Клиника: ${$('fDoc').value.trim() || '—'}`,
    `Пациент / ID: ${$('fPat').value.trim() || '—'}`,
    `Зубы (FDI): ${teeth || '—'}`,
    `Конструкция: ${$('fType').value.trim() || '—'}`,
    `Материал: ${$('fMat').value.trim() || '—'}`,
    `Цвет: ${$('fCol').value.trim() || '—'}`,
    `Имплантаты: ${$('fImp').value.trim() || '—'}`,
    `Дата/время примерки/сдачи: ${$('fDate')?.value.trim() || '—'}`,
    `Фотопротокол: ${$('fPhoto').value.trim() || '—'}`,
    `Доставка: ${deliv}`,
    `Примечание: ${$('fNote').value.trim() || '—'}`
  ].join('\n');
}

function initPin() {
  const lock = $('pinLock'), inp = $('pinInput'), btn = $('pinBtn'), err = $('pinErr');
  if (!lock) return;
  const activePin = typeof LAB_PIN !== 'undefined' ? String(LAB_PIN).trim() : '2012';
  if (sessionStorage.getItem('zakaz_pin') === activePin) { lock.style.display = 'none'; return; }
  const check = () => {
    const v = inp.value.trim();
    if (v === activePin) { sessionStorage.setItem('zakaz_pin', v); lock.style.display = 'none'; }
    else { err.textContent = 'Неверный код доступа'; inp.value = ''; }
  };
  btn.onclick = check;
  inp.onkeydown = e => { if (e.key === 'Enter') check(); };
  document.onkeydown = e => { if (e.key === 'F12' || (e.ctrlKey && ['u','U','s','S','г','Г','ы','Ы'].includes(e.key))) return false; };
}

function printNaryadA4() {
  const text = buildNaryadSummary();
  const pa = $('printArea');
  pa.style.cssText = 'display:block;position:fixed;inset:0;background:#fff;z-index:9999;overflow:auto;padding:14px';
  pa.innerHTML = `<div class="no-print" style="display:flex;gap:8px;margin-bottom:12px;padding:10px;background:#FAF7F0;border:1.5px solid #141414"><button type="button" class="btn-out" style="width:auto;margin:0;font-weight:900" onclick="$('printArea').style.display='none'">← Назад</button><button type="button" class="btn-dark" style="width:auto" onclick="window.print()">🖨 Печать А4</button></div><div style="max-width:190mm;margin:0 auto;font-family:Arial,sans-serif;border:2px solid #000;padding:12px"><div style="display:flex;justify-content:space-between;border-bottom:1.5px solid #000;padding-bottom:6px;margin-bottom:8px"><b>Dt. Arshak Petrosyan WORKSHOP</b><span>+7 919 544-48-88 | +7 917 648-50-01</span></div><pre style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.55;white-space:pre-wrap">${text}</pre><div style="margin-top:20px;border-top:1px dashed #000;padding-top:8px;font-size:9.5pt">Техник: _______________________ &nbsp;&nbsp; Дата сдачи: «___» __________ 202__ г.</div></div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  initPin();
  initToothGrid();
  initNaryadSpeech();
  setDeliveryMode('');

  $('delivCourierBtn').onclick = () => setDeliveryMode('courier');
  $('delivSelfBtn').onclick = () => setDeliveryMode('self');
  $('parseBtn').onclick = () => parseNaryadText($('rawText').value);
  $('printNaryadBtn').onclick = printNaryadA4;

  document.querySelectorAll('#photoBtns button').forEach(b => {
    b.onclick = () => setPhotoChannel(b.dataset.ph);
  });

  $('clearAllBtn').onclick = () => {
    ['rawText','fDoc','fPat','fType','fMat','fCol','fImp','fDate','fNote','fPhoto','fAddr'].forEach(id => { if ($(id)) $(id).value = ''; });
    document.querySelectorAll('#photoBtns button').forEach(b => { b.className = 'btn-out'; });
    selectedTeeth.clear();
    syncToothUI();
    setDeliveryMode('');
  };
  $('sendLabBtn').onclick = async () => {
    const btn = $('sendLabBtn');
    btn.disabled = true;
    const num = Number(localStorage.getItem('naryad_num') || '1');
    const pinVal = sessionStorage.getItem('zakaz_pin') || (typeof LAB_PIN !== 'undefined' ? String(LAB_PIN).trim() : '2012');
    const teeth = typeof getSelectedTeethStr === 'function' ? getSelectedTeethStr() : '';
    const dVal = $('fDate')?.value.trim() || '';
    const delVal = deliveryMode === 'courier'
      ? ($('fAddr').value.trim() ? 'Курьер: ' + $('fAddr').value.trim() : 'Нужен курьер')
      : (deliveryMode === 'self' ? 'Сами привезём' : 'Не указано');
    const noteFull = [teeth ? `Зубы (FDI): ${teeth}` : '', dVal ? `Дата/время примерки/сдачи: ${dVal}` : '', $('fNote').value.trim()].filter(Boolean).join(' | ');
    $('statusMsg').textContent = 'Отправляем на Dt.Arshak@yandex.ru...';
    try {
      const q = new URLSearchParams({
        action: 'sendEmail',
        pin: pinVal,
        doc: $('fDoc').value.trim(),
        doctor: $('fDoc').value.trim(),
        id: `№${num} — ${$('fPat').value.trim() || 'без имени'}`,
        type: $('fType').value.trim(),
        mat: $('fMat').value.trim(),
        material: $('fMat').value.trim(),
        color: $('fCol').value.trim(),
        implant: $('fImp').value.trim(),
        delivery: delVal,
        courier: delVal,
        note: noteFull,
        photo: $('fPhoto').value.trim(),
        raw: $('rawText').value.trim(),
        rawText: $('rawText').value.trim()
      });
      await fetch(GAS_URL + '?' + q.toString(), { mode: 'no-cors' });
      localStorage.setItem('naryad_num', String(num + 1));
      $('statusMsg').textContent = `✓ Заказ-наряд № ${num} отправлен на Dt.Arshak@yandex.ru!`;
    } catch (e) {
      $('statusMsg').textContent = 'Ошибка: ' + e.message;
    } finally {
      btn.disabled = false;
    }
  };
});

window.addEventListener('load', () => { if ($('fDoc')) $('fDoc').value = ''; });
let lastAliceStamp = localStorage.getItem('last_alice_stamp') || '';

async function loadAliceOrder(manual) {
  const activePin = typeof LAB_PIN !== 'undefined' ? String(LAB_PIN).trim() : '2012';
  if (sessionStorage.getItem('zakaz_pin') !== activePin) return;
  try {
    if (manual && $('micStatus')) $('micStatus').textContent = '⏳ Проверяю заказы от Алисы...';
    const res = await fetch(`${GAS_URL}?action=getOrders&pin=${encodeURIComponent(activePin)}`);
    const data = await res.json();
    if (!data.ok || !Array.isArray(data.orders) || !data.orders.length) {
      if (manual && $('micStatus')) $('micStatus').textContent = 'В базе пока нет заказов';
      return;
    }
    const latest = data.orders.find(o => o.id === 'Голос Алисы' && o.raw);
    if (!latest) {
      if (manual && $('micStatus')) $('micStatus').textContent = 'Заказов от Алисы пока нет';
      return;
    }
    const stamp = `${latest.date}_${latest.raw}`;
    if (!manual && !lastAliceStamp) {
      lastAliceStamp = stamp;
      localStorage.setItem('last_alice_stamp', stamp);
      return;
    }
    if (manual || stamp !== lastAliceStamp) {
      lastAliceStamp = stamp;
      localStorage.setItem('last_alice_stamp', stamp);
      if ($('rawText')) $('rawText').value = latest.raw;
      if (typeof parseNaryadText === 'function') parseNaryadText(latest.raw);
      if ($('micStatus')) $('micStatus').textContent = `🎙 Загружено от Алисы (${latest.date})`;
    }
  } catch (e) {
    if (manual && $('micStatus')) $('micStatus').textContent = 'Ошибка связи с базой Алисы';
  }
}

function mountAliceBtn() {
  const pb = $('parseBtn');
  if (pb && !$('aliceFetchBtn')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'aliceFetchBtn';
    btn.className = 'btn-out';
    btn.style.marginTop = '6px';
    btn.textContent = '📥 Загрузить последний заказ от Алисы';
    btn.onclick = () => loadAliceOrder(true);
    pb.insertAdjacentElement('afterend', btn);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAliceBtn);
else mountAliceBtn();

setInterval(() => loadAliceOrder(false), 5000);
