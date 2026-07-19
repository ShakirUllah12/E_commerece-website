import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-900 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-200 via-indigo-100 to-purple-200 bg-clip-text text-transparent group-hover:opacity-95 transition-opacity">
            E-Commerce Platform
          </span>
        </Link>

        {/* Navigation controls */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Cart Icon Link */}
          <Link
            to="/cart"
            className="relative p-2.5 bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-indigo-400 hover:border-slate-700 rounded-xl transition duration-200"
            title="Shopping Cart"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-extrabold text-[10px] flex items-center justify-center rounded-full border border-slate-950 animate-bounce">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Auth controls */}
          <div className="flex items-center">
            {user ? (
              <div className="flex items-center gap-4 sm:gap-5">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="text-indigo-400 hover:text-indigo-300 text-sm font-bold transition duration-200"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  to="/my-orders"
                  className="text-slate-300 hover:text-indigo-400 text-sm font-semibold transition duration-200"
                >
                  My Orders
                </Link>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-bold text-indigo-400">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="text-slate-300 font-medium text-sm hidden sm:inline">
                    Welcome, <span className="text-slate-100 font-semibold">{user.name}</span>
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900 text-slate-300 hover:text-slate-100 text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  className="text-slate-350 hover:text-slate-100 text-sm font-semibold transition-colors duration-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all duration-200"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;