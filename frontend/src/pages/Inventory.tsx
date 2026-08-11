import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { StockMovement, Product } from '../types';
import { Boxes, Package, AlertTriangle, Plus, ArrowUpRight, ArrowDownRight, RefreshCw, X } from 'lucide-react';

export const Inventory: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [summary, setSummary] = useState<any>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  // Stock In Modal State
  const [showStockInModal, setShowStockInModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [stockQty, setStockQty] = useState<number>(10);
  const [reason, setReason] = useState('Supplier Stock Purchase Replenishment');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchInventoryData();
  }, [page]);

  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const [sumRes, movRes, prodRes] = await Promise.all([
        api.get('/inventory/summary'),
        api.get(`/inventory/movements?page=${page}&limit=15`),
        api.get('/products?limit=100'),
      ]);

      if (sumRes.data.success) setSummary(sumRes.data.data);
      if (movRes.data.success) {
        setMovements(movRes.data.data);
        if (movRes.data.meta) setMeta(movRes.data.meta);
      }
      if (prodRes.data.success) setProducts(prodRes.data.data);
    } catch (err: any) {
      showToast('Failed to load inventory logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStockInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || stockQty <= 0 || !reason) {
      showToast('Please select product, quantity (> 0), and valid reason', 'warning');
      return;
    }

    setModalLoading(true);
    try {
      const res = await api.post('/inventory/stock-in', {
        product_id: selectedProductId,
        quantity_changed: stockQty,
        reason,
      });

      if (res.data.success) {
        showToast(res.data.message || 'Stock successfully added to inventory!', 'success');
        setShowStockInModal(false);
        setSelectedProductId('');
        setStockQty(10);
        fetchInventoryData();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to add stock', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Warehouse Inventory & Stock Control</h1>
          <p className="page-subtitle">Track real-time stock balances, low-stock warnings, and complete movement audit logs.</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'WAREHOUSE') && (
          <button className="btn btn-primary" onClick={() => setShowStockInModal(true)}>
            <Plus size={16} /> Record Stock IN (+)
          </button>
        )}
      </div>

      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-value">{summary?.totalProducts || 0}</div>
            <div className="stat-label">Total Managed SKUs</div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary-600)' }}>
            <Package size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-value">{summary?.totalStockUnits || 0}</div>
            <div className="stat-label">Total Stock Units</div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
            <Boxes size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ borderColor: summary?.lowStockCount > 0 ? '#fca5a5' : 'var(--neutral-200)' }}>
          <div>
            <div className="stat-value" style={{ color: summary?.lowStockCount > 0 ? 'var(--danger-500)' : 'inherit' }}>
              {summary?.lowStockCount || 0}
            </div>
            <div className="stat-label">Low Stock Alerts</div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--danger-50)', color: 'var(--danger-500)' }}>
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* Grid: Low Stock Alert Section & Stock Movements Log */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem', marginBottom: '1.75rem' }}>
        {/* Low Stock Items Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger-700)' }}>
              <AlertTriangle size={18} /> Critical Low Stock Items ({summary?.lowStockItems?.length || 0})
            </div>
          </div>
          {summary?.lowStockItems?.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--success-700)', fontWeight: 500 }}>
              ✅ All product stock levels are above minimum alert thresholds!
            </div>
          ) : (
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Product / SKU</th>
                    <th>Current Stock</th>
                    <th>Alert Threshold</th>
                    <th>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {summary?.lowStockItems?.map((p: any) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{p.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)', fontFamily: 'monospace' }}>{p.sku}</div>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--danger-500)' }}>
                        {p.current_stock} units
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--neutral-600)' }}>
                        {p.min_stock_alert} units
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>{p.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Stock Movements Audit History */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Stock Movement Audit History</div>
            <button className="btn btn-secondary btn-sm" onClick={fetchInventoryData}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
          {loading ? (
            <div className="skeleton" style={{ height: '200px' }}></div>
          ) : movements.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--neutral-500)' }}>No stock movement logs recorded.</div>
          ) : (
            <>
              <div className="table-container" style={{ border: 'none' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Reason / Context</th>
                      <th>Operator</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movements.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <span className={`badge badge-${m.movement_type === 'IN' ? 'success' : 'danger'}`}>
                            {m.movement_type === 'IN' ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                                <ArrowUpRight size={12} /> IN
                              </span>
                            ) : (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                                <ArrowDownRight size={12} /> OUT
                              </span>
                            )}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{m.product_name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)', fontFamily: 'monospace' }}>{m.product_sku}</div>
                        </td>
                        <td style={{ fontWeight: 700, color: m.movement_type === 'IN' ? 'var(--success-700)' : 'var(--danger-700)' }}>
                          {m.movement_type === 'IN' ? `+${m.quantity_changed}` : `-${m.quantity_changed}`}
                        </td>
                        <td style={{ fontSize: '0.8rem' }}>{m.reason}</td>
                        <td style={{ fontSize: '0.78rem' }}>{m.created_by_name || 'System'}</td>
                        <td style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>
                          {new Date(m.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderTop: '1px solid var(--neutral-200)',
                  backgroundColor: 'var(--neutral-50)',
                }}
              >
                <div style={{ fontSize: '0.78rem', color: 'var(--neutral-600)' }}>
                  Page {meta.page} of {meta.totalPages} ({meta.total} Movement Logs)
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page >= meta.totalPages}
                    onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Stock IN Modal */}
      {showStockInModal && (
        <div className="modal-overlay" onClick={() => setShowStockInModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700 }}>Record Manual Stock Replenishment (IN)</h3>
              <button onClick={() => setShowStockInModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleStockInSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Target Product *</label>
                  <select
                    className="form-control"
                    required
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                  >
                    <option value="">-- Choose Product SKU --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (SKU: {p.sku}) — Current Stock: {p.current_stock}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Quantity to Add (IN) *</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    required
                    value={stockQty}
                    onChange={(e) => setStockQty(parseInt(e.target.value, 10) || 0)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Reason / Supplier Order Reference *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Supplier Shipment Purchase PO #4092"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowStockInModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-success" disabled={modalLoading}>
                  {modalLoading ? 'Adding Stock...' : 'Confirm Stock Addition (+)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
