import { useState } from 'react';
import { usePOS } from '@/context/POSContext';
import { Lock } from 'lucide-react';

export function LockScreen() {
  const { register, isLocked, unlockScreen, openRegister } = usePOS();
  const [password, setPassword] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [operator, setOperator] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'unlock' | 'open'>(register.isOpen ? 'unlock' : 'open');

  const handleNumPad = (val: string) => {
    if (val === 'C') { setPassword(''); return; }
    if (val === '⌫') { setPassword(p => p.slice(0, -1)); return; }
    setPassword(p => p + val);
  };

  const handleSubmit = () => {
    setError('');
    if (mode === 'unlock') {
      if (!unlockScreen(password)) {
        setError('Password errata');
        setPassword('');
      }
    } else {
      if (!operator.trim()) { setError('Inserire nome operatore'); return; }
      const bal = parseFloat(openingBalance) || 0;
      if (!openRegister(password, bal, operator.trim())) {
        setError('Password errata');
        setPassword('');
      }
    }
  };

  const numKeys = ['1','2','3','4','5','6','7','8','9','C','0','⌫'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="w-full max-w-sm p-8 rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold text-foreground">Bakery ECFoP</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === 'open' ? 'Apertura Cassa' : 'Sblocca Cassa'}
          </p>
        </div>

        {mode === 'open' && (
          <div className="space-y-3 mb-4">
            <input
              type="text"
              placeholder="Nome Operatore"
              value={operator}
              onChange={e => setOperator(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <input
              type="number"
              placeholder="Fondo cassa (€)"
              value={openingBalance}
              onChange={e => setOpeningBalance(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-secondary text-secondary-foreground border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        )}

        <div className="flex justify-center mb-4">
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`w-4 h-4 rounded-full border-2 transition-colors ${
                i < password.length ? 'bg-primary border-primary' : 'border-muted-foreground'
              }`} />
            ))}
          </div>
        </div>

        {error && (
          <p className="text-center text-destructive text-sm mb-3">{error}</p>
        )}

        <div className="grid grid-cols-3 gap-2 mb-4">
          {numKeys.map(k => (
            <button
              key={k}
              onClick={() => handleNumPad(k)}
              className="pos-numpad-btn"
            >
              {k}
            </button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wide transition-all hover:opacity-90 active:scale-[0.98]"
        >
          {mode === 'open' ? 'Apri Cassa' : 'Sblocca'}
        </button>

        {!register.isOpen && (
          <p className="text-center text-xs text-muted-foreground mt-3">
            Password predefinita: 1234
          </p>
        )}
      </div>
    </div>
  );
}
