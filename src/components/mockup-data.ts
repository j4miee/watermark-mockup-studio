export type Scene = { id: string; title: string; tag: string; price: string; src: string; x: number; y: number; w: number };
// x, y = centre of the printable area in %, w = logo width in % of the image.
export const scenes: Scene[] = [
  { id: "can", title: "Aluminium Can", tag: "Packaging", price: "Free", src: "/scenes/can.jpg", x: 41, y: 57, w: 14 },
  { id: "cards", title: "Business Cards", tag: "Stationery", price: "€18", src: "/scenes/cards.jpg", x: 50, y: 50, w: 22 },
  { id: "tote", title: "Canvas Tote", tag: "Apparel", price: "€22", src: "/scenes/tote.jpg", x: 50, y: 55, w: 22 },
  { id: "tee", title: "Folded Tee", tag: "Apparel", price: "Free", src: "/scenes/tee.jpg", x: 50, y: 45, w: 20 },
  { id: "poster", title: "Taped Poster", tag: "Print", price: "€16", src: "/scenes/poster.jpg", x: 50, y: 48, w: 30 },
  { id: "cup", title: "Coffee Cup", tag: "Packaging", price: "€14", src: "/scenes/cup.jpg", x: 50, y: 55, w: 16 },
];
