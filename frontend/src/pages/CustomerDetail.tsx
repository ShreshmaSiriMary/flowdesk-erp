import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Customer, CustomerFollowup, SalesChallan } from '../types';
import {
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  Plus,
  FileSpreadsheet,
  MessageSquare,
  CheckCircle2,
  X,
} from 'lucide-react';

export const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [followups, setFollowups] = useState<CustomerFollowup[]>([]);
  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [loading, setLoading] = useState(true);

  // Followup Modal
  const [showFollowupModal, setShowFollowupModal] = useState(false);
  const [note, setNote] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [statusAtTime, setStatusAtTime] = useState<string>('ACTIVE');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  const fetchCustomerDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/customers/${id}`);
      if (res.data.success) {
        setCustomer(res.data.data.customer);
        setFollowups(res.data.data.followups);
        setChallans(res.data.data.challans);
        if (res.data.data.customer) {
          setStatusAtTime(res.data.data.customer.status);
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load customer profile details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note || !followupDate) {
      showToast('Please enter both note content and follow-up date', 'warning');
      return;
    }

    setModalLoading(true);
    try {
      const res = await api.post('/followups', {
        customer_id: id,
        note,
        followup_date: followupDate,
        status_at_time: statusAtTime,
      });

      if (res.data.success) {
        showToast('Follow-up activity recorded!', 'success');
        setShowFollowupModal(false);
        setNote('');
        setFollowupDate('');
        fetchCustomerDetails();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to record follow-up note', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton" style={{ height: '300px' }}></div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <h2>Customer Record Not Found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/customers')} style={{ marginTop: '1rem' }}>
          Back to Directory
        </button>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header & Back Action */}
      <div style={{ marginBottom: '1.25rem' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/customers')} style={{ marginBottom: '0.75rem' }}>
          <ArrowLeft size={14} /> Back to Customers Directory
        </button>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '12px',
                backgroundColor: 'var(--primary-50)',
                color: 'var(--primary-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1.5rem',
                border: '1px solid var(--primary-100)',
              }}
            >
              {customer.name.charAt(0)}
            </div>
            <div>
              <h1 className="page-title">{customer.name}</h1>
              <div style={{ fontSize: '0.9rem', color: 'var(--neutral-500)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                <Building2 size={16} /> <strong>{customer.business_name}</strong>
                <span className="badge badge-primary">{customer.customer_type}</span>
                <span className={`badge badge-${customer.status === 'ACTIVE' ? 'success' : customer.status === 'LEAD' ? 'warning' : 'neutral'}`}>
                  {customer.status}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
              <>
                <button className="btn btn-secondary" onClick={() => setShowFollowupModal(true)}>
                  <MessageSquare size={16} /> Log Follow-up Note
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate(`/challans/create?customer_id=${customer.id}`)}
                >
                  <Plus size={16} /> Create Sales Challan
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Customer Info Card Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div className="card">
          <div className="card-title" style={{ fontSize: '0.9rem', color: 'var(--neutral-500)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Contact & Business Info
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={16} style={{ color: 'var(--neutral-400)' }} />
              <span>{customer.mobile}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} style={{ color: 'var(--neutral-400)' }} />
              <span>{customer.email}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={16} style={{ color: 'var(--neutral-400)', flexShrink: 0 }} />
              <span>{customer.address}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title" style={{ fontSize: '0.9rem', color: 'var(--neutral-500)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Financial & Tax Verification
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>GST Identification Number:</div>
              <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.95rem', color: 'var(--neutral-900)' }}>
                {customer.gst_number || 'No GST Registered'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>Account Notes:</div>
              <div style={{ color: 'var(--neutral-700)', fontSize: '0.85rem' }}>
                {customer.notes || 'No custom notes provided.'}
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ backgroundColor: 'var(--primary-50)', borderColor: 'var(--primary-100)' }}>
          <div className="card-title" style={{ fontSize: '0.9rem', color: 'var(--primary-700)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            CRM Next Follow-Up Schedule
          </div>
          <div>
            {customer.next_followup_date ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-700)', fontWeight: 700, fontSize: '1.25rem' }}>
                <Calendar size={22} /> {new Date(customer.next_followup_date).toLocaleDateString(undefined, { dateStyle: 'full' })}
              </div>
            ) : (
              <div style={{ color: 'var(--neutral-500)', fontSize: '0.875rem' }}>No upcoming follow-up scheduled.</div>
            )}
            <button
              className="btn btn-primary btn-sm"
              style={{ marginTop: '1rem', width: '100%' }}
              onClick={() => setShowFollowupModal(true)}
            >
              Schedule Next Follow-Up
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Followup History Timeline & Customer Sales Challans */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
        {/* Timeline Feed Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} /> CRM Follow-up Timeline History ({followups.length})
            </div>
          </div>
          {followups.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--neutral-500)' }}>
              No follow-up activity notes recorded for this customer yet.
            </div>
          ) : (
            <div className="timeline">
              {followups.map((f) => (
                <div key={f.id} className="timeline-item">
                  <div className="timeline-dot"></div>
                  <div style={{ background: 'var(--neutral-50)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--neutral-900)' }}>
                        Logged by {f.created_by_name || 'Sales Officer'}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--neutral-500)' }}>
                        {new Date(f.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--neutral-700)', lineHeight: 1.5 }}>{f.note}</p>
                    <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--neutral-500)' }}>Status at time:</span>
                      <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>{f.status_at_time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Customer Challans Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileSpreadsheet size={18} /> Customer Sales Challans ({challans.length})
            </div>
          </div>
          {challans.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--neutral-500)' }}>
              No sales challans created for this customer.
            </div>
          ) : (
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Challan No</th>
                    <th>Date</th>
                    <th>Qty</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {challans.map((ch) => (
                    <tr key={ch.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/challans/${ch.id}`)}>
                      <td style={{ fontWeight: 600, color: 'var(--primary-600)' }}>{ch.challan_number}</td>
                      <td style={{ fontSize: '0.8rem' }}>{new Date(ch.created_at).toLocaleDateString()}</td>
                      <td>{ch.total_quantity}</td>
                      <td style={{ fontWeight: 600 }}>₹{parseFloat(ch.total_amount as any).toLocaleString()}</td>
                      <td>
                        <span className={`badge badge-${ch.status === 'CONFIRMED' ? 'success' : ch.status === 'DRAFT' ? 'warning' : 'danger'}`}>
                          {ch.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Follow-Up Modal */}
      {showFollowupModal && (
        <div className="modal-overlay" onClick={() => setShowFollowupModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700 }}>Record Customer Follow-up Note</h3>
              <button onClick={() => setShowFollowupModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddFollowup}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Follow-Up Conversation Note *</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    required
                    placeholder="Log summary of customer call, price negotiations, feedback, or delivery preferences..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Next Follow-up Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      required
                      value={followupDate}
                      onChange={(e) => setFollowupDate(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Update Customer Status</label>
                    <select
                      className="form-control"
                      value={statusAtTime}
                      onChange={(e) => setStatusAtTime(e.target.value)}
                    >
                      <option value="LEAD">Lead</option>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowFollowupModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={modalLoading}>
                  {modalLoading ? 'Saving...' : 'Save Follow-up Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
