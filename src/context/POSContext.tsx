import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Product, Receipt, ReceiptItem, CashRegister, PaymentMethod } from '@/types/pos';
import { defaultRegister, products as mockProducts, generateMockReceipts } from '@/data/mockData';
import { v4 } from '@/lib/utils';

interface POSContextType {
  // Register
  register: CashRegister;
  isLocked: boolean;
  openRegister: (password: string, openingBalance: number, operator: string) => boolean;
  closeRegister: () => void;
  lockScreen: () => void;
  unlockScreen: (password: string) => boolean;
  
  // Current receipt
  currentItems: ReceiptItem[];
  addItem: (product: Product, quantity?: number, weight?: number) => void;
  removeItem: (itemId: string) => void;
  updateItemQuantity: (itemId: string, quantity: number) => void;
  applyItemDiscount: (itemId: string, discount: number) => void;
  clearReceipt: () => void;
  
  // Totals
  subtotal: number;
  totalVat: number;
  totalNet: number;
  totalGross: number;
  
  // Payment
  completePayment: (method: PaymentMethod, amountPaid: number, dineIn: boolean, tableNumber?: number) => Receipt | null;
  voidReceipt: (receiptId: string) => void;
  suspendReceipt: () => void;
  resumeReceipt: (receipt: Receipt) => void;
  
  // History
  receipts: Receipt[];
  suspendedReceipts: Receipt[];
  
  // Products
  products: Product[];
  updateProduct: (product: Product) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  
  // Shopper bags
  shopperBag: number;
  setShopperBag: (n: number) => void;
  
  // Dine in
  dineIn: boolean;
  setDineIn: (v: boolean) => void;
  tableNumber: number | undefined;
  setTableNumber: (n: number | undefined) => void;
}

const POSContext = createContext<POSContextType | null>(null);

export function usePOS() {
  const ctx = useContext(POSContext);
  if (!ctx) throw new Error('usePOS must be used within POSProvider');
  return ctx;
}

export function POSProvider({ children }: { children: React.ReactNode }) {
  const [register, setRegister] = useState<CashRegister>(defaultRegister);
  const [isLocked, setIsLocked] = useState(true);
  const [currentItems, setCurrentItems] = useState<ReceiptItem[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>(() => generateMockReceipts());
  const [suspendedReceipts, setSuspendedReceipts] = useState<Receipt[]>([]);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [receiptCounter, setReceiptCounter] = useState(1000);
  const [shopperBag, setShopperBag] = useState(0);
  const [dineIn, setDineIn] = useState(false);
  const [tableNumber, setTableNumber] = useState<number | undefined>(undefined);

  const calcTotals = useCallback((items: ReceiptItem[]) => {
    const subtotal = items.reduce((s, i) => s + i.total, 0);
    const totalVat = items.reduce((s, i) => s + i.vatAmount, 0);
    return {
      subtotal: +subtotal.toFixed(2),
      totalVat: +totalVat.toFixed(2),
      totalNet: +(subtotal - totalVat).toFixed(2),
      totalGross: +subtotal.toFixed(2),
    };
  }, []);

  const totals = calcTotals(currentItems);

  const openRegister = useCallback((password: string, openingBalance: number, operator: string): boolean => {
    if (password !== register.password) return false;
    setRegister(prev => ({
      ...prev,
      isOpen: true,
      openedAt: new Date(),
      openingBalance,
      currentBalance: openingBalance,
      totalCashIn: 0,
      totalCardIn: 0,
      totalChangeGiven: 0,
      totalVoided: 0,
      receiptCount: 0,
      operatorName: operator,
    }));
    setIsLocked(false);
    return true;
  }, [register.password]);

  const closeRegister = useCallback(() => {
    setRegister(prev => ({
      ...prev,
      isOpen: false,
      closedAt: new Date(),
    }));
    setIsLocked(true);
    setCurrentItems([]);
  }, []);

  const lockScreen = useCallback(() => setIsLocked(true), []);
  const unlockScreen = useCallback((password: string): boolean => {
    if (password !== register.password) return false;
    setIsLocked(false);
    return true;
  }, [register.password]);

  const addItem = useCallback((product: Product, quantity = 1, weight?: number) => {
    setCurrentItems(prev => {
      const existing = prev.find(i => i.product.id === product.id && !weight);
      if (existing) {
        return prev.map(i => {
          if (i.id !== existing.id) return i;
          const newQty = i.quantity + quantity;
          const total = +(product.price * newQty * (1 - i.discount / 100)).toFixed(2);
          const vatAmt = +(total - total / (1 + product.vatRate / 100)).toFixed(2);
          return { ...i, quantity: newQty, total, vatAmount: vatAmt };
        });
      }
      const effectiveQty = weight ? weight : quantity;
      const total = +(product.price * effectiveQty).toFixed(2);
      const vatAmt = +(total - total / (1 + product.vatRate / 100)).toFixed(2);
      return [...prev, {
        id: v4(),
        product,
        quantity: weight ? 1 : quantity,
        weight,
        unitPrice: product.price,
        discount: 0,
        total,
        vatAmount: vatAmt,
      }];
    });
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setCurrentItems(prev => prev.filter(i => i.id !== itemId));
  }, []);

  const updateItemQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setCurrentItems(prev => prev.map(i => {
      if (i.id !== itemId) return i;
      const total = +(i.unitPrice * quantity * (1 - i.discount / 100)).toFixed(2);
      const vatAmt = +(total - total / (1 + i.product.vatRate / 100)).toFixed(2);
      return { ...i, quantity, total, vatAmount: vatAmt };
    }));
  }, [removeItem]);

  const applyItemDiscount = useCallback((itemId: string, discount: number) => {
    setCurrentItems(prev => prev.map(i => {
      if (i.id !== itemId) return i;
      const total = +(i.unitPrice * i.quantity * (1 - discount / 100)).toFixed(2);
      const vatAmt = +(total - total / (1 + i.product.vatRate / 100)).toFixed(2);
      return { ...i, discount, total, vatAmount: vatAmt };
    }));
  }, []);

  const clearReceipt = useCallback(() => {
    setCurrentItems([]);
    setShopperBag(0);
    setDineIn(false);
    setTableNumber(undefined);
  }, []);

  const completePayment = useCallback((method: PaymentMethod, amountPaid: number, dineInVal: boolean, table?: number): Receipt | null => {
    if (currentItems.length === 0) return null;
    const t = calcTotals(currentItems);
    const change = method === 'card' ? 0 : +(amountPaid - t.totalGross).toFixed(2);
    const receipt: Receipt = {
      id: v4(),
      number: receiptCounter + 1,
      items: [...currentItems],
      ...t,
      discount: currentItems.reduce((s, i) => s + (i.unitPrice * i.quantity - i.total), 0),
      paymentMethod: method,
      amountPaid,
      change: Math.max(0, change),
      dineIn: dineInVal,
      tableNumber: table,
      operatorId: 'op-1',
      operatorName: register.operatorName,
      createdAt: new Date(),
      status: 'completed',
      fiscalNumber: `F${String(receiptCounter + 1).padStart(6, '0')}`,
      shopperBag,
    };
    setReceipts(prev => [receipt, ...prev]);
    setReceiptCounter(prev => prev + 1);
    setRegister(prev => ({
      ...prev,
      currentBalance: method === 'cash' || method === 'mixed'
        ? +(prev.currentBalance + t.totalGross - Math.max(0, change)).toFixed(2)
        : prev.currentBalance,
      totalCashIn: method === 'cash' ? +(prev.totalCashIn + t.totalGross).toFixed(2) : prev.totalCashIn,
      totalCardIn: method === 'card' ? +(prev.totalCardIn + t.totalGross).toFixed(2) : prev.totalCardIn,
      totalChangeGiven: +(prev.totalChangeGiven + Math.max(0, change)).toFixed(2),
      receiptCount: prev.receiptCount + 1,
    }));
    clearReceipt();
    return receipt;
  }, [currentItems, receiptCounter, register.operatorName, shopperBag, calcTotals, clearReceipt]);

  const voidReceipt = useCallback((receiptId: string) => {
    setReceipts(prev => prev.map(r => {
      if (r.id !== receiptId) return r;
      setRegister(reg => ({
        ...reg,
        totalVoided: +(reg.totalVoided + r.totalGross).toFixed(2),
        currentBalance: r.paymentMethod === 'cash' ? +(reg.currentBalance - r.totalGross).toFixed(2) : reg.currentBalance,
      }));
      return { ...r, status: 'voided' as const };
    }));
  }, []);

  const suspendReceipt = useCallback(() => {
    if (currentItems.length === 0) return;
    const t = calcTotals(currentItems);
    const receipt: Receipt = {
      id: v4(),
      number: 0,
      items: [...currentItems],
      ...t,
      discount: 0,
      paymentMethod: 'cash',
      amountPaid: 0,
      change: 0,
      dineIn,
      tableNumber,
      operatorId: 'op-1',
      operatorName: register.operatorName,
      createdAt: new Date(),
      status: 'suspended',
    };
    setSuspendedReceipts(prev => [...prev, receipt]);
    clearReceipt();
  }, [currentItems, dineIn, tableNumber, register.operatorName, calcTotals, clearReceipt]);

  const resumeReceipt = useCallback((receipt: Receipt) => {
    setCurrentItems(receipt.items);
    setDineIn(receipt.dineIn);
    setTableNumber(receipt.tableNumber);
    setSuspendedReceipts(prev => prev.filter(r => r.id !== receipt.id));
  }, []);

  const updateProduct = useCallback((product: Product) => {
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
  }, []);

  const addProduct = useCallback((product: Omit<Product, 'id'>) => {
    setProducts(prev => [...prev, { ...product, id: v4() }]);
  }, []);

  return (
    <POSContext.Provider value={{
      register, isLocked,
      openRegister, closeRegister, lockScreen, unlockScreen,
      currentItems, addItem, removeItem, updateItemQuantity, applyItemDiscount, clearReceipt,
      ...totals,
      completePayment, voidReceipt, suspendReceipt, resumeReceipt,
      receipts, suspendedReceipts,
      products, updateProduct, addProduct,
      shopperBag, setShopperBag,
      dineIn, setDineIn,
      tableNumber, setTableNumber,
    }}>
      {children}
    </POSContext.Provider>
  );
}
