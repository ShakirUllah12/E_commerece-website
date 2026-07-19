import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import productService from '../services/productService';
import { useCart } from '../context/CartContext';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await productService.getProductById(id);
        if (res && res.success) {
          setProduct(res.data);
        } else {
          setError('Product not found');
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Error loading product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      setQuantity((prev) => Math.min(prev + 1, product.stock));
    } else {
      setQuantity((prev) => Math.max(prev - 1, 1));
    }
  };

  const handleAddToCart = () => {
    if (product && product.stock > 0) {
      addToCart(product, quantity);
      navigate('/cart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center py-24">
        <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-400 rounded-full animate-spin mb-4"></div>
        <span className="text-slate-400 text-sm">Loading product details...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-20 flex flex-col items-center justify-center text-center">
        <div className="max-w-md bg-slate-900/40 border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <svg className="w-14 h-14 text-rose-500/20 border border-rose-500/20 rounded-2xl p-3 mx-auto mb-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="text-2xl font-bold text-slate-200 mb-2">Error</h2>
          <p className="text-slate-400 text-sm mb-6">{error || 'Product not found'}</p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 bg-slate-800 border border-slate-750 text-slate-350 hover:text-white text-xs font-semibold rounded-xl hover:bg-slate-750 transition"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-950 px-6 py-12">
      {/* Decorative Blur blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Back Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm font-semibold mb-8 group"
        >
          <svg className="w-5 h-5 transform group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Catalog
        </Link>

        {/* Product Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-start">
          
          {/* Image Gallery Panel */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 overflow-hidden shadow-2xl backdrop-blur-md">
            <div className="aspect-square w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-850">
              <img
                src={product.images?.[0] || 'https://via.placeholder.com/600?text=Product+Image'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Product Info Panel */}
          <div className="flex flex-col justify-between">
            <div>
              {/* Category */}
              <span className="inline-block px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-extrabold text-xs rounded-full uppercase tracking-wider mb-4">
                {product.category}
              </span>
              
              {/* Name */}
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 mb-2 leading-tight">
                {product.name}
              </h1>

              {/* Brand */}
              {product.brand && (
                <p className="text-slate-500 text-sm mb-6 font-medium">
                  Brand: <span className="text-slate-400 font-semibold">{product.brand}</span>
                </p>
              )}

              {/* Price */}
              <div className="mb-6 pb-6 border-b border-slate-900">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block mb-1">Price</span>
                <span className="text-3xl font-black text-indigo-300">${product.price.toFixed(2)}</span>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-slate-350 text-sm font-semibold uppercase tracking-wider mb-2">Description</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{product.description}</p>
              </div>

              {/* Stock Status */}
              <div className="mb-8 flex items-center gap-4">
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Status:</span>
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                    In Stock ({product.stock} available)
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold rounded-full">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {/* Quantity Selector and Action */}
            {product.stock > 0 && (
              <div className="space-y-6 pt-6 border-t border-slate-900">
                <div className="flex items-center gap-4">
                  <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Quantity:</span>
                  
                  {/* Selector Controls */}
                  <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <button
                      onClick={() => handleQtyChange('dec')}
                      disabled={quantity <= 1}
                      className="px-4 py-2 hover:bg-slate-850 text-slate-300 disabled:opacity-40 disabled:hover:bg-slate-900 transition"
                    >
                      -
                    </button>
                    <span className="px-4 py-2 font-bold text-slate-100 text-sm select-none">
                      {quantity}
                    </span>
                    <button
                      onClick={() => handleQtyChange('inc')}
                      disabled={quantity >= product.stock}
                      className="px-4 py-2 hover:bg-slate-850 text-slate-300 disabled:opacity-40 disabled:hover:bg-slate-900 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Add To Cart */}
                <button
                  onClick={handleAddToCart}
                  className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-650 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Add to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
