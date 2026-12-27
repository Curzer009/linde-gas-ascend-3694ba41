import lpgRefillImg from "@/assets/product-lpg-refill.png";
import solarConvertorImg from "@/assets/product-solar-convertor.jpg";
import oxygenTankImg from "@/assets/product-oxygen-tank.jpg";
import npkCompoundsImg from "@/assets/product-npk-compounds.jpg";
import extractedCompostImg from "@/assets/product-extracted-compost.jpg";

export interface CatalogProduct {
  id: string;
  name: string;
  unit: string;
  /** Consumer price in cedis; always equals producerShare + handling + platformFee. */
  price: number;
  /** Paid to the producer before an order is dispatched. */
  producerShare: number;
  /** Packaging, transport and storage. */
  handling: number;
  /** AgriLink service fee. */
  platformFee: number;
  summary: string;
  specs: string[];
  delivery: string;
  image: string;
  /** Studio product shots use "contain" so the whole item stays in frame. */
  fit?: "cover" | "contain";
}

/** Ordered from the ₵120 entry price upwards. */
export const catalog: CatalogProduct[] = [
  {
    id: "organic-compost",
    name: "Organic Compost",
    unit: "50 kg bag",
    price: 120,
    producerShare: 96,
    handling: 14,
    platformFee: 10,
    summary: "Matured compost from crop residues and livestock manure for building soil fertility.",
    specs: [
      "Fully matured, crumbly, low weed-seed compost",
      "For vegetable beds, nurseries, maize and tree crops",
      "Sealed 50 kg bag",
      "Apply 2–4 bags per acre and work into the topsoil",
    ],
    delivery: "Accra 1–2 working days · other regions 2–5 working days",
    image: extractedCompostImg,
  },
  {
    id: "lpg-refill",
    name: "LPG Farm Gas Refill",
    unit: "12.5 kg cylinder refill",
    price: 180,
    producerShare: 148,
    handling: 22,
    platformFee: 10,
    summary: "Cooking and brooding gas, refilled at a certified filling plant.",
    specs: [
      "12.5 kg refill with tamper seal and weight slip",
      "Swap a standard 12.5 kg cylinder on delivery",
      "For poultry brooding, hatcheries and farm kitchens",
      "Keep upright and away from heat sources",
    ],
    delivery: "Accra 1–2 working days · other regions 2–5 working days",
    image: lpgRefillImg,
    fit: "contain",
  },
  {
    id: "npk-15-15-15",
    name: "NPK 15-15-15 Fertilizer",
    unit: "50 kg bag",
    price: 260,
    producerShare: 215,
    handling: 30,
    platformFee: 15,
    summary: "Granular compound fertilizer for maize, rice, vegetables and tree crops.",
    specs: [
      "15% nitrogen · 15% phosphorus · 15% potassium",
      "Free-flowing granules for basal and top dressing",
      "Sealed 50 kg bag with batch and weight label",
      "Store cool and dry, off the floor",
    ],
    delivery: "Accra 1–2 working days · other regions 2–5 working days",
    image: npkCompoundsImg,
  },
  {
    id: "oxygen-refill",
    name: "Oxygen Cylinder Refill",
    unit: "40 L cylinder refill",
    price: 340,
    producerShare: 286,
    handling: 36,
    platformFee: 18,
    summary: "Compressed oxygen refill for fish transport, hatcheries and livestock care.",
    specs: [
      "40 L high-pressure refill, pressure-tested and sealed",
      "Cylinder and regulator are not included",
      "For aquaculture transport, hatcheries and veterinary use",
      "Not for medical use",
    ],
    delivery: "Accra 1–2 working days · other regions 2–5 working days",
    image: oxygenTankImg,
    fit: "contain",
  },
  {
    id: "solar-pump-kit",
    name: "Solar Pump Converter Kit",
    unit: "1.5 kW kit",
    price: 1150,
    producerShare: 1000,
    handling: 100,
    platformFee: 50,
    summary: "Solar controller and converter kit for borehole and surface irrigation pumps.",
    specs: [
      "1.5 kW controller with built-in DC–AC converter",
      "Runs 0.5–1.5 HP solar submersible or surface pumps",
      "Mains and generator changeover included",
      "1-year manufacturer warranty",
    ],
    delivery: "Accra 2–3 working days · other regions 3–7 working days",
    image: solarConvertorImg,
  },
];

export const cedis = (value: number) => `₵${value.toLocaleString("en-US")}`;

export const producerSharePercent = (product: CatalogProduct) =>
  Math.round((product.producerShare / product.price) * 100);

export const entryPrice = Math.min(...catalog.map((product) => product.price));
