const $ = id => document.getElementById(id);
let selectedTeeth = new Set();

const ALL_TEETH = [
  18,17,16,15,14,13,12,11, 21,22,23,24,25,26,27,28,
  48,47,46,45,44,43,42,41, 31,32,33,34,35,36,37,38
];
const VALID_TEETH = new Set(ALL_TEETH);

const WORD_TO_TOOTH = {
  'одиннадцат':11,'двенадцат':12,'тринадцат':13,'четырнадцат':14,'пятнадцат':15,'шестнадцат':16,'семнадцат':17,'восемнадцат':18,
  'двадцать перв':21,'двадцать втор':22,'двадцать трет':23,'двадцать четверт':24,'двадцать четвёрт':24,'двадцать пят':25,'двадцать шест':26,'двадцать седьм':27,'двадцать восьм':28,
  'тридцать перв':31,'тридцать втор':32,'тридцать трет':33,'тридцать четверт':34,'тридцать четвёрт':34,'тридцать пят':35,'тридцать шест':36,'тридцать седьм':37,'тридцать восьм':38,
  'сорок перв':41,'сорок втор':42,'сорок трет':43,'сорок четверт':44,'сорок четвёрт':44,'сорок пят':45,'сорок шест':46,'сорок седьм':47,'сорок восьм':48
};

const IMP_LIST = [
  ['medenti[ck][а-я]*|медентик[а-я]*|мидентик[а-я]*|медик[а-я]*|мидик[а-я]*|дентик[а-я]*|дэнтик[а-я]*', 'Medentika'],
  ['straumann|штрауман[а-я]*|страуман[а-я]*|страус[а-я]*|штраус[а-я]*', 'Straumann'],
  ['osstem|[ао]\\s*ст[еэи]м[а-я]*|[ао]\\s*steam|[ао]\\s*stem|(?:^|[^а-яёa-z])(?:htm|хтм|эч\\s*тм|аш\\s*тм)(?=$|[^а-яёa-z])|осстем[а-я]*|остим[а-я]*|астем[а-я]*|остем[а-я]*|асем[а-я]*|осем[а-я]*', 'Osstem'],
  ['nobel[а-я]*|нобел[а-я]*|нобель[а-я]*', 'Nobel Biocare'],
  ['astra[\\s-]*tech|астр[а-я]*', 'Astra Tech'],
  ['neodent|неодент[а-я]*|неодэнт[а-я]*', 'Neodent'],
  ['dentium|дентиум[а-я]*|дэнтиум[а-я]*', 'Dentium'],
  ['ankylos|анкилос[а-я]*', 'Ankylos'],
  ['megagen|мегаджен[а-я]*|мегаген[а-я]*', 'MegaGen'],
  ['any[\\s-]*ridge[а-я]*|any[\\s-]*rich[а-я]*|enich[а-я]*|enige[а-я]*|эн[ие][\\s-]*ридж[а-я]*|эн[ие][\\s-]*рич[а-я]*|ан[ие][\\s-]*ридж[а-я]*|ан[ие][\\s-]*рич[а-я]*|энрич[а-я]*|инереч[а-я]*|нереч[а-я]*', 'AnyRidge'],
  ['alpha[\\s-]*bio|альфа[\\s-]*био|(?:^|[^а-яёa-z])альф[ауеы](?=$|[^а-яёa-z])|(?:^|[^а-яёa-z])alpha(?=$|[^а-яёa-z])', 'Alpha-Bio'],
  ['\\bmis\\b|\\bмис\\b', 'MIS'],
  ['impro|импро', 'Impro'],
  ['xive|ксайв', 'Xive']
];

function normalizeToothWords(str) {
  let s = ' ' + str + ' ';
  const isLowJaw = /(?:нижн[а-я]*\s+(?:челюст|фронт|передн|зуб)|(?:фронт|передн)[а-я]*\s+нижн)/i.test(s);
  s = s.replace(/(?:(?:шесть|6)\s+)?(?:(?:нижн[а-я]*|верхн[а-я]*)\s+)?(?:фронт[а-я]*|передн[а-я]*)(?:\s+(?:нижн[а-я]*|верхн[а-я]*))?(?:\s+шест[а-я]*)?(?:\s+зуб[а-я]*)?|от\s+клыка\s+до\s+клыка/gi, isLowJaw ? ' 43 42 41 31 32 33 ' : ' 13 12 11 21 22 23 ');
  s = s.replace(/(?:в\s+области\s+)?четв[её]р[а-я]*\s+и\s+сем[её]р[а-я]*/gi, isLowJaw ? ' 44 47 34 37 ' : ' 14 17 24 27 ');
  for (const [stem, num] of Object.entries(WORD_TO_TOOTH)) {
    s = s.replace(new RegExp('(?<=\\s|^)' + stem + '[а-яё]*(?=\\s|$|[.,])', 'gi'), ' ' + num + ' ');
  }
  return s.replace(/\s+ноль\s+ноль\b/gi, ':00').replace(/\s+/g, ' ').trim();
}

function initToothGrid() {
  const g = $('toothGrid');
  if (!g) return;
  g.innerHTML = '';
  ALL_TEETH.forEach(t => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 't-btn' + (t < 30 ? ' t-top' : '');
    b.textContent = t;
    b.dataset.t = t;
    b.onclick = () => {
      if (selectedTeeth.has(t)) selectedTeeth.delete(t);
      else selectedTeeth.add(t);
      syncToothUI();
    };
    g.appendChild(b);
  });
}

function syncToothUI() {
  document.querySelectorAll('#toothGrid .t-btn').forEach(b => {
    b.classList.toggle('sel', selectedTeeth.has(Number(b.dataset.t)));
  });
  const arr = ALL_TEETH.filter(t => selectedTeeth.has(t));
  if ($('teethLabel')) $('teethLabel').textContent = arr.length ? `Выбрано: ${arr.join(', ')}` : '';
}

function getSelectedTeethStr() {
  return ALL_TEETH.filter(t => selectedTeeth.has(t)).join(', ');
}
function setPhotoChannel(ch) {
  document.querySelectorAll('#photoBtns button').forEach(b => {
    b.className = b.dataset.ph === ch ? 'btn-dark' : 'btn-out';
  });
  if ($('fPhoto') && ch) $('fPhoto').value = `Отправлены в ${ch}`;
}
function formatSpokenDate(val) {
  let s = String(val || '').trim().replace(/\s+ноль\s+ноль\b/gi, ':00');
  const months = {'январ':'01','феврал':'02','март':'03','апрел':'04','ма[йяюе]':'05','июн':'06','июл':'07','август':'08','сентябр':'09','октябр':'10','ноябр':'11','декабр':'12'};
  const ords = [
    ['тридцать перв','31'],['тридцат','30'],['двадцать девять|двадцать девят','29'],['двадцать восемь|двадцать восьм','28'],
    ['двадцать семь|двадцать седьм','27'],['двадцать шесть|двадцать шест','26'],['двадцать пять|двадцать пят','25'],
    ['двадцать четыре|двадцать четв[её]рт','24'],['двадцать три|двадцать трет','23'],['двадцать дв[ае]|двадцать втор','22'],
    ['двадцать од[ину]+|двадцать перв','21'],['двадцат','20'],['девятнадцат','19'],['восемнадцат','18'],['семнадцат','17'],
    ['шестнадцат','16'],['пятнадцат','15'],['четырнадцат','14'],['тринадцат','13'],['двенадцат','12'],['одиннадцат','11'],
    ['десят','10'],['девят','09'],['восьм','08'],['седьм','07'],['шест','06'],['пят','05'],['четв[её]рт','04'],['трет','03'],['втор','02'],['перв','01']
  ];
  for (const [mRx, mNum] of Object.entries(months)) {
    s = s.replace(new RegExp('(\\d{1,2})\\s+' + mRx + '[а-яё]*', 'gi'), (_, d) => `${d.padStart(2, '0')}.${mNum}`);
  }
  for (const [stem, dNum] of ords) {
    s = s.replace(new RegExp('(?:' + stem + ')[а-яё]*', 'gi'), dNum);
  }
  s = s.replace(/\b(\d{2})[\s-]+(\d{2})\b/g, '$1.$2');
  return s.replace(/\s+на$/i, '').trim();
}

function extractDatesFirst(rawStr) {
  let s = rawStr;
  const found = new Set();
  const stopDate = '(?:врач|доктор|клиник|пациент|фамили|зуб[а-я]*|корон|винир|мост|мостик|протез|вклад|абатмент|кап|шаблон|модел|циркон|диоксид|емакс|имакс|металлокерам|цвет|оттен|систем|имплант|фото|фотк|курьер|достав|примечан|сдач|примерк)';
  const rx = new RegExp('(?:дата\\s*(?:и\\s*время\\s*)?)?(примерк[а-я]*|сдач[а-я]*|сдать|готов[ао]\\s+(?:должн[а-я]*\\s+)?(?:к|на|в))\\s*[:\\-]?\\s*((?:\\d{1,2}[.\\/]\\d{1,2}(?:[.\\/]\\d{2,4})?|[^,.\\n])*?)(?=\\s+' + stopDate + '|[,!\\n]|\\.(?!\\d)|$)', 'gi');
  s = s.replace(rx, (full, trig, val) => {
    const cleanVal = formatSpokenDate(val);
    found.add(cleanVal ? `${trig.trim()} ${cleanVal}` : trig.trim());
    return ' ';
  });
  if (found.size && $('fDate')) $('fDate').value = [...found].join(' / ');
  return s;
}

function parseNaryadText(raw) {
  const rawClean = String(raw || '').trim();
  if (!rawClean) return;
  const withoutDates = extractDatesFirst(rawClean);
  const txt = normalizeToothWords(withoutDates);
  const low = txt.toLowerCase();
  let noteRest = txt;
  const rm = rx => { noteRest = noteRest.replace(rx, ' '); };
  const cap = s => String(s || '').trim().replace(/\s+/g, ' ').replace(/(^|\s)\S/g, l => l.toUpperCase());

  const numW = {'одна':1,'один':1,'одну':1,'две':2,'два':2,'три':3,'четыре':4,'тыри':4,'пять':5,'шесть':6,'семь':7,'восемь':8,'девять':9,'десять':10,'одиннадцать':11,'двенадцать':12,'тринадцать':13,'четырнадцать':14,'пятнадцать':15,'шестнадцать':16,'семнадцать':17,'восемнадцать':18,'девятнадцать':19,'двадцать':20};
  const toN = s => {
    if (!s) return 0;
    const n = numW[s.toLowerCase().trim()] || parseInt(s, 10) || 0;
    return (n >= 11 && VALID_TEETH.has(n)) ? 0 : n;
  };
  const numRx = '(\\d{1,2}|одна|один|одну|две|два|три|четыре|тыри|пять|шесть|семь|восемь|девять|десять)';
  const stopWords = 'одна|один|одну|две|два|три|четыре|тыри|пять|шесть|семь|восемь|верхн[а-я]*|нижн[а-я]*|фронт[а-я]*|передн[а-я]*|боков[а-я]*|корон|винир|мост|мостик|протез|вклад|абатмент|батмен|капа|шаблон|модел|циркон|диоксид|дисиликат|емакс|имакс|акрил|пластмасс|титан|кхс|металлокерам|мк\\b|mk\\b|керамик|цвет|оттен|достав|курьер|врач|доктор|фото|фотк|олон|all|балк|мульт|мю\\b|муа\\b|номер|карта|ид|id|№|зуб';

  const docBefore = txt.match(/^([^,.;\d]+?)\s+(?:врач|доктор|фреш)\b/i);
  const docAfter = txt.match(new RegExp('(?:врач|доктор|фреш|клиника)\\s+([а-яёa-z-]+(?:\\s+(?!пациент|' + stopWords + ')[а-яёa-z-]+)?)(?=\\s+(?:пациент|' + stopWords + ')|[,.;\\d]|$)', 'i'));
  const docM = docBefore || docAfter;
  if (docM && docM[1] && !/^пациент/i.test(docM[1])) { $('fDoc').value = cap(docM[1]); rm(docM[0]); }

  rm(/(?:пациент[а-я]*|фамили[яи])\s+(?:не\s*извест[а-я]*|без\s+фамили[а-я]*|нет)/gi);
  const famM = noteRest.match(new RegExp('(?:пациент[а-я]*|фамили[яи]|для)\\s*(?::|\\s)\\s*([а-яёa-z-]{2,}(?:\\s+(?!' + stopWords + ')[а-яёa-z-]{2,}){0,2})(?:\\s+(?:(?:ид|id|номер|карта|№)\\s*)?(\\d{1,6})(?!\\s*(?:корон|винир|мост|мостик|протез|вклад|абатмент|кап|шаблон|модел|опор|промежут|единиц|ед\\b|зуб|шт)))?', 'i'));
  const idM = noteRest.match(/(?:пациент[а-я]*|ид|id|номер|карта|№)\s*(?:в|на)?\s*(\d{1,6})/i);
  const pParts = [];
  if (famM && famM[1] && !/^не\s*извест/i.test(famM[1])) { pParts.push(cap(famM[1])); if (famM[2]) pParts.push(famM[2]); rm(famM[0]); }
  else if (idM && idM[1]) { pParts.push(idM[1]); rm(idM[0]); }
  if (pParts.length) $('fPat').value = pParts.join(' ');

  if (/не\s+нужен|сами|привезем|привезём/i.test(low)) {
    setDeliveryMode('self');
    rm(/(?:нужен\s+курьер|курьер\s+нужен|курьер|не\s+нужен|сами\s+привез[её]м|сами|привез[её]м|нет)[,\s]*/gi);
  } else if (/курьер|забрать|адрес|улиц|клиник|готов[ао]\s+(?:к|в|после|до|с)/i.test(low)) {
    setDeliveryMode('courier');
    const cParts = [];
    const rxLoc = /(?:забрать\s+(?:из|с|от|по|на)|по\s+адресу|на\s+адрес|адрес|из\s+клиники|с\s+улицы|улица|ул\.?)\s*[:\-]?\s*([^,.\n]+?)(?=\s+(?:готов|курьер|адрес|нужно|надо|дисколорит|особенн|винтов|цемент|срок|примечан|$)|[,.!\n]|$)/gi;
    const rxStreetAfter = /([а-яё-]+(?:ская|цкая|ной|ный|вая|вый|кий|ова|ева|ина|ына)\s+\d+[а-яё0-9\/-]*)(?=\s+(?:нужен\s+курьер|курьер|адрес|готов|$)|[,.!\n]|$)/gi;
    const rxTime = /готов[ао]\s+(?:будет\s+)?((?:к|в|после|до|с)\s+[^,.\n]+?)(?=\s+(?:работ|можно|забрать|курьер|адрес|нужно|надо|дисколорит|особенн|винтов|цемент|примечан|$)|[,.!\n]|$)/gi;
    const mLoc = [...noteRest.matchAll(rxLoc)]; mLoc.forEach(m => rm(m[0]));
    if (mLoc.length && mLoc[mLoc.length - 1][1].trim().length > 2) cParts.push(cap(mLoc[mLoc.length - 1][1]));
    const mStr = [...noteRest.matchAll(rxStreetAfter)]; mStr.forEach(m => rm(m[0]));
    if (!cParts.length && mStr.length) cParts.push(cap(mStr[mStr.length - 1][1]));
    const mTime = [...noteRest.matchAll(rxTime)]; mTime.forEach(m => rm(m[0]));
    if (mTime.length && mTime[mTime.length - 1][1].trim().length > 2) cParts.push('готово ' + mTime[mTime.length - 1][1].trim());
    if (cParts.length) $('fAddr').value = [...new Set(cParts)].join(', ');
    rm(/(?:нужен\s+курьер|курьер\s+нужен|курьер|адрес)[,\s]*/gi);
  }
  const toothSeqRx = /(?:зуб[а-я]*\s+)?((?:\d{2}(?:[\s,.-]+(?:и\s+)?\d{2})+|\b(?:1[1-8]|2[1-8]|3[1-8]|4[1-8])\b))/gi;
  for (const m of noteRest.matchAll(toothSeqRx)) {
    const nums = m[1].match(/\d{2}/g) || [];
    let ok = false;
    nums.forEach(n => { const v = Number(n); if (VALID_TEETH.has(v)) { selectedTeeth.add(v); ok = true; } });
    if (ok) rm(m[0]);
  }
  syncToothUI();

  const zoneRx = /((?:\d{2}(?:[\s,.-]+(?:и\s+)?\d{2})*))\s*(?:зуб[а-я]*\s+|единиц[а-я]*\s+)?(?:тоже\s+|это\s+)?(?:(?:другим\s+|отдельным\s+)?(мост[а-я]*|мостик[а-я]*)\s+)?(корон[а-я]*\s+на\s+имплант[а-я]*|корон[а-я]*|промежут[а-я]*(?:\s+част[а-я]*)?|винир[а-я]*|вклад[а-я]*|абатмент[а-я]*|мост[а-я]*|мостик[а-я]*|диоксид[а-я]*(?:\s+циркон[а-я]*)?(?:\s+с\s+нанес[а-я]*)?|циркон[а-я]*|церковн[а-я]*|металлокерам[а-я]*|\bмк\b|\bmk\b|цельнолит[а-я]*|\bкхс\b|\bлит[а-я]*\b|емакс[а-я]*|имакс[а-я]*)(?:\s+(?:из\s+)?(?:одиночк[а-я]*|мост[а-я]*|мостик[а-я]*|металлокерам[а-я]*|\bмк\b|\bmk\b|цельнолит[а-я]*|\bкхс\b|циркон[а-я]*|диоксид[а-я]*(?:\s+циркон[а-я]*)?(?:\s+с\s+нанес[а-я]*)?))?/gi;
  const zoneMap = new Map();
  for (const m of txt.toLowerCase().matchAll(zoneRx)) {
    const nums = (m[1].match(/\d{2}/g) || []).map(Number).filter(n => VALID_TEETH.has(n));
    if (nums.length) {
      const fullSeg = m[0].toLowerCase();
      const baseLbl = fullSeg.includes('имплант') ? 'Коронки на имплантатах'
        : (/промежут/.test(fullSeg) ? 'Промежуточная часть'
        : (/винир/.test(fullSeg) ? 'Виниры'
        : (/вклад/.test(fullSeg) ? 'Вкладки'
        : (/абатмент/.test(fullSeg) ? 'Абатменты'
        : (/мост|мостик/.test(fullSeg) ? 'Мостовидный протез' : 'Коронки')))));
      const matTag = /металлокерам|\bмк\b|\bmk\b/.test(fullSeg) ? 'Металлокерамика'
        : (/цельнолит|\bкхс\b|\bлит[а-я]*\b/.test(fullSeg) ? 'КХС цельнолитая'
        : (/циркон|диоксид|церковн/.test(fullSeg) ? (/нанес/.test(fullSeg) ? 'ZrO2 с нанесением' : 'ZrO2')
        : (/емакс|имакс/.test(fullSeg) ? 'E-max' : '')));
      const modTag = /одиночк/.test(fullSeg) ? ', одиночками' : '';
      const suffix = (matTag || modTag) ? ` [${matTag}${modTag}]` : '';
      const lbl = baseLbl + suffix;
      if (!zoneMap.has(lbl)) zoneMap.set(lbl, new Set());
      nums.forEach(n => zoneMap.get(lbl).add(n));
      rm(new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'));
    }
  }
  const zonedTypes = [...zoneMap.entries()].map(([lbl, set]) => `${lbl} (${ALL_TEETH.filter(t => set.has(t)).join(', ')})`);

  const tRules = [
    ['балочн[а-я]*\\s+конструкц[а-я]*|протез[а-я]*\\s+на\\s+балк[а-я]*|балк[а-я]*', n => n > 1 ? `${n} балочных конструкций` : 'Балочная конструкция'],
    ['корон[очк]*[а-я]*\\s+на\\s+имплант|коронок\\s+на\\s+имплант|коронки\\s+на\\s+имплант|коронка\\s+на\\s+имплант', n => n > 1 ? `${n} ${n < 5 ? 'коронки' : 'коронок'} на имплантатах` : (n === 1 ? '1 коронка на имплантате' : 'Коронки на имплантатах')],
    ['корон[очк]*[а-я]*\\s+на\\s+(?:культ|пульт|своих)', n => n > 1 ? `${n} ${n < 5 ? 'коронки' : 'коронок'} на культе` : (n === 1 ? '1 коронка на культе' : 'Коронки на культе')],
    ['временн[а-я]*\\s+корон[очк]*|времян[очк]*', n => n > 1 ? `${n} временных коронок` : (n === 1 ? '1 временная коронка' : 'Временные коронки')],
    ['корон[очк]*[а-я]*', n => n > 1 ? `${n} ${n < 5 ? 'коронки' : 'коронок'}` : (n === 1 ? '1 коронка' : 'Коронки')],
    ['промежут[а-я]*(?:\\s+част[а-я]*)?', n => n > 1 ? `${n} промежуточных частей` : 'Промежуточная часть'],
    ['мостовидн[а-я]*\\s+протез[а-я]*|мостик[а-я]*|мост[а-я]*', n => n > 1 ? `${n} мостовидных протеза` : 'Мостовидный протез'],
    ['винир[а-я]*', n => n > 1 ? `${n} ${n < 5 ? 'винира' : 'виниров'}` : (n === 1 ? '1 винир' : 'Винир')],
    ['вклад[а-я]*|культев[а-я]*|ш[\\s-]*к[\\s-]*к', n => n > 1 ? `${n} ${n < 5 ? 'вкладки' : 'вкладок'}` : (n === 1 ? '1 вкладка' : 'Вкладка')],
    ['абатмент[а-я]*|батмен[а-я]*', n => n > 1 ? `${n} индивидуальных абатментов` : 'Индивидуальный абатмент'],
    ['трансфер[\\s-]*чек[а-я]*|абатмент[\\s-]*чек[а-я]*', () => 'Трансфер-чек'],
    ['модел[а-я]*|антагонист[а-я]*', () => /разборн|мастер|штампик/i.test(low) ? 'Мастер-модель разборная' : 'Модель'],
    ['бюгел[а-я]*', () => 'Бюгельный протез'], ['протез[а-я]*', () => 'Съемный протез'], ['кап[а-я]*|сплинт[а-я]*', () => 'Капа'], ['шаблон[а-я]*', () => 'Хирургический шаблон']
  ];
  let foundTypes = [];
  for (const [pat, fmt] of tRules) {
    const rx = new RegExp('(?:' + numRx + '\\s+(?:[а-яё-]+\\s+){0,2})?(?:' + pat + ')', 'i');
    if (rx.test(low)) { low.replace(rx, (m, q) => { foundTypes.push(fmt(toN(q))); return ''; }); rm(new RegExp(rx.source, 'gi')); }
  }
  if (!zonedTypes.length && !foundTypes.length && selectedTeeth.size) foundTypes.push(`Коронки (${getSelectedTeethStr()})`);
  if (zonedTypes.length) $('fType').value = zonedTypes.join('\n');
  else if (foundTypes.length) $('fType').value = [...new Set(foundTypes)].join(', ');

  const mats = [['акрил[а-я]*','Акрил'],['3[\\s-]*[дd][\\s-]*печат|фотополимер[а-я]*','3D-печать (фотополимер)'],['пмма|pmma|пластмасс|времен|времянк','Пластмасса / PMMA'],['дисиликат|e[.\\s-]*max|емакс|имакс|и\\s+макс','Дисиликат лития (E.max)'],['рефрактор[а-я]*','Полевошпатная керамика (рефрактор)'],['металлокерам|(?:^|[^а-яёa-z])(?:мк|mk)(?=$|[^а-яёa-z])','Металлокерамика'],['(?:из\\s+)?диоксид[а-я]*\\s+циркони[а-я]*|(?:из\\s+)?циркон[а-я]*|церковн[а-я]*',/нанес/i.test(low)?'Диоксид циркония (с нанесением)':'Диоксид циркония'],['титан','Титан'],['цельнолит|кхс|(?:^|[^а-яё])лит(?:ая|ые|ых|ым|ую|ой|ое|ух[аи]?)(?=$|[^а-яё])','КХС (цельнолитая)']];
  let foundMats = [];
  for (const [k, v] of mats) { const mRx = new RegExp('(?:материал\\s+|из\\s+)?' + k + '(?:\\s+с\\s+нанес[а-я]*)?', 'gi'); if (mRx.test(low)) { foundMats.push(v); rm(mRx); } }
  if (foundMats.length) $('fMat').value = [...new Set(foundMats)].join(', ');

  let foundImp = [];
  for (const [pat, name] of IMP_LIST) {
    const rx = new RegExp('(?:на\\s+|систем[а-я]*\\s+(?:имплантат[а-я]*\\s+|имплант[а-я]*\\s+)?)?(?:' + pat + ')(?:\\s+систем[а-я]*|\\s+имплант[а-я]*)?', 'gi');
    if (rx.test(low)) { foundImp.push(name); rm(rx); }
  }
  const hasMu = /мультиюнит|мульти[\s-]*юнит|мульт[а-я]*|мультях[а-я]*|\bмю\b|\bмуа\b/i.test(low);
  if (foundImp.length || hasMu) { const sysStr = [...new Set(foundImp)].join(', '); $('fImp').value = sysStr ? (hasMu ? `${sysStr} (Multi-unit)` : sysStr) : 'Multi-unit'; }

  const numC = {'один':'1','два':'2','три':'3','четыре':'4'};
  const blM = low.match(/(?:цвет[а-я]*|оттенок[а-я]*)?\s*(?:б?лич|bleach|bl)\s*(1|2|3|4|один|два|три|четыре)/);
  const caM = low.match(/(?:цвета|оттенка)\s*([1-4]|один|два|три|четыре)(?:[\.,]5|\s+с\s+половиной)?(?=\s|$|[.,])/);
  const cM = txt.match(/(?:цвет[а-я]*|оттенок[а-я]*)?\s*(?:^|[^а-яёa-z])([аaбbсcдd]\s*(?:[1-4]|один|два|три|четыре)(?:[\.,]5|\s+с\s+половиной)?|ом\s*[1-3])(?=\s|$|[.,])/i);
  if (blM && blM[1]) { $('fCol').value = 'BL' + (numC[blM[1]] || blM[1]); rm(blM[0]); }
  else if (caM && caM[1]) { const dig = numC[caM[1]] || caM[1]; $('fCol').value = 'A' + dig + (/([\.,]5|\s+с\s+половиной)/.test(caM[0]) ? '.5' : ''); rm(caM[0]); }
  else if (cM && cM[1]) { let v = cM[1].toUpperCase().replace(/\s+с\s+половиной/i, '.5').replace(',', '.').replace(/ОДИН|ДВА|ТРИ|ЧЕТЫРЕ/gi, m => numC[m.toLowerCase()]).replace(/\s+/g,''); $('fCol').value = v.replace('А','A').replace('Б','B').replace('С','C').replace('Д','D'); rm(cM[0]); }

  const phRx = /(?:(?:фото\s*протокол[а-я]*|фотографи[а-я]*|фотк[а-я]*|фото[а-я]*|сним[а-я]*|отправил[а-я]*|скинул[а-я]*|выслал[а-я]*|в|на)\s+){0,4}(телеграм[а-я]*|телег[а-я]*|telegram|тг|макс[а-я]*|max|ватсап[а-я]*|вотсап[а-я]*|whatsapp|почт[а-я]*)/gi;
  const phAll = [...noteRest.matchAll(phRx)];
  if (phAll.length) {
    const lastCh = phAll[phAll.length - 1][1].toLowerCase();
    const ch = lastCh.startsWith('тел') || lastCh === 'тг' ? 'Telegram' : (lastCh.startsWith('мак') || lastCh === 'max' ? 'MAX' : (lastCh.startsWith('почт') ? 'Почта' : 'WhatsApp'));
    setPhotoChannel(ch); phAll.forEach(m => rm(m[0]));
  }

  $('fNote').value = noteRest.replace(/\b(?:зуб[а-я]*|пациент[а-я]*|тип\s+конструкции|материал[а-я]*|цвет[а-я]*|систем[а-я]*|имплантат[а-я]*|имплант[а-я]*|с\s+нанесением|отправил[а-я]*|тоже|это|из|неизвестно|нет)\b/gi, ' ').replace(/\s+/g, ' ').trim();
}

function initNaryadSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $('micStatus').textContent = 'Используйте Chrome или Яндекс Браузер'; return; }
  const rec = new SR();
  rec.lang = 'ru-RU'; rec.continuous = true; rec.interimResults = true;
  let active = false, baseTxt = '';
  $('micBtn').onclick = () => { if (active) rec.stop(); else { baseTxt = $('rawText').value.trim(); rec.start(); } };
  rec.onstart = () => { active = true; $('micBtn').classList.add('rec'); $('micStatus').textContent = 'Говорите... (нажмите ещё раз, чтобы остановить)'; };
  rec.onend = () => { active = false; $('micBtn').classList.remove('rec'); $('micStatus').textContent = 'Готово! Проверьте поля ниже'; parseNaryadText($('rawText').value); };
  rec.onerror = e => { $('micStatus').textContent = 'Ошибка микрофона: ' + e.error; };
  rec.onresult = e => {
    let cur = '';
    for (let i = 0; i < e.results.length; i++) cur += e.results[i][0].transcript;
    $('rawText').value = (baseTxt ? baseTxt + ' ' : '') + cur.trim();
    parseNaryadText($('rawText').value);
  };
}
