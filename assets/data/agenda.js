/* AGENDA DATA: the events of the agenda. This is the only place to edit to add or change an event.
   Both the Agenda page (index.html) and "Agenda B" (agenda-b/) read it. Two blocks, in this order:
     1. AGENDA        the lines of the agenda
     2. EVENT TEXTS   the text of each event
   Rules: keep the quotation marks "like this" and the commas at line ends. */

/* =====================================================================
     1. AGENDA
     =====================================================================
     One [ "title", "date", "name" ] per line. The name is optional and must match an entry in EVENT TEXTS.
     Each { title, rows } is a separate table with its own heading, shown in the order written here.
     Add  tools: true  to a table to give it the search field and the year index (and the year rows).
     (A plain [ ... ] list of lines still works: it becomes a table with no heading and no tools.)
     Lines keep the order written here. A table taller than the height limit (see SETTINGS) scrolls.

     YEARS (tables with tools: true): write the full date, year first ("2026 . 11 . 14"). The rows of that table show only
     month and day ("11 . 14"); the year is read from the date and drives the year rows and the year index. Whenever the year changes from one line to the next,
     a small year row appears by itself (and stays pinned at the top while you scroll). You never type the year rows.
     Just keep the lines in order. A line whose date has no year (like "OUT") stays under the previous year.

     SEARCH (same tables): the search field looks at the title, the date and the event's details and text (accents and capitals ignored).
     ===================================================================== */
const AGENDA = [

  {   // TABLE 1: coming up. It sits on top, in the spotlight
    title: "",                      // no heading: the black rows already say "coming up". Write "Upcoming" here to bring the heading back
    rows: [
      ["Durvena Cabina, Orar, Herege",  "2027 . 01 . 23", "noiteprimordial"],
      ["Olan Monk: Songs for Nothing",  "2027 . 01 . 13", "olanmonk"],
      ["Cannibe, Drenagem, Ian Duclos",  "2026 . 11 . 27", "cannibe"],
    ]
  },

  {   // TABLE 2: past events. It owns the search field and the year index (tools: true)
    title: "",                      // no visible heading: the search line and the year rows already mark this table. Write "Past events" here to bring the heading back
    tools: true,
    rows: [
    ["Crepitáculo (Fest)",  "2026 . 10 . 31", "crepitaculo"],
    ["Prado, Banda Humilde, Folgosa Cadafaz",          "2026 . 10 . 30","prado"],
    ["Heroína, Calhau!, Banda Humilde, DJ Concrete ",                 "2026 . 10 . 09","heroina"],
    ["Prehistoric War Cult",          "2026 . 09 . 24"],
    ["Mécanosphére: Projecto de Mecanização dos Mortos",          "2026 . 09 . 10","mecanosphere"],
    ["Market Saturée, Mangualde, Mongolian Throat Fuck (Jurassic Dub Version), Drenagem",          "2026 . 07 . 11"],
    ["Vicente Mateus, Paula Sanchez, Marija Kerocevic, Gabriel Valtchev",          "2026 . 07 . 02","vicente"],
    ["Axel Larsen, Hochiwah, Janik Weu, Kira Krempova",          "2026 . 06 . 15","axel"],
    ["Trasgo, Petrozavodsk, Canários Mortos, Receptor",          "2026 . 06 . 10","trasgo"],
    ["Transformer (ES/PE), Megabasse (FR), Telomante (ES)",          "2026 . 05 . 14","transformer"],
    ["Sheik Anorak (SE), İpek Odabaşı (TR), Mijo Preto, Ramrife, T.AGO, Organergon, Eclipse Jugular",  "2026 . 04 . 22","sheik"],
    ["Fuck It (PT), Mother Earth (GT)",          "2026 . 02 . 17","gallaecian"],
    ["Counterculture in Guatemala: Mother Earth (Talk)",          "2026 . 02 . 17"],

    ["Trama Fest II",  "2025 . 12 . 07","trama"],
    ["Never Stop + Just Fish",  "2025 . 10 . 29","neverstop"],
    ["Bear Bones Lay Low",  "2025 . 10 . 23","bearbones"],
    ["Occupied Head, Neither-Neither",  "2025 . 09 . 15","occupied"],
    ["Loup Uberto, Ian Duclos",  "2025 . 07 . 11"],
    ["Termitário #3",  "2025 . 06 . 14","termitario"],
    ["Raúl Jardín, Nu-No, Maurício Moquillaza, Ian Duclos",  "2025 . 03 . 23"],
    ["TV Dinner, Mauricio Moquillaza",  "2025 . 03 . 18","tvdinner"],
    ["Kara Konchar, Neurodancer",  "2025 . 02 . 01"],
    ["Enterrados no Jardim",  "2025 . 02 . 01","enterrados"],

    ["Holocausto Canibal, Drenagem, Distrofia",  "2024 . 12 . 07","holocausto"],
    ["P/O Massacre, Vomit-Self",  "2024 . 11 . 11","massacre"],
    ["Nâr",  "2024 . 11 . 03","nar"],
    ["Mecanosphere, Insomnia, Butterfuck",  "2024 . 10 . 12","enfermo"],
    ["Dylon Baston, Ian Duclos",  "2024 . 10 . 11"],
    ["Trasgo, Kastrata, Ramrife, Eclipse Jugular",  "2024 . 10 . 06","enfermo"],
    ["Kenji Siratori, Rui Baião",  "2024 . 07 . 06","booklaunch"],
    ["Vomit-Self, Ian Duclos",  "2024 . 07 . 06","booklaunch"],
    ["The End of Leviatã (Fest)",  "2024 . 06 . 22","leviata"],
    ["Trasgo, Kastrata, Ramrife x Eclipse Jugular",  "2024 . 06 . 10"],
    ["Traumático Desmame, Distrofia, J. Aernus & B. Varvohza, Ramrife, Durvena Cabina",  "2024 . 05 . 25","distrofia"],
    ["SENSOR, Eclipse Jugular, Fuhrer Duhrer, Roncos",  "2024 . 03 . 23"],
    ["Cavernância, Insolência, Stinging Nettle, Trasgo",  "2024 . 02 . 24"],

    ["Kaelen Ghandi, Ian Duclos",  "2023 . 12 . 11"],
    ["Kevin Murray",  "2023 . 07 . 21"],
    ["Laura Cocks, Ian Duclos, António Feiteira",  "2023 . 04 . 08"],

    ["SENSOR",  "2022 . 07 . 10"],

    ]
  }

];

/* =====================================================================
     2. EVENT TEXTS
     =====================================================================
     One entry per event, named like in the AGENDA. All fields are optional:
       poster         image file, e.g. "assets/img/posters/2026-11-14.jpg"  (dotted placeholder until the file exists)
       alt            short description of the poster, for screen readers
       price          numbers only, shown as the Price line under the poster: "10"  (nothing if empty)
       promoter       who promoted the event, e.g. "Enfermo Distro, Hekatombe"  (nothing if empty)
       credits        poster credits, e.g. "Name, Name"  (nothing if empty)
       place          short line shown after the date in the Data line in the agenda row, e.g. "Lisboa, Galeria X" (also searchable)
       details        list of [ "label", "value" ] shown under the poster (venue, time, entry ...)
       text           a paragraph, or a list of paragraphs
       link, linkText address and the words shown for it
     ===================================================================== */
const TEXTS = {

  transformer: {
    promoter: "ARM, Hekatombe",
    poster: "assets/img/agenda/260514-transformer-megabasse-telomante.webp",
    alt: "Poster: Transformer, Megabasse, Telomante, 14 May"
  },

  axel: {
    credits: "Pedro Abrantes",
    promoter: "Pedro Abrantes",
    poster: "assets/img/agenda/260615-axel-larsen.webp",
    alt: "Poster: Axel Larsen, Hochiwah, Kira Krempova, 15 June"
  },

  vicente: {
    poster: "assets/img/agenda/260702-vicente-mateus.webp",
    alt: "Poster: Vicente Mateus, Paula Sanchez, Gabriel Valtchev, Marija Kerocevic, 2 July"
  },

  mecanosphere: {
    poster: "assets/img/agenda/260910-mecanosphere.webp",
    alt: "Poster: Mécanosphère, projecto de mecanização dos mortos"
  },

  prado: {
    promoter: "SNC",
    price: "8",
    poster: "assets/img/agenda/261030-prado.webp",
    alt: "Poster: Prado, Banda Humilde, Folgosa Cadafaz, 30 October"
  },

  bearbones: {
    promoter: "Pedro Abrantes",
    credits: "Pedro Abrantes",
    price: "5",
    poster: "assets/img/agenda/251023-bear-bones-lay-low.webp",
    alt: "Poster: Bear Bones Lay Low, 23 October"
  },

  neverstop: {
    poster: "assets/img/agenda/251029-never-stop-just-fish.webp",
    alt: "Poster: Animated poster: Never Stop, Just Fish"
  },

  olanmonk: {
    name: "Songs for Nothing",
    lineup: "Olan Monk"
  },

  noiteprimordial: {
    name: "Noite Primordial",
    promoter: "Umbra Bookings, Enfermo Distro, Hekatombe Records",
    price: "8",
    poster: "assets/img/agenda/270123-noite-primordial.webp",
    alt: "Poster: Noite Primordial, Durvena Cabina, Orar, Herege, 23 January 2027"
  },

  cannibe: {
    price: "8",
    poster: "assets/img/agenda/261127-cannibe.webp",
    alt: "Poster: Cannibe, Drenagem, Ian Duclos, 27 November"
  },

  heroina: {
    poster: "assets/img/agenda/261009-heroina.webp",
    alt: "Poster: Heroína, Calhau!, Banda Humilde, DJ Concrete, 9 October"
  },

  sheik: {
    promoter: "ARM, Hekatombe",
    poster: "assets/img/agenda/260422-sheik-anorak.webp",
    alt: "Poster: Sheik Anorak, İpek Odabaşı, Mijo Preto, 22 April"
  },

  enfermo: {
    promoter: "Enfermo Distro, Hekatombe",
    price: "6",
    poster: "assets/img/agenda/241006-enfermo-distro.webp",
    alt: "Poster: Enfermo Distro x Hekatombe, October 2024: Trasgo, Kastrata, Ramrife, Eclipse Jugular, Insomnia, Butterfuck"
  },

  trama: {
    poster: "assets/img/agenda/251207-trama-fest-2.webp",
    alt: "Animated poster: Trama Fest 2, Feira da Fanzine, Feira do Livro, ARM x Trama All Stars, 7 December"
  },

  crepitaculo: {
    name: "Crepitáculo",
    lineup: "Cavaleiro da Cruz, Druída, Durvena Cabina ++",   // the short version; the full line-up is on the Info side
    details: [["Line-Up", "Cavaleiro da Cruz, Druída, Durvena Cabina, Gambuzino, Gnoblin, Mafarrico DJ, Moira, Quimer, Rádio Sonoplasmática, Sarça Ardente, Sarcomancia, Trunaldwo777"]],
    price: "10",
    poster: "assets/img/agenda/261031-crepitaculo.webp",
    alt: "Poster: Crepitáculo, 31 October 2026"
  },

  trasgo: {
    promoter: "ARM, Hekatombe",
    poster: "assets/img/agenda/260610-arm5-hekatombe.webp",
    alt: "Poster: ARM5A x Hekatombe, 10 June 2026"
  },

  gallaecian: {
    promoter: "Gallaecian Cult, Enfermo Distro",
    poster: "assets/img/agenda/260217-gallaecian-cult.webp",
    alt: "Poster: Gallaecian Cult & Enfermo Distro, 17 February"
  },

  occupied: {
    credits: "Neide Ramos",
    promoter: "Pedro Abrantes",
    price: "5",
    poster: "assets/img/agenda/250915-occupied-head.webp",
    alt: "Poster: Occupied Head, Neither-Neither"
  },

  termitario: {
    name: "Termitário #3",
    lineup: "António Baião - Anarqueologia e Diagrama",
    promoter: "Trama",
    poster: "assets/img/agenda/250614-termitario-3.webp",
    alt: "Poster: Termitário #3, António Baião"
  },

  tvdinner: {
    poster: "assets/img/agenda/250318-tv-dinner.webp",
    alt: "Poster: TV Dinner, Maurizio Moquillaza"
  },

  enterrados: {
    promoter: "Hekatombe, ARM",
    poster: "assets/img/agenda/250201-enterrados-no-jardim.webp",
    alt: "Poster: Enterrados no Jardim, 1 February"
  },

  holocausto: {
    promoter: "Enfermo Distro",
    name: "Uns Brincam, Outros Fazem Barulho! Vol. III",
    price: "6",
    poster: "assets/img/agenda/241207-holocausto-canibal.webp",
    alt: "Poster: Holocausto Canibal, Drenagem, Distrofia"
  },

  massacre: {
    promoter: "Hekatombe, Enfermo Distro",
    poster: "assets/img/agenda/241111-vomit-self.webp",
    alt: "Poster: Vomit-Self, P/O Massacre, 11 November"
  },

  nar: {
    poster: "assets/img/agenda/241103-nar.webp",
    alt: "Poster: Nâr, 3 November"
  },

  booklaunch: {
    promoter: "Livraria Trama, Hekatombe, Barco Bêbado",
    price: "0",
    poster: "assets/img/agenda/240706-book-launch.webp",
    alt: "Poster: Book launch: Kenji Siratori, Rui Baião, Ian Duclos, Vomit Self"
  },

  leviata: {
    promoter: "Leviatã, Enfermo Distro",
    poster: "assets/img/agenda/240622-the-end-of-leviata.webp",
    alt: "Poster: The End of Leviatã, 22 June"
  },

  distrofia: {
    promoter: "Leviatã, Enfermo Distro",
    poster: "assets/img/agenda/240525-distrofia-traumatico-desmame.webp",
    alt: "Poster: Distrofia, Traumático Desmame, Ramrife, 25 May"
  }

};
