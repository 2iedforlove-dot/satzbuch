/* Eiweißziel und Tagesstand. Reine Funktionen, Tests: node ki/training/pruefe_eiweiss.js
   Unter 18 oder ohne Altersangabe: Eiweiß ja, Kalorien nein. Wer beim Essen gefährdet ist, bekommt keine Zahlen.
   Es gibt nie ein „zu viel“ und keine Serien. */
(() => {
  const rund = x => Math.round(x / 5) * 5;
  /* ich: { alter, gewicht, groesse, geschlecht, ohneZahlen }, ziel: 'muskel' | 'sonst' */
  function ziel(ich, fuerMuskeln){
    const { alter, gewicht, groesse, geschlecht, ohneZahlen } = ich || {};
    if(ohneZahlen || !gewicht || !alter) return null;
    /* Bei hohem Körpergewicht zählt höchstens ein BMI von 27 */
    const kg = groesse ? Math.min(gewicht, 27 * (groesse / 100) ** 2) : gewicht;
    /* Unter 19: Richtwert der DGE für dieses Alter, nicht mehr */
    if(alter < 19) return rund(kg * (geschlecht === 'w' ? .8 : .9));
    return rund(kg * (fuerMuskeln ? 1.6 : .8));
  }
  const kalorienZeigen = ich => !!ich && ich.alter >= 18 && !ich.ohneZahlen;
  /* eintraege: [{ e (g Eiweiß), kcal }] eines Tages */
  function stand(eintraege, z){
    const da = Math.round(eintraege.reduce((a, x) => a + (x.e || 0), 0)), kcal = Math.round(eintraege.reduce((a, x) => a + (x.kcal || 0), 0) / 10) * 10;
    return { da, kcal, ziel: z, offen: z ? Math.max(0, z - da) : 0, anteil: z ? Math.min(1, da / z) : 0, ohne: eintraege.filter(x => x.e === undefined).length };
  }
  function satz(s){
    if(!s.ziel) return '';
    return s.offen ? `Noch etwa ${s.offen} g bis zu deinem Richtwert.` : 'Richtwert für heute erreicht.';
  }
  window.KI_EIWEISS = { ziel, stand, satz, kalorienZeigen };
})();
