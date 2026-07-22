import React, { useState, useEffect } from 'react';
import { Product, Order } from '../types/store';
import { 
  X, 
  CreditCard, 
  ShieldCheck, 
  Check, 
  ShoppingBag, 
  AlertCircle,
  QrCode,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface StoreCheckoutProps {
  items: Product[];
  currency: 'INR' | 'USD';
  onCurrencyToggle: (curr: 'INR' | 'USD') => void;
  onClose: () => void;
  onSuccess: (order: Order) => void;
  appliedBundleCode?: string; // in case coming from bundle view
}

export default function StoreCheckout({ 
  items, 
  currency, 
  onCurrencyToggle, 
  onClose, 
  onSuccess,
  appliedBundleCode 
}: StoreCheckoutProps) {
  // Input fields
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('India');
  const [paymentMethod, setPaymentMethod] = useState<'Razorpay' | 'Stripe'>(currency === 'INR' ? 'Razorpay' : 'Stripe');

  // Coupon
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState<{ code: string; percent: number } | null>(null);
  const [couponError, setCouponError] = useState('');

  // Statuses
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Auto switch payment method based on currency
  useEffect(() => {
    setPaymentMethod(currency === 'INR' ? 'Razorpay' : 'Stripe');
    if (currency === 'INR') {
      setCountry('India');
    } else {
      setCountry('United States');
    }
  }, [currency]);

  // Compute pricing
  const coreTotal = items.reduce((acc, item) => {
    const price = currency === 'INR' ? item.salePriceINR : item.salePriceUSD;
    return acc + price;
  }, 0);

  // Bundle discounts
  let bundleDiscountPercent = 0;
  const itemCount = items.length;
  let finalAmountBeforeCoupon = coreTotal;

  if (itemCount === 10) {
    finalAmountBeforeCoupon = currency === 'INR' ? 179999 : 2499;
  } else {
    if (itemCount >= 5) bundleDiscountPercent = 20;
    else if (itemCount >= 3) bundleDiscountPercent = 15;
    else if (itemCount >= 2) bundleDiscountPercent = 10;
    
    if (bundleDiscountPercent > 0) {
      finalAmountBeforeCoupon = coreTotal * (1 - bundleDiscountPercent / 100);
    }
  }

  const couponDiscountPercent = couponApplied ? couponApplied.percent : 0;
  const finalTotal = finalAmountBeforeCoupon * (1 - couponDiscountPercent / 100);
  const savings = coreTotal - finalTotal;

  const symbol = currency === 'INR' ? '₹' : '$';

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    try {
      const res = await fetch('/api/store/coupons/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCouponApplied({ code: data.code, percent: data.discountPercent });
      } else {
        setCouponError(data.error || 'Invalid coupon.');
      }
    } catch (e) {
      setCouponError('Error verifying coupon.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !email || !phone || !country) {
      setCheckoutError('Please provide all mandatory billing fields.');
      return;
    }

    setIsSubmitting(true);
    setCheckoutError('');

    try {
      const payload = {
        customerName,
        companyName,
        email,
        phone,
        country,
        currency,
        items: items.map(item => ({ productId: item.id })),
        couponCode: couponApplied ? couponApplied.code : undefined,
        paymentMethod
      };

      const res = await fetch('/api/store/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        onSuccess(data.order);
      } else {
        setCheckoutError(data.error || 'Checkout transaction failed. Please try again.');
      }
    } catch (err) {
      setCheckoutError('Checkout system is currently busy. Please retry shortly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#140F19]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row items-stretch" id="checkout-modal">
        
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full border border-[#140F19]/10 bg-[#F4F3EF] hover:bg-[#FF4F18] hover:text-white transition-all z-20"
        >
          <X className="w-4 h-4" />
        </button>

        {/* LEFT COMPONENT: Billing Details Form */}
        <form onSubmit={handleSubmit} className="flex-1 p-8 overflow-y-auto max-h-[90vh]">
          <h2 className="text-xl font-black font-display text-[#140F19] mb-1 flex items-center">
            <CreditCard className="w-5 h-5 mr-2 text-[#FF4F18]" />
            Secure Order Procurement
          </h2>
          <p className="text-xs text-[#140F19]/60 font-sans mb-6">Complete the checkout form below to activate digital delivery.</p>

          {checkoutError && (
            <div className="mb-4 flex items-center space-x-2 bg-rose-50 border border-rose-500/20 rounded-xl px-4 py-3 text-xs text-rose-600 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{checkoutError}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Currency toggle option */}
            <div className="flex items-center justify-between bg-[#F4F3EF]/50 p-3 rounded-xl border border-[#140F19]/5">
              <div>
                <span className="text-xs font-bold text-[#140F19] block">Billed Currency</span>
                <span className="text-[10px] text-[#140F19]/50 block">Select currency for localization</span>
              </div>
              <div className="flex bg-[#140F19]/5 p-0.5 rounded-full border border-[#140F19]/10">
                <button
                  type="button"
                  onClick={() => onCurrencyToggle('INR')}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                    currency === 'INR' ? 'bg-white text-[#140F19] shadow-sm' : 'text-[#140F19]/50 hover:text-[#140F19]'
                  }`}
                >
                  ₹ INR
                </button>
                <button
                  type="button"
                  onClick={() => onCurrencyToggle('USD')}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                    currency === 'USD' ? 'bg-white text-[#140F19] shadow-sm' : 'text-[#140F19]/50 hover:text-[#140F19]'
                  }`}
                >
                  $ USD
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Avilash Sharma"
                className="w-full bg-[#F4F3EF]/40 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#F4F3EF]/40 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-[#F4F3EF]/40 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block mb-1">Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Zentrix Corp"
                  className="w-full bg-[#F4F3EF]/40 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block mb-1">Country / Region *</label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="India"
                  className="w-full bg-[#F4F3EF]/40 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block mb-2.5">Select Payment System</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Razorpay')}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all text-center ${
                    paymentMethod === 'Razorpay'
                      ? 'border-[#FF4F18] bg-[#FF4F18]/5 text-[#140F19]'
                      : 'border-[#140F19]/10 bg-white text-[#140F19]/60 hover:bg-[#F4F3EF]/30'
                  }`}
                >
                  <span className="text-xs font-black uppercase tracking-wider">Razorpay</span>
                  <span className="text-[9px] font-bold text-[#140F19]/40 mt-1">UPI, Card, NetBanking (INR)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Stripe')}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all text-center ${
                    paymentMethod === 'Stripe'
                      ? 'border-[#FF4F18] bg-[#FF4F18]/5 text-[#140F19]'
                      : 'border-[#140F19]/10 bg-white text-[#140F19]/60 hover:bg-[#F4F3EF]/30'
                  }`}
                >
                  <span className="text-xs font-black uppercase tracking-wider">Stripe Secure</span>
                  <span className="text-[9px] font-bold text-[#140F19]/40 mt-1">International Credit Card (USD)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Secure CTA */}
          <div className="mt-8 pt-6 border-t border-[#140F19]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 text-[#140F19]/60 text-xs font-semibold">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <span>SSL Encrpyted Endpoint 256-Bit</span>
            </div>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-full text-xs font-black uppercase tracking-wider text-white bg-[#140F19] hover:bg-[#FF4F18] hover:scale-[1.01] transition-all duration-300 shadow-md disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Securing Gateways...</span>
              ) : (
                <>
                  <span>Procure & Download</span>
                  <ChevronRight className="w-4 h-4 ml-2 text-[#BEF264]" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* RIGHT COMPONENT: Cart Summary (Warm background) */}
        <div className="w-full md:w-[350px] bg-[#F4F3EF]/70 border-l border-[#140F19]/10 p-8 flex flex-col justify-between overflow-y-auto max-h-[90vh]">
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-[#140F19]/40 mb-4 pb-2 border-b border-[#140F19]/10">
              Procurement Summary
            </h3>

            {/* List of items in cart */}
            <div className="space-y-3 max-h-[30vh] overflow-y-auto pr-1 no-scrollbar">
              {items.map(item => {
                const itemPrice = currency === 'INR' ? item.salePriceINR : item.salePriceUSD;
                return (
                  <div key={item.id} className="flex items-center justify-between text-xs p-1.5 rounded-lg bg-white border border-[#140F19]/5">
                    <span className="font-extrabold text-[#140F19] truncate pr-2 flex-1">{item.name}</span>
                    <span className="font-black text-[#140F19]/80 shrink-0">{symbol}{itemPrice.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>

            {/* Promo coupon card */}
            <div className="mt-6 pt-6 border-t border-[#140F19]/10">
              {couponApplied ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-500/20 rounded-xl px-3.5 py-2 text-xs text-emerald-700 font-semibold">
                  <span>✓ {couponApplied.code} ({couponApplied.percent}% off)</span>
                  <button onClick={() => setCouponApplied(null)} className="text-rose-500 hover:underline">Clear</button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Coupon (e.g. WELCOME20)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1 bg-white border border-[#140F19]/15 rounded-xl px-3 py-2 text-[10px] font-bold text-[#140F19] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3 py-2 bg-[#140F19] hover:bg-[#FF4F18] text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <span className="text-[9px] text-rose-500 font-bold block">{couponError}</span>}
                </div>
              )}
            </div>
          </div>

          {/* Pricing Ledger details */}
          <div className="mt-8 pt-6 border-t border-[#140F19]/10 space-y-2.5 text-xs">
            <div className="flex justify-between text-[#140F19]/60 font-semibold">
              <span>Subtotal Cost</span>
              <span>{symbol}{coreTotal.toLocaleString()}</span>
            </div>

            {bundleDiscountPercent > 0 && (
              <div className="flex justify-between text-[#FF4F18] font-bold bg-[#FF4F18]/5 p-2 rounded-lg border border-[#FF4F18]/10">
                <span>Bundle Discount ({bundleDiscountPercent}%)</span>
                <span>-{symbol}{Math.round(coreTotal - finalAmountBeforeCoupon).toLocaleString()}</span>
              </div>
            )}

            {couponApplied && (
              <div className="flex justify-between text-emerald-600 font-bold bg-emerald-50 p-2 rounded-lg border border-emerald-500/10">
                <span>Coupon Off ({couponApplied.percent}%)</span>
                <span>-{symbol}{Math.round(finalAmountBeforeCoupon * (couponApplied.percent / 100)).toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between text-base font-black text-[#140F19] pt-4 border-t border-[#140F19]/10">
              <span>Billed Amount</span>
              <span className="text-lg font-black font-display text-[#140F19]">
                {symbol}{Math.round(finalTotal).toLocaleString()}
              </span>
            </div>

            {savings > 0 && (
              <div className="text-[10px] font-bold text-center text-emerald-600 bg-emerald-50 p-1 rounded">
                🎉 Total Savings of {symbol}{Math.round(savings).toLocaleString()} Secured!
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
