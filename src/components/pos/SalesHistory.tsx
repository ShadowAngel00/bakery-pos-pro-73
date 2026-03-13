import { usePOS } from '@/context/POSContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import { printReceipt } from '@/lib/receiptPrinter';
import { useState } from 'react';
import { Search, Printer, XCircle, Eye } from 'lucide-react';

export function SalesHistory() {
  const { receipts, voidReceipt } = usePOS();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'completed' | 'voided'>('all');
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = receipts.filter(r => {
    if (filter !== 'all' && r.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        String(r.number).includes(q) ||
        r.operatorName.toLowerCase().includes(q) ||
        r.items.some(i => i.product.name.toLowerCase().includes(q))
      );
    }
    return true;
  }).slice(0, 100);

  const selectedReceipt = selected ? receipts.find(r => r.id === selected) : null;

  return (
    <div className="flex h-full">
      {/* List */}
      <div className="flex-1 flex flex-col border-r border-border">
        <div className="p-4 border-b border-border space-y-3">
          <h2 className="text-lg font-bold text-foreground">Archivio Vendite</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cerca scontrino..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'completed', 'voided'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                  filter === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                }`}
              >
                {f === 'all' ? 'Tutti' : f === 'completed' ? 'Completati' : 'Annullati'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.map(r => (
            <button
              key={r.id}
              onClick={() => setSelected(r.id)}
              className={`w-full text-left px-4 py-3 border-b border-border/50 hover:bg-secondary/50 transition-colors ${
                selected === r.id ? 'bg-secondary' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-foreground">#{r.number}</span>
                  <span className="text-xs text-muted-foreground ml-2">{formatDate(r.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  {r.status === 'voided' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/20 text-destructive font-semibold">ANNULLATO</span>
                  )}
                  <span className="text-sm font-bold font-mono text-foreground">{formatCurrency(r.totalGross)}</span>
                </div>
              </div>
              <div className="flex gap-2 mt-1">
                <span className="text-xs text-muted-foreground">{r.items.length} articoli</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">{r.paymentMethod === 'cash' ? 'Contanti' : 'Carta'}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail */}
      <div className="w-96 flex flex-col">
        {selectedReceipt ? (
          <>
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground">Scontrino #{selectedReceipt.number}</h3>
                <div className="flex gap-2">
                  <button onClick={() => printReceipt(selectedReceipt)} className="pos-function-btn text-xs">
                    <Printer className="w-3.5 h-3.5" /> Stampa
                  </button>
                  {selectedReceipt.status === 'completed' && (
                    <button onClick={() => voidReceipt(selectedReceipt.id)} className="pos-function-btn danger text-xs">
                      <XCircle className="w-3.5 h-3.5" /> Storno
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDate(selectedReceipt.createdAt)} • {selectedReceipt.operatorName}
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {selectedReceipt.items.map(item => (
                <div key={item.id} className="receipt-line">
                  <div>
                    <p className="text-sm text-foreground">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.quantity}x {formatCurrency(item.unitPrice)}
                      {item.discount > 0 && ` (-${item.discount}%)`}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-sm text-foreground">{formatCurrency(item.total)}</span>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-border space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Netto</span><span className="font-mono">{formatCurrency(selectedReceipt.totalNet)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>IVA</span><span className="font-mono">{formatCurrency(selectedReceipt.totalVat)}</span>
              </div>
              <div className="flex justify-between font-bold text-foreground">
                <span>Totale</span><span className="font-mono text-primary">{formatCurrency(selectedReceipt.totalGross)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground pt-1">
                <span>Pagamento</span><span>{selectedReceipt.paymentMethod === 'cash' ? 'Contanti' : 'Carta'}</span>
              </div>
              {selectedReceipt.paymentMethod === 'cash' && (
                <>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Ricevuto</span><span className="font-mono">{formatCurrency(selectedReceipt.amountPaid)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Resto</span><span className="font-mono">{formatCurrency(selectedReceipt.change)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>N. Fiscale</span><span className="font-mono">{selectedReceipt.fiscalNumber || '-'}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
              <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Seleziona uno scontrino</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
