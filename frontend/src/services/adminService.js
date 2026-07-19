import api from './api';

const adminService = {
  createProduct: async (productData) => {
    const response = await api.post('products', productData);
    return response.data;
  },

  updateProduct: async (id, productData) => {
    const response = await api.put(`products/${id}`, productData);
    return response.data;
  },

  deleteProduct: async (id) => {
    const response = await api.delete(`products/${id}`);
    return response.data;
  },

  getAllOrders: async () => {
    const response = await api.get('orders');
    return response.data;
  },

  updateOrderStatus: async (orderId, status) => {
    const response = await api.put(`orders/${orderId}/status`, { status });
    return response.data;
  }
};

export default adminService;
