import { useState } from 'react';
import { usePOS } from '@/context/POSContext';
import { ProductGrid } from './ProductGrid';
import { ReceiptPanel } from './ReceiptPanel';
import { FunctionKeys } from './FunctionKeys';
import { PaymentDialog } from './PaymentDialog';
import { LockScreen } from './LockScreen';
import { printReceipt, printComanda } from '@/lib/receiptPrinter';
import { formatCurrency } from '@/lib/utils';
import type { Receipt } from '@/types/pos';
import { Store, DollarSign, Printer } from 'lucide-react';

export function POSScreen() {
  const { isLocked, register, totalGross, currentItems } = usePOS();
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<Receipt | null>(null);

  if (isLocked) return <LockScreen />;

  const handlePaymentComplete = (receipt: Receipt) => {
    setLastReceipt(receipt);
    // Auto-open print
    printReceipt(receipt);
    printComanda(receipt);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
        <div className="flex items-center gap-3">
          <Store className="w-5 h-5 text-primary" />
          <div>
            <span className="text-sm font-bold text-foreground">Bakery ECFoP</span>
            <span className="text-xs text-muted-foreground ml-2">{register.operatorName}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Saldo Cassa</p>
            <p className="text-sm font-bold font-mono text-foreground">{formatCurrency(register.currentBalance)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase text-muted-foreground tracking-wider">Scontrini</p>
            <p className="text-sm font-bold font-mono text-foreground">{register.receiptCount}</p>
          </div>
          {lastReceipt && (
            <button
              onClick={() => printReceipt(lastReceipt)}
              className="pos-function-btn text-xs"
            >
              <Printer className="w-3.5 h-3.5" /> Ristampa
            </button>
          )}
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Products + Function keys */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-hidden">
            <ProductGrid />
          </div>
          <div className="border-t border-border py-2">
            <FunctionKeys onPayment={() => setPaymentOpen(true)} />
          </div>
        </div>

        {/* Right: Receipt */}
        <div className="w-80 lg:w-96 flex-shrink-0">
          <ReceiptPanel />
        </div>
      </div>

      <PaymentDialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        onComplete={handlePaymentComplete}
      />
    </div>
  );
}
