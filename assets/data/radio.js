/* RADIO: the playlist the radio broadcasts. This is the only place to edit.

   The radio is live: everybody who listens hears the same thing at the same time. The playlist is played in order, over and over,
   and the position is worked out from the clock, counting from "epoch". So every track needs its length in seconds ("duration").
   Without lengths the radio still plays the list in order, but each listener starts at the first track.

     title    : the name shown in the player
     by       : who made it (optional)
     src      : the audio file, a full web address or a file in this repository (relative to the site root), e.g. "assets/audio/radio/01.mp3"
     duration : the length in seconds, e.g. 1805  (30 min 5 s)

   To change the order or add tracks, just edit the list. To restart the loop at a known moment, change "epoch".
   The track list is secret: listeners never see the titles, only "On air".
   SHOWS: scheduled programmes, listed in the player and named while they are on air.
     start   : when it starts, with the time zone, e.g. "2026-12-24T21:00:00+00:00"  (Lisbon winter time = +00:00, summer = +01:00)
     minutes : how long it lasts (default 60)
     title, by : the name and who presents it
   An empty playlist = the radio is off air. */
var RADIO = {
  name: "ARM5A Radio",
  epoch: "2026-01-01T00:00:00Z",
  shows: [
    /* { start: "2026-12-24T21:00:00+00:00", minutes: 60, title: "", by: "" }, */
  ],
  tracks: [
    /* { title: "", by: "", src: "assets/audio/radio/01.mp3", duration: 0 }, */
  ]
};
