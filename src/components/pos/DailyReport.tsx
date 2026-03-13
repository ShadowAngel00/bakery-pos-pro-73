import { usePOS } from '@/context/POSContext';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DollarSign, Banknote, CreditCard, Receipt, XCircle, Clock } from 'lucide-react';

export function DailyReport() {
  const { register, receipts } = usePOS();

  // Today's receipts
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayReceipts = receipts.filter(r => new Date(r.createdAt) >= today);
  const completed = todayReceipts.filter(r => r.status === 'completed');
  const voided = todayReceipts.filter(r => r.status === 'voided');

  const totalCash = completed.filter(r => r.paymentMethod === 'cash').reduce((s, r) => s + r.totalGross, 0);
  const totalCard = completed.filter(r => r.paymentMethod === 'card').reduce((s, r) => s + r.totalGross, 0);
  const totalRevenue = completed.reduce((s, r) => s + r.totalGross, 0);
  const totalVat = completed.reduce((s, r) => s + r.totalVat, 0);
  const totalNet = completed.reduce((s, r) => s + r.totalNet, 0);
  const totalChange = completed.reduce((s, r) => s + r.change, 0);

  const kpis = [
    { label: 'Incasso Totale', value: formatCurrency(totalRevenue), icon: DollarSign, color: 'text-primary' },
    { label: 'Contanti', value: formatCurrency(totalCash), icon: Banknote, color: 'text-warning' },
    { label: 'Carta', value: formatCurrency(totalCard), icon: CreditCard, color: 'text-info' },
    { label: 'Scontrini', value: String(completed.length), icon: Receipt, color: 'text-success' },
    { label: 'Annullati', value: String(voided.length), icon: XCircle, color: 'text-destructive' },
    { label: 'Resto Dato', value: formatCurrency(totalChange), icon: DollarSign, color: 'text-muted-foreground' },
  ];

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Resoconto Giornaliero</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          {register.isOpen ? (
            <span>Cassa aperta • {register.operatorName}</span>
          ) : (
            <span>Cassa chiusa</span>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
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

      {/* Cash register status */}
      <div className="stat-card">
        <h3 className="text-sm font-bold text-foreground mb-3">Stato Cassa</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Fondo Apertura</p>
            <p className="text-sm font-bold font-mono text-foreground">{formatCurrency(register.openingBalance)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Saldo Attuale</p>
            <p className="text-sm font-bold font-mono text-primary">{formatCurrency(register.currentBalance)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Totale Resto Dato</p>
            <p className="text-sm font-bold font-mono text-foreground">{formatCurrency(register.totalChangeGiven)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Totale Annullato</p>
            <p className="text-sm font-bold font-mono text-destructive">{formatCurrency(register.totalVoided)}</p>
          </div>
        </div>
      </div>

      {/* Fiscal summary */}
      <div className="stat-card">
        <h3 className="text-sm font-bold text-foreground mb-3">Riepilogo Fiscale</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Imponibile</p>
            <p className="text-sm font-bold font-mono text-foreground">{formatCurrency(totalNet)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">IVA Totale</p>
            <p className="text-sm font-bold font-mono text-foreground">{formatCurrency(totalVat)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Lordo Totale</p>
            <p className="text-sm font-bold font-mono text-primary">{formatCurrency(totalRevenue)}</p>
          </div>
        </div>
      </div>

      {/* Recent receipts */}
      <div className="stat-card">
        <h3 className="text-sm font-bold text-foreground mb-3">Ultimi Scontrini</h3>
        <div className="space-y-1">
          {todayReceipts.slice(0, 10).map(r => (
            <div key={r.id} className="receipt-line">
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono text-foreground">#{r.number}</span>
                <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                {r.status === 'voided' && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-destructive/20 text-destructive font-semibold">ANNULLATO</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{r.paymentMethod === 'cash' ? 'Contanti' : 'Carta'}</span>
                <span className="text-sm font-bold font-mono text-foreground">{formatCurrency(r.totalGross)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
