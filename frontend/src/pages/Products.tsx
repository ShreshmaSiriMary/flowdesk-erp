import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Product } from '../types';
import { Plus, Search, Package, AlertTriangle, Boxes, X } from 'lucide-react';

export const Products: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'Fasteners',
    unit_price: 0,
    current_stock: 0,
    min_stock_alert: 5,
    location: '',
  });

  useEffect(() => {
    fetchProducts();
  }, [page, categoryFilter, lowStockOnly]);

  const fetchProducts = async (searchQuery = search) => {
    setLoading(true);
    try {
      let url = `/products?page=${page}&limit=10`;
      if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
      if (categoryFilter) url += `&category=${encodeURIComponent(categoryFilter)}`;
      if (lowStockOnly) url += `&low_stock_only=true`;

      const res = await api.get(url);
      if (res.data.success) {
        setProducts(res.data.data);
        if (res.data.meta) setMeta(res.data.meta);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to fetch products catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts(search);
  };

  const handleOpenAdd = () => {
    setEditProduct(null);
    setFormData({
      name: '',
      sku: '',
      category: 'Fasteners',
      unit_price: 100,
      current_stock: 50,
      min_stock_alert: 10,
      location: 'Rack A-01',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditProduct(p);
    setFormData({
      name: p.name,
      sku: p.sku,
      category: p.category,
      unit_price: p.unit_price,
      current_stock: p.current_stock,
      min_stock_alert: p.min_stock_alert,
      location: p.location,
    });
    setShowModal(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      if (editProduct) {
        const res = await api.put(`/products/${editProduct.id}`, formData);
        if (res.data.success) {
          showToast(`Product '${formData.name}' updated!`, 'success');
          setShowModal(false);
          fetchProducts();
        }
      } else {
        const res = await api.post('/products', formData);
        if (res.data.success) {
          showToast(`Product '${formData.name}' added to catalog!`, 'success');
          setShowModal(false);
          fetchProducts();
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save product catalog item', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Product & Material Inventory Catalog</h1>
          <p className="page-subtitle">Manage wholesale SKUs, unit pricing, warehouse bins, and reorder thresholds.</p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'WAREHOUSE') && (
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            <Plus size={16} /> Add Catalog Product
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--neutral-400)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search product name, SKU code, or warehouse location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '160px' }}>
            <select className="form-control" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
              <option value="">All Categories</option>
              <option value="Fasteners">Fasteners</option>
              <option value="Packaging">Packaging</option>
              <option value="Hardware">Hardware</option>
              <option value="Industrial Safety">Industrial Safety</option>
              <option value="Electronics">Electronics</option>
            </select>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => { setLowStockOnly(e.target.checked); setPage(1); }}
            />
            <span>Low Stock Alerts Only</span>
          </label>

          <button type="submit" className="btn btn-secondary">Filter</button>
        </form>
      </div>

      {/* Product Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            <div className="skeleton" style={{ height: '240px' }}></div>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <Package className="empty-state-icon" />
            <div className="empty-state-title">No Catalog Products Found</div>
            <div className="empty-state-desc">Try clearing search filters or add a new SKU item to your inventory catalog.</div>
            {(user?.role === 'ADMIN' || user?.role === 'WAREHOUSE') && (
              <button className="btn btn-primary" onClick={handleOpenAdd}>
                <Plus size={16} /> Add First Product
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="table-container" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Product Name & SKU</th>
                    <th>Category</th>
                    <th>Unit Price</th>
                    <th>Current Stock</th>
                    <th>Alert Level</th>
                    <th>Warehouse Bin</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => {
                    const isLowStock = p.current_stock <= p.min_stock_alert;
                    return (
                      <tr key={p.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--neutral-900)' }}>{p.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--neutral-500)', fontFamily: 'monospace' }}>SKU: {p.sku}</div>
                        </td>
                        <td>
                          <span className="badge badge-neutral">{p.category}</span>
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--primary-700)' }}>
                          ₹{p.unit_price.toFixed(2)}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ fontWeight: 700, color: isLowStock ? 'var(--danger-500)' : 'var(--neutral-800)' }}>
                              {p.current_stock} units
                            </span>
                            {isLowStock && (
                              <span className="badge badge-danger" title="Stock below alert threshold">
                                <AlertTriangle size={10} /> LOW
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>
                          {p.min_stock_alert} units
                        </td>
                        <td style={{ fontSize: '0.8rem' }}>
                          {p.location}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {(user?.role === 'ADMIN' || user?.role === 'WAREHOUSE') && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleOpenEdit(p)}
                            >
                              Edit SKU
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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
                Showing Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} Total Products)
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

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700 }}>
                {editProduct ? 'Edit Catalog Product' : 'Add New Catalog SKU Item'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Heavy Duty Hex Bolt M12x50mm"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Unique SKU Code *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    style={{ fontFamily: 'monospace' }}
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                    placeholder="BOLT-HEX-M12-50"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Fasteners">Fasteners</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Industrial Safety">Industrial Safety</option>
                    <option value="Electronics">Electronics</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Unit Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    required
                    value={formData.unit_price}
                    onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Initial Current Stock *</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    required
                    value={formData.current_stock}
                    onChange={(e) => setFormData({ ...formData, current_stock: parseInt(e.target.value, 10) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Min Stock Alert Threshold *</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    required
                    value={formData.min_stock_alert}
                    onChange={(e) => setFormData({ ...formData, min_stock_alert: parseInt(e.target.value, 10) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Warehouse Bin / Location *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Rack A-12, Bin 04"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? 'Saving...' : editProduct ? 'Update Product' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
