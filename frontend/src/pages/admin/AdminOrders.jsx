import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null); // ID of order currently changing status

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminService.getAllOrders();
      if (res.success && res.data) {
        setOrders(res.data);
      } else {
        setError('Failed to fetch orders');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred loading orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update order status
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);
      setError('');
      setSuccess('');
      
      const res = await adminService.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        setSuccess(`Order status updated to "${newStatus}"`);
        // Update status locally in state
        setOrders(prevOrders =>
          prevOrders.map(order =>
            order._id === orderId ? { ...order, status: newStatus, isDelivered: newStatus === 'Delivered', deliveredAt: newStatus === 'Delivered' ? Date.now() : order.deliveredAt } : order
          )
        );
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(res.message || 'Failed to update order status');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred updating order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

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
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl">
            Cancelled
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Customer Orders</h2>
        <p className="text-slate-450 text-xs">Track payments, shipping, and update order statuses</p>
      </div>

      {/* Messages */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-2xl animate-pulse">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-450 text-sm rounded-2xl">
          {error}
        </div>
      )}

      {loading && orders.length === 0 ? (
        <div className="py-20 flex justify-center">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center shadow-xl backdrop-blur-md">
          <p className="text-slate-500 font-semibold">No customer orders found</p>
        </div>
      ) : (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-950/40 text-slate-400 font-semibold text-xs tracking-wider uppercase">
                  <th className="px-6 py-4.5">Order ID</th>
                  <th className="px-6 py-4.5">Customer</th>
                  <th className="px-6 py-4.5">Date</th>
                  <th className="px-6 py-4.5">Total</th>
                  <th className="px-6 py-4.5">Status</th>
                  <th className="px-6 py-4.5 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/50">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-950/20 transition-colors">
                    <td className="px-6 py-4">
                      <Link
                        to={`/order/${order._id}`}
                        className="font-mono text-sm text-indigo-400 hover:text-indigo-300 font-semibold"
                        title="View Full Order Invoice"
                      >
                        #{order._id}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-slate-200">
                        {order.user?.name || 'Guest User'}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {order.user?.email || '—'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-350">
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-200">
                      ${order.totalPrice.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(order.status, order.isPaid)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {updatingOrderId === order._id ? (
                        <span className="inline-block w-4 h-4 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></span>
                      ) : (
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className="bg-slate-950 border border-slate-800 text-slate-205 text-xs font-bold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-indigo-500/70 transition cursor-pointer"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
