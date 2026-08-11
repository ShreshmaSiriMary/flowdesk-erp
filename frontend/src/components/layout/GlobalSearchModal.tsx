import React, { useState, useEffect } from 'react';
import { Search, X, Users, Package, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { useNavigate } from 'react-router-dom';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ customers: any[]; products: any[]; challans: any[] }>({
    customers: [],
    products: [],
    challans: [],
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          setQuery('');
          // trigger modal
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults({ customers: [], products: [], challans: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/dashboard/search?q=${encodeURIComponent(query.trim())}`);
        if (res.data.success) {
          setResults(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '640px', marginTop: '-10vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: '1px solid var(--neutral-200)' }}>
          <Search size={20} style={{ color: 'var(--neutral-400)', marginRight: '0.75rem' }} />
          <input
            type="text"
            placeholder="Type to search customers, products, SKU, sales challans..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              fontSize: '1rem',
              color: 'var(--neutral-900)',
              backgroundColor: 'transparent',
            }}
          />
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--neutral-400)' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '1rem' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--neutral-500)' }}>
              Searching workspace records...
            </div>
          )}

          {!loading && query.length >= 2 && results.customers.length === 0 && results.products.length === 0 && results.challans.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--neutral-500)' }}>
              No matching records found for "{query}".
            </div>
          )}

          {/* Customers Section */}
          {results.customers.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--neutral-500)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Users size={14} /> Customers ({results.customers.length})
              </div>
              {results.customers.map((c) => (
                <div
                  key={c.id}
                  onClick={() => {
                    onClose();
                    navigate(`/customers/${c.id}`);
                  }}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'background-color 150ms',
                    borderBottom: '1px solid var(--neutral-100)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--neutral-50)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--neutral-900)' }}>{c.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>{c.business_name} • {c.mobile}</div>
                  </div>
                  <ArrowRight size={16} style={{ color: 'var(--neutral-400)' }} />
                </div>
              ))}
            </div>
          )}

          {/* Products Section */}
          {results.products.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--neutral-500)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Package size={14} /> Products ({results.products.length})
              </div>
              {results.products.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    onClose();
                    navigate(`/products`);
                  }}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    borderBottom: '1px solid var(--neutral-100)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--neutral-50)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--neutral-900)' }}>{p.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>SKU: {p.sku} • Stock: {p.current_stock}</div>
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--primary-600)' }}>₹{p.unit_price}</div>
                </div>
              ))}
            </div>
          )}

          {/* Challans Section */}
          {results.challans.length > 0 && (
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--neutral-500)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FileSpreadsheet size={14} /> Sales Challans ({results.challans.length})
              </div>
              {results.challans.map((ch) => (
                <div
                  key={ch.id}
                  onClick={() => {
                    onClose();
                    navigate(`/challans/${ch.id}`);
                  }}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    borderBottom: '1px solid var(--neutral-100)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--neutral-50)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--neutral-900)' }}>{ch.challan_number}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)' }}>{ch.customer_name}</div>
                  </div>
                  <span className={`badge badge-${ch.status === 'CONFIRMED' ? 'success' : ch.status === 'DRAFT' ? 'warning' : 'danger'}`}>
                    {ch.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
