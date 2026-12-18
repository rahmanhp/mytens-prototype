export type Level = "l0" | "l1" | "l2" | "l3" | "l4";
export type Role = "po" | "am";
export type Source = "PRIME" | "CMS";
export type ProductType = "single" | "bundling" | "custom";
export type Lifecycle = "Planned" | "Active" | "Sunset" | "Retired";
export type ApprovalStatus = "Disetujui" | "Draft" | "Menunggu Review" | "Dikembalikan";

export type FieldKind =
  | "text"
  | "textarea"
  | "list"
  | "tags"
  | "select"
  | "toggle"
  | "number"
  | "docs"
  | "contacts"
  | "faq"
  | "readonly-list";

export interface FieldDef {
  key: string;
  label: string;
  source: Source;
  kind: FieldKind;
  group: string;
  required?: boolean;
  help?: string;
  options?: string[];
  placeholder?: string;
}

export interface Doc {
  name: string;
  type: string;
  size: string;
}
export interface Contact {
  name: string;
  role: string;
  phone: string;
  email: string;
}
export interface Faq {
  q: string;
  a: string;
}

export type FieldValue = string | number | boolean | string[] | Doc[] | Contact[] | Faq[] | null;
export type Values = Record<string, FieldValue>;

export interface PriceTier {
  label: string;
  monthly: number;
  install: number;
  hint?: string;
}
export interface PriceModel {
  unit: string;
  tiers: PriceTier[];
  addons: { label: string; monthly: number }[];
  note?: string;
  /** index tier yang diberi label "Paling banyak dipilih" */
  popular?: number;
}

/** Ringkasan untuk kartu produk (tampilan AM, sudut pandang pelanggan). Data dummy. */
export interface ProductCard {
  desc: string;
  fit: string;
  fitTags: string[];
  priceLabel: string;
  price: number | null;
  unit: string;
  initials: string;
  color: string;
  /** id logo mock per merek: public/brand/products/<brand>.svg */
  brand?: string;
}

export interface HistoryItem {
  at: string;
  by: string;
  action: string;
  note?: string;
}

export interface Entity {
  level: Level;
  id: string;
  name: string;
  values: Values;
  /** taxonomy links */
  parentIds: string[];
  childIds: string[];
  l1Id: string;
  pillar: string;
  color: string;
  status: ApprovalStatus;
  updatedAt: string;
  history: HistoryItem[];
  source: "PRIME" | "DCS";
  // L4 only
  type?: ProductType;
  lifecycle?: Lifecycle;
  price?: PriceModel | null;
  card?: ProductCard;
  opco?: string;
}
