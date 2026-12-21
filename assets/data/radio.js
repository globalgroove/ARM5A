/* RADIO: the playlist the radio broadcasts. This is the only place to edit.

   The radio is live: everybody who listens hears the same thing at the same time. The playlist is played in order, over and over,
   and the position is worked out from the clock, counting from "epoch". So every track needs its length in seconds ("duration").
   Without lengths the radio still plays the list in order, but each listener starts at the first track.

     title    : the name shown in the player
     by       : who made it (optional)
     src      : the audio file, a full web address or a file in this repository (relative to the site root), e.g. "assets/audio/radio/01.mp3"
     duration : the length in seconds, e.g. 1805  (30 min 5 s)

   To change the order or add tracks, just edit the list. To restart the loop at a known moment, change "epoch".
   An empty list = the radio is off air. */
var RADIO = {
  name: "ARM5A Radio",
  epoch: "2026-01-01T00:00:00Z",
  tracks: [
    /* { title: "", by: "", src: "assets/audio/radio/01.mp3", duration: 0 }, */
  ]
};
