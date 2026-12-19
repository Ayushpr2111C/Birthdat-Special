/* ==========================================================================
   EDIT ME — everything personal lives in this one file.
   Change the text, the photos, the password and the music here, save, refresh.
   No other file needs to be touched.
   ========================================================================== */

window.BIRTHDAY_CONFIG = {

  /* ---- Her ------------------------------------------------------------- */
  nickname: "Vinni!!💗",          // shown on the "Happy Birthday ___" screen
  age: "20",                   // the number on the curtains and the candles

  /* ---- The lock screen ------------------------------------------------- */
  password: "19",              // digits only. The number of dots follows its length.
  passwordHint: "",            // optional small hint under the keypad. Leave "" for none.

  /* ---- Music & sound --------------------------------------------------- */
  music: {
    src: "assets/audio/music.mp3",  // drop your MP3 here (or change the path)
    volume: 0.55,                   // 0 to 1
    startOnFirstTap: true           // starts after her first tap (never before). false = only the button
  },
  soundEffects: true,          // soft chimes, wax crack, curtain swish...

  /* ---- Photos ----------------------------------------------------------
     Put your pictures in assets/photos/ and list them below.
     Any photo that is missing shows a soft placeholder, so nothing breaks.
     Square-ish or portrait photos look best. JPG, PNG or WebP.
  ------------------------------------------------------------------------ */

  // The curve of little polaroids on the "Happy Birthday" screen (8 to 14 photos works well)
  heroPhotos: [
    "assets/photos/hero-01.jpg", "assets/photos/hero-02.jpg", "assets/photos/hero-03.jpg",
    "assets/photos/hero-04.jpg", "assets/photos/hero-05.jpg", "assets/photos/hero-06.jpg",
    "assets/photos/hero-07.jpg", "assets/photos/hero-08.jpg", "assets/photos/hero-09.jpg",
    "assets/photos/hero-10.jpg", "assets/photos/hero-11.jpg", "assets/photos/hero-12.jpg"
  ],

  // The scrapbook. Add or remove entries freely. They alternate left and right.
  memories: [
    {
      photo: "assets/photos/memory-01.jpg",
      heading: "Where it all began",
      caption: "add a date or place",
      text: "I still remember how ordinary that day looked from the outside, and how it quietly turned into one of my favourites. Some people walk in and the whole room changes. You did that."
    },
    {
      photo: "assets/photos/memory-02.jpg",
      heading: "Little moments, big feelings",
      caption: "add a date or place",
      text: "It's never the grand plans I think about most. It's the small stuff: the inside jokes, the long talks, the comfortable silences. Those are the things I'd keep in a box forever."
    },
    {
      photo: "assets/photos/memory-03.jpg",
      heading: "Our little adventures",
      caption: "add a date or place",
      text: "Wherever we ended up, it felt better because you were there. I hope there are a thousand more of these ahead, and I plan to be at every one of them."
    },
    {
      photo: "assets/photos/memory-04.jpg",
      heading: "That smile",
      caption: "add a date or place",
      text: "There is a particular smile you do when you're trying not to laugh, and it gets me every single time. Please never stop doing it."
    },
    {
      photo: "assets/photos/memory-05.jpg",
      heading: "Today, and everything after",
      caption: "add a date or place",
      text: "Another year of you. I hope today feels as warm as you make everything feel, and I hope you know how loved you are. Truly."
    }
  ],

  /* ---- Words ----------------------------------------------------------- */
  texts: {
    sealCaption:      "A little something, just for you.",
    blossomPrompt:    "Touch the blossom",
    lockTitle:        "For you, my love",
    lockSubtitle:     "two little numbers open your surprise",
    lockError:        "Not quite, my love. Try once more.",
    candleTitle:      "HAPPY BIRTHDAY!",
    candleSubtitle:   "Here's to you, and to every beautiful thing this year is about to bring.",
    candleButton:     "Continue",
    introMessage:     "Wishing you a day full of warm hugs, loud laughter and every little thing that makes you smile. Today is all about you, and I made this just to say it properly.",
    introButton:      "Open your card",
    cardHint:         "Click me!",
    scrapbookTitle:   "Memories, kept for you",
    scrapbookSubtitle:"scroll slowly. each page is a little piece of us.",
    finalMessage:     "Keep shining, birthday girl. ♡",
    closingWish:      "May this year be gentle with your heart and generous with your dreams. May you always feel as loved as you make everyone around you feel. Happy Birthday.",
    signature:        "With all my love",
    from:             "",                 // your name, shown under the signature. "" to hide
    replayButton:     "Read it all again"
  },

  /* ---- Look ------------------------------------------------------------ */
  scrapbookTheme: "blue"       // "blue" or "pink" gingham for the scrapbook page
};
