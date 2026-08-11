import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { SalesChallan, ChallanStatus } from '../types';
import { Plus, Search, FileSpreadsheet, Eye, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

export const Challans: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  useEffect(() => {
    fetchChallans();
  }, [page, statusFilter]);

  const fetchChallans = async (searchQuery = search) => {
    setLoading(true);
    try {
      let url = `/challans?page=${page}&limit=10`;
      if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
      if (statusFilter) url += `&status=${statusFilter}`;

      const res = await api.get(url);
      if (res.data.success) {
        setChallans(res.data.data);
        if (res.data.meta) setMeta(res.data.meta);
      }
    } catch (err: any) {
      showToast('Failed to load sales challan directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchChallans(search);
  };

  const handleConfirmChallan = async (e: React.MouseEvent, id: string, challanNum: string) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to CONFIRM Sales Challan ${challanNum}? This will atomically check stock availability and deduct quantities from warehouse inventory.`)) {
      return;
    }

    try {
      const res = await api.post(`/challans/${id}/confirm`);
      if (res.data.success) {
        showToast(res.data.message || `Challan ${challanNum} confirmed successfully!`, 'success');
        fetchChallans();
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to confirm sales challan';
      showToast(errMsg, 'error');
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Challans Register</h1>
          <p className="page-subtitle">Generate dispatch notes, manage draft orders, and execute stock-deducting confirm operations.</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'ACCOUNTS') && (
          <button className="btn btn-primary" onClick={() => navigate('/challans/create')}>
            <Plus size={16} /> Create Sales Challan
          </button>
        )}
      </div>

      {/* Search & Status Filter */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--neutral-400)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search by challan number (SC-2026-00001), customer, or business name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '160px' }}>
            <select className="form-control" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              <option value="DRAFT">DRAFT (Stock Reserved)</option>
              <option value="CONFIRMED">CONFIRMED (Stock Deducted)</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <button type="submit" className="btn btn-secondary">Filter</button>
        </form>
      </div>

      {/* Challans Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            <div className="skeleton" style={{ height: '240px' }}></div>
          </div>
        ) : challans.length === 0 ? (
          <div className="empty-state">
            <FileSpreadsheet className="empty-state-icon" />
            <div className="empty-state-title">No Sales Challans Found</div>
            <div className="empty-state-desc">Create your first wholesale sales challan to start issuing customer delivery notes.</div>
            {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
              <button className="btn btn-primary" onClick={() => navigate('/challans/create')}>
                <Plus size={16} /> Create First Challan
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Challan Number</th>
                    <th>Customer Client</th>
                    <th>Total Qty</th>
                    <th>Total Amount</th>
                    <th>Created By</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {challans.map((ch) => (
                    <tr key={ch.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/challans/${ch.id}`)}>
                      <td style={{ fontWeight: 700, color: 'var(--primary-600)', fontFamily: 'monospace' }}>
                        {ch.challan_number}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{ch.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>{ch.customer_business}</div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{ch.total_quantity} items</td>
                      <td style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>
                        ₹{parseFloat(ch.total_amount as any).toLocaleString()}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--neutral-600)' }}>
                        {ch.created_by_name || 'Sales Officer'}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>
                        {new Date(ch.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <span className={`badge badge-${ch.status === 'CONFIRMED' ? 'success' : ch.status === 'DRAFT' ? 'warning' : 'danger'}`}>
                          {ch.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                          <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); navigate(`/challans/${ch.id}`); }}>
                            <Eye size={14} /> View Note
                          </button>
                          {ch.status === 'DRAFT' && (user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'ACCOUNTS') && (
                            <button
                              className="btn btn-success btn-sm"
                              onClick={(e) => handleConfirmChallan(e, ch.id, ch.challan_number)}
                            >
                              <CheckCircle2 size={14} /> Confirm
                            </button>
                          )}
                        </div>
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
                padding: '0.85rem 1.25rem',
                borderTop: '1px solid var(--neutral-200)',
                backgroundColor: 'var(--neutral-50)',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: 'var(--neutral-600)' }}>
                Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} Total Challans)
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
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
  );
};
