import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { SalesChallan, SalesChallanItem } from '../types';
import { ArrowLeft, Printer, CheckCircle2, XCircle, FileText, Zap, Building2, UserCheck, Calendar } from 'lucide-react';

export const ChallanDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [challan, setChallan] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchChallanDetails();
  }, [id]);

  const fetchChallanDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/challans/${id}`);
      if (res.data.success) {
        setChallan(res.data.data.challan);
        setItems(res.data.data.items);
      }
    } catch (err: any) {
      showToast('Failed to load sales challan document details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!window.confirm(`Confirm Sales Challan ${challan.challan_number}? Stock availability will be checked and deducted atomically.`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post(`/challans/${id}/confirm`);
      if (res.data.success) {
        showToast(res.data.message || 'Challan successfully confirmed!', 'success');
        fetchChallanDetails();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Stock transaction failed during confirmation.';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm(`Cancel Sales Challan ${challan.challan_number}? If previously confirmed, deducted stock will be restored to warehouse inventory.`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post(`/challans/${id}/cancel`);
      if (res.data.success) {
        showToast(res.data.message || 'Challan cancelled.', 'warning');
        fetchChallanDetails();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to cancel challan', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton" style={{ height: '400px' }}></div>
      </div>
    );
  }

  if (!challan) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <h2>Sales Challan Document Not Found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/challans')} style={{ marginTop: '1rem' }}>
          Back to Register
        </button>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header Actions */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/challans')}>
          <ArrowLeft size={14} /> Back to Register
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print Delivery Note
          </button>

          {challan.status === 'DRAFT' && (user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'ACCOUNTS') && (
            <>
              <button className="btn btn-danger" onClick={handleCancel} disabled={actionLoading}>
                <XCircle size={16} /> Cancel Challan
              </button>
              <button className="btn btn-success" onClick={handleConfirm} disabled={actionLoading}>
                <CheckCircle2 size={16} /> Confirm & Deduct Stock
              </button>
            </>
          )}

          {challan.status === 'CONFIRMED' && (user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'ACCOUNTS') && (
            <button className="btn btn-danger" onClick={handleCancel} disabled={actionLoading}>
              <XCircle size={16} /> Cancel & Restore Stock
            </button>
          )}
        </div>
      </div>

      {/* Printable Challan Document Card */}
      <div
        className="card"
        style={{
          backgroundColor: '#ffffff',
          padding: '2.5rem',
          maxWidth: '900px',
          margin: '0 auto',
          border: '1px solid var(--neutral-300)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        {/* Document Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--neutral-200)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-600)', marginBottom: '0.25rem' }}>
              <Zap size={24} />
              <span style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--neutral-900)' }}>FlowDesk Distribution Ltd.</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>
              102 Wholesale Logistics Hub, MIDC Industrial Area, Mumbai 400093
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>
              GSTIN: 27AAACF10001Z8 • Phone: +91 22 2890 0000
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--neutral-400)' }}>
              DELIVERY CHALLAN
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-600)', fontFamily: 'monospace', margin: '0.2rem 0' }}>
              {challan.challan_number}
            </div>
            <span className={`badge badge-${challan.status === 'CONFIRMED' ? 'success' : challan.status === 'DRAFT' ? 'warning' : 'danger'}`}>
              STATUS: {challan.status}
            </span>
          </div>
        </div>

        {/* Customer & Document Meta Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem', fontSize: '0.875rem' }}>
          <div style={{ backgroundColor: 'var(--neutral-50)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--neutral-500)', marginBottom: '0.5rem' }}>
              CONSIGNEE / CUSTOMER DETAILS
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--neutral-900)' }}>{challan.customer_name}</div>
            <div style={{ fontWeight: 600, color: 'var(--neutral-700)' }}>{challan.customer_business}</div>
            <div style={{ color: 'var(--neutral-600)', marginTop: '0.35rem' }}>{challan.customer_address}</div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--neutral-600)' }}>
              Phone: {challan.customer_mobile} • GST: {challan.customer_gst || 'N/A'}
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--neutral-50)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--neutral-500)', marginBottom: '0.5rem' }}>
              DISPATCH REFERENCE METADATA
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--neutral-500)' }}>Issue Date:</span>
                <span style={{ fontWeight: 600 }}>{new Date(challan.created_at).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--neutral-500)' }}>Issued By Officer:</span>
                <span style={{ fontWeight: 600 }}>{challan.created_by_name || 'System'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--neutral-500)' }}>Stock Status:</span>
                <span style={{ fontWeight: 600, color: challan.status === 'CONFIRMED' ? 'var(--success-700)' : 'var(--warning-700)' }}>
                  {challan.status === 'CONFIRMED' ? 'Deducted from Inventory' : 'Draft Reserved'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Snapshot Items Table */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--neutral-500)', marginBottom: '0.65rem' }}>
            Snapshot Items Breakdown (Audit Lock Protected)
          </div>
          <div className="table-container" style={{ border: '1px solid var(--neutral-200)' }}>
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>Snapshot Item Description</th>
                  <th>SKU Code</th>
                  <th>Unit Price</th>
                  <th style={{ textAlign: 'center' }}>Quantity</th>
                  <th style={{ textAlign: 'right' }}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{item.product_name_snapshot}</div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{item.sku_snapshot}</td>
                    <td>₹{item.unit_price_snapshot.toFixed(2)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{item.line_total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals Summary */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2.5rem' }}>
          <div style={{ width: '300px', backgroundColor: 'var(--neutral-50)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--neutral-600)' }}>Total Quantity:</span>
              <span style={{ fontWeight: 700 }}>{challan.total_quantity} units</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 800, color: 'var(--neutral-900)', borderTop: '1px solid var(--neutral-300)', paddingTop: '0.5rem' }}>
              <span>Total Amount:</span>
              <span style={{ color: 'var(--primary-600)' }}>₹{challan.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', paddingTop: '2rem', borderTop: '1px dashed var(--neutral-300)', fontSize: '0.8rem', color: 'var(--neutral-500)' }}>
          <div>
            <div style={{ height: '40px' }}></div>
            <div style={{ borderTop: '1px solid var(--neutral-300)', paddingTop: '0.35rem' }}>
              Received in Good Condition (Consignee Signature)
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ height: '40px' }}></div>
            <div style={{ borderTop: '1px solid var(--neutral-300)', paddingTop: '0.35rem' }}>
              For FlowDesk Distribution Ltd. (Authorized Signatory)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
