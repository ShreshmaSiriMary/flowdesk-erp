import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Customer, CustomerType, CustomerStatus } from '../types';
import { Plus, Search, Filter, Phone, Mail, Building2, ChevronRight, X } from 'lucide-react';

export const Customers: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    business_name: '',
    gst_number: '',
    customer_type: 'WHOLESALE' as CustomerType,
    address: '',
    status: 'LEAD' as CustomerStatus,
    next_followup_date: '',
    notes: '',
  });

  useEffect(() => {
    fetchCustomers();
  }, [page, statusFilter, typeFilter]);

  const fetchCustomers = async (searchQuery = search) => {
    setLoading(true);
    try {
      let url = `/customers?page=${page}&limit=10`;
      if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      if (typeFilter) url += `&customer_type=${typeFilter}`;

      const res = await api.get(url);
      if (res.data.success) {
        setCustomers(res.data.data);
        if (res.data.meta) setMeta(res.data.meta);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load customer list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers(search);
  };

  const handleOpenAdd = () => {
    setEditCustomer(null);
    setFormData({
      name: '',
      mobile: '',
      email: '',
      business_name: '',
      gst_number: '',
      customer_type: 'WHOLESALE',
      address: '',
      status: 'LEAD',
      next_followup_date: '',
      notes: '',
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (customer: Customer) => {
    setEditCustomer(customer);
    setFormData({
      name: customer.name,
      mobile: customer.mobile,
      email: customer.email,
      business_name: customer.business_name,
      gst_number: customer.gst_number || '',
      customer_type: customer.customer_type,
      address: customer.address,
      status: customer.status,
      next_followup_date: customer.next_followup_date ? customer.next_followup_date.split('T')[0] : '',
      notes: customer.notes || '',
    });
    setShowAddModal(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      if (editCustomer) {
        const res = await api.put(`/customers/${editCustomer.id}`, formData);
        if (res.data.success) {
          showToast(`Customer '${formData.name}' updated successfully!`, 'success');
          setShowAddModal(false);
          fetchCustomers();
        }
      } else {
        const res = await api.post('/customers', formData);
        if (res.data.success) {
          showToast(`Customer '${formData.name}' created successfully!`, 'success');
          setShowAddModal(false);
          fetchCustomers();
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save customer details', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer CRM Directory</h1>
          <p className="page-subtitle">Manage wholesale clients, leads, contact profiles, and follow-up timelines.</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add New Customer
          </button>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--neutral-400)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search by name, business, mobile, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '150px' }}>
            <select className="form-control" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              <option value="LEAD">Lead</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div style={{ minWidth: '160px' }}>
            <select className="form-control" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
              <option value="">All Customer Types</option>
              <option value="WHOLESALE">Wholesale</option>
              <option value="DISTRIBUTOR">Distributor</option>
              <option value="RETAIL">Retail</option>
            </select>
          </div>

          <button type="submit" className="btn btn-secondary">
            Filter
          </button>
          {(search || statusFilter || typeFilter) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setTypeFilter('');
                setPage(1);
                fetchCustomers('');
              }}
            >
              Clear Filters
            </button>
          )}
        </form>
      </div>

      {/* Customer Data Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            <div className="skeleton" style={{ height: '240px' }}></div>
          </div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <Building2 className="empty-state-icon" />
            <div className="empty-state-title">No Customers Found</div>
            <div className="empty-state-desc">Try clearing search filters or add a new customer client to your directory.</div>
            {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
              <button className="btn btn-primary" onClick={handleOpenAdd}>
                <Plus size={16} /> Add First Customer
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer / Business</th>
                    <th>Contact Details</th>
                    <th>Type</th>
                    <th>GST Number</th>
                    <th>Status</th>
                    <th>Next Follow-up</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{c.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>{c.business_name}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--neutral-700)' }}>
                          <Phone size={12} /> {c.mobile}
                        </div>
                        <div style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--neutral-500)' }}>
                          <Mail size={12} /> {c.email}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-primary">{c.customer_type}</span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        {c.gst_number || <span style={{ color: 'var(--neutral-400)' }}>N/A</span>}
                      </td>
                      <td>
                        <span className={`badge badge-${c.status === 'ACTIVE' ? 'success' : c.status === 'LEAD' ? 'warning' : 'neutral'}`}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>
                        {c.next_followup_date ? (
                          <span style={{ color: 'var(--primary-600)', fontWeight: 500 }}>
                            {new Date(c.next_followup_date).toLocaleDateString()}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--neutral-400)' }}>Not set</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/customers/${c.id}`)}
                          >
                            Details <ChevronRight size={14} />
                          </button>
                          {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleOpenEdit(c)}
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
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
                Showing Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} Total Customers)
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

      {/* Add / Edit Customer Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                {editCustomer ? 'Edit Customer Profile' : 'Add New Customer Client'}
              </h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: 'span 1' }}>
                  <label className="form-label">Contact Person Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Vikram Mehta"
                  />
                </div>

                <div className="form-group" style={{ gridColumn: 'span 1' }}>
                  <label className="form-label">Business / Firm Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formData.business_name}
                    onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                    placeholder="e.g. Apex Wholesale & Distributors"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Phone Number *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 98200 12345"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contact@apex.com"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">GST Number (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.gst_number}
                    onChange={(e) => setFormData({ ...formData, gst_number: e.target.value.toUpperCase() })}
                    placeholder="27AAACA12341Z5"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Customer Classification *</label>
                  <select
                    className="form-control"
                    value={formData.customer_type}
                    onChange={(e) => setFormData({ ...formData, customer_type: e.target.value as CustomerType })}
                  >
                    <option value="WHOLESALE">Wholesale</option>
                    <option value="DISTRIBUTOR">Distributor</option>
                    <option value="RETAIL">Retail</option>
                  </select>
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Registered Office / Warehouse Address *</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full street address, industrial estate, city & pin code..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">CRM Pipeline Status *</label>
                  <select
                    className="form-control"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as CustomerStatus })}
                  >
                    <option value="LEAD">Lead</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Next Follow-up Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.next_followup_date}
                    onChange={(e) => setFormData({ ...formData, next_followup_date: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Initial Notes & CRM Context</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Special requirements, payment terms, or discount tier notes..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? 'Saving...' : editCustomer ? 'Update Customer Profile' : 'Create Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
