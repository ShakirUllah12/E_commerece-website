import api from './api';

const paymentService = {
  createPaymentIntent: async (amount) => {
    const response = await api.post('payments/create-payment-intent', { amount });
    return response.data;
  },

  confirmPayment: async (orderId, paymentIntentId) => {
    const response = await api.post('payments/confirm', { orderId, paymentIntentId });
    return response.data;
  }
};

export default paymentService;
