export type SampleRequestStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Shipped"
  | "Completed";

export interface SampleRequest {
  id: string;
  customerName: string;
  email: string;
  product: string;
  variant: string;
  sampleQuantity: number;
  requestDate: string;
  status: SampleRequestStatus;
  customerMessage: string;
}

export interface DashboardKpi {
  label: string;
  value: number;
  tone: "neutral" | "warning" | "success" | "critical";
}

export const DASHBOARD_KPIS: DashboardKpi[] = [
  { label: "Total Requests", value: 128, tone: "neutral" },
  { label: "Pending Requests", value: 32, tone: "warning" },
  { label: "Approved Requests", value: 74, tone: "success" },
  { label: "Rejected Requests", value: 22, tone: "critical" },
];

export const INITIAL_SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: "SR-1048",
    customerName: "Elena Rostova",
    email: "elena.rostova@nordicstudio.co",
    product: "Organic Linen Throw Blanket",
    variant: "Oatmeal / 130x180cm",
    sampleQuantity: 2,
    requestDate: "Dec 29, 2026",
    status: "Pending",
    customerMessage:
      "We are sourcing throws for a 40-room boutique hotel project and would love to check the weave weight and color in natural light.",
  },
  {
    id: "SR-1047",
    customerName: "Marcus Vance",
    email: "mvance@vanceinteriors.com",
    product: "Matte Ceramic Pour-Over Set",
    variant: "Charcoal Matte",
    sampleQuantity: 1,
    requestDate: "Dec 28, 2026",
    status: "Approved",
    customerMessage:
      "Evaluating glaze durability for our upcoming client gift boxes.",
  },
  {
    id: "SR-1046",
    customerName: "Priya Nair",
    email: "priya@aurabotanicals.in",
    product: "Cold-Pressed Rosehip Serum (15ml)",
    variant: "Amber Glass Dropper",
    sampleQuantity: 3,
    requestDate: "Dec 28, 2026",
    status: "Approved",
    customerMessage:
      "Testing absorption and scent profile before placing a wholesale order.",
  },
  {
    id: "SR-1045",
    customerName: "Liam O'Connor",
    email: "liam@oakandsteel.ie",
    product: "Brushed Brass Cabinet Pull",
    variant: "Satin Brass / 160mm",
    sampleQuantity: 4,
    requestDate: "Dec 27, 2026",
    status: "Rejected",
    customerMessage:
      "Need 4 pulls to test on walnut and white oak kitchen fronts.",
  },
  {
    id: "SR-1044",
    customerName: "Sofia Alvarez",
    email: "sofia.alvarez@casaverde.mx",
    product: "Merino Wool Swatch Pack",
    variant: "Earth Tones (6-Pack)",
    sampleQuantity: 1,
    requestDate: "Dec 26, 2026",
    status: "Pending",
    customerMessage:
      "Comparing earth tone shades for our autumn upholstery collection.",
  },
  {
    id: "SR-1043",
    customerName: "Daniel Kim",
    email: "dkim@harborroasters.com",
    product: "Single-Origin Espresso Sample Bag",
    variant: "Whole Bean / 250g",
    sampleQuantity: 2,
    requestDate: "Dec 25, 2026",
    status: "Shipped",
    customerMessage:
      "Running a cupping session with our baristas next Tuesday.",
  },
  {
    id: "SR-1042",
    customerName: "Hannah Abbott",
    email: "hannah@willowhome.co.uk",
    product: "Hand-Woven Jute Rug Swatch",
    variant: "Natural / 30x30cm",
    sampleQuantity: 2,
    requestDate: "Dec 24, 2026",
    status: "Completed",
    customerMessage:
      "Client wants to feel the backing texture before ordering 8x10.",
  },
  {
    id: "SR-1041",
    customerName: "Noah Takahashi",
    email: "noah@kansoarch.jp",
    product: "Fluted Oak Wall Panel",
    variant: "Smoked Oak / 20cm",
    sampleQuantity: 1,
    requestDate: "Dec 23, 2026",
    status: "Pending",
    customerMessage:
      "Checking acoustic felt backing thickness for a studio build.",
  },
  {
    id: "SR-1040",
    customerName: "Claire Dubois",
    email: "claire@maisonlumiere.fr",
    product: "Beeswax Pillar Candle",
    variant: "Unscented Ivory",
    sampleQuantity: 2,
    requestDate: "Dec 22, 2026",
    status: "Approved",
    customerMessage:
      "Testing burn time and drip resistance for restaurant table settings.",
  },
  {
    id: "SR-1039",
    customerName: "Arjun Mehta",
    email: "arjun@craftsupply.co",
    product: "Vegetable-Tanned Leather Swatch",
    variant: "Cognac / 2.0mm",
    sampleQuantity: 3,
    requestDate: "Dec 21, 2026",
    status: "Rejected",
    customerMessage:
      "Checking grain consistency for small leather goods.",
  },
  {
    id: "SR-1038",
    customerName: "Maya Lin",
    email: "maya@atelierlin.com",
    product: "Recycled Glass Tumbler",
    variant: "Seafoam Green",
    sampleQuantity: 2,
    requestDate: "Dec 20, 2026",
    status: "Shipped",
    customerMessage:
      "Reviewing glass tint and rim finish for hospitality client.",
  },
  {
    id: "SR-1037",
    customerName: "Lucas Berg",
    email: "lucas@fjordliving.se",
    product: "Stoneware Dinner Plate",
    variant: "Speckled Sand / 27cm",
    sampleQuantity: 1,
    requestDate: "Dec 19, 2026",
    status: "Completed",
    customerMessage:
      "Testing dishwasher durability and stacking height.",
  },
];

export const RECENT_SAMPLE_REQUESTS: SampleRequest[] =
  INITIAL_SAMPLE_REQUESTS.slice(0, 6);

export const SIDEBAR_ITEMS = [
  { id: "dashboard", label: "Dashboard", href: "/app" },
  { id: "sample-requests", label: "Sample Requests", href: "/app/requests" },
  { id: "products", label: "Products", href: "/app/products" },
  { id: "customization", label: "Customization", href: "/app/customization" },
  { id: "pricing", label: "Pricing", href: "/app/pricing" },
  { id: "settings", label: "Settings", href: "/app/settings" },
] as const;
