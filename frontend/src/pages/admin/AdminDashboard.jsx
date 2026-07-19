import React, { useState, useEffect } from 'react';
import productService from '../../services/productService';
import adminService from '../../services/adminService';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalSales: 0,
    pendingFulfillment: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch overview statistics
  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Get all products count (set limit high to retrieve all, or read total from pagination metadata)
      const productsRes = await productService.getProducts({ limit: 1000 });
      const totalProducts = productsRes.success && productsRes.data?.pagination?.totalProducts 
        ? productsRes.data.pagination.totalProducts 
        : (productsRes.data?.products?.length || 0);

      // Get all orders
      const ordersRes = await adminService.getAllOrders();
      const orders = ordersRes.success && ordersRes.data ? ordersRes.data : [];

      // Calculate aggregated metrics
      const totalOrders = orders.length;
      const totalSales = orders
        .filter(order => order.isPaid)
        .reduce((sum, order) => sum + (order.totalPrice || 0), 0);
      const pendingFulfillment = orders
        .filter(order => order.isPaid && order.status !== 'Delivered' && order.status !== 'Cancelled')
        .length;

      setStats({
        totalProducts,
        totalOrders,
        totalSales,
        pendingFulfillment
      });
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
      setError('Could not load dashboard metrics. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchStats();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row relative">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-650/5 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-purple-650/5 rounded-full blur-[130px] pointer-events-none"></div>

      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 bg-slate-900/60 border-b md:border-b-0 md:border-r border-slate-800 flex-shrink-0 relative z-10 backdrop-blur-md">
        <div className="p-6 border-b border-slate-850">
          <h2 className="text-lg font-bold text-slate-100 uppercase tracking-wider">
            Management Panel
          </h2>
          <p className="text-xs text-indigo-400 font-medium mt-1">E-Commerce Controls</p>
        </div>
        
        <nav className="p-4 space-y-2">
          {[
            { id: 'overview', label: 'Overview', icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
              </svg>
            )},
            { id: 'products', label: 'Products', icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            )},
            { id: 'orders', label: 'Orders', icon: (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            )}
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3.5 px-4.5 py-3 font-semibold rounded-xl text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-650 text-white shadow-lg shadow-indigo-500/10'
                  : 'text-slate-400 hover:bg-slate-850 hover:text-slate-100 border border-transparent'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main dashboard content area */}
      <main className="flex-grow p-6 md:p-10 relative z-10">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Overview Dashboard</h1>
              <p className="text-slate-400 text-sm mt-1">Real-time metrics and financial operations overview</p>
            </div>

            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-2xl">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-20 flex justify-center">
                <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Metric Card 1: Total Sales */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Revenue</span>
                    <h3 className="text-2xl font-black text-slate-100 mt-2">
                      ${stats.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                  </div>
                  <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-550/5">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>

                {/* Metric Card 2: Total Orders */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Orders</span>
                    <h3 className="text-2xl font-black text-slate-100 mt-2">{stats.totalOrders}</h3>
                  </div>
                  <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/5">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                </div>

                {/* Metric Card 3: Total Products */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Active Inventory</span>
                    <h3 className="text-2xl font-black text-slate-100 mt-2">{stats.totalProducts} items</h3>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center text-purple-450 shadow-lg shadow-purple-500/5">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                </div>

                {/* Metric Card 4: Pending Shipments */}
                <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pending Shipments</span>
                    <h3 className="text-2xl font-black text-indigo-300 mt-2">{stats.pendingFulfillment}</h3>
                  </div>
                  <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/5">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <AdminProducts />
        )}

        {activeTab === 'orders' && (
          <AdminOrders />
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
