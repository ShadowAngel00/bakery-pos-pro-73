import { usePOS } from '@/context/POSContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import { suppliers } from '@/data/mockData';
import { Phone, Mail, Package } from 'lucide-react';

export function SuppliersList() {
  const { products } = usePOS();

  return (
    <div className="p-6 h-full overflow-y-auto space-y-4">
      <h2 className="text-xl font-bold text-foreground">Fornitori</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers.map(s => (
          <div key={s.id} className="stat-card space-y-3">
            <div>
              <h3 className="text-base font-bold text-foreground">{s.name}</h3>
              <p className="text-sm text-muted-foreground">{s.contact}</p>
            </div>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{s.phone}</span>
              <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{s.email}</span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><Package className="w-3 h-3" /> Prodotti forniti</p>
              <div className="space-y-1">
                {s.products.map(sp => {
                  const product = products.find(p => p.id === sp.productId);
                  return product ? (
                    <div key={sp.productId} className="flex justify-between text-sm">
                      <span className="text-foreground">{product.name}</span>
                      <span className="font-mono text-muted-foreground">{formatCurrency(sp.supplierPrice)}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
