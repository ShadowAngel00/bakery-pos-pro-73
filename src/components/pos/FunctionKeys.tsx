import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/utils';
import {
  Undo2, XCircle, Tag, Percent, Edit3, Printer, DoorOpen,
  Pause, Lock, Calculator, ShoppingBag, Search, Receipt, Users,
  Hash, Scale, BarChart3, Trash2,
} from 'lucide-react';
import { useState } from 'react';

interface FunctionKeysProps {
  onPayment: () => void;
}

export function FunctionKeys({ onPayment }: FunctionKeysProps) {
  const {
    currentItems, clearReceipt, suspendReceipt, lockScreen,
    shopperBag, setShopperBag, applyItemDiscount,
    subtotal, totalGross,
  } = usePOS();
  const [showCalc, setShowCalc] = useState(false);
  const [calcVal, setCalcVal] = useState('');
  const [discountItemId, setDiscountItemId] = useState<string | null>(null);
  const [discountVal, setDiscountVal] = useState('');

  const handleDiscount = () => {
    if (currentItems.length === 0) return;
    // Apply to last item
    const lastItem = currentItems[currentItems.length - 1];
    setDiscountItemId(lastItem.id);
  };

  const applyDiscount = () => {
    if (discountItemId && discountVal) {
      applyItemDiscount(discountItemId, parseFloat(discountVal));
      setDiscountItemId(null);
      setDiscountVal('');
    }
  };

  const keys = [
    { label: 'Storno', icon: Undo2, action: () => {
      if (currentItems.length > 0) {
        const last = currentItems[currentItems.length - 1];
        // Remove last item (storno)
      }
    }, className: 'danger' },
    { label: 'Annulla', icon: XCircle, action: clearReceipt, className: 'danger' },
    { label: 'Sconto %', icon: Percent, action: handleDiscount },
    { label: 'Sospendi', icon: Pause, action: suspendReceipt },
    { label: 'Shopper', icon: ShoppingBag, action: () => setShopperBag(shopperBag < 2 ? shopperBag + 1 : 0) },
    { label: 'Blocca', icon: Lock, action: lockScreen },
    { label: 'Calcolatrice', icon: Calculator, action: () => setShowCalc(!showCalc) },
  ];

  return (
    <div className="space-y-2">
      {/* Function buttons */}
      <div className="grid grid-cols-4 gap-1.5 px-3">
        {keys.map(k => (
          <button
            key={k.label}
            onClick={k.action}
            className={`pos-function-btn ${k.className || ''}`}
          >
            <k.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{k.label}</span>
          </button>
        ))}
        <button
          onClick={onPayment}
          disabled={currentItems.length === 0}
          className="pos-function-btn success col-span-1 disabled:opacity-40"
        >
          <Receipt className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Paga</span>
        </button>
      </div>

      {/* Shoppper info */}
      {shopperBag > 0 && (
        <div className="px-3">
          <span className="text-xs text-muted-foreground">
            Shopper x{shopperBag} ({formatCurrency(shopperBag * 0.10)})
          </span>
        </div>
      )}

      {/* Discount dialog */}
      {discountItemId && (
        <div className="mx-3 p-3 rounded-lg bg-secondary border border-border">
          <p className="text-xs text-muted-foreground mb-2">Sconto % sull'ultimo articolo</p>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="% sconto"
              value={discountVal}
              onChange={e => setDiscountVal(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded bg-background text-foreground border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button onClick={applyDiscount} className="pos-function-btn success text-xs px-3">OK</button>
            <button onClick={() => setDiscountItemId(null)} className="pos-function-btn danger text-xs px-3">X</button>
          </div>
        </div>
      )}

      {/* Simple calculator */}
      {showCalc && (
        <div className="mx-3 p-3 rounded-lg bg-secondary border border-border">
          <input
            value={calcVal}
            readOnly
            className="w-full px-3 py-2 rounded bg-background text-foreground font-mono text-right text-lg border border-border mb-2"
          />
          <div className="grid grid-cols-4 gap-1">
            {['7','8','9','÷','4','5','6','×','1','2','3','-','C','0','.', '+'].map(k => (
              <button
                key={k}
                onClick={() => {
                  if (k === 'C') setCalcVal('');
                  else setCalcVal(prev => prev + k);
                }}
                className="pos-numpad-btn text-sm h-9"
              >{k}</button>
            ))}
            <button
              onClick={() => {
                try {
                  const expr = calcVal.replace(/×/g, '*').replace(/÷/g, '/');
                  setCalcVal(String(eval(expr)));
                } catch { setCalcVal('Errore'); }
              }}
              className="pos-numpad-btn text-sm h-9 col-span-4 bg-primary text-primary-foreground"
            >=</button>
          </div>
        </div>
      )}
    </div>
  );
}
