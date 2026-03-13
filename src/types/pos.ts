// === Product & Category ===
export interface Product {
  id: string;
  name: string;
  price: number; // prezzo IVA inclusa
  priceNet: number; // prezzo IVA esclusa
  vatRate: number; // aliquota IVA (es. 10, 22)
  category: string;
  department: string; // reparto
  barcode?: string;
  weight?: number; // peso in kg
  unit: 'pz' | 'kg' | 'hg';
  stock: number;
  supplierId?: string;
  image?: string;
  active: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string; // HSL class
  icon?: string;
}

// === Receipt & Line Items ===
export interface ReceiptItem {
  id: string;
  product: Product;
  quantity: number;
  weight?: number;
  unitPrice: number;
  discount: number; // percentuale sconto
  total: number;
  vatAmount: number;
}

export interface Receipt {
  id: string;
  number: number;
  items: ReceiptItem[];
  subtotal: number;
  totalVat: number;
  totalGross: number;
  totalNet: number;
  discount: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  change: number;
  dineIn: boolean; // mangiare qui / portare via
  tableNumber?: number;
  operatorId: string;
  operatorName: string;
  createdAt: Date;
  status: 'active' | 'completed' | 'voided' | 'suspended';
  fiscalNumber?: string;
  shopperBag?: number; // 0, 1, 2
}

export type PaymentMethod = 'cash' | 'card' | 'mixed';

// === Cash Register ===
export interface CashRegister {
  id: string;
  isOpen: boolean;
  openedAt?: Date;
  closedAt?: Date;
  openingBalance: number;
  currentBalance: number;
  totalCashIn: number;
  totalCardIn: number;
  totalChangeGiven: number;
  totalVoided: number;
  receiptCount: number;
  operatorName: string;
  password: string;
}

export interface DailySummary {
  date: string;
  totalRevenue: number;
  totalCash: number;
  totalCard: number;
  totalVat: number;
  totalNet: number;
  totalDiscount: number;
  totalChangeGiven: number;
  receiptCount: number;
  voidedCount: number;
  openingBalance: number;
  closingBalance: number;
  topProducts: { name: string; quantity: number; revenue: number }[];
}

// === Supplier ===
export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  products: { productId: string; supplierPrice: number; lastUpdated: Date }[];
}

// === Statistics ===
export interface SalesStats {
  period: string;
  revenue: number;
  transactions: number;
  avgTicket: number;
  topProducts: { name: string; quantity: number; revenue: number }[];
  revenueByCategory: { category: string; revenue: number }[];
  revenueByHour: { hour: number; revenue: number }[];
}

// === POS State ===
export interface POSState {
  currentReceipt: Receipt | null;
  register: CashRegister;
  isLocked: boolean;
  activeCategory: string;
  searchQuery: string;
}
