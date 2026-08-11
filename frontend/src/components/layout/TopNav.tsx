import React, { useState } from 'react';
import { Search, Plus, LogOut, User as UserIcon, Shield, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface TopNavProps {
  onOpenSearch: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onOpenSearch }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header
      style={{
        height: 'var(--topbar-height)',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--neutral-200)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 2rem',
        position: 'sticky',
        top: 0,
        zIndex: 90,
      }}
    >
      {/* Search Input Trigger */}
      <div style={{ flex: 1, maxWidth: '420px' }}>
        <button
          onClick={onOpenSearch}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.45rem 0.85rem',
            backgroundColor: 'var(--neutral-100)',
            border: '1px solid var(--neutral-200)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--neutral-500)',
            fontSize: '0.85rem',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <Search size={16} />
          <span style={{ flex: 1 }}>Search customers, products, challans...</span>
          <kbd
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid var(--neutral-300)',
              borderRadius: '4px',
              padding: '0.1rem 0.4rem',
              fontSize: '0.7rem',
              fontWeight: 600,
              color: 'var(--neutral-600)',
            }}
          >
            Ctrl + K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Quick Action Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowQuickMenu(!showQuickMenu)}
          >
            <Plus size={16} />
            <span>Quick Create</span>
          </button>

          {showQuickMenu && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '200px',
                backgroundColor: '#ffffff',
                border: '1px solid var(--neutral-200)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                padding: '0.4rem',
                zIndex: 100,
              }}
            >
              {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
                <button
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.5rem 0.75rem',
                    background: 'none',
                    border: 'none',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    color: 'var(--neutral-700)',
                  }}
                  onClick={() => {
                    setShowQuickMenu(false);
                    navigate('/challans/create');
                  }}
                >
                  + New Sales Challan
                </button>
              )}
              {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
                <button
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.5rem 0.75rem',
                    background: 'none',
                    border: 'none',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    color: 'var(--neutral-700)',
                  }}
                  onClick={() => {
                    setShowQuickMenu(false);
                    navigate('/customers');
                  }}
                >
                  + Add Customer
                </button>
              )}
              {(user?.role === 'ADMIN' || user?.role === 'WAREHOUSE') && (
                <button
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.5rem 0.75rem',
                    background: 'none',
                    border: 'none',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    color: 'var(--neutral-700)',
                  }}
                  onClick={() => {
                    setShowQuickMenu(false);
                    navigate('/products');
                  }}
                >
                  + Add Product
                </button>
              )}
            </div>
          )}
        </div>

        {/* User Role Badge & Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.25rem',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-50)',
                color: 'var(--primary-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                border: '1px solid var(--primary-100)',
              }}
            >
              {user?.name.charAt(0) || 'U'}
            </div>
            <div style={{ textAlign: 'left', display: 'none', minWidth: '100px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--neutral-800)' }}>{user?.name}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--neutral-500)' }}>{user?.role}</div>
            </div>
          </button>

          {showProfileMenu && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '220px',
                backgroundColor: '#ffffff',
                border: '1px solid var(--neutral-200)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                padding: '0.5rem',
                zIndex: 100,
              }}
            >
              <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--neutral-100)', marginBottom: '0.25rem' }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--neutral-900)' }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--neutral-500)' }}>{user?.email}</div>
                <span className="badge badge-primary" style={{ marginTop: '0.35rem' }}>
                  Role: {user?.role}
                </span>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                  navigate('/login');
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.5rem 0.75rem',
                  background: 'none',
                  border: 'none',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  color: 'var(--danger-500)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 500,
                  borderRadius: '4px',
                }}
              >
                <LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
