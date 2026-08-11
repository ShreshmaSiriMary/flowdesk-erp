import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { User, UserRole } from '../types';
import { UserCheck, Shield, Plus, Lock, Mail, X } from 'lucide-react';

export const UsersPage: React.FC = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Add User Modal
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('SALES');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/users');
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err: any) {
      showToast('Failed to load employee users directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast('Please fill in all required fields', 'warning');
      return;
    }

    setModalLoading(true);
    try {
      const res = await api.post('/auth/users', { name, email, password, role });
      if (res.data.success) {
        showToast(`Employee user '${name}' created!`, 'success');
        setShowModal(false);
        setName('');
        setEmail('');
        setPassword('');
        fetchUsers();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create user account', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Role Access Control</h1>
          <p className="page-subtitle">Admin portal for managing internal employee roles, authentication credentials, and system permissions.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Employee Account
        </button>
      </div>

      {/* Role Permissions Reference Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <div className="card" style={{ borderLeft: '4px solid var(--primary-600)' }}>
          <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>👑 ADMIN</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)', marginTop: '0.2rem' }}>Full System Access to all modules, users & settings.</div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
          <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>💼 SALES</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)', marginTop: '0.2rem' }}>Customers, Follow-ups, Sales Challan Creation & Dashboard.</div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>📦 WAREHOUSE</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)', marginTop: '0.2rem' }}>Products, Inventory Movement, Stock IN & Low Stock Alerts.</div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #8b5cf6' }}>
          <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>📊 ACCOUNTS</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)', marginTop: '0.2rem' }}>Sales Challans Verification, Confirmations & Revenue Metrics.</div>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: '1.25rem 1.5rem', marginBottom: 0 }}>
          <div className="card-title">Internal Employee User Directory</div>
        </div>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            <div className="skeleton" style={{ height: '200px' }}></div>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Email Login</th>
                  <th>Assigned Role</th>
                  <th>Status</th>
                  <th>Account Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{u.name}</div>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{u.email}</td>
                    <td>
                      <span className={`badge badge-${u.role === 'ADMIN' ? 'primary' : u.role === 'SALES' ? 'success' : u.role === 'WAREHOUSE' ? 'warning' : 'neutral'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-success">{u.status}</span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>
                      {new Date(u.created_at as any).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700 }}>Create Employee User Account</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Full Employee Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="e.g. Ramesh Varma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Corporate Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    placeholder="ramesh@flowdesk.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Initial Login Password *</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Assign Role Capabilities *</label>
                  <select
                    className="form-control"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value="ADMIN">ADMIN — Full System Access</option>
                    <option value="SALES">SALES — Customers, Challans & CRM</option>
                    <option value="WAREHOUSE">WAREHOUSE — Products & Stock Movement</option>
                    <option value="ACCOUNTS">ACCOUNTS — Financial & Challans Verification</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={modalLoading}>
                  {modalLoading ? 'Creating Account...' : 'Create Employee Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
