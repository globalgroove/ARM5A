/* ARCHIVE: the recordings. This is the only place to edit to add or change a recording (the Archive page and the player both read it).

   To add a recording: copy one { ... } block in RECORDINGS, paste it at the end, change the values.
       code     : the archive number, e.g. "ARC-001" (optional)
       date     : the date of the event, year first: "2025 . 03 . 18". The list sorts itself, newest first
       tile     : the title under the poster in the covers view (optional; if empty, the title is used), e.g. "Danzas Obsidiana: Parasite Jazz After Party"
       title    : who played ("Live"), as in the agenda: "TV DINNER, MAURICIO MOQUILLAZA"
       src      : the audio file, a full web address, e.g. "https://archive.org/download/arm5a-2025-03-18/tv-dinner.opus"
                  (or a file in this repository, relative to the site root, e.g. "assets/audio/250318.mp3"). "" = not online yet
       srcAlt   : the same recording as MP3, for older browsers (optional)
       poster   : the poster of the event, relative to the site root, e.g. "assets/img/agenda/250318-tv-dinner.webp". "" = empty tile
       length   : the length, e.g. "1:02:10" (optional; it is read from the file by itself when the recording is opened or played)
       recorded : who recorded it / how (optional): "Recorded by ARM5A, stereo pair"
       note     : a short text (optional). Simple HTML works, e.g. <em>italic</em>
       acts     : the acts with the time they start, so that a click jumps there (optional)
                  [ { t: "0:00", name: "TV Dinner" }, { t: "31:20", name: "Mauricio Moquillaza" } ]
     Rules: keep the quotation marks "like this" and the commas at line ends.
     Files of about an hour: Opus at 64 kbps is about 30 MB. Host them where they are free to stream (archive.org, a storage bucket).
*/
var RECORDINGS = [
  /* { code: "ARC-001", date: "2025 . 03 . 18", title: "", src: "", srcAlt: "", poster: "", length: "", recorded: "", note: "", acts: [] }, */
  { code: "ARC-004", date: "2026 . 06 . 15", tile: "Danzas Obsidiana: Parasite Jazz After Party", title: "Axel Larsen, Hochiwah, Kira Krempova, Janik Weu", src: "", srcAlt: "", poster: "assets/img/agenda/260615-axel-larsen.webp", length: "", recorded: "", note: "Danzas Obsidiana: Parasite Jazz After Party.", acts: [] },
  { code: "ARC-003", date: "2025 . 03 . 23", tile: "Raúl Jardín", title: "Raúl Jardín", src: "", srcAlt: "", poster: "", length: "", recorded: "", note: "", acts: [] },
  { code: "ARC-002", date: "2023 . 04 . 08", tile: "Laura Cocks ++", title: "António Feiteira, Ian Duclos, Laura Cocks", src: "", srcAlt: "", poster: "", length: "", recorded: "", note: "", acts: [] },
  { code: "ARC-001", date: "2022 . 07 . 10", tile: "SENSOR", title: "SENSOR", src: "", srcAlt: "", poster: "", length: "", recorded: "", note: "", acts: [] }
];
