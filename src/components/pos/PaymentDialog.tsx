import { usePOS } from '@/context/POSContext';
import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { CreditCard, Banknote, X, Utensils, ShoppingBag } from 'lucide-react';
import type { PaymentMethod, Receipt } from '@/types/pos';

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  onComplete: (receipt: Receipt) => void;
}

export function PaymentDialog({ open, onClose, onComplete }: PaymentDialogProps) {
  const { totalGross, shopperBag, dineIn, setDineIn, tableNumber, setTableNumber, completePayment } = usePOS();
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [table, setTable] = useState('');

  const finalTotal = +(totalGross + shopperBag * 0.10).toFixed(2);
  const paid = parseFloat(amountPaid) || 0;
  const change = method === 'card' ? 0 : Math.max(0, +(paid - finalTotal).toFixed(2));

  const quickAmounts = [5, 10, 20, 50];

  const handleComplete = () => {
    const paidAmount = method === 'card' ? finalTotal : paid;
    if (method !== 'card' && paidAmount < finalTotal) return;
    const tbl = table ? parseInt(table) : tableNumber;
    const receipt = completePayment(method, paidAmount, dineIn, tbl);
    if (receipt) {
      onComplete(receipt);
      onClose();
      setAmountPaid('');
      setTable('');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-foreground">Pagamento</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-secondary">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Total */}
        <div className="text-center mb-5 py-4 rounded-xl bg-secondary">
          <p className="text-sm text-muted-foreground mb-1">Totale da pagare</p>
          <p className="text-3xl font-bold font-mono text-primary">{formatCurrency(finalTotal)}</p>
        </div>

        {/* Dine options */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setDineIn(true)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              dineIn ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            }`}
          >
            <Utensils className="w-4 h-4" /> Mangiare qui
          </button>
          <button
            onClick={() => setDineIn(false)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              !dineIn ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Portare via
          </button>
        </div>

        {dineIn && (
          <input
            type="number"
            placeholder="N° Tavolo"
            value={table}
            onChange={e => setTable(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        )}

        {/* Payment method */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMethod('cash')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-colors ${
              method === 'cash' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            }`}
          >
            <Banknote className="w-5 h-5" /> Contanti
          </button>
          <button
            onClick={() => { setMethod('card'); setAmountPaid(String(finalTotal)); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-colors ${
              method === 'card' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            }`}
          >
            <CreditCard className="w-5 h-5" /> POS / Carta
          </button>
        </div>

        {/* Amount */}
        {method === 'cash' && (
          <>
            <input
              type="number"
              step="0.01"
              placeholder="Importo ricevuto (€)"
              value={amountPaid}
              onChange={e => setAmountPaid(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-secondary text-secondary-foreground border border-border text-lg font-mono text-center mb-3 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="flex gap-2 mb-4">
              {quickAmounts.map(amt => (
                <button
                  key={amt}
                  onClick={() => setAmountPaid(String(amt))}
                  className="flex-1 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-bold hover:bg-muted transition-colors"
                >
                  €{amt}
                </button>
              ))}
              <button
                onClick={() => setAmountPaid(String(finalTotal))}
                className="flex-1 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-bold hover:bg-muted transition-colors"
              >
                Esatto
              </button>
            </div>
            {paid >= finalTotal && (
              <div className="text-center py-3 rounded-xl bg-success/10 mb-4">
                <p className="text-sm text-muted-foreground">Resto</p>
                <p className="text-2xl font-bold font-mono text-success">{formatCurrency(change)}</p>
              </div>
            )}
          </>
        )}

        <button
          onClick={handleComplete}
          disabled={method === 'cash' && paid < finalTotal}
          className="w-full py-3.5 rounded-lg bg-success text-success-foreground font-bold text-sm uppercase tracking-wide transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Conferma Pagamento
        </button>
      </div>
    </div>
  );
}
