// Conversation topics modelled on Norskprøven (muntlig) tasks, grouped by CEFR level.
const t = (title, question, emoji) => [title, question, emoji];

const RAW = {
  A1: [
    t('Presentere deg selv', 'Kan du fortelle kort om deg selv (navn, alder, hjemland, familie, jobb eller skole)?', '👋'),
    t('Bakgrunn og Norge', 'Hvor kommer du fra, og hvor lenge har du bodd i Norge?', '🗺️'),
    t('En vanlig dag', 'Hva gjør du på en vanlig dag (morgen- og kveldsrutiner)?', '⏰'),
    t('Bolig', 'Beskriv leiligheten eller huset ditt – hvilket rom liker du best?', '🏠'),
    t('Fritid', 'Hva liker du å gjøre på fritiden når du er alene?', '🎨'),
    t('Mat og middag', 'Hva lager du til middag, og hva synes du om norsk mat?', '🍲'),
    t('Klær og årstider', 'Hva slags klær bruker du om vinteren og om sommeren?', '🧥'),
    t('Helgen', 'Hva gjorde du i helgen?', '🎉'),
    t('Venner og familie', 'Hva liker du å gjøre sammen med venner eller familien din?', '👨‍👩‍👧‍👦'),
    t('Vær i Norge', 'Hvilken årstid liker du best, og hva kan man gjøre når været er dårlig?', '🌦️')
  ],
  A2: [
    t('Transport', 'Hvordan kommer du deg til jobb eller skole, og hva synes du om kollektivtransporten der du bor?', '🚆'),
    t('Ferie og reise', 'Hva liker du å gjøre på ferie, og fortell om en reise du har tenkt å gjøre.', '🏖️'),
    t('Høytider og feiring', 'Hvordan feirer du høytider som nyttår, 17. mai eller bursdager i familien din?', '🎂'),
    t('By eller land', 'Liker du best å bo i byen eller på landet? Hvorfor?', '🏘️'),
    t('Handling og priser', 'Hvordan handler du mat, og hva er billig og hva er dyrt i Norge?', '🛍️'),
    t('Helse og natur', 'Trener du eller går du på tur i naturen? Hva gjør du for å holde deg frisk?', '🌲'),
    t('Skole før og nå', 'Fortell om skolen din i hjemlandet ditt – hva synes du om skolen i Norge?', '📚'),
    t('Naboer og nabolag', 'Er det viktig å ha gode naboer når man flytter til et nytt sted?', '🏡'),
    t('Språklæring', 'Hvordan lærer du et nytt språk, og hva var vanskelig da du kom til Norge?', '🗣️'),
    t('Fremtidsplaner', 'Fortell om dine planer og ambisjoner i Norge, eller en jobb du drømmer om.', '🎯')
  ],
  B1: [
    t('Å bo i Norge', 'Hva er fordelene og ulempene med å bo i Norge sammenlignet med hjemlandet ditt?', '🇳🇴'),
    t('Trivsel på jobb', 'Hva er viktig for å trives i en jobb, og hva gjør noen til en god sjef?', '💼'),
    t('Hjemmekontor', 'Synes du det er bra å jobbe hjemmefra, eller er det best å være på arbeidsplassen?', '💻'),
    t('Arbeid og fritid', 'Hva er positivt og negativt ved å jobbe veldig mye?', '⚖️'),
    t('Barn og mobil', 'Bør barn ha mobiltelefon på skolen, og bør foreldre begrense skjermtiden deres?', '📱'),
    t('Miljø og forbruk', 'Hva kan vi gjøre i hverdagen for å ta vare på miljøet og kaste mindre mat og klær?', '🌱'),
    t('Netthandel vs. butikk', 'Er det bedre å handle på nett eller i fysiske butikker?', '🛒'),
    t('Kultur og identitet', 'Synes du det er viktig å ta vare på kulturen fra hjemlandet sitt når man bor i Norge?', '🎭'),
    t('Helsevesenet', 'Hva synes du om det norske helsevesenet og norske leger?', '🏥'),
    t('Vennskap og integrering', 'Hvordan kan man få venner i Norge, og gjør nordmenn nok for å bli kjent med innvandrere?', '🤝')
  ],
  B2: [
    t('Arbeidstid', 'Påstand: «Folk bør jobbe mindre og ha mer fritid.» Hva synes du om det?', '🕒'),
    t('Ungdom og selvstendighet', 'Påstand: «Alle ungdommer bør bo alene før de flytter sammen med noen.»', '🏡'),
    t('Skole og lekser', 'Påstand: «Skolen bør fokusere mer på praktiske ferdigheter enn teori, og fjerne hjemmelekser.»', '✏️'),
    t('Yrkesfag vs. universitet', 'Påstand: «Fagbrev er like viktig som universitetsgrader.»', '🎓'),
    t('Sosiale medier', 'Påstand: «Sosiale medier har gjort folk mer ensomme, og det bør være strengere regler for influensere og aldersgrenser.»', '📲'),
    t('Språkkrav og opplæring', 'Bør arbeidsinnvandrere få gratis norskopplæring, og bør språktester være krav for statsborgerskap?', '🗣️'),
    t('Kontantfritt samfunn', 'Bør kontanter fjernes helt fra samfunnet?', '💳'),
    t('Kunstig intelligens (KI)', 'Påstand: «Kunstig intelligens kommer til å erstatte mange jobber.» Hvilke positive og negative sider ser du?', '🤖'),
    t('Anonyme jobbsøknader', 'Bør jobbsøknader være anonyme, og hva er fordelene med en flerkulturell arbeidsplass?', '📄'),
    t('Skatt og velferd', 'Er det riktig at de som tjener mye, må betale prosentvis mer i skatt enn de som tjener lite?', '🏛️')
  ],
  C1: [
    t('Ledelse', 'Påstand: «En god sjef er en sjef man ser minst mulig til.»', '🧑‍💼'),
    t('Opptakskrav til høyere utdanning', 'Påstand: «På studier som medisin og psykologi bør ikke karakterer være eneste opptakskrav.»', '🎓'),
    t('Politikeres erfaring', 'Påstand: «Alle stortingspolitikere burde ha minst ti års arbeidserfaring utenfor politikken.»', '🏛️'),
    t('Verdien av arbeid', 'Bør arbeid først og fremst være en kilde til inntekt, eller til identitet og selvrealisering?', '💡'),
    t('Effektivitet i samfunnet', 'Når effektivitet blir et mål i seg selv – hvordan påvirker dette arbeidslivet og velferdsstaten?', '⚙️'),
    t('KI i utdanning og samfunn', 'Bør staten innføre lover som begrenser bruk av kunstig intelligens i undervisning og arbeidsliv?', '🤖'),
    t('Ytringsfrihetens grenser', 'Bør folk kunne si akkurat det de vil, eller må det finnes juridiske og etiske grenser?', '💬'),
    t('Medier og privatliv', 'Bør media slutte å skrive om politikernes privatliv?', '📰'),
    t('Språkkrav som barriere eller kvalitetssikring', 'Er høye språkkrav til høyere utdanning og arbeidsliv en nødvendig kvalitetssikring eller en barriere mot inkludering?', '📖'),
    t('Statlig styring og klima', 'Bør staten bruke strengere avgifter og forbud (for eksempel på flyreiser, kjøttforbruk eller klær) for å nå klimamålene?', '🌍')
  ]
};

export const getExamTopics = (levelCode) =>
  (RAW[levelCode] || RAW.A1).map(([title, question, emoji], i) => ({
    id: `exam-${levelCode}-${i + 1}`,
    icon: 'Compass',
    emoji,
    title,
    subtitle: question,
    openingDialect: `Hei! La oss snakke om «${title}». ${question}`,
    openingBokmal: `Hei! La oss snakke om «${title}». ${question}`,
    openingEnglish: `Hi! Let's talk about "${title}" (Norwegian speaking exam topic).`,
    hints: []
  }));
