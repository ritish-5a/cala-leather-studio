export const BAGS = [
  {
    name: "Siena Crescent",
    price: 480,
    img: "./images/bag-crescent.webp",
    sizes: ["Mini", "Sm", "Md", "Lg"],
    defaultSize: 2,
    craft: "Full-grain Italian calfskin · Handmade in Florence · 28 × 16 cm",
    shades: [
      ["Cognac", "#9c552b"],
      ["Caramel", "#c8864b"],
      ["Espresso", "#3b2319"],
      ["Ivory", "#efe4d2"],
    ],
  },
  {
    name: "Palma Raffia Tote",
    price: 395,
    img: "./images/bag-raffia.webp",
    sizes: ["Mini", "Sm", "Md", "Lg"],
    defaultSize: 2,
    craft: "Hand-woven natural raffia & chestnut bridle trim · 36 × 27 cm",
    shades: [
      ["Honey Raffia", "#cfa56d"],
      ["Toasted Tan", "#9f683c"],
      ["Cacao", "#4a2e20"],
      ["Moss Trim", "#636b4b"],
    ],
  },
  {
    name: "Alba Suede Bucket",
    price: 540,
    img: "./images/bag-bucket.webp",
    sizes: ["Mini", "Sm", "Md", "Lg"],
    defaultSize: 1,
    craft: "Supple Tuscan suede & brushed antique brass · 24 × 25 cm",
    shades: [
      ["Ochre Suede", "#b8793e"],
      ["Terracotta", "#a85239"],
      ["Travertine", "#d4bfa3"],
      ["Mocha", "#4f3427"],
    ],
  },
  {
    name: "Marais Top-Handle",
    price: 620,
    img: "./images/bag-box.webp",
    sizes: ["Mini", "Sm", "Md", "Lg"],
    defaultSize: 2,
    craft: "Polished French box calfskin & gold turn-lock · 26 × 20 cm",
    shades: [
      ["Merlot", "#5d2226"],
      ["Chestnut", "#7c4328"],
      ["Biscuit", "#cfb18e"],
      ["Cinder", "#2b2421"],
    ],
  },
  {
    name: "Verona Quilted Bag",
    price: 445,
    img: "./images/bag-pillow.webp",
    sizes: ["Mini", "Sm", "Md", "Lg"],
    defaultSize: 1,
    craft: "Softly quilted nappa lambskin & braided strap · 27 × 17 cm",
    shades: [
      ["Laurel Leaf", "#6e7350"],
      ["Apricot Clay", "#c9835b"],
      ["Almond Silk", "#eadcc7"],
      ["Umber", "#483328"],
    ],
  },
];

export const TABS = ["Handbags", "Totes", "Crossbody", "Small Goods", "New In"];

export const XS_DESKTOP = [0, 0.215, 0.345, 0.432, 0.49, 0.52];
export const XS_PHONE = [0, 0.36, 0.5, 0.56, 0.6, 0.62];

export const CARD_COUNT = BAGS.length * 2; // 10 cards for seamless loop
export const mod = (n, m) => ((n % m) + m) % m;
export const formatPrice = (n) => `$${n}`;
