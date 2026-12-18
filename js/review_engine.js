function replayToPly(moves, ply) {
  const g = startGrid();
  const meta = { castle: cloneCastle(FRESH_CASTLE), ep: null, halfMoves: 0 };
  const limit = Math.max(0, Math.min(ply, moves.length));
  let last = null;
  for (let i = 0; i < limit; i++) {
    stepPiece(g, moves[i], meta);
    last = moves[i];
  }
  return { grid: g, meta, last };
}

function evalMoveScore(prevG, meta, side, mv) {
  const opp = side === "w" ? "b" : "w";
  const ng = copyG(prevG);
  const nm = { castle: cloneCastle(meta.castle), ep: meta.ep, halfMoves: meta.halfMoves || 0 };
  stepPiece(ng, mv, nm);
  const oppLeg = getStrictLegalMoves(ng, opp, nm);
  const oppChk = isKingAttackedStrict(ng, opp);
  if (oppLeg.length === 0) return oppChk ? 29000 : 0;
  return -quiesce(ng, opp, -99999, 99999, 2);
}

function analyzeReviewStep(moves, ply, viewerSide) {
  const cur = replayToPly(moves, ply);
  if (ply <= 0) {
    return {
      grid: cur.grid,
      last: null,
      bestMove: null,
      threatMoves: [],
      badge: "Старт",
      isDrop: false,
      alternatives: [],
      text: "Стартова позиція партії. Натискай «Вперед ›» або обери хід зі списку нижче."
    };
  }
  const prev = replayToPly(moves, ply - 1);
  const mover = (ply - 1) % 2 === 0 ? "w" : "b";
  const opp = mover === "w" ? "b" : "w";
  const mv = moves[ply - 1];
  const leg = getStrictLegalMoves(prev.grid, mover, prev.meta);
  const ranked = leg.map((cand) => ({
    m: cand,
    uci: sqName(cand[0], cand[1]) + "→" + sqName(cand[2], cand[3]) + (cand[4] ? "=" + cand[4].toUpperCase() : ""),
    sc: evalMoveScore(prev.grid, prev.meta, mover, cand)
  })).sort((a, b) => b.sc - a.sc);
  const best = ranked[0] || null;
  const playedUci = sqName(mv[0], mv[1]) + "→" + sqName(mv[2], mv[3]) + (mv[4] ? "=" + mv[4].toUpperCase() : "");
  const wasIllegal = !isMoveTrulyLegal(prev.grid, mover, mv, prev.meta);
  const playedEntry = ranked.find((x) => x.uci === playedUci) || {
    m: mv,
    uci: playedUci,
    sc: wasIllegal ? -29000 : evalMoveScore(prev.grid, prev.meta, mover, mv)
  };
  const loss = best ? Math.max(0, best.sc - playedEntry.sc) : 0;
  const badge = wasIllegal ? "Нелегальний хід"
    : loss === 0 ? "Найкращий"
    : loss <= 25 ? "Відмінний"
    : loss <= 70 ? "Хороший"
    : loss <= 150 ? "Неточність"
    : loss <= 300 ? "Помилка" : "Груба помилка";

  const movedPiece = prev.grid[mv[0]][mv[1]] || cur.grid[mv[2]][mv[3]];
  const capPiece = prev.grid[mv[2]][mv[3]];
  const pName = movedPiece ? MAT_NAME[movedPiece.toLowerCase()] : "фігура";
  const special = [];
  if (movedPiece && movedPiece.toLowerCase() === "k" && Math.abs(mv[3] - mv[1]) === 2) {
    special.push("виконано рокіровку");
  }
  if (movedPiece && movedPiece.toLowerCase() === "p" && mv[1] !== mv[3] && !capPiece) {
    special.push("взяття на проході");
  }
  if (mv[4]) special.push("перетворення пішака на " + (MAT_NAME[mv[4]] || "ферзя"));

  const oppLeg = getStrictLegalMoves(cur.grid, opp, cur.meta);
  const oppChk = isKingAttackedStrict(cur.grid, opp);
  const checkAttackers = oppChk ? findCheckingAttackers(cur.grid, opp) : [];
  const checkDesc = checkAttackers.length
    ? checkAttackers.map((a) => `${a.name} із поля ${a.sq}`).join(" і ")
    : "";
  const oppKingSq = findKingSquare(cur.grid, opp);
  const kingCoord = oppKingSq ? sqName(oppKingSq[0], oppKingSq[1]) : "";

  let statusNote = "";
  if (oppLeg.length === 0 && oppChk) {
    statusNote = `МАТ королю на ${kingCoord}! Загроза: ${checkDesc}.`;
  } else if (oppLeg.length === 0 && !oppChk) {
    statusNote = "ПАТ! У суперника немає жодного легального ходу (нічия).";
  } else if (oppChk) {
    statusNote = `ШАХ королю на ${kingCoord}! Загроза виникла від: ${checkDesc}.`;
  }

  const happened = capPiece
    ? `${pName} ${playedUci} забрав ${MAT_NAME[capPiece.toLowerCase()]}`
    : `${pName} перейшов ${playedUci}` + (special.length ? ` (${special.join(", ")})` : "");
  const idea = (Math.abs(mv[2] - 3.5) + Math.abs(mv[3] - 3.5) <= 2)
    ? "боротьба за центральні поля та свободу фігур"
    : (capPiece ? "спрощення позиції або виграш матеріалу" : "перегрупування й підготовка атаки або захисту");
  const threats = findSeriousThreats(cur.grid, mover);
  const threatTxt = checkAttackers.length
    ? `активний шах від ${checkDesc}`
    : (threats.length ? threats.map((t) => t.text).join("; ") : "прямих тактичних загроз суперника одразу немає");
  const why = wasIllegal
    ? "хід залишає власного короля під шахом і порушує правила шахів"
    : (loss <= 70 ? "хід зберігає стійку координацію фігур і не послаблює короля" : `втрачено близько ${(loss / 100).toFixed(1)} пішака оцінки через послаблення або пропущену тактику`);
  const better = best && best.uci !== playedUci
    ? `краще було ${best.uci}`
    : "зіграно найточніше легальне продовження у цій позиції";
  const mat = computeMaterial(cur.grid, viewerSide || "w");
  const balTxt = mat.diff > 0 ? `+${mat.diff}` : String(mat.diff);
  const impact = statusNote || `матеріальний баланс: ${balTxt}.`;
  const alts = ranked.slice(0, 3).map((x) => `${x.uci} (${(x.sc / 100).toFixed(1)})`);
  const redArrows = checkAttackers.length ? checkAttackers.map((a) => a.move) : threats.map((t) => t.m);

  return {
    grid: cur.grid,
    last: mv,
    bestMove: best ? best.m : null,
    threatMoves: redArrows,
    badge,
    isDrop: loss > 70 || wasIllegal,
    alternatives: alts,
    text: [
      `[${badge}] Що відбулося: ${happened}.`,
      statusNote ? statusNote : "",
      `Ідея: ${idea}.`,
      `Загрози: ${threatTxt}.`,
      `Оцінка: ${why}.`,
      `Як краще: ${better}.`,
      `Вплив: ${impact}`
    ].filter(Boolean).join(" ")
  };
}
