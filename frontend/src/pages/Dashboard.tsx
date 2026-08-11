import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import {
  Users,
  Package,
  AlertTriangle,
  FileSpreadsheet,
  TrendingUp,
  Boxes,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="stats-grid">
          {[1, 2, 4, 5].map((i) => (
            <div key={i} className="card skeleton" style={{ height: '100px' }}></div>
          ))}
        </div>
      </div>
    );
  }

  const { metrics, recentChallans, recentMovements, lowStockAlerts, upcomingFollowupList } = data || {};

  return (
    <div className="page-container">
      {/* Top Banner */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Operations Portal Dashboard</h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user?.name}</strong> ({user?.role} Role). Here is your real-time wholesale operations overview.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
            <button className="btn btn-primary" onClick={() => navigate('/challans/create')}>
              <Plus size={16} /> New Sales Challan
            </button>
          )}
          {(user?.role === 'ADMIN' || user?.role === 'WAREHOUSE') && (
            <button className="btn btn-secondary" onClick={() => navigate('/inventory')}>
              <Boxes size={16} /> Manage Inventory
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-value">{metrics?.totalCustomers || 0}</div>
            <div className="stat-label">Total Customers</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--success-500)', fontWeight: 600, marginTop: '0.2rem' }}>
              {metrics?.activeCustomers || 0} Active Customers
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary-600)' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-value">{metrics?.totalProducts || 0}</div>
            <div className="stat-label">Total Catalog Products</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--neutral-500)', fontWeight: 500, marginTop: '0.2rem' }}>
              {metrics?.totalStockUnits || 0} Units In Stock
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
            <Package size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ borderColor: metrics?.lowStockCount > 0 ? '#fca5a5' : 'var(--neutral-200)' }}>
          <div>
            <div className="stat-value" style={{ color: metrics?.lowStockCount > 0 ? 'var(--danger-500)' : 'inherit' }}>
              {metrics?.lowStockCount || 0}
            </div>
            <div className="stat-label">Low Stock Alerts</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--danger-500)', fontWeight: 600, marginTop: '0.2rem' }}>
              Requires Reorder Attention
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--danger-50)', color: 'var(--danger-500)' }}>
            <AlertTriangle size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-value">₹{(metrics?.totalRevenue || 0).toLocaleString()}</div>
            <div className="stat-label">Confirmed Revenue</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--warning-700)', fontWeight: 600, marginTop: '0.2rem' }}>
              {metrics?.draftChallans || 0} Draft Challans Pending
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: '#fffbeb', color: '#f59e0b' }}>
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* Low Stock Warning Banner if any */}
      {lowStockAlerts && lowStockAlerts.length > 0 && (
        <div
          style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fca5a5',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={20} style={{ color: 'var(--danger-500)' }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#991b1b' }}>
                Inventory Alert: {lowStockAlerts.length} product(s) are below minimum alert quantity!
              </div>
              <div style={{ fontSize: '0.8rem', color: '#7f1d1d' }}>
                Items: {lowStockAlerts.map((p: any) => `${p.name} (${p.current_stock}/${p.min_stock_alert})`).join(', ')}
              </div>
            </div>
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => navigate('/inventory')}>
            Replenish Stock
          </button>
        </div>
      )}

      {/* Main Grid: Recent Challans & Stock Movements */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem', marginBottom: '1.75rem' }}>
        {/* Recent Challans Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Sales Challans</div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/challans')}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          {recentChallans?.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--neutral-500)' }}>No sales challans issued yet.</div>
          ) : (
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Challan No</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentChallans?.map((c: any) => (
                    <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/challans/${c.id}`)}>
                      <td style={{ fontWeight: 600, color: 'var(--primary-600)' }}>{c.challan_number}</td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{c.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>{c.customer_business}</div>
                      </td>
                      <td style={{ fontWeight: 600 }}>₹{c.total_amount.toLocaleString()}</td>
                      <td>
                        <span className={`badge badge-${c.status === 'CONFIRMED' ? 'success' : c.status === 'DRAFT' ? 'warning' : 'danger'}`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Stock Movements Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Inventory Stock Activity</div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/inventory')}>
              Audit Log <ArrowRight size={14} />
            </button>
          </div>
          {recentMovements?.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--neutral-500)' }}>No stock movements recorded.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentMovements?.map((m: any) => (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    backgroundColor: 'var(--neutral-50)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className={`badge badge-${m.movement_type === 'IN' ? 'success' : 'danger'}`}>
                      {m.movement_type === 'IN' ? '+ IN' : '- OUT'}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--neutral-800)' }}>{m.product_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>{m.reason}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: m.movement_type === 'IN' ? 'var(--success-700)' : 'var(--danger-700)' }}>
                      {m.movement_type === 'IN' ? `+${m.quantity_changed}` : `-${m.quantity_changed}`} units
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--neutral-400)' }}>
                      By {m.created_by_name || 'System'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Customer Follow-ups Agenda */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Upcoming CRM Follow-up Reminders</div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/followups')}>
            Open Follow-up Agenda <ArrowRight size={14} />
          </button>
        </div>
        {upcomingFollowupList?.length === 0 ? (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--neutral-500)' }}>No pending follow-ups scheduled.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {upcomingFollowupList?.map((f: any) => (
              <div
                key={f.id}
                style={{
                  border: '1px solid var(--neutral-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary-600)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={12} /> {f.next_followup_date}
                  </span>
                  <span className={`badge badge-${f.status === 'ACTIVE' ? 'success' : 'neutral'}`}>{f.status}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--neutral-900)' }}>{f.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>{f.business_name} • {f.mobile}</div>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', marginTop: '0.65rem', fontSize: '0.75rem' }}
                  onClick={() => navigate(`/customers/${f.id}`)}
                >
                  Log Follow-up Note
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
