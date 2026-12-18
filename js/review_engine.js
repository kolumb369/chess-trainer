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

function evalPositionExact(prevG, meta, side, mv, deadlineMs) {
  const opp = side === "w" ? "b" : "w";
  const ng = copyG(prevG);
  const nm = { castle: cloneCastle(meta.castle), ep: meta.ep || null, halfMoves: meta.halfMoves || 0 };
  stepPiece(ng, mv, nm);
  const oppLeg = getStrictLegalMoves(ng, opp, nm);
  const oppChk = isKingAttackedStrict(ng, opp);
  if (oppLeg.length === 0) return oppChk ? 29000 : 0;
  if (typeof fastAlphaBeta === "function") {
    const r = fastAlphaBeta(ng, nm, opp, 2, -99999, 99999, deadlineMs, 1);
    return -r.score;
  }
  return -quiesce(ng, opp, -99999, 99999, 1);
}

function hasMateInOneThreat(g, meta, attackerSide) {
  const defender = attackerSide === "w" ? "b" : "w";
  const leg = getStrictLegalMoves(g, attackerSide, meta);
  for (let i = 0; i < leg.length; i++) {
    const mv = leg[i];
    const ng = copyG(g);
    const nm = { castle: cloneCastle(meta.castle), ep: meta.ep || null, halfMoves: meta.halfMoves || 0 };
    stepPiece(ng, mv, nm);
    if (getStrictLegalMoves(ng, defender, nm).length === 0 && isKingAttackedStrict(ng, defender)) {
      return mv;
    }
  }
  return null;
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
  const deadline = Date.now() + 260;
  const leg = getStrictLegalMoves(prev.grid, mover, prev.meta);
  const ordered = typeof orderMovesMvvLva === "function" ? orderMovesMvvLva(prev.grid, leg, "") : leg;
  const ranked = ordered.map((cand) => ({
    m: cand,
    uci: sqName(cand[0], cand[1]) + "→" + sqName(cand[2], cand[3]) + (cand[4] ? "=" + cand[4].toUpperCase() : ""),
    sc: evalPositionExact(prev.grid, prev.meta, mover, cand, deadline)
  })).sort((a, b) => b.sc - a.sc);

  const best = ranked[0] || null;
  const playedUci = sqName(mv[0], mv[1]) + "→" + sqName(mv[2], mv[3]) + (mv[4] ? "=" + mv[4].toUpperCase() : "");
  const wasIllegal = !isMoveTrulyLegal(prev.grid, mover, mv, prev.meta);
  const playedEntry = ranked.find((x) => x.uci === playedUci) || {
    m: mv,
    uci: playedUci,
    sc: wasIllegal ? -29000 : evalPositionExact(prev.grid, prev.meta, mover, mv, deadline)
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
  const oppLeg = getStrictLegalMoves(cur.grid, opp, cur.meta);
  const oppChk = isKingAttackedStrict(cur.grid, opp);
  const checkAttackers = oppChk ? findCheckingAttackers(cur.grid, opp) : [];
  const checkDesc = checkAttackers.map((a) => `${a.name} із поля ${a.sq}`).join(" і ");
  const oppKingSq = findKingSquare(cur.grid, opp);
  const kingCoord = oppKingSq ? sqName(oppKingSq[0], oppKingSq[1]) : "";
  const mateThreat = (oppLeg.length > 0) ? hasMateInOneThreat(cur.grid, cur.meta, opp) : null;

  let statusNote = "";
  if (oppLeg.length === 0 && oppChk) statusNote = `МАТ королю на ${kingCoord}! Загроза: ${checkDesc}.`;
  else if (oppLeg.length === 0 && !oppChk) statusNote = "ПАТ! У суперника немає жодного легального ходу (нічия).";
  else if (oppChk) statusNote = `ШАХ королю на ${kingCoord}! Загроза виникла від: ${checkDesc}.`;
  else if (mateThreat) statusNote = `Увага: у суперника зʼявилася загроза мату в 1 хід (${sqName(mateThreat[0], mateThreat[1])}→${sqName(mateThreat[2], mateThreat[3])}).`;

  const matBefore = computeMaterial(prev.grid, mover).diff;
  const matAfter = computeMaterial(cur.grid, mover).diff;
  const matDelta = matAfter - matBefore;
  const happened = capPiece
    ? `${pName} ${playedUci} забрав ${MAT_NAME[capPiece.toLowerCase()]} (зміна матеріалу: ${matDelta >= 0 ? "+" + matDelta : matDelta})`
    : `${pName} перейшов ${playedUci}`;
  const threats = findSeriousThreats(cur.grid, mover);
  const threatTxt = checkAttackers.length
    ? `активний шах від ${checkDesc}`
    : mateThreat
      ? `загроза мату ${sqName(mateThreat[0], mateThreat[1])}→${sqName(mateThreat[2], mateThreat[3])}`
      : (threats.length ? threats.map((t) => t.text).join("; ") : "прямих тактичних загроз суперника одразу немає");
  const better = best && best.uci !== playedUci
    ? `краще було ${best.uci}`
    : "зіграно найточніше легальне продовження у цій позиції";
  const bal = computeMaterial(cur.grid, viewerSide || "w").diff;
  const balTxt = bal > 0 ? `+${bal}` : String(bal);
  const redArrows = checkAttackers.length
    ? checkAttackers.map((a) => a.move)
    : (mateThreat ? [mateThreat] : threats.map((t) => t.m));

  return {
    grid: cur.grid,
    last: mv,
    bestMove: best ? best.m : null,
    threatMoves: redArrows,
    badge,
    isDrop: loss > 70 || wasIllegal || Boolean(mateThreat),
    alternatives: ranked.slice(0, 3).map((x) => `${x.uci} (${(x.sc / 100).toFixed(1)})`),
    text: [
      `[${badge}] Що відбулося: ${happened}.`,
      statusNote,
      `Загрози: ${threatTxt}.`,
      `Як краще: ${better}.`,
      `Вплив: матеріальний баланс ${balTxt}.`
    ].filter(Boolean).join(" ")
  };
}
