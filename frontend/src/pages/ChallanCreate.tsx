import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Customer, Product } from '../types';
import { ArrowLeft, Plus, Trash2, AlertTriangle, CheckCircle2, Save, ShoppingCart } from 'lucide-react';

interface SelectedItem {
  product_id: string;
  product_name: string;
  sku: string;
  unit_price: number;
  current_stock: number;
  quantity: number;
}

export const ChallanCreate: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(searchParams.get('customer_id') || '');
  const [items, setItems] = useState<SelectedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers?limit=100'),
        api.get('/products?limit=100'),
      ]);

      if (custRes.data.success) setCustomers(custRes.data.data);
      if (prodRes.data.success) setProducts(prodRes.data.data);
    } catch (err: any) {
      showToast('Failed to load customers and products list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItemRow = () => {
    if (products.length === 0) return;
    const defaultProduct = products[0];
    setItems((prev) => [
      ...prev,
      {
        product_id: defaultProduct.id,
        product_name: defaultProduct.name,
        sku: defaultProduct.sku,
        unit_price: defaultProduct.unit_price,
        current_stock: defaultProduct.current_stock,
        quantity: 1,
      },
    ]);
  };

  const handleProductChange = (index: number, productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    setItems((prev) => {
      const copy = [...prev];
      copy[index] = {
        product_id: prod.id,
        product_name: prod.name,
        sku: prod.sku,
        unit_price: prod.unit_price,
        current_stock: prod.current_stock,
        quantity: copy[index]?.quantity || 1,
      };
      return copy;
    });
  };

  const handleQuantityChange = (index: number, qty: number) => {
    const safeQty = Math.max(1, qty);
    setItems((prev) => {
      const copy = [...prev];
      copy[index].quantity = safeQty;
      return copy;
    });
  };

  const handleRemoveRow = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const calculateTotalQuantity = () => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  const calculateGrandTotal = () => {
    return items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  };

  // Check if any line item exceeds warehouse current stock
  const stockExceededItems = items.filter((item) => item.quantity > item.current_stock);

  const handleSubmitChallan = async (confirmImmediately = false) => {
    if (!selectedCustomerId) {
      showToast('Please select a customer for this challan', 'warning');
      return;
    }

    if (items.length === 0) {
      showToast('Please add at least one product item to the challan', 'warning');
      return;
    }

    setSubmitting(true);

    try {
      // Step 1: Create Challan (Saved as DRAFT)
      const payload = {
        customer_id: selectedCustomerId,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      };

      const res = await api.post('/challans', payload);
      if (res.data.success) {
        const createdChallan = res.data.data;

        if (confirmImmediately) {
          // Attempt immediate confirmation (triggers backend transactional stock check!)
          try {
            const confirmRes = await api.post(`/challans/${createdChallan.id}/confirm`);
            if (confirmRes.data.success) {
              showToast(`Challan ${createdChallan.challan_number} created and CONFIRMED! Stock updated.`, 'success');
              navigate(`/challans/${createdChallan.id}`);
            }
          } catch (confirmErr: any) {
            const errDetail = confirmErr.response?.data?.message || 'Challan created as DRAFT, but confirmation failed due to stock limits.';
            showToast(errDetail, 'error');
            navigate(`/challans/${createdChallan.id}`);
          }
        } else {
          showToast(`Challan ${createdChallan.challan_number} saved as DRAFT. Stock remains unchanged.`, 'success');
          navigate(`/challans/${createdChallan.id}`);
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create sales challan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton" style={{ height: '300px' }}></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.25rem' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/challans')} style={{ marginBottom: '0.75rem' }}>
          <ArrowLeft size={14} /> Back to Sales Register
        </button>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="page-title">New Sales Challan Creator</h1>
            <p className="page-subtitle">Select customer, pick items, verify live warehouse stock, and issue delivery note.</p>
          </div>
        </div>
      </div>

      {/* Main Form Container */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        {/* Left Column: Customer Selection & Items Builder */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Customer Selection Card */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: '0.85rem' }}>1. Customer Client Information</div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Select Customer Account *</label>
              <select
                className="form-control"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
              >
                <option value="">-- Choose Customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.business_name}) — {c.customer_type} • GST: {c.gst_number || 'N/A'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Items Selector Card */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">2. Select Products & Quantities</div>
              <button className="btn btn-secondary btn-sm" onClick={handleAddItemRow}>
                <Plus size={14} /> Add Product Line Item
              </button>
            </div>

            {items.length === 0 ? (
              <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--neutral-500)' }}>
                <ShoppingCart size={36} style={{ color: 'var(--neutral-400)', marginBottom: '0.5rem' }} />
                <div>No product line items added yet.</div>
                <button className="btn btn-primary btn-sm" onClick={handleAddItemRow} style={{ marginTop: '0.75rem' }}>
                  <Plus size={14} /> Add First Product Item
                </button>
              </div>
            ) : (
              <div className="table-container" style={{ border: 'none' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: '40%' }}>Product</th>
                      <th>Available Stock</th>
                      <th>Unit Price</th>
                      <th style={{ width: '110px' }}>Quantity</th>
                      <th>Line Total</th>
                      <th style={{ width: '40px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => {
                      const lineTotal = item.quantity * item.unit_price;
                      const isOverStock = item.quantity > item.current_stock;
                      return (
                        <tr key={index}>
                          <td>
                            <select
                              className="form-control"
                              value={item.product_id}
                              onChange={(e) => handleProductChange(index, e.target.value)}
                            >
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} ({p.sku})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <span className={`badge badge-${isOverStock ? 'danger' : 'success'}`}>
                              {item.current_stock} units
                            </span>
                          </td>
                          <td style={{ fontWeight: 500 }}>
                            ₹{item.unit_price.toFixed(2)}
                          </td>
                          <td>
                            <input
                              type="number"
                              min="1"
                              className="form-control"
                              style={{ borderColor: isOverStock ? 'var(--danger-500)' : 'var(--neutral-300)' }}
                              value={item.quantity}
                              onChange={(e) => handleQuantityChange(index, parseInt(e.target.value, 10) || 1)}
                            />
                          </td>
                          <td style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>
                            ₹{lineTotal.toFixed(2)}
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleRemoveRow(index)}
                              style={{ background: 'none', border: 'none', color: 'var(--danger-500)', cursor: 'pointer' }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Live Stock Warning Alert Banner */}
          {stockExceededItems.length > 0 && (
            <div
              style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fca5a5',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.25rem',
                color: '#991b1b',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                <AlertTriangle size={18} /> Stock Availability Warning
              </div>
              <p style={{ fontSize: '0.85rem' }}>
                The following requested product quantities exceed current warehouse stock:
              </p>
              <ul style={{ marginTop: '0.35rem', paddingLeft: '1.25rem', fontSize: '0.82rem' }}>
                {stockExceededItems.map((item, idx) => (
                  <li key={idx}>
                    <strong>{item.product_name}</strong> — Requested: {item.quantity}, Available in warehouse: {item.current_stock} units.
                  </li>
                ))}
              </ul>
              <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', fontStyle: 'italic', color: '#7f1d1d' }}>
                Note: You can save this challan as <strong>DRAFT</strong> (which does not affect stock), but clicking <strong>Confirm Challan</strong> will be rejected by the backend.
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Order Summary & Actions */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 'calc(var(--topbar-height) + 1.5rem)' }}>
            <div className="card-title" style={{ marginBottom: '1rem', borderBottom: '1px solid var(--neutral-100)', paddingBottom: '0.75rem' }}>
              Challan Summary
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--neutral-600)' }}>
                <span>Line Items Count:</span>
                <span style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{items.length} lines</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--neutral-600)' }}>
                <span>Total Quantity:</span>
                <span style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{calculateTotalQuantity()} units</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 700, color: 'var(--neutral-900)', borderTop: '1px solid var(--neutral-200)', paddingTop: '0.75rem' }}>
                <span>Grand Total:</span>
                <span style={{ color: 'var(--primary-600)' }}>₹{calculateGrandTotal().toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                style={{ width: '100%' }}
                disabled={submitting}
                onClick={() => handleSubmitChallan(false)}
              >
                <Save size={18} /> Save as DRAFT
              </button>

              <button
                type="button"
                className="btn btn-success btn-lg"
                style={{ width: '100%' }}
                disabled={submitting}
                onClick={() => handleSubmitChallan(true)}
              >
                <CheckCircle2 size={18} /> Confirm & Deduct Stock
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
