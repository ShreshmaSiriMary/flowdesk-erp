import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { CustomerFollowup, Customer } from '../types';
import { CalendarCheck, Clock, Plus, Phone, MessageSquare, Building2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Followups: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [followups, setFollowups] = useState<CustomerFollowup[]>([]);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [note, setNote] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchFollowupData();
  }, [page]);

  const fetchFollowupData = async () => {
    setLoading(true);
    try {
      const [listRes, upRes, custRes] = await Promise.all([
        api.get(`/followups?page=${page}&limit=10`),
        api.get('/followups/upcoming?limit=6'),
        api.get('/customers?limit=100'),
      ]);

      if (listRes.data.success) {
        setFollowups(listRes.data.data);
        if (listRes.data.meta) setMeta(listRes.data.meta);
      }
      if (upRes.data.success) setUpcoming(upRes.data.data);
      if (custRes.data.success) setCustomers(custRes.data.data);
    } catch (err: any) {
      showToast('Failed to load follow-up activities', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !note || !followupDate) {
      showToast('Please select customer, fill note content, and date', 'warning');
      return;
    }

    setModalLoading(true);
    try {
      const res = await api.post('/followups', {
        customer_id: selectedCustomerId,
        note,
        followup_date: followupDate,
      });

      if (res.data.success) {
        showToast('Customer follow-up logged!', 'success');
        setShowModal(false);
        setNote('');
        setFollowupDate('');
        setSelectedCustomerId('');
        fetchFollowupData();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to record follow-up', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">CRM Follow-Up & Sales Agenda</h1>
          <p className="page-subtitle">Schedule client check-ins, record conversation logs, and view upcoming follow-up reminders.</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Log Follow-up Note
          </button>
        )}
      </div>

      {/* Upcoming Reminders Section */}
      <div className="card" style={{ marginBottom: '1.75rem' }}>
        <div className="card-header">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-700)' }}>
            <Clock size={18} /> Upcoming Scheduled Client Reminders ({upcoming.length})
          </div>
        </div>
        {upcoming.length === 0 ? (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--neutral-500)' }}>No pending reminders scheduled.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {upcoming.map((item) => (
              <div
                key={item.customer_id}
                style={{
                  border: '1px solid var(--neutral-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '1rem',
                  backgroundColor: 'var(--neutral-50)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary-600)' }}>
                    📅 {new Date(item.next_followup_date).toLocaleDateString()}
                  </span>
                  <span className="badge badge-primary">{item.customer_status}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--neutral-900)' }}>{item.customer_name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--neutral-500)', marginBottom: '0.5rem' }}>
                  {item.customer_business} • {item.customer_mobile}
                </div>
                {item.last_note && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--neutral-700)', fontStyle: 'italic', backgroundColor: '#ffffff', padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid var(--neutral-200)' }}>
                    "{item.last_note}"
                  </div>
                )}
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.75rem' }}
                  onClick={() => navigate(`/customers/${item.customer_id}`)}
                >
                  View Customer Timeline
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* History Log Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: '1.25rem 1.5rem', marginBottom: 0 }}>
          <div className="card-title">All Customer Follow-Up Activity Logs</div>
        </div>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            <div className="skeleton" style={{ height: '240px' }}></div>
          </div>
        ) : followups.length === 0 ? (
          <div className="empty-state">
            <MessageSquare className="empty-state-icon" />
            <div className="empty-state-title">No Follow-up Logs Found</div>
            <div className="empty-state-desc">Record client interaction logs to build a complete customer communication history.</div>
          </div>
        ) : (
          <>
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer Client</th>
                    <th>Conversation Note</th>
                    <th>Next Follow-up</th>
                    <th>Status at Time</th>
                    <th>Logged By</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {followups.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <div
                          style={{ fontWeight: 600, color: 'var(--primary-600)', cursor: 'pointer' }}
                          onClick={() => navigate(`/customers/${f.customer_id}`)}
                        >
                          {f.customer_name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>{f.customer_business}</div>
                      </td>
                      <td style={{ maxWidth: '350px' }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--neutral-800)', lineHeight: 1.4 }}>{f.note}</div>
                      </td>
                      <td style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary-700)' }}>
                        {new Date(f.followup_date).toLocaleDateString()}
                      </td>
                      <td>
                        <span className="badge badge-neutral">{f.status_at_time}</span>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>{f.created_by_name || 'Sales Officer'}</td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>
                        {new Date(f.created_at).toLocaleString()}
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
                Page {meta.page} of {meta.totalPages} ({meta.total} Total Follow-up Logs)
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  Previous
                </button>
                <button className="btn btn-secondary btn-sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}>
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700 }}>Record Customer Follow-up Note</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Customer Client *</label>
                  <select
                    className="form-control"
                    required
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                  >
                    <option value="">-- Choose Customer --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.business_name})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Conversation Note *</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    required
                    placeholder="Summary of sales discussion, quote request, or payment terms..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Next Follow-up Reminder Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={followupDate}
                    onChange={(e) => setFollowupDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={modalLoading}>
                  {modalLoading ? 'Saving...' : 'Save Follow-up Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
