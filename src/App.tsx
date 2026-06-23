import { useEffect, useState, type ReactElement } from 'react';
import { supabase } from './services/supabase';
import {
  Activity,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  PlusCircle,
  Search,
  Trash2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import './App.css';

interface Order {
  id: number;
  created_at: string;
  client_name: string;
  total_price: number;
  status: string;
  items_count: number;
}

// Pequeno traço de "pulso" — assinatura visual do WooPulse, reaproveitado
// no login, no header e no estado vazio.
function PulseLine({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
      <path
        className="wp-pulse-path"
        d="M0,30 L60,30 L75,10 L90,50 L105,30 L160,30 L175,18 L190,42 L205,30 L400,30"
      />
    </svg>
  );
}

const statusMeta: Record<string, { cls: string; icon: ReactElement }> = {
  'En attente': { cls: 'pending', icon: <Clock size={12} /> },
  'Confirmé': { cls: 'confirmed', icon: <CheckCircle2 size={12} /> },
  'Livré': { cls: 'delivered', icon: <CheckCircle2 size={12} /> },
  'Annulé': { cls: 'cancelled', icon: <XCircle size={12} /> },
};

function Footer() {
  return (
    <footer className="wp-footer">
      <p>
        Desenvolvido por{' '}
        <a href="https://rikodevstudio.com" target="_blank" rel="noopener noreferrer">
          Riko Dev Studio
        </a>
      </p>
      <p className="wp-footer-security">
        <ShieldCheck size={13} /> Protegido por Row Level Security (RLS) · Supabase
      </p>
    </footer>
  );
}

function App() {
  const [session, setSession] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [insertLoading, setInsertLoading] = useState(false);

  // Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Nova venda
  const [clientName, setClientName] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [itemsCount, setItemsCount] = useState('1');
  const [status, setStatus] = useState('En attente');
  const [formError, setFormError] = useState('');

  // Busca na tabela
  const [search, setSearch] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) fetchOrders();
  }, [session]);

  async function fetchOrders() {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      if (data) setOrders(data as Order[]);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginError('E-mail ou senha incorretos.');
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setInsertLoading(true);

    try {
      const { error } = await supabase.from('orders').insert([
        {
          client_name: clientName,
          total_price: parseFloat(totalPrice),
          items_count: parseInt(itemsCount),
          status: status,
        },
      ]);

      if (error) throw error;

      setClientName('');
      setTotalPrice('');
      setItemsCount('1');
      await fetchOrders();
    } catch (error) {
      console.error('Erro ao inserir venda:', error);
      setFormError('Não foi possível salvar a venda. Verifique os dados e tente de novo.');
    } finally {
      setInsertLoading(false);
    }
  }

  async function handleDeleteOrder(id: number) {
    const confirmed = window.confirm('Excluir esta venda? Essa ação não pode ser desfeita.');
    if (!confirmed) return;

    try {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      setOrders(prev => prev.filter(o => o.id !== id));
    } catch (error) {
      console.error('Erro ao excluir venda:', error);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setOrders([]);
  }

  // ---------- Tela de login ----------
  if (!session) {
    return (
      <main className="wp-login-screen">
        <PulseLine className="wp-pulse-line-bg" />
        <article className="wp-login-card">
          <header>
            <div className="wp-login-mark">
              <Activity size={26} />
            </div>
            <h1 className="wp-login-title">WooPulse</h1>
            <p className="wp-login-sub">Área restrita de gerenciamento de vendas</p>
          </header>

          <form onSubmit={handleLogin}>
            {loginError && (
              <div className="wp-error-banner" role="alert">
                <AlertCircle size={15} />
                <span>{loginError}</span>
              </div>
            )}

            <div className="wp-field">
              <label htmlFor="email" className="wp-label">E-mail corporativo</label>
              <input
                id="email"
                type="email"
                className="wp-input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="nome@empresa.com"
                autoComplete="username"
              />
            </div>

            <div className="wp-field">
              <label htmlFor="password" className="wp-label">Senha de acesso</label>
              <input
                id="password"
                type="password"
                className="wp-input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            <button type="submit" className="wp-btn-primary">Entrar no painel</button>
          </form>
        </article>
        <Footer />
      </main>
    );
  }

  const filteredOrders = orders.filter(o =>
    o.client_name.toLowerCase().includes(search.toLowerCase())
  );
  const totalRevenue = orders.reduce((sum, o) => sum + o.total_price, 0);
  const pendingCount = orders.filter(o => o.status === 'En attente').length;

  // ---------- Painel ----------
  return (
    <div className="wp-app">
      <header className="wp-header">
        <div className="wp-brand">
          <div className="wp-brand-mark">
            <Activity size={18} />
          </div>
          <span className="wp-brand-name">WooPulse</span>
          <PulseLine className="wp-brand-pulse" />
        </div>
        <div className="wp-header-right">
          <span className="wp-user-email">{session.user?.email}</span>
          <button onClick={handleLogout} className="wp-btn-ghost">Sair</button>
        </div>
      </header>

      <main className="wp-main">
        <section className="wp-kpis">
          <div className="wp-kpi-card">
            <div className="wp-kpi-icon" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
              <Activity size={18} />
            </div>
            <div>
              <p className="wp-kpi-label">Total de vendas</p>
              <p className="wp-kpi-value">{orders.length}</p>
            </div>
          </div>
          <div className="wp-kpi-card">
            <div className="wp-kpi-icon" style={{ background: 'var(--status-delivered-bg)', color: 'var(--status-delivered-text)' }}>
              <DollarSign size={18} />
            </div>
            <div>
              <p className="wp-kpi-label">Receita total</p>
              <p className="wp-kpi-value wp-cell-mono">R$ {totalRevenue.toFixed(2)}</p>
            </div>
          </div>
          <div className="wp-kpi-card">
            <div className="wp-kpi-icon" style={{ background: 'var(--status-pending-bg)', color: 'var(--status-pending-text)' }}>
              <Clock size={18} />
            </div>
            <div>
              <p className="wp-kpi-label">Aguardando</p>
              <p className="wp-kpi-value">{pendingCount}</p>
            </div>
          </div>
        </section>

        <div className="wp-grid">
          <aside className="wp-panel">
            <h2 className="wp-panel-title">
              <PlusCircle size={17} style={{ color: 'var(--accent)' }} /> Nova venda
            </h2>

            {formError && (
              <div className="wp-error-banner" role="alert">
                <AlertCircle size={15} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateOrder}>
              <div className="wp-field">
                <label className="wp-label">Nome do cliente</label>
                <input
                  className="wp-input"
                  type="text"
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  required
                  placeholder="Ex: João Silva"
                />
              </div>
              <div className="wp-field">
                <label className="wp-label">Valor total (R$)</label>
                <input
                  className="wp-input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={totalPrice}
                  onChange={e => setTotalPrice(e.target.value)}
                  required
                  placeholder="0.00"
                />
              </div>
              <div className="wp-field">
                <label className="wp-label">Qtd. de itens</label>
                <input
                  className="wp-input"
                  type="number"
                  min="0"
                  value={itemsCount}
                  onChange={e => setItemsCount(e.target.value)}
                  required
                  placeholder="1"
                />
              </div>
              <div className="wp-field">
                <label className="wp-label">Status</label>
                <select className="wp-select" value={status} onChange={e => setStatus(e.target.value)}>
                  <option value="En attente">Aguardando</option>
                  <option value="Confirmé">Confirmado</option>
                  <option value="Livré">Entregue</option>
                  <option value="Annulé">Cancelado</option>
                </select>
              </div>
              <button type="submit" className="wp-btn-primary" disabled={insertLoading}>
                {insertLoading ? 'Salvando...' : 'Registrar venda'}
              </button>
            </form>
          </aside>

          <section className="wp-table-card">
            <div className="wp-table-head">
              <h2 className="wp-panel-title" style={{ margin: 0 }}>Pedidos recentes</h2>
              <div className="wp-search">
                <Search size={14} />
                <input
                  className="wp-input"
                  type="text"
                  placeholder="Buscar cliente..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <button onClick={fetchOrders} disabled={loading} className="wp-icon-btn">
                <RefreshCw size={13} className={loading ? 'wp-spin' : ''} />
                Atualizar
              </button>
            </div>

            {loading ? (
              <div className="wp-loading-state">Carregando pedidos...</div>
            ) : filteredOrders.length === 0 ? (
              <div className="wp-empty-state">
                <PulseLine className="wp-empty-pulse" />
                <p className="wp-empty-title">
                  {orders.length === 0 ? 'Nenhuma venda ainda' : 'Nenhum resultado'}
                </p>
                <p style={{ margin: 0 }}>
                  {orders.length === 0
                    ? 'Registre a primeira venda no formulário ao lado.'
                    : 'Tente buscar por outro nome de cliente.'}
                </p>
              </div>
            ) : (
              <table className="wp-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Cliente</th>
                    <th>Itens</th>
                    <th>Valor</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th aria-label="Ações"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order, i) => {
                    const meta = statusMeta[order.status] ?? { cls: 'pending', icon: <Clock size={12} /> };
                    return (
                      <tr key={order.id}>
                        <td data-label="#" className="wp-cell-muted">{i + 1}</td>
                        <td data-label="Cliente" className="wp-cell-client">{order.client_name}</td>
                        <td data-label="Itens" className="wp-cell-muted">{order.items_count}</td>
                        <td data-label="Valor" className="wp-cell-mono">R$ {order.total_price.toFixed(2)}</td>
                        <td data-label="Status">
                          <span className="wp-badge" style={{
                            background: `var(--status-${meta.cls}-bg)`,
                            color: `var(--status-${meta.cls}-text)`,
                          }}>
                            {meta.icon} {order.status}
                          </span>
                        </td>
                        <td data-label="Data" className="wp-cell-date">
                          {new Date(order.created_at).toLocaleDateString('pt-BR')}
                        </td>
                        <td data-label="">
                          <button
                            className="wp-row-delete"
                            onClick={() => handleDeleteOrder(order.id)}
                            aria-label={`Excluir venda de ${order.client_name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default App;