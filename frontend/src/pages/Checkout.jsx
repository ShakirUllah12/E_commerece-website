import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import orderService from '../services/orderService';
import paymentService from '../services/paymentService';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Load Stripe promise using public key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

function CheckoutContent() {
  const { user, loading: authLoading } = useAuth();
  const { cartItems, cartTotal, cartCount, clearCart } = useCart();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();

  // Wizard state
  const [step, setStep] = useState(1);

  // Form states
  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: ''
  });

  // Errors & Loading state
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');

  // Protection checks
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!authLoading && cartItems.length === 0 && step !== 4) {
      navigate('/cart');
    }
  }, [cartItems, authLoading, navigate, step]);

  if (authLoading || (!user && step !== 4)) {
    return (
      <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-semibold">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Cost calculations
  const itemsPrice = cartTotal;
  const taxPrice = Number((0.1 * itemsPrice).toFixed(2));
  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const totalPrice = Number((itemsPrice + taxPrice + shippingPrice).toFixed(2));

  // Step 1 Validation & Next
  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setError('');
    const { address, city, postalCode, country } = shippingAddress;
    if (!address || !city || !postalCode || !country) {
      setError('Please fill in all address fields');
      return;
    }
    setStep(2);
  };

  // Step 3 Payment Submit
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!stripe || !elements) {
      setError('Stripe has not initialized yet. Please try again.');
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setError('Payment element not found.');
      return;
    }

    try {
      setIsProcessing(true);

      // Phase 1: Create the order
      setProcessingStatus('Creating order in database...');
      const orderRes = await orderService.createOrder({
        orderItems: cartItems,
        shippingAddress,
        paymentMethod: 'Stripe'
      });

      if (!orderRes.success || !orderRes.data) {
        throw new Error(orderRes.message || 'Failed to create order on the server');
      }
      const createdOrder = orderRes.data;

      // Phase 2: Create PaymentIntent
      setProcessingStatus('Initiating secure payment intent...');
      const paymentRes = await paymentService.createPaymentIntent(totalPrice);
      if (!paymentRes.success || !paymentRes.data?.clientSecret) {
        throw new Error(paymentRes.message || 'Failed to initialize payment with Stripe');
      }
      const clientSecret = paymentRes.data.clientSecret;

      // Phase 3: Confirm payment with Stripe
      setProcessingStatus('Verifying payment card details with Stripe...');
      const stripeResult = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: user.name,
            email: user.email,
            address: {
              line1: shippingAddress.address,
              city: shippingAddress.city,
              postal_code: shippingAddress.postalCode,
              country: shippingAddress.country
            }
          }
        }
      });

      if (stripeResult.error) {
        throw new Error(stripeResult.error.message || 'Payment authentication failed');
      }

      const paymentIntent = stripeResult.paymentIntent;
      if (paymentIntent.status !== 'succeeded') {
        throw new Error(`Stripe payment was not successful. Status: ${paymentIntent.status}`);
      }

      // Phase 4: Confirm payment on Backend
      setProcessingStatus('Finalizing order confirmation and securing stock...');
      const confirmRes = await paymentService.confirmPayment(createdOrder._id, paymentIntent.id);

      if (!confirmRes.success) {
        throw new Error(confirmRes.message || 'Payment succeeded but order confirmation failed');
      }

      // Success
      setProcessingStatus('Payment successful! Redirecting...');
      clearCart();
      setTimeout(() => {
        navigate(`/order/${createdOrder._id}`);
      }, 1000);

    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.message || 'An unexpected error occurred during processing.');
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // CardElement custom dark mode styling
  const cardElementOptions = {
    style: {
      base: {
        color: '#f8fafc', // slate-50
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSmoothing: 'antialiased',
        fontSize: '16px',
        '::placeholder': {
          color: '#64748b', // slate-500
        },
        iconColor: '#6366f1', // indigo-500
      },
      invalid: {
        color: '#f43f5e', // rose-500
        iconColor: '#f43f5e',
      },
    },
  };

  return (
    <div className="relative min-h-screen bg-slate-950 px-6 py-12">
      {/* Decorative Blob */}
      <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Step Indicator Header */}
        <div className="mb-10">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            {[
              { num: 1, label: 'Shipping' },
              { num: 2, label: 'Review' },
              { num: 3, label: 'Payment' }
            ].map((s) => (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border ${
                      step === s.num
                        ? 'bg-gradient-to-tr from-indigo-500 to-purple-500 text-white border-transparent shadow-md shadow-indigo-500/20'
                        : step > s.num
                        ? 'bg-indigo-500 border-indigo-500 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}
                  >
                    {step > s.num ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      s.num
                    )}
                  </div>
                  <span
                    className={`text-xs mt-2 font-semibold tracking-wider uppercase transition-colors ${
                      step >= s.num ? 'text-indigo-400' : 'text-slate-500'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {s.num < 3 && (
                  <div
                    className={`flex-grow h-[2px] mx-4 transition-all duration-300 ${
                      step > s.num ? 'bg-indigo-500' : 'bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-2xl flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Main Step Cards */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
          {isProcessing ? (
            /* Loading State Stepper */
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
              <h3 className="text-xl font-bold text-slate-100 mb-2">Processing Your Order</h3>
              <p className="text-slate-400 text-sm max-w-sm mb-4 leading-relaxed">
                Please do not refresh the page or click back. We are completing your transaction securely.
              </p>
              <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-indigo-400 text-xs font-semibold uppercase tracking-wider animate-pulse">
                {processingStatus}
              </div>
            </div>
          ) : (
            <>
              {/* STEP 1: Shipping Address Form */}
              {step === 1 && (
                <form onSubmit={handleShippingSubmit} className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-100 mb-2">Shipping Information</h2>
                    <p className="text-slate-400 text-sm">Where should we deliver your order?</p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-slate-300 text-xs font-bold uppercase tracking-wider mb-2">
                        Street Address
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.address}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                        placeholder="123 Main St, Apt 4B"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="md:col-span-2">
                        <label className="block text-slate-300 text-xs font-bold uppercase tracking-wider mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          placeholder="New York"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 text-xs font-bold uppercase tracking-wider mb-2">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.postalCode}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                          placeholder="10001"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-300 text-xs font-bold uppercase tracking-wider mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.country}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                        placeholder="United States"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-800 flex justify-end">
                    <button
                      type="submit"
                      className="px-8 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex items-center gap-2"
                    >
                      Continue to Review
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: Order Review */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-100 mb-2">Review Your Order</h2>
                    <p className="text-slate-400 text-sm">Please verify details before proceeding to payment.</p>
                  </div>

                  {/* Cart review list */}
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-850">
                    {cartItems.map((item) => (
                      <div
                        key={item.product}
                        className="flex items-center justify-between p-3.5 bg-slate-950/80 border border-slate-850 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg bg-slate-900 border border-slate-800" />
                          <div>
                            <h4 className="text-sm font-bold text-slate-100 line-clamp-1">{item.name}</h4>
                            <p className="text-xs text-slate-500 font-medium">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-slate-200">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Address Summary */}
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
                    <h4 className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider mb-2">Delivery Address</h4>
                    <p className="text-sm text-slate-200 font-semibold">{shippingAddress.address}</p>
                    <p className="text-sm text-slate-400">{shippingAddress.city}, {shippingAddress.postalCode}</p>
                    <p className="text-sm text-slate-450">{shippingAddress.country}</p>
                  </div>

                  {/* Costs Breakdown */}
                  <div className="p-5 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-450">Items Subtotal</span>
                      <span className="font-semibold text-slate-200">${itemsPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-450">Estimated Tax (10%)</span>
                      <span className="font-semibold text-slate-200">${taxPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-450">Shipping</span>
                      <span className="font-semibold text-indigo-400">
                        {shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-slate-900 flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-150">Order Total</span>
                      <span className="text-xl font-black text-indigo-300">${totalPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-800 flex justify-between items-center">
                    <button
                      onClick={() => setStep(1)}
                      className="px-5 py-3 border border-slate-850 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-slate-350 hover:text-slate-200 font-semibold rounded-xl transition-all"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      className="px-8 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex items-center gap-2"
                    >
                      Proceed to Payment
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Stripe Payment Form */}
              {step === 3 && (
                <form onSubmit={handlePaymentSubmit} className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-100 mb-2">Secure Credit Card Payment</h2>
                    <p className="text-slate-400 text-sm">Your payment details are encrypted and processed securely by Stripe.</p>
                  </div>

                  {/* Summary cost */}
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Amount Due</p>
                      <p className="text-2xl font-black text-indigo-300 mt-0.5">${totalPrice.toFixed(2)}</p>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M2.166 4.9L10 1.154l7.834 3.746A1 1 0 0118.5 5.793v5.334a6 6 0 01-2.28 4.673l-5.633 4.172a1 1 0 01-1.174 0l-5.633-4.172A6 6 0 011.5 11.127V5.793a1 1 0 01.666-.893zM9 11a1 1 0 012 0v2a1 1 0 11-2 0v-2zm1-5a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                      </svg>
                      Secure Connection
                    </span>
                  </div>

                  {/* Card input field wrapper */}
                  <div>
                    <label className="block text-slate-300 text-xs font-bold uppercase tracking-wider mb-3">
                      Card Details
                    </label>
                    <div className="p-4.5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500/50 transition">
                      <CardElement options={cardElementOptions} />
                    </div>
                  </div>

                  {/* Payment logo markers */}
                  <div className="flex gap-4 items-center justify-center opacity-40 py-2">
                    <span className="text-xs font-bold text-slate-400 tracking-wider">WE ACCEPT</span>
                    <span className="text-xs font-extrabold text-slate-200">VISA</span>
                    <span className="text-xs font-extrabold text-slate-200">MASTERCARD</span>
                    <span className="text-xs font-extrabold text-slate-200">AMEX</span>
                    <span className="text-xs font-extrabold text-slate-200">DISCOVER</span>
                  </div>

                  <div className="pt-6 border-t border-slate-800 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-5 py-3 border border-slate-850 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950 text-slate-350 hover:text-slate-200 font-semibold rounded-xl transition-all"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={!stripe || isProcessing}
                      className="px-8 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Pay & Place Order (${totalPrice.toFixed(2)})
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Checkout() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutContent />
    </Elements>
  );
}

export default Checkout;
