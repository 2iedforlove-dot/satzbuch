/* Trainer: wird mit jeder guten Woche strenger. Reine Funktionen, Tests: node ki/training/pruefe_trainer.js
   Gepusht wird nur beim Training, nie beim Essen oder beim Körper. Bei Schmerz oder Krankheit gar nicht. */
(() => {
  const ART = { locker: 'Locker', normal: 'Normal', hart: 'Hart' };
  const JE = { normal: 3, hart: 2 }, HOECHSTE = 6, PAUSE = 14;
  const tag = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const montag = d => plus(d, -((d.getDay() + 6) % 7));
  const ab = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const tageZwischen = (a, b) => Math.round((tag(b) - tag(a)) / 864e5);

  /* cfg: { art, seit: 'JJJJ-MM-TT' }, zeiten: Zeitstempel aller Sätze, soll: Einheiten je Woche, jetzt: Date */
  function stand(cfg, zeiten, soll, jetzt = new Date()){
    const art = ART[cfg?.art] ? cfg.art : 'normal'; soll = Math.max(1, Math.min(7, soll || 3));
    const tage = new Set(zeiten.map(t => +tag(new Date(t)))), in_ = m => [0, 1, 2, 3, 4, 5, 6].filter(i => tage.has(+plus(m, i))).length;
    const seit = ab(cfg.seit), diese = montag(jetzt), genug = art === 'hart' ? soll : Math.max(1, soll - 1);
    let gute = 0, letzte = null;
    /* Die angebrochene erste Woche zählt nur, wenn sie reicht, und nie gegen einen */
    for(let m = montag(seit); m < diese; m = plus(m, 7)){
      const ist = in_(m), voll = m >= tag(seit);
      if(ist >= genug) gute++;
      if(voll && +plus(m, 7) === +diese) letzte = { ist, soll };
    }
    const vorher = [...tage].filter(t => t <= +tag(jetzt)), zuletzt = vorher.length ? Math.max(...vorher) : null;
    const weg = zuletzt === null ? 0 : tageZwischen(new Date(zuletzt), jetzt);
    let stufe = art === 'locker' ? 1 : Math.min(HOECHSTE, 1 + Math.floor(gute / JE[art]));
    const pause = weg > PAUSE; if(pause) stufe = Math.max(1, stufe - 1);
    /* Nach jeweils sechs guten Wochen eine leichtere */
    const leicht = art !== 'locker' && !!letzte && letzte.ist >= genug && gute > 0 && gute % 6 === 0;
    return { art, stufe, gute, letzte, diese: in_(diese), soll, weg, pause, leicht, erste: +montag(seit) === +diese };
  }

  /* Wie viele Hauptübungen je Einheit bekommen einen Satz mehr? */
  function extraSaetze(s){
    if(s.leicht || s.pause) return 0;
    return s.art === 'hart' ? s.stufe >= 5 ? 2 : s.stufe >= 3 ? 1 : 0 : s.art === 'normal' && s.stufe >= 4 ? 1 : 0;
  }
  /* Mehr als 4 Sätze unter 18 bzw. 5 darüber werden es nie */
  const mehrSatz = (s, alter) => Math.max(s, Math.min(s + 1, alter && alter >= 18 ? 5 : 4));

  function anstrengung(s){
    if(s.leicht) return 'Leichte Woche: überall 2 bis 3 Wiederholungen übrig lassen.';
    if(s.stufe <= 2) return 'Hör auf, wenn noch 2 bis 3 saubere Wiederholungen gingen.';
    if(s.stufe <= 4) return 'Hör erst auf, wenn nur noch 1 bis 2 saubere Wiederholungen gingen.';
    return 'Bei kleinen Übungen bis zur letzten sauberen Wiederholung, bei schweren großen eine übrig lassen.';
  }

  /* Was der Trainer sagt. Direkt, aber ohne Beleidigung. */
  function ansage(s){
    const h = s.art === 'hart', v = s.letzte;
    if(s.pause) return `Du warst ${s.weg} Tage weg. Heute wieder rein, etwas leichter anfangen, dann ziehen wir an.`;
    if(s.leicht) return 'Sechs gute Wochen. Diese wird bewusst leichter, damit die nächsten sechs wieder zählen.';
    if(s.art === 'locker') return s.diese ? `Diese Woche schon ${s.diese} von ${s.soll}. Schön.` : 'Kein Druck. Jede Einheit zählt.';
    if(v && v.ist < v.soll) return h ? `Letzte Woche ${v.ist} von ${v.soll}. So kommst du nicht nach oben. Diese Woche fällt keine aus.` : `Letzte Woche ${v.ist} von ${v.soll}. Diese Woche holst du dir alle.`;
    if(v) return h ? `${v.ist} von ${v.soll}. Gut, aber nicht genug, um stehen zu bleiben: heute bei der ersten Übung eine Wiederholung mehr.` : 'Letzte Woche alles geschafft. Weiter so.';
    return h ? `Du willst es hart angehen. Erste Regel: da sein. ${s.soll} Einheiten jede Woche, keine Ausreden.` : `Dein Ziel: ${s.soll} Einheiten pro Woche.`;
  }

  /* Vorgabe für eine Übung. einheiten: frühere Einheiten [{ sets:[{w,r}] }], älteste zuerst; wert(satz) vergleicht Sätze */
  function vorgabe(s, einheiten, wert, einheit){
    if(s.art === 'locker' || !einheiten.length) return '';
    const best = e => Math.max(...e.sets.map(wert)), l = einheiten[einheiten.length - 1], was = einheit === 'sec' ? 'Sekunde' : 'Wiederholung';
    const wie = l.sets.map(x => `${x.w > 0 ? String(x.w).replace('.', ',') + ' kg × ' : ''}${x.r}`).join(', ');
    if(s.leicht || s.pause) return `Letztes Mal: ${wie}. Heute sauber bleiben, kein Rekord nötig.`;
    const fest = einheiten.length >= 4 && Math.max(...einheiten.slice(-3).map(best)) <= Math.max(...einheiten.slice(0, -3).map(best)) + 1e-9;
    if(fest) return `Seit 3 Einheiten kein Plus. Heute im ersten Satz eine ${was} mehr. Klappt das nicht, liegt es oft an Schlaf, Erholung oder Technik.`;
    return `Letztes Mal: ${wie}. Heute mindestens eine ${was} mehr.`;
  }

  window.KI_TRAINER = { ART, HOECHSTE, stand, extraSaetze, mehrSatz, anstrengung, ansage, vorgabe };
})();
