import api from './api';

const productService = {
  getProducts: async (params = {}) => {
    const response = await api.get('products', { params });
    return response.data;
  },

  getProductById: async (id) => {
    const response = await api.get(`products/${id}`);
    return response.data;
  }
};

export default productService;
