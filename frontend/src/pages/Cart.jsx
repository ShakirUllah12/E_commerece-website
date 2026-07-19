import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Cart() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();
  const navigate = useNavigate();

  const handleCheckoutRedirect = () => {
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] bg-slate-950 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md bg-slate-900/40 border border-slate-800 rounded-3xl p-8 shadow-2xl">
          {/* Empty cart Icon */}
          <div className="w-16 h-16 bg-slate-900/60 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-200 mb-2">Your Cart is Empty</h2>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            Looks like you haven't added anything to your cart yet. Browse our products catalog to find amazing deals.
          </p>
          <Link
            to="/"
            className="inline-block w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Calculate pricing estimates
  const estShipping = cartTotal > 100 ? 0 : 10;
  const estTax = Number((0.1 * cartTotal).toFixed(2));
  const finalTotal = Number((cartTotal + estTax + estShipping).toFixed(2));

  return (
    <div className="relative min-h-screen bg-slate-950 px-6 py-12">
      {/* Decorative Blob */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        <h1 className="text-3xl font-extrabold text-slate-100 mb-8 tracking-tight">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.product}
                className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg backdrop-blur-md"
              >
                {/* Image and Title */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-20 h-20 bg-slate-950 border border-slate-850 rounded-xl overflow-hidden flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm sm:text-base line-clamp-2">
                      {item.name}
                    </h3>
                    <span className="text-xs text-indigo-300 font-extrabold block mt-1">
                      ${item.price.toFixed(2)} each
                    </span>
                  </div>
                </div>

                {/* Controls and Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                  {/* Quantity adjustment */}
                  <div className="flex items-center bg-slate-950 border border-slate-850 rounded-xl overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="px-3.5 py-1.5 hover:bg-slate-900 text-slate-400 disabled:opacity-30 disabled:hover:bg-slate-950 transition"
                    >
                      -
                    </button>
                    <span className="px-3.5 py-1.5 font-bold text-slate-100 text-sm select-none">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="px-3.5 py-1.5 hover:bg-slate-900 text-slate-400 disabled:opacity-30 disabled:hover:bg-slate-950 transition"
                    >
                      +
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.product)}
                    className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl transition"
                    title="Remove item"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary Panel */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md">
            <h2 className="text-xl font-bold text-slate-100 mb-6 pb-4 border-b border-slate-900">
              Order Summary
            </h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Subtotal ({cartCount} items)</span>
                <span className="text-slate-200 font-bold">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Shipping</span>
                <span className="text-slate-250 font-bold text-indigo-400">
                  {estShipping === 0 ? 'FREE' : `$${estShipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400 font-medium">Estimated Tax (10%)</span>
                <span className="text-slate-200 font-bold">${estTax.toFixed(2)}</span>
              </div>
              <div className="pt-4 border-t border-slate-900 flex justify-between">
                <span className="text-slate-200 font-extrabold text-base">Total</span>
                <span className="text-xl font-black text-indigo-300">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckoutRedirect}
              className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all text-center block"
            >
              Proceed to Checkout
            </button>

            <Link
              to="/"
              className="block text-center text-slate-500 hover:text-slate-400 text-xs font-semibold mt-4 transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
