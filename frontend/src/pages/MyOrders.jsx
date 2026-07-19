import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/orderService';

function MyOrders() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Protected route check
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Fetch orders on load
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await orderService.getMyOrders();
        if (res.success && res.data) {
          setOrders(res.data);
        } else {
          setError(res.message || 'Failed to retrieve orders');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'An error occurred while loading your orders');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user]);

  if (authLoading || (!user && loading)) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-semibold">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-semibold">Loading your order history...</p>
        </div>
      </div>
    );
  }

  // Get status badge colors
  const getStatusBadge = (status, isPaid) => {
    if (!isPaid) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/10 border border-rose-500/20 text-rose-450 rounded-xl">
          Unpaid
        </span>
      );
    }
    switch (status) {
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 rounded-xl">
            Delivered
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl">
            Shipped
          </span>
        );
      case 'Processing':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
            Processing
          </span>
        );
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 px-6 py-12">
      {/* Decorative Blob */}
      <div className="absolute top-1/4 right-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-650/10 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Order History</h1>
            <p className="text-slate-400 text-sm mt-1">Track and manage your past transactions and deliveries</p>
          </div>
          <Link
            to="/"
            className="self-start md:self-center px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 font-semibold rounded-xl text-sm transition"
          >
            Back to Shopping
          </Link>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-450 text-sm rounded-2xl">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          /* Empty state */
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center shadow-xl backdrop-blur-md max-w-xl mx-auto">
            <div className="w-16 h-16 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-200 mb-2">No Orders Found</h3>
            <p className="text-slate-550 text-sm mb-8 leading-relaxed">
              It looks like you haven't placed any orders yet. Check out our latest products and place your first order.
            </p>
            <Link
              to="/"
              className="inline-block px-8 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg transition-all"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          /* Orders list */
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl backdrop-blur-md">
            
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-950/40 text-slate-400 font-semibold text-xs tracking-wider uppercase">
                    <th className="px-6 py-4.5">Order ID</th>
                    <th className="px-6 py-4.5">Date Placed</th>
                    <th className="px-6 py-4.5">Total Amount</th>
                    <th className="px-6 py-4.5">Status</th>
                    <th className="px-6 py-4.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/50">
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="hover:bg-slate-950/20 transition-colors"
                    >
                      <td className="px-6 py-5 font-mono text-sm text-indigo-400 font-semibold">
                        #{order._id}
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-300 font-medium">
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-205 font-bold">
                        ${order.totalPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-5">
                        {getStatusBadge(order.status, order.isPaid)}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <Link
                          to={`/order/${order._id}`}
                          className="inline-flex items-center gap-1.5 px-4.5 py-2 border border-slate-800 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-indigo-455 hover:text-indigo-350 text-xs font-bold rounded-xl transition"
                        >
                          Details
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards List View */}
            <div className="block md:hidden divide-y divide-slate-850/80">
              {orders.map((order) => (
                <div key={order._id} className="p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-mono text-xs text-indigo-400 font-bold">#{order._id}</p>
                      <p className="text-xs text-slate-500 mt-1 font-medium">
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    {getStatusBadge(order.status, order.isPaid)}
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Amount</p>
                      <p className="text-base font-black text-slate-200">${order.totalPrice.toFixed(2)}</p>
                    </div>
                    <Link
                      to={`/order/${order._id}`}
                      className="px-4 py-2 border border-slate-800 bg-slate-950/60 text-indigo-455 text-xs font-bold rounded-xl flex items-center gap-1"
                    >
                      View Details
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default MyOrders;
