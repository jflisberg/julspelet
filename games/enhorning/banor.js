/* Lund till Kebnekaise – banorna.
   Varje bana är en rad tecken som byggs ihop av motor.js. Tecken i (…) finns bara på Äventyr och
   Mästare, tecken i […] bara på Mästare. Kör "npm test" efter ändringar: testet kontrollerar att
   varje bana går att klara utan skada och att alla kristaller går att nå.

   d stjärnstoft   s hinder         S två hinder      g grop           G bred grop
   t troll         k kråka          i isvägg          l grop + isvägg  p plattformar
   m flugsvamp     u uppvind        b flytande plattformar             n istapp
   r rullande boll x hjärta         + uppför          - nedför         | norrskensport
   Kristaller (exakt tre per bana):  P på plattformar  M över svamp  U i uppvind  H högt hopp  B vid plattformarna över gropen */
window.ENH_BANOR = [
  { id: "skane", namn: "Lundagård", plats: "Lund, Skåne", farg: "röda", kristall: "#ff5a5f", lon: 13.19, lat: 55.7,
    intro: "Norrskenet har tappat sina färger! De har fallit som kristaller över hela Sverige. Enhörningen Silva börjar sin långa färd vid domkyrkan i Lund.",
    fakta: "Lunds domkyrka är från 1100-talet. Där finns ett astronomiskt ur från medeltiden.",
    karta: "d d s d s d g d (s) P d + g d - (S) d x | d g s d (g) p d s [S] + d G d (s) H - d | g d s (g) S d p d G [s] d M d g s d" },
  { id: "oland", namn: "Väderkvarnarna", plats: "Stora Alvaret, Öland", farg: "orangea", kristall: "#ff9a3d", lon: 16.75, lat: 56.65,
    intro: "Vinden blåser hårt över ön. Håll in hoppet i uppvinden så bär den Silva över de breda klyftorna.",
    fakta: "Öland är känt för sina många väderkvarnar. Södra Ölands odlingslandskap är ett världsarv.",
    karta: "d s d u d s (g) d k d (s) U d + g d | d k s d p [k] d u - d S (k) d x H d g | d u s (k) d G d [s] k d p + d (u) s d P - d g d" },
  { id: "smaland", namn: "Trollskogen", plats: "Småland", farg: "gula", kristall: "#ffd84a", lon: 14.3, lat: 57.45,
    intro: "I den djupa skogen bor trollen. Stöt med hornet, eller studsa på deras mössor!",
    fakta: "Konstnären John Bauer, som är känd för sina målningar av troll, föddes i Jönköping.",
    karta: "d t d s d m d t (s) d g t d M d (k) | d t d S d (t) i d p d t g x d + H d [t] | - d m d t i d (S) G t d P d s (i) t d m [t] d" },
  { id: "bohuslan", namn: "Fyren vid havet", plats: "Marstrand, Bohuslän", farg: "gröna", kristall: "#4fd37a", lon: 11.65, lat: 57.95,
    intro: "Vågorna slår mot klipporna. Hoppa mellan båtarna och låt fyren visa vägen.",
    fakta: "Utanför Marstrand står fyren Pater Noster. Den tändes första gången 1868.",
    karta: "d s d b d k s d g B d (S) k d | + d b (s) d u d g [k] - d t d b x d H d (g) | s d b k d (l) S d P d b [s] d u (k) d g s d" },
  { id: "stockholm", namn: "Över taken", plats: "Gamla stan, Stockholm", farg: "turkosa", kristall: "#3fd6d0", lon: 18.07, lat: 59.33,
    intro: "Staden sover och fönstren lyser. Silva galopperar över de snöiga taken. Spräng isen med hornet!",
    fakta: "Mårten Trotzigs gränd i Gamla stan är Stockholms smalaste gränd, bara cirka 90 centimeter på det smalaste stället.",
    karta: "d g s d i d G d l (s) d P d g [i] g d | + d l d k S d p (k) i d G s d M - d x | g l d (S) k d G i d [l] H d p g (k) d l s d" },
  { id: "dalarna", namn: "Dalahästarnas dal", plats: "Nusnäs, Dalarna", farg: "blåa", kristall: "#4a86ff", lon: 14.65, lat: 60.95,
    intro: "Snöbollar rullar nerför backarna! Hoppa i rätt ögonblick, eller krossa dem med en stöt.",
    fakta: "Dalahästar har täljts i Dalarna i flera hundra år. Byn Nusnäs vid Siljan är känd för sina.",
    karta: "d r d s r d g d (r) i d + P d r S d | d m d r (k) - d G r d l d [r] M d x (t) | r d + s r d p [s] r d H d (l) G - r d i t d g r d" },
  { id: "hogakusten", namn: "Höga kusten", plats: "Ångermanland", farg: "indigofärgade", kristall: "#6d5cff", lon: 18.35, lat: 63.0,
    intro: "Kylan biter och istapparna lossnar. Se upp, och hoppa över dem när de har landat.",
    fakta: "Vid Höga kusten stiger landet fortfarande med ungefär 8 millimeter om året, sedan inlandsisen smälte.",
    karta: "d n d b d n s (k) d U d l n d + (n) G d | n d u [n] d i S d P d r (n) d b - x d | n l d (k) B d n t d G [n] i d m d n (r) d u s d" },
  { id: "kebnekaise", namn: "Norrskenets topp", plats: "Kebnekaise, Lappland", farg: "violetta", kristall: "#c45cff", lon: 18.5, lat: 67.9,
    intro: "Bara den sista färgen saknas. Allt du har lärt dig behövs på vägen upp mot toppen!",
    fakta: "Kebnekaise är Sveriges högsta berg. Nordtoppen är numera högst, eftersom sydtoppens glaciär smälter.",
    karta: "d n r d l d u (k) d t i d + G n d M d [r] | d b k d S r (l) d p n + d U d i G (t) d x | r n d l [n] d b d (S) k d + H d m r d G i d u (n) t d l d" },
];
