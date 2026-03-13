import { usePOS } from '@/context/POSContext';
import { formatCurrency } from '@/lib/utils';
import { Trash2, Plus, Minus } from 'lucide-react';

export function ReceiptPanel() {
  const {
    currentItems, removeItem, updateItemQuantity,
    subtotal, totalVat, totalNet, totalGross,
    register, shopperBag, dineIn, tableNumber,
  } = usePOS();

  return (
    <div className="flex flex-col h-full bg-card border-l border-border">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-foreground">Scontrino</h2>
            <p className="text-xs text-muted-foreground">{register.operatorName}</p>
          </div>
          <div className="text-right">
            {dineIn && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
              {tableNumber ? `Tavolo ${tableNumber}` : 'Mangiare qui'}
            </span>}
            {!dineIn && <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded">
              Portare via
            </span>}
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {currentItems.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground text-sm">Nessun articolo</p>
          </div>
        ) : (
          <div className="space-y-1">
            {currentItems.map(item => (
              <div key={item.id} className="receipt-line group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-foreground">{item.product.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                        className="w-5 h-5 rounded bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs text-muted-foreground font-mono w-6 text-center">
                        {item.weight ? `${item.weight}kg` : `x${item.quantity}`}
                      </span>
                      <button
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        className="w-5 h-5 rounded bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      @ {formatCurrency(item.unitPrice)}
                    </span>
                    {item.discount > 0 && (
                      <span className="text-xs text-destructive">-{item.discount}%</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono font-bold text-foreground">
                    {formatCurrency(item.total)}
                  </span>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Totals */}
      <div className="border-t border-border px-4 py-3 space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Imponibile (netto)</span>
          <span className="font-mono">{formatCurrency(totalNet)}</span>
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>IVA</span>
          <span className="font-mono">{formatCurrency(totalVat)}</span>
        </div>
        {shopperBag > 0 && (
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Shopper x{shopperBag}</span>
            <span className="font-mono">{formatCurrency(shopperBag * 0.10)}</span>
          </div>
        )}
        <div className="flex justify-between text-lg font-bold text-foreground pt-1 border-t border-border">
          <span>TOTALE</span>
          <span className="font-mono text-primary">
            {formatCurrency(totalGross + shopperBag * 0.10)}
          </span>
        </div>
      </div>
    </div>
  );
}
