import React, { useState, useEffect } from 'react';
import productService from '../../services/productService';
import adminService from '../../services/adminService';

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState(null); // null if creating, ID if editing
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    brand: '',
    stock: '',
    imagesString: '' // comma-separated URLs
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      // Request limit of 1000 to list all products in the admin panel
      const res = await productService.getProducts({ limit: 1000 });
      if (res.success && res.data?.products) {
        setProducts(res.data.products);
      } else {
        setError('Failed to fetch products');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred loading products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Open Modal for Add
  const handleAddClick = () => {
    setEditProductId(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      brand: '',
      stock: '0',
      imagesString: ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleEditClick = (product) => {
    setEditProductId(product._id);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      category: product.category || '',
      brand: product.brand || '',
      stock: product.stock !== undefined ? String(product.stock) : '0',
      imagesString: product.images ? product.images.join(', ') : ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Submit Form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    const { name, description, price, category, brand, stock, imagesString } = formData;

    if (!name || !description || price === '' || !category || stock === '') {
      setFormError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    const priceNum = Number(price);
    const stockNum = Number(stock);

    if (isNaN(priceNum) || priceNum < 0) {
      setFormError('Price must be a positive number');
      setIsSubmitting(false);
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      setFormError('Stock must be a non-negative integer');
      setIsSubmitting(false);
      return;
    }

    // Process images
    const images = imagesString
      .split(',')
      .map(url => url.trim())
      .filter(Boolean);

    const payload = {
      name,
      description,
      price: priceNum,
      category,
      brand,
      stock: stockNum,
      images
    };

    try {
      let res;
      if (editProductId) {
        // Edit Mode
        res = await adminService.updateProduct(editProductId, payload);
        if (res.success) {
          setSuccess('Product updated successfully!');
        } else {
          throw new Error(res.message || 'Update failed');
        }
      } else {
        // Create Mode
        res = await adminService.createProduct(payload);
        if (res.success) {
          setSuccess('Product created successfully!');
        } else {
          throw new Error(res.message || 'Creation failed');
        }
      }

      setIsModalOpen(false);
      fetchProducts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'An error occurred saving the product');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Product
  const handleDeleteClick = async (productId, productName) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      setError('');
      const res = await adminService.deleteProduct(productId);
      if (res.success) {
        setSuccess('Product deleted successfully');
        fetchProducts();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(res.message || 'Failed to delete product');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred during product deletion');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Product Management</h2>
          <p className="text-slate-450 text-xs">Create, update, and delete active products in the system</p>
        </div>
        <button
          onClick={handleAddClick}
          className="self-start sm:self-center px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </button>
      </div>

      {/* Status messages */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-2xl">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-450 text-sm rounded-2xl">
          {error}
        </div>
      )}

      {/* Products table list */}
      {loading && products.length === 0 ? (
        <div className="py-20 flex justify-center">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center shadow-xl backdrop-blur-md">
          <p className="text-slate-500 font-semibold">No products found in inventory</p>
        </div>
      ) : (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-950/40 text-slate-400 font-semibold text-xs tracking-wider uppercase">
                  <th className="px-6 py-4.5">Product info</th>
                  <th className="px-6 py-4.5">Category</th>
                  <th className="px-6 py-4.5">Brand</th>
                  <th className="px-6 py-4.5">Price</th>
                  <th className="px-6 py-4.5">Stock</th>
                  <th className="px-6 py-4.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/50">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-950/20 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img
                        src={product.images?.[0] || 'https://via.placeholder.com/150'}
                        alt={product.name}
                        className="w-10 h-10 object-cover rounded-lg bg-slate-950 border border-slate-800 flex-shrink-0"
                      />
                      <span className="text-sm font-bold text-slate-200 line-clamp-1">{product.name}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300 font-medium">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {product.brand || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-200">
                      ${product.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                        product.stock <= 0
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : product.stock <= 5
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {product.stock} left
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2.5">
                      <button
                        onClick={() => handleEditClick(product)}
                        className="p-2 border border-slate-800 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-indigo-400 hover:text-indigo-300 rounded-xl transition"
                        title="Edit Product"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(product._id, product.name)}
                        className="p-2 border border-rose-500/10 hover:border-rose-500/25 bg-rose-500/5 hover:bg-rose-500/15 text-rose-400 hover:text-rose-350 rounded-xl transition"
                        title="Delete Product"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit / Add Modal Popup */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-3xl p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 animate-fadeIn">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 bg-slate-950 border border-slate-850 hover:border-slate-850 text-slate-400 hover:text-slate-200 rounded-xl transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-xl font-bold text-slate-100 mb-6">
              {editProductId ? 'Edit Product' : 'Add New Product'}
            </h3>

            {formError && (
              <div className="mb-5 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-450 text-sm rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-5">
              {/* Product Name */}
              <div>
                <label className="block text-slate-350 text-xs font-bold uppercase tracking-wider mb-2">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Premium Leather Jacket"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                  required
                />
              </div>

              {/* Brand and Category Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-slate-355 text-xs font-bold uppercase tracking-wider mb-2">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="UrbanCraft"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-slate-355 text-xs font-bold uppercase tracking-wider mb-2">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Apparel"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Price and Stock Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-slate-355 text-xs font-bold uppercase tracking-wider mb-2">
                    Price ($) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="99.99"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-355 text-xs font-bold uppercase tracking-wider mb-2">
                    Stock Quantity <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="25"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Images string */}
              <div>
                <label className="block text-slate-350 text-xs font-bold uppercase tracking-wider mb-2">
                  Images (comma-separated URLs)
                </label>
                <input
                  type="text"
                  value={formData.imagesString}
                  onChange={(e) => setFormData({ ...formData, imagesString: e.target.value })}
                  placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-350 text-xs font-bold uppercase tracking-wider mb-2">
                  Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add detailed product description here..."
                  rows="4"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-205 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                  required
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-slate-850 flex justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-3 border border-slate-800 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-slate-400 hover:text-slate-200 font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : editProductId ? (
                    'Save Changes'
                  ) : (
                    'Create Product'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
