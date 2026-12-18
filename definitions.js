// definitions.js — SINGLE SOURCE OF TRUTH for N-400 vocabulary.
// Used by: vocabulary.html (browser, window.DEFINITIONS) and api/n400.js -> interview.js + realtime-session.js (Node).
// Fields per term:
//   term, aliases[]      word as shown / other ways the officer may say it
//   official {en,es}     full plain-language definition (the "official" meaning, used to grade answers)
//   short {en,es}        short memory-aid answer the student can say out loud
//   tip {en,es}          optional coaching note
//   pron                 optional Spanish-friendly pronunciation hint
//   group                terms in the same group are never shown as wrong options for each other in the quiz
//   gmc:true             officer gives this exact short definition if the applicant asks what the term means
//   interview:true       officer may ask the applicant to explain this term
//   quiz:false           hide from the student quiz/study list
//   src                  where the "official" wording comes from (USCIS page, N-400 Instructions, law), or plain-language when USCIS gives none
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) { module.exports = data; } else { root.DEFINITIONS = data; }
})(typeof self !== 'undefined' ? self : this, function () {
  var list = [
 {
  "term": "naturalization",
  "group": "status",
  "interview": true,
  "pron": "na-chu-ra-li-SÉI-shon",
  "official": {
   "en": "the process by which U.S. citizenship is granted to a lawful permanent resident after meeting the requirements established by Congress in the Immigration and Nationality Act (INA)",
   "es": "el proceso por el cual se otorga la ciudadanía de EE. UU. a un residente permanente legal después de cumplir los requisitos que el Congreso estableció en la Ley de Inmigración y Nacionalidad (INA)"
  },
  "short": {
   "en": "Becoming a U.S. citizen.",
   "es": "Convertirse en ciudadano de EE. UU."
  },
  "src": "USCIS – Citizenship and Naturalization (uscis.gov)"
 },
 {
  "term": "lawful permanent resident",
  "aliases": [
   "permanent resident",
   "green card holder"
  ],
  "group": "status",
  "interview": true,
  "pron": "LÓ-ful PÉR-ma-nent RÉ-si-dent",
  "official": {
   "en": "a person who is not a U.S. citizen and lives in the United States under legally recognized and lawfully recorded permanent residence as an immigrant; also called a permanent resident or green card holder",
   "es": "una persona que no es ciudadana de EE. UU. y vive en Estados Unidos con residencia permanente reconocida y registrada legalmente como inmigrante; también se le llama residente permanente o titular de la green card"
  },
  "short": {
   "en": "A green card holder.",
   "es": "Alguien con tarjeta verde."
  },
  "tip": {
   "en": "This is your status today. If the officer asks about your immigration status, say: \"I am a lawful permanent resident.\"",
   "es": "Este es tu estatus actual. Si el oficial pregunta por tu estatus migratorio, di: \"I am a lawful permanent resident.\""
  },
  "src": "USCIS Glossary"
 },
 {
  "term": "applicant",
  "official": {
   "en": "the person who is applying for a benefit (you)",
   "es": "la persona que solicita un beneficio (tú)"
  },
  "short": {
   "en": "The person applying (you).",
   "es": "La persona que solicita (tú)."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "eligibility",
  "group": "status",
  "interview": true,
  "pron": "e-li-yi-BÍ-li-ti",
  "official": {
   "en": "meeting the requirements to qualify for something",
   "es": "cumplir los requisitos para calificar para algo"
  },
  "short": {
   "en": "Meeting the requirements.",
   "es": "Cumplir los requisitos."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "Oath of Allegiance",
  "aliases": [
   "the Oath of Allegiance"
  ],
  "group": "oath",
  "gmc": true,
  "interview": true,
  "pron": "ouz of a-LÍ-yans",
  "official": {
   "en": "the promise you make to give up allegiance to any foreign country and to support and defend the Constitution and laws of the United States",
   "es": "la promesa que haces de renunciar a la lealtad a cualquier país extranjero y de apoyar y defender la Constitución y las leyes de Estados Unidos"
  },
  "short": {
   "en": "A promise to be loyal to the United States.",
   "es": "Una promesa de lealtad a Estados Unidos."
  },
  "tip": {
   "en": "You take the Oath at the naturalization ceremony. It is a solemn promise of loyalty to the United States.",
   "es": "Haces el juramento en la ceremonia de naturalización. Es una promesa solemne de lealtad a Estados Unidos."
  },
  "src": "USCIS – A Guide to Naturalization (M-476); USCIS – Naturalization Oath of Allegiance (INA 337)"
 },
 {
  "term": "allegiance",
  "group": "oath",
  "interview": true,
  "pron": "a-LÍ-yans",
  "official": {
   "en": "loyalty and support given to a country",
   "es": "lealtad y apoyo que se da a un país"
  },
  "short": {
   "en": "Loyalty to a country.",
   "es": "Lealtad a un país."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "good moral character",
  "interview": true,
  "official": {
   "en": "character that measures up to the standards of average citizens of the community where you live; USCIS looks at things like honesty and criminal record",
   "es": "un carácter que cumple con las normas de los ciudadanos promedio de la comunidad donde vives; USCIS revisa cosas como la honestidad y los antecedentes penales"
  },
  "short": {
   "en": "Behaving honestly and following the law.",
   "es": "Comportarse con honestidad y respetar la ley."
  },
  "src": "USCIS – Form N-400 Instructions (04/01/24); USCIS – A Guide to Naturalization (M-476)"
 },
 {
  "term": "persecution",
  "group": "refuge",
  "gmc": true,
  "interview": true,
  "pron": "per-se-KIÚ-shon",
  "official": {
   "en": "being harmed or treated very badly because of your race, religion, nationality, political opinion, or group",
   "es": "ser dañado o maltratado por tu raza, religión, nacionalidad, opinión política o grupo"
  },
  "short": {
   "en": "Being treated badly for who you are.",
   "es": "Ser maltratado por quién eres."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "totalitarian party",
  "aliases": [
   "totalitarian"
  ],
  "group": "politics",
  "gmc": true,
  "interview": true,
  "pron": "to-ta-li-TÉ-ri-an",
  "official": {
   "en": "a government or party that has total control and does not allow other parties or freedoms",
   "es": "un gobierno o partido con control total que no permite otros partidos ni libertades"
  },
  "short": {
   "en": "A government with total control.",
   "es": "Un gobierno con control total."
  },
  "src": "USCIS – Form N-400 Instructions (04/01/24)"
 },
 {
  "term": "Communist party",
  "group": "politics",
  "gmc": true,
  "pron": "KÓ-miu-nist",
  "official": {
   "en": "a political party that follows communism; for the N-400 this includes the Communist Party of the United States and the Communist party of any state or foreign country",
   "es": "un partido político que sigue el comunismo; para el N-400 incluye el Partido Comunista de Estados Unidos y el partido comunista de cualquier estado o país extranjero"
  },
  "short": {
   "en": "A government with no private property.",
   "es": "Un gobierno sin propiedad privada."
  },
  "src": "USCIS – Form N-400 Instructions (04/01/24)"
 },
 {
  "term": "terrorist",
  "group": "violence",
  "gmc": true,
  "pron": "TÉ-ro-rist",
  "official": {
   "en": "a person who uses violence and fear against people for political reasons",
   "es": "una persona que usa violencia y miedo contra la gente por razones políticas"
  },
  "short": {
   "en": "Someone who uses violence for political reasons.",
   "es": "Alguien que usa violencia por razones políticas."
  },
  "aliases": [
   "terrorist organization",
   "terrorist group"
  ],
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "genocide",
  "group": "violence",
  "gmc": true,
  "interview": true,
  "pron": "YÉ-no-said",
  "official": {
   "en": "acts, such as killing, done with the intent to destroy, in whole or in substantial part, a national, ethnic, racial, or religious group",
   "es": "actos, como matar, hechos con la intención de destruir, total o parcialmente, a un grupo nacional, étnico, racial o religioso"
  },
  "short": {
   "en": "Killing a large group of people on purpose.",
   "es": "Matar a un gran grupo de personas a propósito."
  },
  "tip": {
   "en": "Memory hook: killing a whole group of people because of who they are (race, religion, nationality).",
   "es": "Para recordarlo: matar a todo un grupo de personas por quiénes son (raza, religión, nacionalidad)."
  },
  "src": "18 U.S.C. 1091 (federal law)"
 },
 {
  "term": "torture",
  "group": "violence",
  "gmc": true,
  "pron": "TÓR-chur",
  "official": {
   "en": "an act done on purpose to cause severe physical or mental pain or suffering to a person who is in someone's custody or control",
   "es": "un acto hecho a propósito para causar dolor o sufrimiento físico o mental grave a una persona que está bajo la custodia o el control de alguien"
  },
  "short": {
   "en": "Hurting someone on purpose.",
   "es": "Hacerle daño a alguien a propósito."
  },
  "src": "18 U.S.C. 2340 (federal law)"
 },
 {
  "term": "arrested",
  "group": "police",
  "gmc": true,
  "interview": true,
  "pron": "a-RÉS-ted",
  "official": {
   "en": "taken by the police because you are suspected of a crime",
   "es": "detenido por la policía porque te sospechan de un delito"
  },
  "short": {
   "en": "Taken by the police.",
   "es": "Detenido por la policía."
  },
  "tip": {
   "en": "It appears in the question \"Have you ever been arrested, cited, or detained?\" Answer honestly about any time, even if the charges were dropped or it was long ago.",
   "es": "Aparece en la pregunta \"Have you ever been arrested, cited, or detained?\" Responde con honestidad sobre cualquier ocasión, aunque se hayan retirado los cargos o haya pasado mucho tiempo."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "cited",
  "aliases": [
   "citation",
   "a citation"
  ],
  "group": "police",
  "gmc": true,
  "interview": true,
  "pron": "SÁI-ted",
  "official": {
   "en": "officially given a ticket or notice by an officer for breaking a law (like a traffic ticket), or officially told to appear in court",
   "es": "recibir oficialmente una multa o aviso de un oficial por infringir una ley (como una multa de tráfico), o recibir la orden de presentarte ante la corte"
  },
  "short": {
   "en": "Given a ticket or told to go to court.",
   "es": "Recibir una multa o una citación a la corte."
  },
  "tip": {
   "en": "It means both: a ticket (like a traffic ticket) and an official notice to appear in court. A traffic ticket counts, so be ready to explain it honestly: what happened, when, and how it ended.",
   "es": "Significa las dos cosas: una multa (como una de tráfico) y un aviso oficial para presentarte ante la corte. Una multa de tráfico cuenta, así que prepárate para explicarla con honestidad: qué pasó, cuándo y cómo terminó."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "detained",
  "group": "police",
  "gmc": true,
  "interview": true,
  "pron": "di-TÉIND",
  "official": {
   "en": "held or kept by authorities, not free to leave",
   "es": "retenido por las autoridades, sin poder irte"
  },
  "short": {
   "en": "Held by authorities.",
   "es": "Retenido por las autoridades."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "convicted",
  "group": "police",
  "gmc": true,
  "pron": "kon-VÍK-ted",
  "official": {
   "en": "found guilty of a crime by a court",
   "es": "declarado culpable de un delito por un tribunal"
  },
  "short": {
   "en": "Found guilty by a court.",
   "es": "Declarado culpable por un tribunal."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "crime",
  "group": "police",
  "gmc": true,
  "interview": true,
  "pron": "KRÁIM",
  "official": {
   "en": "an act that breaks the law",
   "es": "un acto que viola la ley"
  },
  "short": {
   "en": "Breaking the law.",
   "es": "Romper la ley."
  },
  "tip": {
   "en": "Memory hook: crime = an act that breaks the law.",
   "es": "Para recordarlo: crime = una acción que infringe la ley."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "probation",
  "group": "confinement",
  "gmc": true,
  "interview": true,
  "pron": "prou-BÉI-shon",
  "official": {
   "en": "a period when a person convicted of a crime is supervised instead of, or after, being in jail",
   "es": "un periodo en que una persona condenada es supervisada en lugar de, o después de, estar en la cárcel"
  },
  "short": {
   "en": "Supervision instead of jail.",
   "es": "Supervisión en lugar de cárcel."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "parole",
  "group": "confinement",
  "gmc": true,
  "pron": "pa-RÓUL",
  "official": {
   "en": "early release from prison under supervision, before the sentence ends",
   "es": "liberación anticipada de prisión bajo supervisión, antes de terminar la condena"
  },
  "short": {
   "en": "Early release from prison.",
   "es": "Salida anticipada de prisión."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "deport / removal",
  "aliases": [
   "deport",
   "removal",
   "deportation",
   "deported"
  ],
  "gmc": true,
  "interview": true,
  "pron": "di-PÓRT",
  "official": {
   "en": "to be officially ordered to leave the United States",
   "es": "recibir la orden oficial de salir de Estados Unidos"
  },
  "short": {
   "en": "To be expelled from the United States.",
   "es": "Ser expulsado de Estados Unidos."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "asylum",
  "group": "refuge",
  "pron": "a-SÁI-lum",
  "official": {
   "en": "protection the United States gives to people already in the U.S. or at the border who meet the definition of a refugee",
   "es": "protección que Estados Unidos da a personas que ya están en EE. UU. o en la frontera y que cumplen la definición de refugiado"
  },
  "short": {
   "en": "Protection from persecution.",
   "es": "Protección contra la persecución."
  },
  "src": "USCIS – Refugees and Asylum"
 },
 {
  "term": "refugee",
  "group": "refuge",
  "pron": "re-fiu-YÍ",
  "official": {
   "en": "a person outside their country who cannot or will not return because of persecution, or a well-founded fear of persecution, because of race, religion, nationality, membership in a particular social group, or political opinion",
   "es": "una persona fuera de su país que no puede o no quiere regresar por persecución, o por un temor fundado de persecución, por su raza, religión, nacionalidad, pertenencia a un grupo social o su opinión política"
  },
  "short": {
   "en": "Someone who flees war or persecution.",
   "es": "Alguien que huye de la guerra o persecución."
  },
  "src": "INA 101(a)(42) – refugee definition"
 },
 {
  "term": "affiliated",
  "aliases": [
   "affiliation",
   "member",
   "membership",
   "associated"
  ],
  "gmc": true,
  "interview": true,
  "pron": "a-FÍ-li-éi-ted",
  "official": {
   "en": "connected to, or a member of, a group or organization",
   "es": "conectado a, o miembro de, un grupo u organización"
  },
  "short": {
   "en": "Connected to a group.",
   "es": "Conectado a un grupo."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "bear arms",
  "aliases": [
   "bear arms"
  ],
  "group": "weapons",
  "gmc": true,
  "interview": true,
  "pron": "BÉR ARMS",
  "official": {
   "en": "to carry weapons and fight for the United States in the military when the law requires it",
   "es": "portar armas y pelear por Estados Unidos en el ejército cuando la ley lo requiera"
  },
  "short": {
   "en": "To carry or use a weapon.",
   "es": "Portar o usar un arma."
  },
  "tip": {
   "en": "\"Bear\" here means \"carry.\" If the officer asks whether you would bear arms for the United States if the law required it, answer honestly. If yes: \"Yes, I would.\"",
   "es": "\"Bear\" aquí significa \"portar\". Si el oficial pregunta si portarías armas por Estados Unidos en caso de que la ley lo exija, responde con honestidad. Si es así: \"Yes, I would.\""
  },
  "src": "USCIS – Naturalization Oath of Allegiance (INA 337)"
 },
 {
  "term": "Selective Service",
  "gmc": true,
  "interview": true,
  "pron": "se-LÉK-tiv SÉR-vis",
  "official": {
   "en": "the federal agency that supplies men to the U.S. Armed Forces in an emergency; most men must register between ages 18 and 25",
   "es": "la agencia federal que proporciona hombres a las Fuerzas Armadas de EE. UU. en una emergencia; la mayoría de los hombres deben inscribirse entre los 18 y los 25 años"
  },
  "short": {
   "en": "Military registration for young men.",
   "es": "Registro militar para hombres jóvenes."
  },
  "tip": {
   "en": "Most men who live in the U.S. must register between ages 18 and 25, including green card holders.",
   "es": "La mayoría de los hombres que viven en EE. UU. deben registrarse entre los 18 y 25 años, incluidos los residentes permanentes."
  },
  "src": "USCIS – A Guide to Naturalization (M-476)"
 },
 {
  "term": "spouse",
  "group": "marriage",
  "gmc": true,
  "interview": true,
  "pron": "SPÁUS",
  "official": {
   "en": "your husband or wife",
   "es": "tu esposo o esposa"
  },
  "short": {
   "en": "Your husband or wife.",
   "es": "Tu esposo o esposa."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "continuous residence",
  "group": "residence",
  "interview": true,
  "pron": "kon-TÍN-iu-os RÉ-si-dens",
  "official": {
   "en": "living in the United States without being outside the country for a long period of time; a trip of 6 months or more may break it, and a trip of 1 year or more breaks it",
   "es": "vivir en Estados Unidos sin estar fuera del país por un período largo; un viaje de 6 meses o más puede romperla, y un viaje de 1 año o más la rompe"
  },
  "short": {
   "en": "Living in the U.S. without long trips away.",
   "es": "Vivir en EE. UU. sin viajes largos."
  },
  "src": "USCIS – Form N-400 Instructions (04/01/24); USCIS – A Guide to Naturalization (M-476)"
 },
 {
  "term": "taxes",
  "group": "tax",
  "gmc": true,
  "official": {
   "en": "money you must pay to the government from your income; you must file your tax returns and pay what you owe",
   "es": "dinero que debes pagar al gobierno de tus ingresos; debes presentar tu declaración de impuestos y pagar lo que debas"
  },
  "short": {
   "en": "Money collected by the government from the people.",
   "es": "Dinero que el gobierno recauda de la gente."
  },
  "tip": {
   "en": "Be ready to say whether you filed your taxes and whether you owe any. Bring your tax records for the years that apply to you.",
   "es": "Prepárate para decir si presentaste tus impuestos y si debes alguno. Lleva tus registros de impuestos de los años que te corresponden."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "smuggling",
  "aliases": [
   "smuggle"
  ],
  "gmc": true,
  "interview": true,
  "pron": "SMÓ-gling",
  "official": {
   "en": "secretly and illegally bringing people or goods into a country",
   "es": "introducir personas o bienes a un país en secreto e ilegalmente"
  },
  "short": {
   "en": "Illegally bringing people or goods into a country.",
   "es": "Introducir personas o bienes ilegalmente."
  },
  "tip": {
   "en": "Memory hook: secretly moving people, drugs or goods across a border.",
   "es": "Para recordarlo: pasar personas, drogas o mercancía por una frontera en secreto."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "habitual drunkard",
  "gmc": true,
  "interview": true,
  "pron": "ha-BÍ-chu-al DRÓN-kard",
  "official": {
   "en": "a person who is regularly or frequently drunk",
   "es": "una persona que se emborracha habitual o frecuentemente"
  },
  "short": {
   "en": "Someone often drunk.",
   "es": "Alguien que se emborracha seguido."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "misrepresentation",
  "gmc": true,
  "pron": "mis-re-pri-sen-TÉI-shon",
  "official": {
   "en": "giving false information or lying to get a benefit",
   "es": "dar información falsa o mentir para obtener un beneficio"
  },
  "short": {
   "en": "Lying to get a benefit.",
   "es": "Mentir para obtener un beneficio."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "religion",
  "gmc": true,
  "official": {
   "en": "a belief in and worship of God or gods",
   "es": "creencia y adoración de Dios o dioses"
  },
  "short": {
   "en": "To believe in God.",
   "es": "Creer en Dios."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "weapon",
  "group": "weapons",
  "gmc": true,
  "interview": true,
  "pron": "UÉ-pon",
  "official": {
   "en": "an object, such as a gun or knife, used to harm or kill",
   "es": "un objeto, como una pistola o cuchillo, usado para dañar o matar"
  },
  "short": {
   "en": "An object used to harm or kill.",
   "es": "Un objeto usado para dañar o matar."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "communism",
  "group": "politics",
  "gmc": true,
  "pron": "KÓ-miu-ni-som",
  "official": {
   "en": "a revolutionary movement that seeks to set up a Communist totalitarian dictatorship, where the government controls property and people have no personal freedom",
   "es": "un movimiento revolucionario que busca establecer una dictadura comunista totalitaria, donde el gobierno controla la propiedad y las personas no tienen libertad personal"
  },
  "short": {
   "en": "No freedom.",
   "es": "Sin libertad."
  },
  "src": "USCIS – Form N-400 Instructions (04/01/24)"
 },
 {
  "term": "oath",
  "group": "oath",
  "gmc": true,
  "official": {
   "en": "a formal, solemn promise",
   "es": "una promesa formal y solemne"
  },
  "short": {
   "en": "A promise to tell the truth.",
   "es": "Una promesa de decir la verdad."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "registered to vote",
  "group": "vote",
  "gmc": true,
  "official": {
   "en": "officially signed up on the list of people allowed to vote",
   "es": "inscrito oficialmente en la lista de personas autorizadas a votar"
  },
  "short": {
   "en": "Signed up to vote.",
   "es": "Inscrito para votar."
  },
  "tip": {
   "en": "Only U.S. citizens may vote in federal elections. If you ever registered or voted, tell the truth and speak with an immigration attorney before your interview.",
   "es": "Solo los ciudadanos de EE. UU. pueden votar en elecciones federales. Si alguna vez te inscribiste o votaste, di la verdad y habla con un abogado de inmigración antes de tu entrevista."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "lie",
  "gmc": true,
  "official": {
   "en": "a statement that is not true, said on purpose",
   "es": "una declaración falsa dicha a propósito"
  },
  "short": {
   "en": "Not the truth.",
   "es": "No es la verdad."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "prison / jail",
  "aliases": [
   "prison",
   "jail"
  ],
  "group": "confinement",
  "gmc": true,
  "interview": true,
  "pron": "PRÍ-son / YÉIL",
  "official": {
   "en": "a place where people are kept as punishment for a crime",
   "es": "un lugar donde se mantiene a personas como castigo por un delito"
  },
  "short": {
   "en": "A place for criminals.",
   "es": "Un lugar para criminales."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "the Constitution",
  "aliases": [
   "constitution"
  ],
  "group": "law",
  "gmc": true,
  "interview": true,
  "pron": "kons-ti-TIÚ-shon",
  "official": {
   "en": "the supreme law of the United States; it can be changed only by an amendment",
   "es": "la ley suprema de Estados Unidos; solo se puede cambiar con una enmienda"
  },
  "short": {
   "en": "The supreme law of the land.",
   "es": "La ley suprema del país."
  },
  "src": "USCIS – A Guide to Naturalization (M-476); USCIS – Civics test, official answers"
 },
 {
  "term": "prior spouse",
  "group": "marriage",
  "interview": true,
  "pron": "PRÁI-or SPÁUS",
  "official": {
   "en": "a person you were legally married to before your current spouse",
   "es": "una persona con quien estuviste legalmente casado antes de tu cónyuge actual"
  },
  "short": {
   "en": "The person you were married to before.",
   "es": "La persona con quien estuviste casado antes."
  },
  "tip": {
   "en": "The form asks about every prior spouse. Know their names and when each marriage began and ended.",
   "es": "El formulario pregunta por cada cónyuge anterior. Sabe sus nombres y cuándo empezó y terminó cada matrimonio."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "previous marriage",
  "group": "marriage",
  "interview": true,
  "pron": "PRÍ-vi-os MÉ-rich",
  "official": {
   "en": "a marriage that ended, by divorce, annulment or death, before your present marriage",
   "es": "un matrimonio que terminó, por divorcio, anulación o muerte, antes de tu matrimonio actual"
  },
  "short": {
   "en": "A marriage before the current one.",
   "es": "Un matrimonio anterior al actual."
  },
  "tip": {
   "en": "Do not mix them up: present marriage = your current marriage; previous marriage = one before it.",
   "es": "No los confundas: present marriage = tu matrimonio actual; previous marriage = uno anterior."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "occupation",
  "group": "work",
  "interview": true,
  "pron": "o-kiu-PÉI-shon",
  "official": {
   "en": "your job or profession; the kind of work you do",
   "es": "tu trabajo o profesión; el tipo de trabajo que haces"
  },
  "short": {
   "en": "Your job or position.",
   "es": "Tu trabajo o puesto."
  },
  "tip": {
   "en": "Say your job title (for example, \"cashier\" or \"driver\"). It must match what you wrote on your N-400.",
   "es": "Di el nombre de tu puesto (por ejemplo, \"cashier\" o \"driver\"). Debe coincidir con lo que escribiste en tu N-400."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "employment",
  "group": "work",
  "interview": true,
  "pron": "em-PLÓI-ment",
  "official": {
   "en": "work for which you are paid; a job",
   "es": "trabajo por el cual recibes pago; un empleo"
  },
  "short": {
   "en": "Having a paid job.",
   "es": "Tener un trabajo pagado."
  },
  "tip": {
   "en": "The officer may ask where you work and how long you have worked there. Keep your dates consistent with your form.",
   "es": "El oficial puede preguntar dónde trabajas y desde cuándo. Mantén tus fechas iguales a las de tu formulario."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "unemployed",
  "group": "work",
  "interview": true,
  "pron": "on-em-PLÓID",
  "official": {
   "en": "not working at a paid job",
   "es": "no tener un trabajo pagado"
  },
  "short": {
   "en": "Not having a paid job.",
   "es": "No tener un trabajo pagado."
  },
  "tip": {
   "en": "If you were not working during a period, say so honestly: \"I was not working at that time.\"",
   "es": "Si no trabajaste durante un periodo, dilo con honestidad: \"I was not working at that time.\""
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "self-employed",
  "group": "work",
  "interview": true,
  "pron": "self-em-PLÓID",
  "official": {
   "en": "working for yourself, in your own business, instead of for an employer",
   "es": "trabajar para ti mismo, en tu propio negocio, en lugar de para un empleador"
  },
  "short": {
   "en": "Working for yourself.",
   "es": "Trabajar para ti mismo."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "nickname",
  "interview": true,
  "pron": "NÍK-néim",
  "official": {
   "en": "an informal name used by family or friends instead of your legal name",
   "es": "un nombre informal que usan tu familia o amigos en lugar de tu nombre legal"
  },
  "short": {
   "en": "An informal name.",
   "es": "Un nombre informal."
  },
  "tip": {
   "en": "The form asks about other names you have used, which can include nicknames.",
   "es": "El formulario pregunta por otros nombres que hayas usado, que pueden incluir apodos."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "interview",
  "pron": "ÍN-ter-viu",
  "official": {
   "en": "a formal meeting where an officer asks you questions to decide your application",
   "es": "una reunión formal donde un oficial te hace preguntas para decidir sobre tu solicitud"
  },
  "short": {
   "en": "A meeting where an officer asks questions.",
   "es": "Una reunión donde un oficial hace preguntas."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "race",
  "pron": "RÉIS",
  "official": {
   "en": "a group of people who share ancestry, physical traits or culture; the form asks you to choose the options that describe you",
   "es": "un grupo de personas que comparten ascendencia, rasgos físicos o cultura; el formulario te pide elegir las opciones que te describen"
  },
  "short": {
   "en": "A group with shared ancestry or culture.",
   "es": "Un grupo con ascendencia o cultura en común."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "current residence",
  "group": "residence",
  "interview": true,
  "pron": "KÉ-rent RÉ-si-dens",
  "official": {
   "en": "the place where you live now",
   "es": "el lugar donde vives ahora"
  },
  "short": {
   "en": "The place where you live now.",
   "es": "El lugar donde vives ahora."
  },
  "tip": {
   "en": "Know your full address and how long you have lived there. Dates must match your N-400.",
   "es": "Sabe tu dirección completa y cuánto tiempo llevas viviendo allí. Las fechas deben coincidir con tu N-400."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "immigration benefit",
  "gmc": true,
  "interview": true,
  "pron": "i-mi-GRÉI-shon BÉ-ne-fit",
  "official": {
   "en": "something you can receive from USCIS, such as a green card, a work permit or citizenship",
   "es": "algo que puedes recibir de USCIS, como una green card, un permiso de trabajo o la ciudadanía"
  },
  "short": {
   "en": "A green card, work permit or citizenship.",
   "es": "Una green card, permiso de trabajo o ciudadanía."
  },
  "tip": {
   "en": "If you are asked whether you married to get an immigration benefit, answer truthfully. If you married for love and to build a family together, say that clearly.",
   "es": "Si te preguntan si te casaste para obtener un beneficio migratorio, responde con la verdad. Si te casaste por amor y para formar una familia, dilo con claridad."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "USCIS",
  "pron": "iu-és-si-ái-és",
  "interview": true,
  "official": {
   "en": "United States Citizenship and Immigration Services, the government agency that handles green cards, citizenship and other immigration benefits",
   "es": "Servicios de Ciudadanía e Inmigración de Estados Unidos, la agencia del gobierno que maneja las green cards, la ciudadanía y otros beneficios migratorios"
  },
  "short": {
   "en": "U.S. Citizenship and Immigration Services.",
   "es": "Servicios de Ciudadanía e Inmigración de EE. UU."
  },
  "tip": {
   "en": "The officer may point to the letters on the wall and ask what they stand for.",
   "es": "El oficial puede señalar las siglas en la pared y preguntar qué significan."
  },
  "src": "USCIS (uscis.gov)"
 },
 {
  "term": "file a tax return",
  "aliases": [
   "file taxes return",
   "file taxes"
  ],
  "group": "tax",
  "interview": true,
  "pron": "FÁIL a TÁKS ri-TÉRN",
  "official": {
   "en": "to send your yearly tax return to the government (the IRS)",
   "es": "enviar tu declaración anual de impuestos al gobierno (el IRS)"
  },
  "short": {
   "en": "To send your tax forms to the IRS.",
   "es": "Enviar tus formularios de impuestos al IRS."
  },
  "tip": {
   "en": "Bring your tax records for the years that apply to you. The officer may ask whether you filed every year.",
   "es": "Lleva tus registros de impuestos de los años que te corresponden. El oficial puede preguntar si presentaste cada año."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "owe taxes",
  "group": "tax",
  "interview": true,
  "pron": "ÓU TÁK-ses",
  "official": {
   "en": "to owe the government money for taxes that were not paid by the deadline",
   "es": "deberle dinero al gobierno por impuestos que no se pagaron a tiempo"
  },
  "short": {
   "en": "To owe the government money.",
   "es": "Deberle dinero al gobierno."
  },
  "tip": {
   "en": "If you owe taxes, be ready to explain and show proof of a payment plan.",
   "es": "Si debes impuestos, prepárate para explicarlo y mostrar prueba de un plan de pago."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials",
  "aliases": [
   "overdue taxes",
   "owe overdue taxes"
  ]
 },
 {
  "term": "vote",
  "group": "vote",
  "interview": true,
  "pron": "VÓUT",
  "official": {
   "en": "to choose leaders or decide an issue by casting a ballot",
   "es": "elegir líderes o decidir un asunto emitiendo un voto"
  },
  "short": {
   "en": "To elect leaders.",
   "es": "Elegir a los líderes."
  },
  "tip": {
   "en": "Only U.S. citizens may vote in federal elections.",
   "es": "Solo los ciudadanos de EE. UU. pueden votar en elecciones federales."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "register",
  "group": "vote",
  "interview": true,
  "pron": "RÉ-yis-ter",
  "official": {
   "en": "to officially sign up or enroll, for example to vote or for the Selective Service",
   "es": "inscribirse oficialmente, por ejemplo para votar o para el Servicio Selectivo"
  },
  "short": {
   "en": "To sign up.",
   "es": "Inscribirse."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "form of government",
  "aliases": [
   "form of government of the United States"
  ],
  "group": "law",
  "interview": true,
  "pron": "FÓRM of GÓ-vern-ment",
  "official": {
   "en": "the way a country is organized and run; the United States is a republic, with a Constitution and leaders chosen by the people",
   "es": "la manera en que se organiza y gobierna un país; Estados Unidos es una república, con una Constitución y líderes elegidos por el pueblo"
  },
  "short": {
   "en": "A republic.",
   "es": "Una república."
  },
  "tip": {
   "en": "The officer may ask: \"What is the form of government of the United States?\" Answer: \"A republic.\"",
   "es": "El oficial puede preguntar: \"What is the form of government of the United States?\" Respuesta: \"A republic.\""
  },
  "src": "USCIS – Civics test, official answers"
 },
 {
  "term": "physical presence",
  "group": "residence",
  "interview": true,
  "pron": "FÍ-si-kal PRÉ-sens",
  "official": {
   "en": "the number of days you were physically inside the United States; you need at least half of the required continuous residence period",
   "es": "el número de días que estuviste físicamente dentro de Estados Unidos; necesitas por lo menos la mitad del período de residencia continua requerido"
  },
  "short": {
   "en": "Time you spent inside the U.S.",
   "es": "Tiempo que estuviste dentro de EE. UU."
  },
  "src": "USCIS – Form N-400 Instructions (04/01/24)"
 },
 {
  "term": "amendment",
  "aliases": [
   "an amendment"
  ],
  "group": "law",
  "interview": true,
  "pron": "a-MÉND-ment",
  "official": {
   "en": "a change or addition to the Constitution",
   "es": "un cambio o adición a la Constitución"
  },
  "short": {
   "en": "A change to the Constitution.",
   "es": "Un cambio a la Constitución."
  },
  "src": "USCIS – Civics test, official answers"
 },
 {
  "term": "Bill of Rights",
  "aliases": [
   "the Bill of Rights"
  ],
  "group": "law",
  "interview": true,
  "pron": "BÍL of RÁITS",
  "official": {
   "en": "the first 10 amendments to the Constitution, which protect the rights of citizens",
   "es": "las primeras 10 enmiendas a la Constitución, que protegen los derechos de los ciudadanos"
  },
  "short": {
   "en": "The first 10 amendments.",
   "es": "Las primeras 10 enmiendas."
  },
  "src": "USCIS – Civics test, official answers"
 },
 {
  "term": "dependent",
  "aliases": [
   "a dependent"
  ],
  "interview": true,
  "pron": "di-PÉN-dent",
  "official": {
   "en": "a person, usually a child, who relies on you financially for food, clothing, and shelter",
   "es": "una persona, generalmente un hijo, que depende de ti económicamente para comida, ropa y vivienda"
  },
  "short": {
   "en": "Someone you support financially.",
   "es": "Alguien a quien mantienes económicamente."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "felony",
  "aliases": [
   "a felony"
  ],
  "group": "felony",
  "gmc": true,
  "interview": true,
  "pron": "FÉ-lo-ni",
  "official": {
   "en": "a serious crime that can be punished by more than one year in prison, such as robbery or assault",
   "es": "un delito grave que se puede castigar con más de un año de cárcel, como robo o agresión"
  },
  "short": {
   "en": "A serious crime.",
   "es": "Un delito grave."
  },
  "src": "18 U.S.C. 3559 (federal law)"
 },
 {
  "term": "misdemeanor",
  "aliases": [
   "a misdemeanor"
  ],
  "group": "felony",
  "gmc": true,
  "interview": true,
  "pron": "mis-di-MÍ-nor",
  "official": {
   "en": "a less serious crime that can be punished by one year or less in jail, such as disorderly conduct",
   "es": "un delito menor que se puede castigar con un año o menos de cárcel, como alterar el orden público"
  },
  "short": {
   "en": "A less serious crime.",
   "es": "Un delito menor."
  },
  "src": "18 U.S.C. 3559 (federal law)"
 },
 {
  "term": "claimed to be a U.S. citizen",
  "gmc": true,
  "interview": true,
  "pron": "KLÉIMD tu bi a YU-ES SÍ-ti-sen",
  "official": {
   "en": "told someone, such as an employer, or wrote on a form, that you were a U.S. citizen when you were not",
   "es": "decirle a alguien, como un empleador, o escribir en un formulario, que eras ciudadano de EE. UU. cuando no lo eras"
  },
  "short": {
   "en": "Saying you are a citizen when you are not.",
   "es": "Decir que eres ciudadano sin serlo."
  },
  "src": "Form N-400 (question wording)"
 },
 {
  "term": "child support",
  "gmc": true,
  "interview": true,
  "pron": "CHÁILD sa-PÓRT",
  "official": {
   "en": "money a parent is ordered by a court to pay for the care of their child",
   "es": "dinero que un tribunal ordena a un padre pagar por el cuidado de su hijo"
  },
  "short": {
   "en": "Money paid to care for your child.",
   "es": "Dinero que se paga por el cuidado de tu hijo."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "hereditary title",
  "gmc": true,
  "quiz": false,
  "official": {
   "en": "a noble rank passed down in a family, like a lord or duke",
   "es": "un rango noble que se hereda en una familia, como lord o duque"
  },
  "short": {
   "en": "A noble rank passed down in a family, like a lord or duke.",
   "es": "Un rango noble que se hereda en una familia, como lord o duque."
  },
  "src": "USCIS – Naturalization Oath of Allegiance (INA 337) (must be given up at the oath)"
 },
 {
  "term": "order of nobility",
  "gmc": true,
  "quiz": false,
  "official": {
   "en": "an official noble rank granted by a king or government",
   "es": "un rango noble oficial otorgado por un rey o un gobierno"
  },
  "short": {
   "en": "An official noble rank granted by a king or government.",
   "es": "Un rango noble oficial otorgado por un rey o un gobierno."
  },
  "src": "USCIS – Naturalization Oath of Allegiance (INA 337) (must be given up at the oath)"
 },
 {
  "term": "exemption",
  "gmc": true,
  "quiz": false,
  "official": {
   "en": "being officially excused from doing something required by law",
   "es": "estar oficialmente excusado de hacer algo que exige la ley"
  },
  "short": {
   "en": "Being officially excused from doing something required by law.",
   "es": "Estar oficialmente excusado de hacer algo que exige la ley."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "noncombatant service",
  "gmc": true,
  "quiz": false,
  "official": {
   "en": "service in the U.S. armed forces that does not involve fighting, when the law requires it",
   "es": "servicio en las fuerzas armadas de EE. UU. que no incluye pelear, cuando la ley lo requiera"
  },
  "short": {
   "en": "Military service that does not involve fighting or combat.",
   "es": "Servicio militar que no incluye combatir."
  },
  "src": "USCIS – Naturalization Oath of Allegiance (INA 337)"
 },
 {
  "term": "alimony",
  "gmc": true,
  "quiz": false,
  "official": {
   "en": "money a court orders one spouse to pay the other after divorce",
   "es": "dinero que un tribunal ordena que un cónyuge pague al otro después del divorcio"
  },
  "short": {
   "en": "Money a court orders one spouse to pay the other after divorce.",
   "es": "Dinero que un tribunal ordena que un cónyuge pague al otro después del divorcio."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "charged",
  "aliases": [
   "been charged",
   "charged with a crime"
  ],
  "group": "police",
  "gmc": true,
  "pron": "CHARYD",
  "official": {
   "en": "formally accused of a crime by the police or a prosecutor",
   "es": "acusado formalmente de un delito por la policía o un fiscal"
  },
  "short": {
   "en": "Formally accused of a crime.",
   "es": "Acusado formalmente de un delito."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "plead guilty",
  "aliases": [
   "pled guilty",
   "pleaded guilty"
  ],
  "group": "police",
  "gmc": true,
  "official": {
   "en": "to tell a court that you committed the crime you are accused of",
   "es": "decirle a un tribunal que cometiste el delito del que te acusan"
  },
  "short": {
   "en": "To say in court that you did it.",
   "es": "Decir en la corte que lo hiciste."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "offense",
  "aliases": [
   "offence",
   "committed an offense"
  ],
  "group": "police",
  "gmc": true,
  "pron": "o-FÉNS",
  "official": {
   "en": "an act that breaks a law; it can be a crime or a smaller violation",
   "es": "un acto que rompe una ley; puede ser un delito o una infracción menor"
  },
  "short": {
   "en": "Breaking a law.",
   "es": "Romper una ley."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "controlled substances",
  "aliases": [
   "controlled substance",
   "illegal drugs",
   "drugs"
  ],
  "group": "drugs",
  "gmc": true,
  "pron": "con-TRÓLD SÓBS-tan-ses",
  "official": {
   "en": "drugs whose making, selling, having, or use is controlled by law, such as marijuana, cocaine, or heroin",
   "es": "drogas cuya fabricación, venta, posesión o uso está controlado por la ley, como la marihuana, la cocaína o la heroína"
  },
  "short": {
   "en": "Illegal drugs.",
   "es": "Drogas ilegales."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "trafficking",
  "aliases": [
   "trafficked",
   "traffic"
  ],
  "group": "drugs",
  "gmc": true,
  "pron": "TRÁ-fi-king",
  "official": {
   "en": "making, selling, or moving illegal drugs or people for money",
   "es": "fabricar, vender o transportar drogas ilegales o personas por dinero"
  },
  "short": {
   "en": "Selling or moving illegal drugs.",
   "es": "Vender o transportar drogas ilegales."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "prostitution",
  "aliases": [
   "prostitute"
  ],
  "group": "drugs",
  "gmc": true,
  "pron": "pros-ti-TÚ-shon",
  "official": {
   "en": "having sex, or offering to have sex, for money",
   "es": "tener sexo, u ofrecer tener sexo, a cambio de dinero"
  },
  "short": {
   "en": "Sex for money.",
   "es": "Sexo a cambio de dinero."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "illegal gambling",
  "aliases": [
   "gambled illegally",
   "gambling"
  ],
  "group": "drugs",
  "gmc": true,
  "pron": "i-LÍ-gal GÁM-bling",
  "official": {
   "en": "betting money in a way the law does not allow",
   "es": "apostar dinero de una forma que la ley no permite"
  },
  "short": {
   "en": "Betting money illegally.",
   "es": "Apostar dinero de forma ilegal."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "polygamy",
  "aliases": [
   "married to more than one person at the same time",
   "more than one person at the same time"
  ],
  "group": "marriage",
  "gmc": true,
  "pron": "po-LÍ-ga-mi",
  "official": {
   "en": "being married to more than one person at the same time",
   "es": "estar casado con más de una persona al mismo tiempo"
  },
  "short": {
   "en": "Married to two people at once.",
   "es": "Casado con dos personas a la vez."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "marital status",
  "group": "marriage",
  "gmc": true,
  "pron": "MÉ-ri-tal STÉI-tus",
  "official": {
   "en": "whether you are single, married, divorced, widowed, or your marriage was annulled",
   "es": "si eres soltero, casado, divorciado, viudo o tu matrimonio fue anulado"
  },
  "short": {
   "en": "Single, married, divorced or widowed.",
   "es": "Soltero, casado, divorciado o viudo."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "divorced",
  "aliases": [
   "divorce"
  ],
  "group": "marriage",
  "gmc": true,
  "pron": "di-VÓRST",
  "official": {
   "en": "your marriage was legally ended by a court",
   "es": "tu matrimonio fue terminado legalmente por un tribunal"
  },
  "short": {
   "en": "Marriage legally ended.",
   "es": "Matrimonio terminado legalmente."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "widowed",
  "aliases": [
   "widow",
   "widower"
  ],
  "group": "marriage",
  "gmc": true,
  "pron": "UÍ-doud",
  "official": {
   "en": "your spouse died and you have not married again",
   "es": "tu cónyuge murió y no te has vuelto a casar"
  },
  "short": {
   "en": "Your spouse died.",
   "es": "Tu cónyuge murió."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "annulled",
  "aliases": [
   "annulment"
  ],
  "group": "marriage",
  "gmc": true,
  "pron": "a-NÓLD",
  "official": {
   "en": "a court decided that the marriage was never legally valid",
   "es": "un tribunal decidió que el matrimonio nunca fue válido legalmente"
  },
  "short": {
   "en": "Marriage declared not valid.",
   "es": "Matrimonio declarado no válido."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "maiden name",
  "gmc": true,
  "pron": "MÉI-den néim",
  "official": {
   "en": "a woman's last name before she got married",
   "es": "el apellido de una mujer antes de casarse"
  },
  "short": {
   "en": "Last name before marriage.",
   "es": "Apellido de soltera."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "false or misleading information",
  "aliases": [
   "false",
   "false statement",
   "fraudulent",
   "misleading",
   "fraud"
  ],
  "group": "lies",
  "gmc": true,
  "official": {
   "en": "information that is not true, or that hides the truth, given on purpose",
   "es": "información que no es verdad, o que esconde la verdad, dada a propósito"
  },
  "short": {
   "en": "Information that is not true.",
   "es": "Información que no es verdad."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "U.S. government official",
  "aliases": [
   "government official"
  ],
  "group": "lies",
  "gmc": true,
  "official": {
   "en": "a person who works for the U.S. government, such as an immigration or consular officer",
   "es": "una persona que trabaja para el gobierno de EE. UU., como un oficial de inmigración o consular"
  },
  "short": {
   "en": "A person who works for the government.",
   "es": "Una persona que trabaja para el gobierno."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "public benefit",
  "aliases": [
   "public benefits"
  ],
  "group": "lies",
  "gmc": true,
  "official": {
   "en": "help from the government, such as food stamps (SNAP), Medicaid, or cash assistance",
   "es": "ayuda del gobierno, como cupones de alimentos (SNAP), Medicaid o asistencia en efectivo"
  },
  "short": {
   "en": "Help from the government.",
   "es": "Ayuda del gobierno."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "armed group",
  "aliases": [
   "militia",
   "paramilitary",
   "guerrilla group",
   "guerrilla",
   "rebel group",
   "insurgent group",
   "self-defense unit",
   "vigilante unit"
  ],
  "group": "military",
  "gmc": true,
  "pron": "ARMD grup",
  "official": {
   "en": "a group of people with weapons that is not a country's official army, such as a militia, guerrilla, rebel, or paramilitary group",
   "es": "un grupo de personas con armas que no es el ejército oficial de un país, como una milicia, guerrilla, grupo rebelde o paramilitar"
  },
  "short": {
   "en": "A group with weapons that is not the army.",
   "es": "Un grupo con armas que no es el ejército."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "military unit",
  "aliases": [
   "police unit",
   "military or police unit"
  ],
  "group": "military",
  "gmc": true,
  "official": {
   "en": "a group of soldiers in an army, or of officers in a police force",
   "es": "un grupo de soldados en un ejército, o de agentes en una fuerza policial"
  },
  "short": {
   "en": "A group in the army or police.",
   "es": "Un grupo del ejército o la policía."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "labor camp",
  "aliases": [
   "detention facility",
   "prison camp",
   "detention camp",
   "detention center"
  ],
  "group": "confinement",
  "gmc": true,
  "pron": "LÉI-bor camp",
  "official": {
   "en": "a place where people are held and not allowed to leave, and are sometimes forced to work",
   "es": "un lugar donde se retiene a las personas sin dejarlas salir y a veces se les obliga a trabajar"
  },
  "short": {
   "en": "A place where people are held.",
   "es": "Un lugar donde retienen a personas."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "recruit",
  "aliases": [
   "recruited"
  ],
  "group": "military",
  "gmc": true,
  "pron": "ri-KRÚT",
  "official": {
   "en": "to get someone to join a group, such as an army or an armed group",
   "es": "conseguir que alguien se una a un grupo, como un ejército o un grupo armado"
  },
  "short": {
   "en": "To get someone to join.",
   "es": "Conseguir que alguien se una."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "military training",
  "aliases": [
   "weapons training"
  ],
  "group": "military",
  "gmc": true,
  "official": {
   "en": "learning how to use weapons or fight, as in an army",
   "es": "aprender a usar armas o a pelear, como en un ejército"
  },
  "short": {
   "en": "Training to use weapons or fight.",
   "es": "Entrenamiento para usar armas o pelear."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "deserted",
  "aliases": [
   "desert",
   "desertion"
  ],
  "group": "military",
  "gmc": true,
  "pron": "di-SÉR-ted",
  "official": {
   "en": "left the military without permission and without planning to return",
   "es": "dejó el ejército sin permiso y sin planear regresar"
  },
  "short": {
   "en": "Left the military without permission.",
   "es": "Dejó el ejército sin permiso."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "drafted",
  "aliases": [
   "draft",
   "avoid the draft"
  ],
  "group": "military",
  "gmc": true,
  "pron": "DRÁF-ted",
  "official": {
   "en": "ordered by law to join the military",
   "es": "obligado por la ley a unirse al ejército"
  },
  "short": {
   "en": "Ordered by law to join the military.",
   "es": "Obligado por la ley a unirse al ejército."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "work of national importance",
  "group": "military",
  "gmc": true,
  "official": {
   "en": "civilian (non-military) work for the country, under civilian direction, when the law requires it",
   "es": "trabajo civil (no militar) para el país, bajo dirección civil, cuando la ley lo requiera"
  },
  "short": {
   "en": "Civilian work for the country.",
   "es": "Trabajo civil para el país."
  },
  "src": "USCIS – Naturalization Oath of Allegiance (INA 337)"
 },
 {
  "term": "nonresident",
  "aliases": [
   "filed as a nonresident",
   "nonresident alien"
  ],
  "group": "tax",
  "gmc": true,
  "pron": "non-RÉ-si-dent",
  "official": {
   "en": "on a tax return, saying that you do not live in the United States for tax purposes",
   "es": "en una declaración de impuestos, decir que no vives en Estados Unidos para efectos de impuestos"
  },
  "short": {
   "en": "Saying on taxes that you do not live in the U.S.",
   "es": "Decir en los impuestos que no vives en EE. UU."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "failed to file",
  "aliases": [
   "failed to file a tax return"
  ],
  "group": "tax",
  "gmc": true,
  "official": {
   "en": "did not send a tax return when the law required it",
   "es": "no envió una declaración de impuestos cuando la ley lo requería"
  },
  "short": {
   "en": "Did not file your taxes.",
   "es": "No declaró sus impuestos."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 },
 {
  "term": "sexual contact",
  "aliases": [
   "forced sexual contact"
  ],
  "group": "violence",
  "gmc": true,
  "official": {
   "en": "touching another person in a sexual way; forcing or threatening someone into it is a crime",
   "es": "tocar a otra persona de forma sexual; obligar o amenazar a alguien a hacerlo es un delito"
  },
  "short": {
   "en": "Touching someone in a sexual way.",
   "es": "Tocar a alguien de forma sexual."
  },
  "src": "No official USCIS definition; plain-language meaning used in N-400 study materials"
 }
];
  // Ways a real officer may ask for a definition ({t} = the term). Used by the quiz and by generate_audio.js.
  list.ASK_EN = ['What does {t} mean?', 'Define {t}, please.', 'Can you explain what {t} means?', 'Do you know what {t} means?', 'How do you understand {t}?'];
  list.ASK_ES = ['¿Qué significa {t}?', 'Defina {t}, por favor.', '¿Puede explicar qué significa {t}?', '¿Sabe qué significa {t}?', '¿Cómo entiende {t}?'];
  return list;
});
