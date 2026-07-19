import React, { useEffect, useState } from 'react';
import productService from '../services/productService';
import ProductCard from '../components/ProductCard';

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState(''); // Debounced or manually clicked search term

  // Categories list
  const categoriesList = ['All', 'Electronics', 'Clothing', 'Shoes', 'Books', 'Home & Kitchen'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        
        const params = {};
        if (searchTerm) params.keyword = searchTerm;
        if (category && category !== 'All') params.category = category;

        const res = await productService.getProducts(params);
        if (res && res.success) {
          // Extract products array from metadata wrapper { products: [...], pagination: {...} }
          setProducts(res.data.products || res.data);
        } else {
          setError('Failed to fetch products');
        }
      } catch (err) {
        console.error(err);
        setError('Error loading products from the server');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm, category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchTerm(keyword);
  };

  const handleCategorySelect = (cat) => {
    setCategory(cat);
  };

  return (
    <div className="relative min-h-screen bg-slate-950 px-6 py-10">
      {/* Background Decorative Blob */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-600 rounded-full blur-[130px] opacity-15"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-purple-600 rounded-full blur-[140px] opacity-10"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Banner Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-indigo-200 via-indigo-150 to-purple-200 bg-clip-text text-transparent mb-4">
            Find Your Next Favorite
          </h1>
          <p className="text-slate-400 text-base max-w-xl mx-auto">
            Browse our curated selection of high-quality products. Filter by category, search by keywords, and secure checkout instantly.
          </p>
        </div>

        {/* Search and Filter Panel */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/40 border border-slate-800 rounded-2xl p-5 mb-10 backdrop-blur-md">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="w-full md:max-w-md flex items-center relative">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-4 pr-12 py-3 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="submit"
              className="absolute right-2 p-2 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white rounded-lg transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>

          {/* Category Badges */}
          <div className="w-full md:w-auto flex flex-wrap gap-2 items-center justify-start md:justify-end">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider mr-2 hidden lg:inline">
              Categories:
            </span>
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 border ${
                  (category === cat || (cat === 'All' && !category))
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 border-indigo-400 text-white shadow-md shadow-indigo-500/10'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Loading and Error states */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-400 rounded-full animate-spin mb-4"></div>
            <span className="text-slate-400 text-sm font-medium tracking-wide">Loading catalog...</span>
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-slate-900/30 border border-slate-900 rounded-2xl">
            <p className="text-rose-400 text-sm font-medium">{error}</p>
            <button
              onClick={() => setSearchTerm('') || setCategory('') || setKeyword('')}
              className="mt-4 px-4 py-2 bg-slate-800 border border-slate-750 text-slate-300 text-xs font-semibold rounded-xl hover:bg-slate-750"
            >
              Reset Filters
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/30 border border-slate-900 rounded-3xl">
            <svg className="w-12 h-12 text-slate-650 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-bold text-slate-200 mb-1">No Products Found</h3>
            <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6">
              We couldn't find anything matching "{keyword || category}". Try adjusting your keywords or filters.
            </p>
            <button
              onClick={() => setSearchTerm('') || setCategory('') || setKeyword('')}
              className="px-4 py-2.5 bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-700"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* Products Grid: 1 col mobile, 2 col tablet, 4 col desktop */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
