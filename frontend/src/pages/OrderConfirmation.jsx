import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import orderService from '../services/orderService';

function OrderConfirmation() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        const res = await orderService.getOrderById(orderId);
        if (res.success && res.data) {
          setOrder(res.data);
        } else {
          setError(res.message || 'Failed to fetch order details');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'An error occurred while loading the order');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-semibold">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-slate-950 px-6">
        <div className="max-w-md w-full bg-slate-900/40 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center">
          <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-200 mb-2">Order Not Found</h2>
          <p className="text-slate-500 text-sm mb-8 leading-relaxed">
            {error || "We couldn't retrieve the order you requested. Make sure the link is correct."}
          </p>
          <Link
            to="/"
            className="inline-block w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg transition-all"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-950 px-6 py-12">
      {/* Decorative Blob */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-650/10 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Success header banner */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/5 animate-pulse">
            <svg className="w-10 h-10 text-emerald-450" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-200 via-indigo-150 to-purple-205 bg-clip-text text-transparent">
            Thank You for Your Order!
          </h1>
          <p className="text-slate-400 mt-2.5 text-sm">
            We've received your payment and are processing order <span className="font-mono text-indigo-400 font-bold">#{order._id}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* Items & Shipping Card */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Ordered Items list */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md">
              <h3 className="text-lg font-bold text-slate-100 mb-5">Items Ordered</h3>
              <div className="space-y-4">
                {order.orderItems?.map((item) => (
                  <div
                    key={item._id || item.product}
                    className="flex items-center justify-between p-3.5 bg-slate-950/80 border border-slate-850 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 object-cover rounded-lg bg-slate-900 border border-slate-800 flex-shrink-0"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-200 line-clamp-1">{item.name}</h4>
                        <p className="text-xs text-slate-500 font-medium">
                          Qty: {item.quantity} × ${item.price.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-slate-200">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Details */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md">
              <h3 className="text-lg font-bold text-slate-100 mb-4">Shipping Destination</h3>
              <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl">
                <div className="flex items-center gap-3 mb-3 text-indigo-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-xs font-bold uppercase tracking-wider">Delivery Address</span>
                </div>
                <p className="text-sm font-semibold text-slate-200">{order.shippingAddress?.address}</p>
                <p className="text-sm text-slate-400">{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</p>
                <p className="text-sm text-slate-450">{order.shippingAddress?.country}</p>
              </div>
            </div>
          </div>

          {/* Payment Invoice Summary Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-100 mb-4 pb-2 border-b border-slate-800">
                Payment Summary
              </h3>

              {/* Status Indicator */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider mb-2">
                  <span className="text-slate-500">Order Status</span>
                  <span className="text-slate-500">Payment Status</span>
                </div>
                <div className="flex gap-2">
                  <span className="flex-1 text-center py-2 text-xs font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
                    {order.status}
                  </span>
                  <span className={`flex-1 text-center py-2 text-xs font-bold rounded-xl border ${
                    order.isPaid
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-450'
                  }`}>
                    {order.isPaid ? 'Paid' : 'Unpaid'}
                  </span>
                </div>
                {order.isPaid && order.paidAt && (
                  <p className="text-[10px] text-slate-500 text-center mt-2.5">
                    Paid on {new Date(order.paidAt).toLocaleString()}
                  </p>
                )}
              </div>

              {/* Price list breakdown */}
              <div className="space-y-3.5 pt-4 border-t border-slate-800">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-medium">Subtotal</span>
                  <span className="text-slate-200 font-bold">${order.itemsPrice?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-medium">Shipping</span>
                  <span className="text-slate-200 font-bold text-indigo-400">
                    {order.shippingPrice === 0 ? 'FREE' : `$${order.shippingPrice?.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-medium">Sales Tax (10%)</span>
                  <span className="text-slate-200 font-bold">${order.taxPrice?.toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-slate-100 font-extrabold text-sm">Total Paid</span>
                  <span className="text-xl font-black text-indigo-300">${order.totalPrice?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-3.5 pt-2">
              <Link
                to="/"
                className="block w-full py-3.5 bg-gradient-to-r from-indigo-500 to-purple-650 hover:from-indigo-600 hover:to-purple-750 text-white font-bold rounded-xl shadow-lg hover:shadow-indigo-500/10 text-center transition-all text-sm"
              >
                Continue Shopping
              </Link>
              <Link
                to="/my-orders"
                className="block w-full py-3.5 border border-slate-850 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-slate-300 hover:text-slate-100 font-bold rounded-xl text-center transition-all text-sm"
              >
                View Order History
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

export default OrderConfirmation;
