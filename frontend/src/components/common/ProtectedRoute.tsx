import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '50%', margin: '0 auto 1rem' }}></div>
          <div style={{ color: '#64748b', fontWeight: 500 }}>Loading FlowDesk ERP...</div>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <div className="empty-state" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div className="empty-state-title" style={{ color: 'var(--danger-500)' }}>403 - Access Restricted</div>
          <div className="empty-state-desc">
            Your user account role (<strong>{user.role}</strong>) does not have authorization to view this module.
          </div>
          <button className="btn btn-primary" onClick={() => window.history.back()}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
