import { usePOS } from '@/context/POSContext';
import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { Plus, Edit3, Search, Package } from 'lucide-react';
import { categories } from '@/data/mockData';
import type { Product } from '@/types/pos';
import { v4 } from '@/lib/utils';

export function ProductManagement() {
  const { products, updateProduct, addProduct } = usePOS();
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.category.includes(search.toLowerCase())
  );

  const ProductForm = ({ product, onSave, onCancel }: { product?: Product; onSave: (p: Product | Omit<Product, 'id'>) => void; onCancel: () => void }) => {
    const [form, setForm] = useState({
      name: product?.name || '',
      price: String(product?.price || ''),
      vatRate: String(product?.vatRate || '10'),
      category: product?.category || 'pane',
      department: product?.department || '',
      unit: product?.unit || 'pz' as 'pz' | 'kg' | 'hg',
      stock: String(product?.stock || '0'),
      active: product?.active ?? true,
    });

    const handleSave = () => {
      const price = parseFloat(form.price) || 0;
      const vatRate = parseFloat(form.vatRate) || 10;
      const priceNet = +(price / (1 + vatRate / 100)).toFixed(2);
      const p = {
        ...(product ? { id: product.id } : {}),
        name: form.name,
        price,
        priceNet,
        vatRate,
        category: form.category,
        department: form.department,
        unit: form.unit as 'pz' | 'kg' | 'hg',
        stock: parseInt(form.stock) || 0,
        active: form.active,
      };
      onSave(p as any);
    };

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/80 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
          <h3 className="text-lg font-bold text-foreground">{product ? 'Modifica Prodotto' : 'Nuovo Prodotto'}</h3>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nome" className="w-full px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          <div className="grid grid-cols-2 gap-3">
            <input value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="Prezzo (IVA incl.)" type="number" step="0.01" className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            <select value={form.vatRate} onChange={e => setForm({ ...form, vatRate: e.target.value })} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="4">IVA 4%</option>
              <option value="10">IVA 10%</option>
              <option value="22">IVA 22%</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value as any })} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="pz">Pezzo</option>
              <option value="kg">Kg</option>
              <option value="hg">Hg</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="Reparto" className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            <input value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="Giacenza" type="number" className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} className="rounded" />
            Attivo
          </label>
          <div className="flex gap-2 pt-2">
            <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg bg-secondary text-secondary-foreground font-semibold text-sm">Annulla</button>
            <button onClick={handleSave} className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm">Salva</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 h-full overflow-y-auto space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Gestione Prodotti</h2>
        <button onClick={() => setShowAdd(true)} className="pos-function-btn success">
          <Plus className="w-4 h-4" /> Nuovo Prodotto
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Cerca prodotto..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground border-b border-border">
              <th className="pb-2 font-semibold">Prodotto</th>
              <th className="pb-2 font-semibold">Categoria</th>
              <th className="pb-2 font-semibold">Prezzo (IVA incl.)</th>
              <th className="pb-2 font-semibold">Netto</th>
              <th className="pb-2 font-semibold">IVA</th>
              <th className="pb-2 font-semibold">Unità</th>
              <th className="pb-2 font-semibold">Giacenza</th>
              <th className="pb-2 font-semibold">Stato</th>
              <th className="pb-2 font-semibold"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-border/30 hover:bg-secondary/30">
                <td className="py-2.5 font-medium text-foreground">{p.name}</td>
                <td className="py-2.5 text-muted-foreground capitalize">{p.category}</td>
                <td className="py-2.5 font-mono text-foreground">{formatCurrency(p.price)}</td>
                <td className="py-2.5 font-mono text-muted-foreground">{formatCurrency(p.priceNet)}</td>
                <td className="py-2.5 text-muted-foreground">{p.vatRate}%</td>
                <td className="py-2.5 text-muted-foreground">{p.unit}</td>
                <td className={`py-2.5 font-mono ${p.stock <= 5 ? 'text-destructive font-bold' : 'text-foreground'}`}>{p.stock}</td>
                <td className="py-2.5">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${p.active ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'}`}>
                    {p.active ? 'Attivo' : 'Disattivo'}
                  </span>
                </td>
                <td className="py-2.5">
                  <button onClick={() => setEditingProduct(p)} className="p-1.5 rounded hover:bg-secondary">
                    <Edit3 className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingProduct && (
        <ProductForm
          product={editingProduct}
          onSave={(p) => { updateProduct(p as Product); setEditingProduct(null); }}
          onCancel={() => setEditingProduct(null)}
        />
      )}

      {showAdd && (
        <ProductForm
          onSave={(p) => { addProduct(p); setShowAdd(false); }}
          onCancel={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}
