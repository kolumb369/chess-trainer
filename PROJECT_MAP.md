# Mateus Chess — паспорт проєкту (v110)

- Шлях у Termux: ~/chess-trainer (старий ~/city-on-edge не чіпати)
- Деплой: https://kolumb369.github.io/chess-trainer/
- Команда перевірки й пушу:
  cd ~/chess-trainer && python3 tools/check.py <ВЕРСІЯ> && git add -A && git commit -m "msg" && git push
- Обмеження: єдиний обʼєкт state, без setTimeout, перезаписувати цілий малий файл через python3 Path.write_text (не cat <<EOF).
- Формат фіксу: давати повний перезапис 1 потрібного файлу через python3 Path.write_text + команду python3 tools/check.py <ВЕРСІЯ> && git add -A && git commit -m "msg" && git push + повне посилання з ?v=<ВЕРСІЯ>.

## Структура
- index.html, manifest.json, sw.js — точка входу й PWA
- css/base.css, css/menu.css, css/board.css — стилі (style.css лишився резервом)
- js/rules_core.js — правила, рокіровка, взяття на проході, перетворення пішака, 50 ходів
- js/engine.js — бот, пошук ходів, findSeriousThreats, isSquareDefendedBy
- js/opening_detector.js — розпізнавання дебютів за фактичними ходами
- js/coach_advisor.js — 4 варіанти ходу (дебют / мітельшпіль / ендшпіль)
- js/review_engine.js — покроковий аналіз партії (6 рівнів оцінки)
- js/v80_features.js — 4 категорії часу (Пуля/Бліц/Рапід/Класика), інкремент, код Elo друзів
- js/v93_eval_choice.js — шкала переваги і вибір при слабкому ході
- js/v97_endgame.js — єдине вікно завершення партії (у trainer Elo не змінюється)
- js/clock.js — таймер (старт лише після першого ходу гравця)
- js/match_actions.js — підтвердження «Здатися» та «Нічия»
- js/pieces.js — 6 комплектів фігур (wood, royal, emerald, png-marble, png-oak, png-diamond)
- js/board_dom.js — точкове оновлення 64 клітинок без перебудови DOM
- js/app.js — стан state, меню, налаштування, рейтинг, рендер
- Порядок скриптів: js/app.js створює state і вантажиться ПІСЛЯ rules_core, engine, v80_features, pieces, board_dom, але ДО js/clock.js і js/match_actions.js.
