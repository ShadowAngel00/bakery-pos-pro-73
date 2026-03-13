import { usePOS } from '@/context/POSContext';
import { useMemo, useState } from 'react';
import { formatCurrency } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown, ShoppingCart, DollarSign, CreditCard, Banknote } from 'lucide-react';

const COLORS = ['hsl(32,95%,55%)', 'hsl(210,60%,50%)', 'hsl(142,71%,45%)', 'hsl(0,72%,51%)', 'hsl(280,60%,50%)', 'hsl(45,93%,47%)', 'hsl(180,60%,45%)', 'hsl(320,60%,50%)'];

export function Statistics() {
  const { receipts } = usePOS();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');

  const stats = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now);
    if (period === 'week') cutoff.setDate(cutoff.getDate() - 7);
    else if (period === 'month') cutoff.setMonth(cutoff.getMonth() - 1);
    else cutoff.setFullYear(cutoff.getFullYear() - 1);

    const periodReceipts = receipts.filter(r => r.status === 'completed' && new Date(r.createdAt) >= cutoff);

    const totalRevenue = periodReceipts.reduce((s, r) => s + r.totalGross, 0);
    const totalCash = periodReceipts.filter(r => r.paymentMethod === 'cash').reduce((s, r) => s + r.totalGross, 0);
    const totalCard = periodReceipts.filter(r => r.paymentMethod === 'card').reduce((s, r) => s + r.totalGross, 0);
    const avgTicket = periodReceipts.length > 0 ? totalRevenue / periodReceipts.length : 0;

    // Revenue by day
    const dayMap = new Map<string, number>();
    periodReceipts.forEach(r => {
      const d = new Date(r.createdAt).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' });
      dayMap.set(d, (dayMap.get(d) || 0) + r.totalGross);
    });
    const revenueByDay = Array.from(dayMap.entries()).map(([date, revenue]) => ({ date, revenue: +revenue.toFixed(2) }));

    // Top products
    const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();
    periodReceipts.forEach(r => r.items.forEach(i => {
      const e = prodMap.get(i.product.id) || { name: i.product.name, qty: 0, revenue: 0 };
      e.qty += i.quantity;
      e.revenue += i.total;
      prodMap.set(i.product.id, e);
    }));
    const topProducts = Array.from(prodMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 10);

    // Revenue by category
    const catMap = new Map<string, number>();
    periodReceipts.forEach(r => r.items.forEach(i => {
      catMap.set(i.product.category, (catMap.get(i.product.category) || 0) + i.total);
    }));
    const revenueByCategory = Array.from(catMap.entries()).map(([name, value]) => ({ name, value: +value.toFixed(2) }));

    return { totalRevenue, totalCash, totalCard, avgTicket, count: periodReceipts.length, revenueByDay, topProducts, revenueByCategory };
  }, [receipts, period]);

  const kpis = [
    { label: 'Ricavo Totale', value: formatCurrency(stats.totalRevenue), icon: DollarSign, color: 'text-primary' },
    { label: 'Scontrini', value: String(stats.count), icon: ShoppingCart, color: 'text-info' },
    { label: 'Scontrino Medio', value: formatCurrency(stats.avgTicket), icon: TrendingUp, color: 'text-success' },
    { label: 'Contanti', value: formatCurrency(stats.totalCash), icon: Banknote, color: 'text-warning' },
    { label: 'Carta', value: formatCurrency(stats.totalCard), icon: CreditCard, color: 'text-info' },
  ];

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Statistiche</h2>
        <div className="flex gap-2">
          {(['week', 'month', 'year'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                period === p ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
              }`}
            >
              {p === 'week' ? 'Settimana' : p === 'month' ? 'Mese' : 'Anno'}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {kpis.map(kpi => (
          <div key={kpi.label} className="stat-card">
            <div className="flex items-center gap-2 mb-2">
              <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              <span className="text-xs text-muted-foreground">{kpi.label}</span>
            </div>
            <p className="text-lg font-bold font-mono text-foreground">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue trend */}
        <div className="stat-card">
          <h3 className="text-sm font-bold text-foreground mb-4">Andamento Ricavi</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.revenueByDay}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(220,10%,55%)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(220,10%,55%)' }} />
              <Tooltip
                contentStyle={{ background: 'hsl(220,18%,13%)', border: '1px solid hsl(220,15%,20%)', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: 'hsl(40,20%,95%)' }}
              />
              <Line type="monotone" dataKey="revenue" stroke="hsl(32,95%,55%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category pie */}
        <div className="stat-card">
          <h3 className="text-sm font-bold text-foreground mb-4">Ricavi per Categoria</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={stats.revenueByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {stats.revenueByCategory.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'hsl(220,18%,13%)', border: '1px solid hsl(220,15%,20%)', borderRadius: 8, fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products */}
      <div className="stat-card">
        <h3 className="text-sm font-bold text-foreground mb-4">Prodotti più venduti</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={stats.topProducts} layout="vertical">
            <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(220,10%,55%)' }} />
            <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: 'hsl(40,15%,85%)' }} />
            <Tooltip
              contentStyle={{ background: 'hsl(220,18%,13%)', border: '1px solid hsl(220,15%,20%)', borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="revenue" fill="hsl(32,95%,55%)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
