const I18N_EXACT_EN = {
  "Головна": "Home", "Грати": "Play", "Тренування": "Trainer",
  "Тренажер": "Trainer", "Сам із собою": "Pass & Play",
  "Онлайн пошук": "Online Match", "Дебюти": "Openings",
  "Рейтинг": "Rating", "Налаштування": "Settings",
  "Назад у меню": "Back to Menu", "Назад до партії": "Back to Game",
  "Здатися": "Resign", "Нічия": "Draw", "Повернути": "Undo",
  "Підказка": "Hint", "Аналіз": "Analysis", "Аналіз партії": "Game Analysis",
  "Реванш": "Rematch", "Нова гра": "New Game", "Нова партія": "New Game",
  "Меню": "Menu", "Заново": "Restart", "Закрити меню ✕": "Close Menu ✕",
  "Створити кімнату (білі)": "Create Room (White)",
  "Приєднатися за кодом (чорні)": "Join by Code (Black)",
  "До рейтингу": "To Rating", "‹ Назад": "‹ Prev", "Вперед ›": "Next ›",
  "Нікнейм": "Nickname", "Гравець": "Player", "Ви": "You",
  "Дошка": "Board", "Вибір дошки": "Board Theme",
  "Фігури (6 видів)": "Pieces (6 Sets)", "Вибір фігур (6 комплектів)": "Piece Sets (6)",
  "Режим": "Mode", "Складність": "Difficulty", "Колір": "Color",
  "Білі": "White", "Чорні": "Black", "Випадково": "Random",
  "Легкий": "Easy", "Середній": "Medium", "Складний": "Hard", "Бот": "Bot",
  "Мармур": "Marble", "Дуб": "Oak", "Алмаз": "Diamond", "Смарагд": "Emerald",
  "PNG Мармур": "PNG Marble", "PNG Дуб": "PNG Oak", "PNG Алмаз": "PNG Diamond",
  "Пуля (Bullet)": "Bullet", "Бліц (Blitz)": "Blitz",
  "Рапід (Rapid)": "Rapid", "Класика (Classical)": "Classical",
  "Без часу": "Unlimited", "Ферзь": "Queen", "Тура": "Rook",
  "Слон": "Bishop", "Кінь": "Knight", "Пішак": "Pawn", "Король": "King",
  "Залишити мій": "Keep Mine", "Повернути позицію": "Undo Move",
  "Мій код Elo": "My Elo Code", "Імпорт друга": "Import Friend",
  "Зберегти друга в таблицю": "Save Friend",
  "ПЕРЕМОГА": "VICTORY", "ПОРАЗКА": "DEFEAT", "НІЧИЯ": "DRAW", "проти": "vs",
  "Дебют": "Opening", "Мітельшпіль": "Middlegame", "Ендшпіль": "Endgame",
  "Старт": "Start", "Найкращий": "Best", "Відмінний": "Excellent",
  "Хороший": "Good", "Неточність": "Inaccuracy", "Помилка": "Mistake",
  "Груба помилка": "Blunder", "Нелегальний хід": "Illegal Move"
};
const I18N_PHRASES_EN = [
  ['Elo Elo', 'Elo'],
  ['Стартова позиція партії. Натискай «Вперед ›» або обери хід зі списку нижче.', 'Starting position. Tap Next or pick a move from the list below.'],
  ['ПЕРЕМОГА', 'VICTORY'],
  ['ПОРАЗКА', 'DEFEAT'],
  ['НІЧИЯ', 'DRAW'],
  ['Старт', 'Start'],
  ['забрав', 'captured'],
  ['перейшов', 'moved'],
  ['виконано рокіровку', 'castled'],
  ['взяття на проході', 'en passant capture'],
  ['перетворення пішака на', 'pawn promoted to'],
  ['боротьба за центральні поля та свободу фігур', 'fight for central squares and piece activity'],
  ['спрощення позиції або виграш матеріалу', 'simplifying the position or winning material'],
  ['перегрупування й підготовка атаки або захисту', 'regrouping and preparing attack or defense'],
  ['активний шах від', 'active check from'],
  ['із поля', 'from'],
  ['хід залишає власного короля під шахом і порушує правила шахів', 'move leaves own king in check and violates chess rules'],
  ['хід зберігає стійку координацію фігур і не послаблює короля', 'move keeps solid piece coordination and king safety'],
  ['втрачено близько', 'lost about'],
  ['пішака оцінки через послаблення або пропущену тактику', 'pawns of eval due to weakening or missed tactics'],
  ['краще було', 'better was'],
  ['зіграно найточніше легальне продовження у цій позиції', 'played the most accurate legal continuation here'],
  ['матеріальний баланс:', 'material balance:'],
  ['У суперника немає жодного легального ходу (нічия).', 'Opponent has no legal moves (draw).'],

  ['Початок партії: контролюй центр, виводь коней і слонів та бережи короля.', 'Opening: control the center, develop knights and bishops, and castle safely.'],
  ['твій хід (білі)', 'your turn (White)'],
  ['твій хід (чорні)', 'your turn (Black)'],
  ['РЕЖИМ, БОТ І ДОШКА', 'MODE, BOT & BOARD'],
  ['ДЕБЮТИ ТА СХЕМИ (БІЛІ)', 'OPENINGS & SYSTEMS (WHITE)'],
  ['ЗАХИСТИ БОТА (ЧОРНІ, З 2-ГО ХОДУ)', 'BOT DEFENSES (BLACK, FROM MOVE 2)'],
  ['КОЛІР І ДОШКА', 'COLOR & BOARD'],
  ['Режим:', 'Mode:'],
  ['Дошка:', 'Board:'],
  ['Вільний', 'Free Play'],
  ['Лондон', 'London'],
  ['Гроб', 'Grob'],
  ['Німцовіч-Ларсен', 'Nimzo-Larsen'],
  ['Французький', 'French'],
  ["Слов'янський", 'Slav'],
  ['Староіндійський', "King's Indian"],
  ['Сучасний', 'Modern'],
  ['За білих', 'Play White'],
  ['За чорних', 'Play Black'],

  ["Тренувальна партія — рейтинг не змінюється", "Training game — rating unchanged"],
  ["Гра один проти одного за 4-значним кодом", "Play 1v1 using a 4-digit room code"],
  ["Створи кімнату або введи 4-значний код друга.", "Create a room or enter a friend 4-digit code."],
  ["Введи 4 цифри коду друга", "Enter 4-digit friend code"],
  ["Встав код профілю друга", "Paste friend profile code"],
  ["Введи рівно 4 цифри коду кімнати.", "Enter exactly 4 room code digits."],
  ["Суперник відʼєднався.", "Opponent disconnected."],
  ["Суперник відʼєднався", "Opponent disconnected"],
  ["Зʼєднання закрито.", "Connection closed."],
  ["Онлайн: твій хід (білі)", "Online: your turn (White)"],
  ["Онлайн: хід суперника (білі)", "Online: opponent turn (White)"],
  ["Онлайн: твій хід", "Online: your turn"],
  ["Онлайн: хід суперника", "Online: opponent turn"],
  ["Натисни «Здатися» ще раз для підтвердження.", "Tap Resign again to confirm."],
  ["Натисни «Нічия» ще раз для підтвердження.", "Tap Draw again to confirm."],
  ["Обери фігуру для перетворення пішака", "Choose a piece for pawn promotion"],
  ["Позицію повернуто — обери інший хід", "Position restored — choose another move"],
  ["найкращий хід і альтернативи", "best move and alternatives"],
  ["Альтернативи (оцінка в пішаках):", "Alternatives (eval in pawns):"],
  ["Рекомендований хід:", "Recommended move:"],
  ["Альтернативи:", "Alternatives:"],
  ["Пояснення:", "Explanation:"],
  ["Що відбулося:", "What happened:"],
  ["Загрози суперника:", "Opponent threats:"],
  ["Загрози:", "Threats:"],
  ["Оцінка:", "Evaluation:"],
  ["Як краще:", "Better option:"],
  ["Вплив:", "Impact:"],
  ["Ідея:", "Idea:"],
  ["переваги —", "pros —"],
  ["ризики —", "risks —"],
  ["Зміна рейтингу:", "Rating change:"],
  ["Тривалість:", "Duration:"],
  ["Причина:", "Reason:"],
  ["Ходів:", "Moves:"],
  ["Півхід", "Ply"],
  ["Місце #", "Rank #"],
  ["Партій:", "Games:"],
  ["Перемог:", "Wins:"],
  ["Нічиїх:", "Draws:"],
  ["Поразок:", "Losses:"],
  ["Контроль:", "Time control:"],
  ["Матеріал:", "Material:"],
  ["Рівновага", "Equal"],
  ["Хід білих", "White to move"],
  ["Хід чорних", "Black to move"],
  ["Твій хід", "Your turn"],
  ["Бот:", "Bot:"],
  ["Тренажер:", "Trainer:"],
  ["Сам із собою:", "Pass & Play:"],
  ["Звук: Увімкнено", "Sound: On"],
  ["Звук: Вимкнено", "Sound: Off"],
  ["Координати a–h / 1–8: Так", "Coordinates a–h / 1–8: Yes"],
  ["Координати a–h / 1–8: Ні", "Coordinates a–h / 1–8: No"],
  ["Автопідказки в тренажері: Так", "Auto-hints in Trainer: Yes"],
  ["Автопідказки в тренажері: Ні", "Auto-hints in Trainer: No"],
  ["Графіка: Висока (3D + анімації)", "Graphics: High"],
  ["Графіка: Економна", "Graphics: Low"],
  ["Здача партії", "Resignation"],
  ["Суперник здався", "Opponent resigned"],
  ["Нічия за згодою гравців", "Draw by agreement"],
  ["Закінчився час", "Time expired"],
  ["Недостатньо матеріалу для мату", "Insufficient mating material"],
  ["Триразове повторення позиції", "Threefold repetition"],
  ["Правило 50 ходів", "50-move rule"],
  ["ШАХ королю на", "CHECK to king on"],
  ["МАТ королю на", "CHECKMATE on"],
  ["Загроза виникла від:", "Threat from:"],
  ["Загроза:", "Threat:"],
  ["ПАТ!", "STALEMATE!"],
  ["Легкий", "Easy"],
  ["Середній", "Medium"],
  ["Складний", "Hard"],
  ["Мат", "Checkmate"],
  ["Пат", "Stalemate"],
  ["Дебют:", "Opening:"],
  ["хв", "min"],
  ["год", "hr"]
];

let __i18nBusy = false;
function getAppLang() {
  return (typeof state !== "undefined" && state.cfg && state.cfg.lang === "en") ? "en" : "uk";
}
function setAppLang(lang) {
  if (typeof state === "undefined" || !state.cfg) return;
  state.cfg.lang = lang === "en" ? "en" : "uk";
  if (typeof saveCfg === "function") saveCfg(state.cfg);
  if (typeof render === "function") render();
}
function translateUiText(txt) {
  if (!txt || getAppLang() !== "en") return txt;
  const raw = String(txt);
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  if (I18N_EXACT_EN[trimmed]) return raw.replace(trimmed, I18N_EXACT_EN[trimmed]);
  let out = raw;
  for (let i = 0; i < I18N_PHRASES_EN.length; i++) {
    const [uk, en] = I18N_PHRASES_EN[i];
    if (out.includes(uk)) out = out.split(uk).join(en);
  }
  return out;
}
function applyDomTranslations() {
  if (__i18nBusy || typeof document === "undefined" || !document.body) return;
  document.documentElement.lang = getAppLang();
  if (getAppLang() !== "en") return;
  __i18nBusy = true;
  try {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const el = node.parentElement;
      if (!el || el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.closest(".menu-lang-bar")) continue;
      const val = node.nodeValue;
      if (!val || !val.trim()) continue;
      const next = translateUiText(val);
      if (next !== val) node.nodeValue = next;
    }
    document.querySelectorAll("input[placeholder]").forEach((inp) => {
      const next = translateUiText(inp.placeholder);
      if (next !== inp.placeholder) inp.placeholder = next;
    });
  } finally {
    __i18nBusy = false;
  }
}
function mountMenuLangSwitch() {
  document.querySelectorAll(".menu-lang-bar").forEach((el) => el.remove());
  if (typeof state === "undefined" || (state.screen !== "menu" && state.screen !== "settings")) return;
  const cur = getAppLang();
  const bar = document.createElement("div");
  bar.className = "menu-lang-bar lang-bar-top";
  bar.style.cssText = "position:fixed;top:10px;right:12px;z-index:900;display:grid;grid-template-columns:46px 46px;gap:4px;margin:0;padding:0;";
  [["uk", "UA"], ["en", "EN"]].forEach(([code, label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lang-btn-top" + (cur === code ? " is-on" : "");
    const act = cur === code;
    b.style.cssText = "width:46px;height:28px;min-height:28px;margin:0;padding:0;border-radius:6px;font-size:12px;font-weight:700;display:grid;place-items:center;" + (act ? "background:#8e1414;border:1.5px solid #f6dc92;color:#fff8e1;" : "background:rgba(20,14,9,0.88);border:1px solid rgba(212,175,55,0.55);color:#e8cfa0;");
    b.textContent = label;
    b.onclick = () => setAppLang(code);
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
}
if (typeof render === "function" && typeof _origRenderI18n !== "function") {
  var _origRenderI18n = render;
  render = function () {
    const out = _origRenderI18n.apply(this, arguments);
    mountMenuLangSwitch();
    applyDomTranslations();
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(applyDomTranslations);
    return out;
  };
}
if (typeof MutationObserver !== "undefined" && !window.__mateusI18nObs && document.body) {
  window.__mateusI18nObs = new MutationObserver(() => {
    if (!__i18nBusy && getAppLang() === "en") applyDomTranslations();
  });
  window.__mateusI18nObs.observe(document.body, { childList: true, subtree: true, characterData: true });
}

mountMenuLangSwitch();
applyDomTranslations();
document.addEventListener("DOMContentLoaded", () => { mountMenuLangSwitch(); applyDomTranslations(); });
