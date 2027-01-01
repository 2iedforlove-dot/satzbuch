/* Handgeschriebene Prüfsätze, NIE zum Trainieren. Format: Satz | Marken (z:Ziel m:Muskel s:Sport b:Beschwerde).
   ENTWICKLUNG darf beim Verbessern angeschaut werden, TEST nur zum Messen am Schluss.
   Geschrieben von Claude ohne Blick auf die Satzbausteine des Trainings, also keine echten Nutzertexte. */
const ENTWICKLUNG = `
ich will endlich bissl muskeln kriegen | z:muskel
Möchte 10 Kilo runter bis zum Sommer | z:abnehmen
will beim sprinten schneller sein | z:tempo
mein ziel ist ein klimmzug mit 50 kilo extra | z:kraft m:ruecken
einen muscle up schaffen | z:cali
einfach gesünder leben | z:gesund
hab rückenschmerzen vom sitzen und will fitter werden | z:gesund b:ruecken
breitere schultern und dicke arme | z:muskel m:schultern m:bizeps m:trizeps
mehr kondition für fussball | z:ausdauer s:fussball
ich spiele tennis und will explosiver werden | z:tempo s:tennis
spagat lernen | z:beweglich
nicht abnehmen, nur stärker werden | z:kraft
po trainieren und bauch weg | z:abnehmen m:po
mein knie tut weh beim laufen | b:knie s:laufen
halbmarathon unter 2 stunden | z:ausdauer s:laufen
will planche und front lever können | z:cali
brust wachsen lassen | z:muskel m:brust
ich will keine muskelberge, nur straffer werden und fett verlieren | z:abnehmen
mein nacken ist immer verspannt | b:nacken
bankdrücken 100 kg | z:kraft m:brust
schulter zwickt beim drücken aber ich will masse | z:muskel b:schulter
höher springen für volleyball | z:tempo s:volleyball
beweglicher werden weil ich so steif bin | z:beweglich
sixpack | m:bauch
ich boxe zweimal die woche und brauch mehr ausdauer | z:ausdauer s:kampfsport
waden sind zu dünn | z:muskel m:waden
ich klettere und will mehr zugkraft | z:kraft s:klettern
handgelenk ist noch angeschlagen, will trotzdem aufbauen | z:muskel b:handgelenk
fit im alter bleiben | z:gesund
will skifahren ohne dass die oberschenkel brennen | s:ski m:quads
`;
const TEST = `
Ich möchte Muskeln aufbauen | z:muskel
will zunehmen aber halt muskeln nicht fett | z:muskel
mehr masse pls | z:muskel
ich bin zu dünn und will breiter werden | z:muskel
einen größeren Bizeps | z:muskel m:bizeps
meine arme sollen dicker werden | z:muskel m:bizeps m:trizeps
Brustmuskeln aufbauen und breiter Rücken | z:muskel m:brust m:ruecken
v form kriegen | z:muskel m:ruecken m:schultern
runder po und straffe beine | m:po m:quads m:beinbeuger
mein hintern soll größer werden | z:muskel m:po
dickere Oberschenkel | z:muskel m:quads
Ich will stärker werden | z:kraft
mein max im kreuzheben steigern | z:kraft
mehr gewicht bei der kniebeuge schaffen | z:kraft m:quads
maximalkraft | z:kraft
140 kg beugen | z:kraft m:quads
will richtig stark sein nicht nur so ausschauen | z:kraft
Kraftdreikampf anfangen | z:kraft
bauchfett loswerden | z:abnehmen
Abnehmen und dabei fit bleiben | z:abnehmen z:gesund
5kg weniger wiegen | z:abnehmen
ich möchte definierter aussehen | z:abnehmen
paar kilos verlieren nach weihnachten | z:abnehmen
speck weg | z:abnehmen
ich bin übergewichtig und möchte das ändern | z:abnehmen
fettverbrennung | z:abnehmen
schlanker werden ohne muskeln zu verlieren | z:abnehmen
Ich will schneller laufen können | z:tempo
schnelligkeit und sprungkraft | z:tempo
100m unter 12 sekunden | z:tempo s:leichtathletik
meine antritte sollen explosiver werden | z:tempo
dunken können, spiele basketball | z:tempo s:basketball
schneller am platz sein beim fußball | z:tempo s:fussball
bessere ausdauer | z:ausdauer
ich komm beim stiegensteigen außer atem | z:ausdauer
marathon laufen nächstes jahr | z:ausdauer s:laufen
5 km am stück joggen schaffen | z:ausdauer s:laufen
mehr puste haben | z:ausdauer
kondition aufbauen fürs radfahren | z:ausdauer s:radfahren
handstand lernen | z:cali
ich will meinen ersten klimmzug schaffen | z:cali m:ruecken
calisthenics skills wie planche | z:cali
muscle-up und human flag | z:cali
mit dem eigenen körpergewicht trainieren | z:cali
20 liegestütze am stück | z:cali
frontlever | z:cali
dehnen und mobiler werden | z:beweglich
ich komme mit den fingern nicht auf den boden | z:beweglich
mehr beweglichkeit in der hüfte | z:beweglich
tiefer in die hocke kommen | z:beweglich
verspannungen lösen | z:beweglich
gesund bleiben | z:gesund
Will mich einfach wohler fühlen in meinem Körper | z:gesund
bissl bewegung als ausgleich zum bürojob | z:gesund
fit für den alltag mit den kindern | z:gesund
allgemein fitter werden | z:gesund
bessere haltung bekommen | z:gesund
mein arzt sagt ich soll mich mehr bewegen | z:gesund
ich will schneller werden und breitere schultern haben, mein knie zwickt manchmal | z:tempo m:schultern b:knie
muskeln aufbauen, aber ich hab einen kaputten rücken | z:muskel b:ruecken
abnehmen trotz knieproblemen | z:abnehmen b:knie
hab probleme mit der schulter | b:schulter
ellbogen schmerzt bei klimmzügen | b:ellbogen
tennisarm | b:ellbogen
umgeknickt, knöchel noch nicht ganz heil | b:sprunggelenk
sprunggelenk instabil | b:sprunggelenk
hüfte macht probleme wenn ich tief gehe | b:huefte
kreuzschmerzen seit wochen | b:ruecken
meniskus op letztes jahr | b:knie
beim liegestütz tut mir das handgelenk weh | b:handgelenk
nackenschmerzen vom handy | b:nacken
ich habe keine schmerzen und will stärker werden | z:kraft
knie ist wieder okay, will muskeln | z:muskel
keine lust auf ausdauer, nur muskeln | z:muskel
ich will nicht abnehmen sondern zunehmen | z:muskel
kein krafttraining nur dehnen | z:beweglich
bitte nichts mit laufen, ich will kraft | z:kraft
beine sind mir egal, oberkörper soll wachsen | z:muskel m:brust m:ruecken m:schultern
ich spiel handball und brauch mehr wurfkraft | z:kraft s:handball
schwimme im verein und will stärkere schultern | z:kraft m:schultern s:schwimmen
für judo kräftiger werden | z:kraft s:kampfsport
ich mach kickboxen | s:kampfsport
bouldere gern und will stärkere finger | z:kraft s:klettern m:unterarme
ich tanze ballett und will beweglicher sein | z:beweglich s:tanzen
geräteturnen und mehr spannung im bauch | s:turnen m:bauch
fußballer mit schwachen hamstrings | s:fussball m:beinbeuger
mache leichtathletik weitsprung, brauche sprungkraft | z:tempo s:leichtathletik
skitouren im winter dafür fit werden | s:ski z:gesund
rennrad fahre ich 3 mal die woche | s:radfahren
volleyball angreifer will höher springen | z:tempo s:volleyball
tennis spielen ohne dass der ellbogen wehtut | s:tennis b:ellbogen
bauchmuskeln sehen | m:bauch
ein sixpack bis sommer | m:bauch
sixpack und abnehmen | z:abnehmen m:bauch
trizeps hinkt hinterher | z:muskel m:trizeps
meine waden wachsen einfach nicht | z:muskel m:waden
unterarme wie popeye | z:muskel m:unterarme
stiernacken trainieren | z:muskel m:nacken
dicker nacken | z:muskel m:nacken
innere oberschenkel straffen | m:adduktoren
unteren rücken stärken | m:unterer
griffkraft verbessern | z:kraft m:unterarme
hamstrings stärker machen wegen verletzungen beim sprint | z:tempo m:beinbeuger
hintere oberschenkel | m:beinbeuger
schultern schultern schultern | m:schultern
bruststraining und bankdrücken steigern | z:kraft m:brust
wil muskln aufbaun | z:muskel
abnemen und fiter werden | z:abnehmen z:gesund
schnela werdn beim fusbal | z:tempo s:fussball
breite schultan | z:muskel m:schultern
mukis | z:muskel
will shredded sein | z:abnehmen
aesthetic body | z:muskel
pump und dicke brust digga | z:muskel m:brust
bulken | z:muskel
cutten für den sommer | z:abnehmen
gainz | z:muskel
ich will ausschauen wie ein bodybuilder | z:muskel
powerlifting | z:kraft
get stronger | z:kraft
lose weight | z:abnehmen
build muscle and get faster | z:muskel z:tempo
ich will mehr kraft und ausdauer | z:kraft z:ausdauer
stark und beweglich | z:kraft z:beweglich
muskeln und gleichzeitig fett verlieren | z:muskel z:abnehmen
kraft für skispringen | z:kraft s:ski
ich bin 52 und möchte beweglich bleiben, hüfte ist künstlich | z:beweglich b:huefte
anfängerin, möchte zuhause etwas für bauch beine po tun | m:bauch m:quads m:beinbeuger m:po
nach der schwangerschaft wieder in form kommen | z:gesund
mit 60 noch kräftig sein | z:kraft
muskelkater will ich nicht, nur leicht bewegen | z:gesund
mehr energie im alltag | z:gesund
stress abbauen | z:gesund
ich sitze den ganzen tag und bin total steif | z:beweglich
spagat bis zum sommer und stärkere beine | z:beweglich z:kraft m:quads m:beinbeuger
beim basketball länger durchhalten | z:ausdauer s:basketball
cooper test bestehen | z:ausdauer
sporttest für die polizei, ausdauer und kraft | z:ausdauer z:kraft
aufnahmeprüfung bundesheer fit werden | z:gesund
mein sprint ist zu langsam und ich werde schnell müde | z:tempo z:ausdauer
schulter war mal ausgekugelt | b:schulter
ich habe arthrose im knie und will kraft aufbauen | z:kraft b:knie
bizepssehne gereizt am ellbogen, brust soll trotzdem wachsen | z:muskel m:brust b:ellbogen
kein sport bisher |
keine ahnung |
ich will einfach mal anfangen | z:gesund
größerer rücken, latissimus | z:muskel m:ruecken
breiter lat | z:muskel m:ruecken
mehr klimmzüge | z:cali m:ruecken
quads | m:quads
beine aufbauen | z:muskel m:quads m:beinbeuger
booty | m:po
glutes wachsen lassen | z:muskel m:po
bauch beine po | m:bauch m:quads m:beinbeuger m:po
straffer bauch | m:bauch
rumpf stabiler machen fürs laufen | m:bauch s:laufen
core | m:bauch
richtung ändern schneller im tennis | z:tempo s:tennis
aufschlag härter machen | z:kraft s:tennis
ich fahre mountainbike und will mehr druck am pedal | z:kraft s:radfahren
schwimmer, will schneller werden im wasser | z:tempo s:schwimmen
trailrunning und stärkere waden | s:laufen m:waden
hip hop tanzen, kondition | z:ausdauer s:tanzen
trampolin und turnen, mehr kraft | z:kraft s:turnen
MMA, will explosiver und ausdauernder werden | z:tempo z:ausdauer s:kampfsport
verstauchtes handgelenk | b:handgelenk
achillessehne zickt beim laufen | b:sprunggelenk s:laufen
ischias | b:ruecken
iliosakralgelenk blockiert | b:ruecken
halswirbelsäule macht probleme | b:nacken
leistenschmerzen beim kicken | b:huefte s:fussball
golferellenbogen und breiter werden | z:muskel b:ellbogen
impingement rechts | b:schulter
patella sehne gereizt, springe viel beim volleyball | b:knie s:volleyball
karpaltunnel | b:handgelenk
ich will kein kilo verlieren, einfach kräftiger sein | z:kraft
weder abnehmen noch zunehmen, nur gesund bleiben | z:gesund
rücken ist gesund, will ihn breiter haben | z:muskel m:ruecken
früher fußball gespielt, jetzt will ich wieder fit werden | z:gesund
nicht schneller, sondern länger laufen können | z:ausdauer s:laufen
lieber dehnen als gewichte | z:beweglich
ohne geräte stark werden | z:kraft z:cali
straßenworkout im park | z:cali
turnring sachen lernen und dips | z:cali
L-Sit halten können | z:cali
den handstand frei stehen und spagat | z:cali z:beweglich
gewicht halten und mehr muskeln | z:muskel
gesund abnehmen, mein rücken zwickt ab und zu | z:abnehmen b:ruecken
straff und schlank | z:abnehmen
kleidergröße kleiner | z:abnehmen
weniger bauch mehr brust | z:abnehmen z:muskel m:brust
hüftspeck weg | z:abnehmen
körperfett unter 12 prozent | z:abnehmen
`;
const lies = t => t.trim().split('\n').map(l => { const i = l.lastIndexOf('|'); return { text: l.slice(0, i).trim(), marken: l.slice(i + 1).trim().split(/\s+/).filter(Boolean) }; });
module.exports = { ENTWICKLUNG: lies(ENTWICKLUNG), TEST: lies(TEST) };
if(require.main === module) console.log(module.exports.ENTWICKLUNG.length, module.exports.TEST.length);
