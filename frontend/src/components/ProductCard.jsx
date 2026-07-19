import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const handleCardClick = () => {
    navigate(`/product/${product._id}`);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation(); // Prevent card navigation click event
    if (product.stock > 0) {
      addToCart(product, 1);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="group cursor-pointer bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all duration-300 flex flex-col shadow-lg shadow-black/10 hover:shadow-indigo-500/5 hover:-translate-y-1"
    >
      {/* Product Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-950">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/300?text=Product+Image'}
          alt={product.name}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
            <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-400 font-semibold text-xs rounded-full uppercase tracking-wider">
              Out of stock
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          {/* Category Badge */}
          <span className="inline-block text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest mb-2.5">
            {product.category}
          </span>
          {/* Product Name */}
          <h3 className="font-bold text-slate-100 text-base leading-snug group-hover:text-indigo-300 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </div>

        <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
          {/* Price */}
          <div>
            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider block">Price</span>
            <span className="text-lg font-black text-indigo-300">${product.price.toFixed(2)}</span>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="p-2.5 bg-slate-800 hover:bg-indigo-600 border border-slate-700 hover:border-indigo-500 disabled:opacity-40 disabled:hover:bg-slate-850 disabled:hover:border-slate-800 text-slate-200 hover:text-white rounded-xl transition-all duration-200 flex items-center justify-center focus:outline-none"
            title={product.stock === 0 ? 'Out of stock' : 'Add to Cart'}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
