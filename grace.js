/* =====================================================================
   GRACE  ·  your Site of Grace: the one file you edit
   Rest here, change a line, save, refresh. Everything the site says, shows or links to lives in this file.
   *Words in stars* are highlighted in the highlight colour (grace gold by default, see THEME).
   ===================================================================== */

/* ---------- colours ---------- */
export const THEME = {
  highlight: '#d4a359',   /* the *starred* words. Try '#e0405f' for crimson */
  background: '#11100d',  /* page background */
  text: '#efe6d6',        /* main text colour */
};

/* ---------- motion: switch things on or off ---------- */
export const MOTION = {
  smoothScroll: true,     /* Lenis smooth scrolling */
  loader: true,           /* the opening transition with your name on it */
  loaderMs: 1300,         /* how long the name stays on screen before the panel lifts (milliseconds) */
  loaderOncePerSession: false, /* true = only show it the first time someone opens the site */
  parallax: true,         /* things drift slightly as you scroll */
  reveal: true,           /* things fade up as they come into view */
};

/* ---------- the little chips at the very top ----------
   Adelaide time, temperature, golden hour countdown, moon, a rotating NOW line (below) and SHOOTS (from CONTACT.onAir). */
export const STATUS = {
  show: true,
  zone: 'ADL',                    /* label in front of the clock */
  timezone: 'Australia/Adelaide', /* the clock follows this time zone */
  weather: true,                  /* adds the temperature and a golden hour countdown (uses the free open-meteo.com service) */
  latitude: -34.93, longitude: 138.6,
  now: ['Probably taking photos', 'Editing Japan 2025', 'At theatre rehearsals'],   /* the NOW chip rotates through these. SHOOTS comes from CONTACT.onAir */
};

/* ---------- site basics ---------- */
export const SITE = {
  name: "Jacob's Photos",
  title: "Jacob's Photos · Photography from Adelaide",   /* browser tab title */
  clients: 'https://itsbabpphotos.mypixieset.com',        /* client gallery link */
  email: 'itsbabp@outlook.com',
  instagram: 'https://instagram.com/itsbabpphotos',
  github: 'https://github.com/itsbabp',
};

/* menu links: [label, where]. '#work' scrolls to a section, a full web address opens that page */
export const NAV = [
  ['Projects', 'projects/'],
  ['Gallery', 'gallery/'],
  ['About', 'about/'],
  ['Contact', 'contact/'],
];


/* ---------- the quote under the hero ---------- */
export const MANIFESTO = {
  label: '(Manifesto)',
  quote: "Photography is how I slow things down. Stage lights, quiet ponds, streets I only pass through once: I'm just trying to keep the *good moments* from slipping away.",   /* placeholder: write your own */
};

/* ---------- projects ("worlds") ---------- */
export const WORK = {
  label: 'Selected work',
  unit: 'worlds',          /* the count on the right reads "02 worlds" */
  countLabel: 'frames',    /* each row says "7 frames" */
  projects: [
    {
      id: "japan-2025",
      title: "Japan 2025",
      desc: "A STEM trip to Japan with my school.",
      location: "Japan",
      year: "2025",
      cover: { src: "japan-07", alt: "A large white robot statue in front of a building" },   /* the picture that appears when you hover the project */
      photos: [
      { src:"japan-01", alt:"A person leaning on their hand in front of a floral display", exif:"f/4.8 · 1/40s · ISO 400 · 13.25mm", w:3000, h:1688 },
      { src:"japan-02", alt:"Reflective silver egg-shaped sculptures", exif:"f/4.1 · 1/160s · ISO 64 · 8.45mm", date:"May 2025", w:3000, h:1688 },
      { src:"japan-03", alt:"An inverted pyramid-shaped building under an overcast sky", exif:"f/4 · 1/280s · ISO 64 · 7.3mm", date:"May 2025", w:3000, h:1688 },
      { src:"japan-04", alt:"A red and white tower beside a tall glass building", exif:"f/5.7 · 1/500s · ISO 400 · 71.5mm", date:"May 2025", w:3000, h:1688 },
      { src:"japan-05", alt:"A red sculpture among trees", exif:"f/4.6 · 1/40s · ISO 64 · 12.2mm", date:"May 2025", w:3000, h:1688 },
      { src:"japan-06", alt:"A golden spire above trees", exif:"f/5.5 · 1/350s · ISO 400 · 57.7mm", date:"May 2025", w:3000, h:1688 },
      { src:"japan-07", alt:"A large white robot statue in front of a building", exif:"f/4.5 · 1/125s · ISO 64 · 11.35mm", date:"May 2025", w:3000, h:1688 },
      ],
    },
    {
      id: "ducks",
      title: "Ducks",
      desc: "Wildlife, shot at the pond.",
      location: "Pond",
      year: "2026",
      cover: { src: "ducks-06", alt: "Three ducks on rippled water" },   /* the picture that appears when you hover the project */
      photos: [
      { src:"ducks-01", alt:"A duck swimming on dark rippled water", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-02", alt:"Two ducks resting on a gravel shore beside blue water", exif:"f/5.6 · 1/200s · ISO 200 · 172mm", date:"Sep 2026", w:2000, h:3000 },
      { src:"ducks-03", alt:"A coot standing in shallow water", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:2497, h:1665 },
      { src:"ducks-04", alt:"Birds foraging on grass", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-05", alt:"A duck on calm blue water", exif:"f/5.6 · 1/200s · ISO 200 · 135mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-06", alt:"Three ducks on rippled water", exif:"f/5.6 · 1/200s · ISO 200 · 100mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-07", alt:"A duck close up on the water", exif:"f/5.6 · 1/200s · ISO 200 · 200mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-08", alt:"A duck swimming on dark water", exif:"f/5.6 · 1/200s · ISO 200 · 225mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-09", alt:"Ducks at a pond edge in golden light", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-10", alt:"Two birds on a kerb, in black and white", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-11", alt:"A white bird standing at the edge of a pond", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-12", alt:"A duck preening in the water", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-13", alt:"A duck on dark water", exif:"f/5.6 · 1/200s · ISO 200 · 200mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-14", alt:"A coot on bright blue water", exif:"f/5.6 · 1/200s · ISO 200 · 229mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-15", alt:"A duck at the water's edge with reflections", exif:"f/5.6 · 1/200s · ISO 200 · 109mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-16", alt:"White and brown ducks foraging on the ground", exif:"f/5.6 · 1/200s · ISO 200 · 178mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-17", alt:"Ducks feeding on the ground in warm light", exif:"f/5.6 · 1/200s · ISO 200 · 200mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-18", alt:"A park bench with ducks in front", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-19", alt:"A duck on rippled water with reflections", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
      { src:"ducks-20", alt:"A duck on dark water", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:2713, h:1809 },
      { src:"ducks-21", alt:"Ducks foraging along the grass, in a wide crop", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:559 },
      ],
    },
  ],
};

/* ---------- gallery ----------
   One line per photo, in the order you want them. src = file name in images/ without .webp (the small version is src + "-sm.webp").
   w/h are optional (the size of the big version; they stop the page jumping while photos load). */
export const GALLERY = {
  label: 'Gallery',
  unit: 'frames',          /* the count on the right reads "11 frames" */
  view: 'ring',            /* what people see first: 'ring', 'wall' or 'sheet' (contact sheet) */
  ringScreens: 4,          /* how much scrolling it takes to turn the ring all the way round (in screens) */
  drift: 3,                /* the ring's slow idle spin, in degrees per second. 0 = off */
  ratio: 0.8,              /* shape of each plate in the ring: width divided by height (0.8 = portrait 4:5) */
  perspective: 1700,       /* smaller = the ring looks deeper */
  photos: [
    { src:"ruler-of-my-heart", title:"Ruler Of My Heart", alt:"Two dancers in red, one dipping the other, against a black stage", exif:"f/5.6 · 1/200s · ISO 100", w:3000, h:2000 },
    { src:"cls-80-showcase-1", title:"CLS 80 Showcase I", alt:"A dancer in a red costume with arms raised against a black background", w:1914, h:3000 },
    { src:"cls-80-showcase-2", title:"CLS 80 Showcase II", alt:"Two dancers in red silhouetted against black", w:3000, h:2000 },
    { src:"hallelujah", title:"Hallelujah", alt:"A performer in a blue jacket lit in blue on a dark stage", w:3000, h:2000 },
    { src:"kite", title:"Kite", alt:"A performer in a blue vest with arms outstretched under magenta light", w:3000, h:2000 },
    { src:"metamorphosis", title:"Metamorphosis", alt:"Performers huddled together in dim stage light", w:3000, h:2158 },
    { src:"new-york-new-york-1", title:"New York, New York I", alt:"Two performers in black with bowler hats, in black and white", w:3000, h:3000 },
    { src:"new-york-new-york-2", title:"New York, New York II", alt:"A group of performers in black and white, some holding hats", exif:"f/4 · 1/500s · ISO 100", w:3000, h:2000 },
    { src:"new-york-new-york-3", title:"New York, New York III", alt:"A performer with a number pinned to her outfit raising one arm, in black and white", w:3000, h:2000 },
    { src:"duck-on-ripples", title:"Duck on Ripples", alt:"A duck swimming on rippled water", exif:"f/5.6 · 1/200s · ISO 200 · 250mm", date:"Sep 2026", w:3000, h:2000 },
    { src:"castle", title:"Castle", alt:"A Japanese castle with green-tiled roofs under a cloudy sky", exif:"f/1.85 · 1/2410s · ISO 50 · 6.81mm", date:"May 2025", w:2259, h:3000 },
  ],
};

/* ---------- about ---------- */
export const ABOUT = {
  label: 'About',
  title: "Hi, I'm *Jacob.*",
  portrait: { src: 'portrait', thumb: 'images/portrait.webp', alt: 'Jacob standing on a city street at night', w: 1200, h: 1600 },
  lede: 'I like taking photos for fun: theatre productions, landscapes, portraits and whatever else catches my eye around Adelaide.',
  words: ['Theatre', 'Travel', 'Wildlife', 'Portraits'],   /* the sliding strip of words */
  tiles: ['kite', 'castle', 'ducks-06'],                    /* small tilted photos floating around the title (names from images/) */
  shoot: [   /* "What I shoot": label, a short note, and the photo that appears */
    { label: 'Theatre', note: 'Stage lights and rehearsals', photo: 'cls-80-showcase-1' },
    { label: 'Travel', note: 'Trips and cities', photo: 'castle' },
    { label: 'Wildlife', note: 'Ducks, mostly', photo: 'ducks-06' },
    { label: 'Portraits', note: 'People, in good light', photo: 'portrait', thumb: 'images/portrait.webp' },
  ],
  gear: [['Camera', 'Canon 200D II'], ['Lens', 'EF-S 55-250mm f/4-5.6 IS STM']],
  based: 'Adelaide, South Australia',
};

/* ---------- contact ---------- */
export const CONTACT = {
  label: 'Contact',
  title: 'Say *hello.*',
  text: 'The best way to reach me is email.',
  onAir: false,   /* the status pill on this page and SHOOTS in the top strip. true = taking shoots, false = closed */
  onAirText: 'Taking bookings.',
  offAirText: 'Not taking shoots right now. Messages are still welcome.',
  footer: "Jacob's Photos · Adelaide",
};


/* ---------- home page: today's frame and the list of rooms ---------- */
export const HOME = {
  title: 'Jacob, photographer in Adelaide',   /* read by screen readers and search engines */
  scrollHint: 'Scroll',
  viewProject: 'View project',
  viewGallery: 'View gallery',
  clients: 'Clients',                          /* the button in the middle that opens SITE.clients */
  /* As you scroll, the photo on the left (from the gallery or from a project), the details in the middle and, on the right,
     the project it belongs to. photo = a file name in images/. title = shown in the middle. tag = the second chip.
     project = the id of a project in WORK (leave it out if the photo isn't in a project). */
  showcase: [
    { photo: 'ruler-of-my-heart', title: 'Ruler Of My Heart', tag: 'Theatre' },
    { photo: 'japan-07', title: 'Robot statue', tag: 'Travel', project: 'japan-2025' },
    { photo: 'kite', title: 'Kite', tag: 'Theatre' },
    { photo: 'ducks-06', title: 'Three ducks', tag: 'Wildlife', project: 'ducks' },
    { photo: 'hallelujah', title: 'Hallelujah', tag: 'Theatre' },
    { photo: 'japan-02', title: 'Mirrored sculptures', tag: 'Travel', project: 'japan-2025' },
    { photo: 'castle', title: 'Castle', tag: 'Travel' },
    { photo: 'new-york-new-york-2', title: 'New York, New York', tag: 'Theatre' },
  ],
};
