import { Product, Category, Supplier, Receipt, CashRegister, DailySummary } from '@/types/pos';
import { v4 } from '@/lib/utils';

export const categories: Category[] = [
  { id: 'pane', name: 'Pane', color: 'bg-amber-700' },
  { id: 'dolci', name: 'Dolci', color: 'bg-pink-700' },
  { id: 'pizza', name: 'Pizza', color: 'bg-red-700' },
  { id: 'focaccia', name: 'Focaccia', color: 'bg-orange-700' },
  { id: 'bevande', name: 'Bevande', color: 'bg-blue-700' },
  { id: 'panini', name: 'Panini', color: 'bg-green-700' },
  { id: 'pasticceria', name: 'Pasticceria', color: 'bg-purple-700' },
  { id: 'snack', name: 'Snack', color: 'bg-yellow-700' },
];

function calcNet(gross: number, vatRate: number): number {
  return +(gross / (1 + vatRate / 100)).toFixed(2);
}

export const products: Product[] = [
  // Pane
  { id: '1', name: 'Pane Comune', price: 2.50, priceNet: calcNet(2.50, 4), vatRate: 4, category: 'pane', department: 'Panetteria', unit: 'pz', stock: 50, active: true },
  { id: '2', name: 'Pane Integrale', price: 3.00, priceNet: calcNet(3.00, 4), vatRate: 4, category: 'pane', department: 'Panetteria', unit: 'pz', stock: 30, active: true },
  { id: '3', name: 'Ciabatta', price: 1.80, priceNet: calcNet(1.80, 4), vatRate: 4, category: 'pane', department: 'Panetteria', unit: 'pz', stock: 40, active: true },
  { id: '4', name: 'Filone', price: 2.00, priceNet: calcNet(2.00, 4), vatRate: 4, category: 'pane', department: 'Panetteria', unit: 'kg', stock: 20, active: true },
  // Dolci
  { id: '5', name: 'Cornetto', price: 1.30, priceNet: calcNet(1.30, 10), vatRate: 10, category: 'dolci', department: 'Pasticceria', unit: 'pz', stock: 60, active: true },
  { id: '6', name: 'Crostatina', price: 2.00, priceNet: calcNet(2.00, 10), vatRate: 10, category: 'dolci', department: 'Pasticceria', unit: 'pz', stock: 25, active: true },
  { id: '7', name: 'Cannolo', price: 2.50, priceNet: calcNet(2.50, 10), vatRate: 10, category: 'dolci', department: 'Pasticceria', unit: 'pz', stock: 20, active: true },
  { id: '8', name: 'Muffin', price: 1.80, priceNet: calcNet(1.80, 10), vatRate: 10, category: 'dolci', department: 'Pasticceria', unit: 'pz', stock: 35, active: true },
  // Pizza
  { id: '9', name: 'Pizza Margherita', price: 2.00, priceNet: calcNet(2.00, 10), vatRate: 10, category: 'pizza', department: 'Pizzeria', unit: 'pz', stock: 30, active: true },
  { id: '10', name: 'Pizza Rossa', price: 1.50, priceNet: calcNet(1.50, 10), vatRate: 10, category: 'pizza', department: 'Pizzeria', unit: 'pz', stock: 25, active: true },
  { id: '11', name: 'Trancio Capricciosa', price: 2.50, priceNet: calcNet(2.50, 10), vatRate: 10, category: 'pizza', department: 'Pizzeria', unit: 'pz', stock: 20, active: true },
  // Focaccia
  { id: '12', name: 'Focaccia Classica', price: 2.00, priceNet: calcNet(2.00, 10), vatRate: 10, category: 'focaccia', department: 'Panetteria', unit: 'pz', stock: 25, active: true },
  { id: '13', name: 'Focaccia Farcita', price: 3.50, priceNet: calcNet(3.50, 10), vatRate: 10, category: 'focaccia', department: 'Panetteria', unit: 'pz', stock: 15, active: true },
  // Bevande
  { id: '14', name: 'Acqua 0.5L', price: 1.00, priceNet: calcNet(1.00, 22), vatRate: 22, category: 'bevande', department: 'Bar', unit: 'pz', stock: 100, active: true },
  { id: '15', name: 'Coca Cola', price: 2.00, priceNet: calcNet(2.00, 22), vatRate: 22, category: 'bevande', department: 'Bar', unit: 'pz', stock: 50, active: true },
  { id: '16', name: 'Succo di Frutta', price: 1.50, priceNet: calcNet(1.50, 22), vatRate: 22, category: 'bevande', department: 'Bar', unit: 'pz', stock: 40, active: true },
  // Panini
  { id: '17', name: 'Panino Prosciutto', price: 3.50, priceNet: calcNet(3.50, 10), vatRate: 10, category: 'panini', department: 'Panetteria', unit: 'pz', stock: 20, active: true },
  { id: '18', name: 'Panino Mozzarella', price: 3.00, priceNet: calcNet(3.00, 10), vatRate: 10, category: 'panini', department: 'Panetteria', unit: 'pz', stock: 20, active: true },
];

export const suppliers: Supplier[] = [
  {
    id: 's1',
    name: 'Molino Rossi',
    contact: 'Mario Rossi',
    phone: '+39 039 123456',
    email: 'info@molinorossi.it',
    products: [
      { productId: '1', supplierPrice: 1.20, lastUpdated: new Date() },
      { productId: '2', supplierPrice: 1.50, lastUpdated: new Date() },
    ],
  },
  {
    id: 's2',
    name: 'Distribuzione Bevande SRL',
    contact: 'Luigi Verdi',
    phone: '+39 039 654321',
    email: 'ordini@bevande-srl.it',
    products: [
      { productId: '14', supplierPrice: 0.30, lastUpdated: new Date() },
      { productId: '15', supplierPrice: 0.80, lastUpdated: new Date() },
    ],
  },
];

export const defaultRegister: CashRegister = {
  id: 'reg-1',
  isOpen: false,
  openingBalance: 0,
  currentBalance: 0,
  totalCashIn: 0,
  totalCardIn: 0,
  totalChangeGiven: 0,
  totalVoided: 0,
  receiptCount: 0,
  operatorName: '',
  password: '1234',
};

// Mock past receipts for statistics
export function generateMockReceipts(): Receipt[] {
  const receipts: Receipt[] = [];
  const now = new Date();
  for (let d = 0; d < 30; d++) {
    const date = new Date(now);
    date.setDate(date.getDate() - d);
    const count = Math.floor(Math.random() * 15) + 5;
    for (let i = 0; i < count; i++) {
      const items = [];
      const itemCount = Math.floor(Math.random() * 5) + 1;
      let subtotal = 0;
      let totalVat = 0;
      for (let j = 0; j < itemCount; j++) {
        const p = products[Math.floor(Math.random() * products.length)];
        const qty = Math.floor(Math.random() * 3) + 1;
        const total = p.price * qty;
        const vatAmt = +(total - total / (1 + p.vatRate / 100)).toFixed(2);
        subtotal += total;
        totalVat += vatAmt;
        items.push({
          id: `ri-${d}-${i}-${j}`,
          product: p,
          quantity: qty,
          unitPrice: p.price,
          discount: 0,
          total,
          vatAmount: vatAmt,
        });
      }
      const pm: ('cash' | 'card')[] = ['cash', 'card'];
      const method = pm[Math.floor(Math.random() * 2)];
      receipts.push({
        id: `r-${d}-${i}`,
        number: d * 100 + i + 1,
        items,
        subtotal: +subtotal.toFixed(2),
        totalVat: +totalVat.toFixed(2),
        totalGross: +subtotal.toFixed(2),
        totalNet: +(subtotal - totalVat).toFixed(2),
        discount: 0,
        paymentMethod: method,
        amountPaid: method === 'card' ? +subtotal.toFixed(2) : +(Math.ceil(subtotal / 5) * 5).toFixed(2),
        change: method === 'card' ? 0 : +(Math.ceil(subtotal / 5) * 5 - subtotal).toFixed(2),
        dineIn: Math.random() > 0.5,
        operatorId: 'op-1',
        operatorName: 'Operatore 1',
        createdAt: date,
        status: 'completed',
      });
    }
  }
  return receipts;
}

export const bakeryInfo = {
  name: 'Bakery ECFoP Vimercate Velasca',
  address: 'Via Velasca, Vimercate (MB)',
  phone: '+39 039 000000',
  vatNumber: 'IT00000000000',
  hours: {
    mon: '07:00 - 19:00',
    tue: '07:00 - 19:00',
    wed: '07:00 - 19:00',
    thu: '07:00 - 19:00',
    fri: '07:00 - 19:00',
    sat: '07:00 - 13:00',
    sun: 'Chiuso',
  },
};
