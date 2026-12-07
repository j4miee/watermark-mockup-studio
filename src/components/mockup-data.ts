export type Scene = {
  id: string;
  title: string;
  tag: string;
  price: string;
  src: string;
  x: number;
  y: number;
  w: number;
  description: string;
  dimensions: string;
  includes: string;
};

// x, y = centre of the printable area in %, w = logo width in % of the image.
export const scenes: Scene[] = [
  {
    id: "can", title: "Aluminium Can", tag: "Packaging", price: "Free",
    src: "/media/scenes/can.jpg", x: 41, y: 57, w: 14,
    description: "A clean, studio-lit aluminium can for beverage identities and packaging concepts.",
    dimensions: "6000 × 6000 px", includes: "Layered PSD · smart object artwork area",
  },
  {
    id: "cards", title: "Business Cards", tag: "Stationery", price: "£18",
    src: "/media/scenes/cards.jpg", x: 50, y: 50, w: 22,
    description: "Tactile business cards with a considered, editorial tabletop composition.",
    dimensions: "6000 × 6000 px", includes: "Layered PSD · smart object artwork area",
  },
  {
    id: "tote", title: "Canvas Tote", tag: "Apparel", price: "£22",
    src: "/media/scenes/tote.jpg", x: 50, y: 55, w: 22,
    description: "A natural canvas tote scene for retail, lifestyle and fashion branding.",
    dimensions: "6000 × 6000 px", includes: "Layered PSD · smart object artwork area",
  },
  {
    id: "tee", title: "Folded Tee", tag: "Apparel", price: "Free",
    src: "/media/scenes/tee.jpg", x: 50, y: 45, w: 20,
    description: "A folded garment mockup for apparel graphics and independent labels.",
    dimensions: "6000 × 6000 px", includes: "Layered PSD · smart object artwork area",
  },
  {
    id: "poster", title: "Taped Poster", tag: "Print", price: "£16",
    src: "/media/scenes/poster.jpg", x: 50, y: 48, w: 30,
    description: "An understated print scene for posters, campaigns and typographic work.",
    dimensions: "6000 × 6000 px", includes: "Layered PSD · smart object artwork area",
  },
  {
    id: "cup", title: "Coffee Cup", tag: "Packaging", price: "£14",
    src: "/media/scenes/cup.jpg", x: 50, y: 55, w: 16,
    description: "A takeaway cup mockup suited to coffee shops, cafes and hospitality brands.",
    dimensions: "6000 × 6000 px", includes: "Layered PSD · smart object artwork area",
  },
];
