import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, ShieldCheck, Database, Server, User, Info } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings & Technical Specifications</h1>
          <p className="page-subtitle">FlowDesk ERP Operations Portal configuration and system metadata.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* System Credentials & Test Accounts */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={18} className="text-emerald-600" /> Demo Test User Accounts
            </div>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--neutral-600)', marginBottom: '1rem' }}>
            FlowDesk ERP includes pre-seeded test accounts for evaluating role-based authorization:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.85rem' }}>
            <div style={{ backgroundColor: 'var(--neutral-50)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
              <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>👑 ADMIN: admin@flowdesk.com</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>Full access to all 8 modules & employee users management.</div>
            </div>

            <div style={{ backgroundColor: 'var(--neutral-50)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
              <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>💼 SALES: sales@flowdesk.com</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>Customers, Follow-ups, Sales Challan Creation & Dashboard.</div>
            </div>

            <div style={{ backgroundColor: 'var(--neutral-50)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
              <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>📦 WAREHOUSE: warehouse@flowdesk.com</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>Products, Inventory Movement, Stock IN & Low Stock Alerts.</div>
            </div>

            <div style={{ backgroundColor: 'var(--neutral-50)', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--neutral-200)' }}>
              <div style={{ fontWeight: 700, color: 'var(--neutral-900)' }}>📊 ACCOUNTS: accounts@flowdesk.com</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>Sales Challans Verification, Confirmations & Revenue Metrics.</div>
            </div>

            <div style={{ marginTop: '0.5rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--neutral-600)', fontStyle: 'italic' }}>
              Common Password: <code>Password123!</code>
            </div>
          </div>
        </div>

        {/* Tech Stack Specifications */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Server size={18} /> Tech Architecture Specifications
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--neutral-100)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Backend Runtime:</span>
              <span style={{ fontWeight: 600 }}>Node.js + Express.js + TypeScript</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--neutral-100)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Database Engine:</span>
              <span style={{ fontWeight: 600 }}>PostgreSQL (Standard `pg` + PGlite Embedded)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--neutral-100)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Frontend Framework:</span>
              <span style={{ fontWeight: 600 }}>React + TypeScript + Vite</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--neutral-100)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Authentication:</span>
              <span style={{ fontWeight: 600 }}>JWT + Bcrypt Password Hashing</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--neutral-100)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Request Validation:</span>
              <span style={{ fontWeight: 600 }}>Zod Schema Validation</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Design System:</span>
              <span style={{ fontWeight: 600 }}>Custom Vanilla HSL CSS Tokens</span>
            </div>
          </div>
        </div>

        {/* Current Logged In Profile */}
        <div className="card">
          <div className="card-header">
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={18} /> Active Session Metadata
            </div>
          </div>
          <div style={{ fontSize: '0.875rem' }}>
            <div style={{ marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Active User: </span>
              <strong>{user?.name}</strong>
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Email Address: </span>
              <span>{user?.email}</span>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <span style={{ color: 'var(--neutral-500)' }}>Assigned Role: </span>
              <span className="badge badge-primary">{user?.role}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
