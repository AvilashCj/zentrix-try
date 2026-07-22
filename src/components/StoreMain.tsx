import React, { useState, useEffect } from 'react';
import { Product, Order } from '../types/store';
import StoreHero from './StoreHero';
import StoreCatalog from './StoreCatalog';
import ProductDetails from './ProductDetails';
import StoreCheckout from './StoreCheckout';
import StoreBundles from './StoreBundles';
import StoreCustomerDashboard from './StoreCustomerDashboard';
import StoreAdminPanel from './StoreAdminPanel';
import { 
  ShoppingBag, 
  Check, 
  ShieldCheck, 
  Download, 
  Key, 
  BookOpen, 
  X, 
  Layout, 
  Gift, 
  Users, 
  Sliders, 
  UserCheck 
} from 'lucide-react';

export default function StoreMain() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Navigation State
  // 'catalog' = displays Hero + Catalog
  // 'details' = displays specific Product Details
  // 'bundles' = displays Bundle Builder
  // 'vault' = displays Customer Vault
  // 'admin' = displays Admin Control Center
  const [storeSection, setStoreSection] = useState<'catalog' | 'details' | 'bundles' | 'vault' | 'admin'>('catalog');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Currency (Default INR ₹, switches to USD $)
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  // Checkout modal state
  const [checkoutItems, setCheckoutItems] = useState<Product[] | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Fetch catalog from backend API on mount
  useEffect(() => {
    fetchProducts();
    // Try to auto-detect country/currency
    try {
      const locale = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (locale && !locale.toLowerCase().includes('calcutta') && !locale.toLowerCase().includes('asia/kolkata')) {
        setCurrency('USD');
      }
    } catch (e) {
      console.warn('Locale error:', e);
    }
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/store/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to sync products catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (id: string) => {
    setSelectedProductId(id);
    setStoreSection('details');
    // Scroll to section start smoothly
    document.getElementById('store-main-viewport')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBuyNow = (product: Product) => {
    setCheckoutItems([product]);
  };

  const handleBuyBundle = (selectedItems: Product[]) => {
    setCheckoutItems(selectedItems);
  };

  const handleCheckoutSuccess = (order: Order) => {
    setCheckoutItems(null);
    setCompletedOrder(order);
  };

  const getProductDetails = (id: string) => {
    return products.find(p => p.id === id);
  };

  const selectedProduct = selectedProductId ? getProductDetails(selectedProductId) : null;

  return (
    <div className="bg-[#F4F3EF] min-h-screen text-[#140F19]" id="store-main-viewport">
      
      {/* 1. Sub-navigation tabs to smoothly transition inside the store */}
      <div className="bg-[#140F19] text-white border-b border-white/5 py-4 sticky top-[72px] z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          
          {/* Section Selector Pills */}
          <div className="flex space-x-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'catalog', label: 'Systems Catalog', icon: Layout },
              { id: 'bundles', label: 'Bundle Builder', icon: Gift },
              { id: 'vault', label: 'Customer Vault', icon: UserCheck },
              { id: 'admin', label: 'Admin Console', icon: Sliders },
            ].map(tab => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setStoreSection(tab.id as any);
                    setSelectedProductId(null);
                  }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-300 shrink-0 ${
                    storeSection === tab.id || (tab.id === 'catalog' && storeSection === 'details')
                      ? 'bg-[#FF4F18] text-white'
                      : 'bg-white/5 text-white/75 hover:bg-white/10'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Currency Toggle Switch in Header bar */}
          <div className="flex items-center space-x-2 bg-white/5 p-1 rounded-full border border-white/10">
            <button
              onClick={() => setCurrency('INR')}
              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                currency === 'INR' ? 'bg-[#BEF264] text-[#140F19]' : 'text-white/60 hover:text-white'
              }`}
            >
              ₹ INR
            </button>
            <button
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                currency === 'USD' ? 'bg-[#BEF264] text-[#140F19]' : 'text-white/60 hover:text-white'
              }`}
            >
              $ USD
            </button>
          </div>

        </div>
      </div>

      {/* 2. DYNAMIC WORKSPACE SECTIONS */}
      <div>
        {loading ? (
          <div className="py-32 text-center text-[#140F19]/50 font-bold flex flex-col items-center justify-center space-y-4">
            <div className="w-10 h-10 border-2 border-[#FF4F18] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs uppercase tracking-widest">Syncing Premium Catalog Database...</span>
          </div>
        ) : (
          <div>
            
            {/* VIEW CATALOG */}
            {storeSection === 'catalog' && (
              <>
                <StoreHero 
                  onBrowseClick={() => {
                    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                  }} 
                  onBookDemoClick={() => {
                    window.location.hash = '#contact';
                  }}
                />
                <StoreCatalog
                  products={products}
                  currency={currency}
                  onProductClick={handleProductClick}
                  onBuyClick={handleBuyNow}
                />
              </>
            )}

            {/* VIEW SPECIFIC DETAILS */}
            {storeSection === 'details' && selectedProduct && (
              <ProductDetails
                product={selectedProduct}
                currency={currency}
                onBackClick={() => {
                  setStoreSection('catalog');
                  setSelectedProductId(null);
                }}
                onBuyClick={handleBuyNow}
                onBookDemoClick={() => {
                  window.location.hash = '#contact';
                }}
                allProducts={products}
                onProductClick={handleProductClick}
              />
            )}

            {/* VIEW BUNDLE BUILDER */}
            {storeSection === 'bundles' && (
              <StoreBundles
                products={products}
                currency={currency}
                onBuyBundle={handleBuyBundle}
              />
            )}

            {/* VIEW CUSTOMER VAULT */}
            {storeSection === 'vault' && (
              <StoreCustomerDashboard
                products={products}
              />
            )}

            {/* VIEW ADMINISTRATOR CONTROL */}
            {storeSection === 'admin' && (
              <StoreAdminPanel
                products={products}
                onRefreshProducts={fetchProducts}
              />
            )}

          </div>
        )}
      </div>

      {/* ================= MODAL: SECURE CHECKOUT ================= */}
      {checkoutItems && (
        <StoreCheckout
          items={checkoutItems}
          currency={currency}
          onCurrencyToggle={(curr) => setCurrency(curr)}
          onClose={() => setCheckoutItems(null)}
          onSuccess={handleCheckoutSuccess}
        />
      )}

      {/* ================= MODAL: SUCCESS CONFIRMATION & INVOICE GATE ================= */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#140F19]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl p-8 border border-[#140F19]/10 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto" id="success-invoice-modal">
            
            <button
              onClick={() => setCompletedOrder(null)}
              className="absolute top-4 right-4 p-2 rounded-full border border-[#140F19]/10 bg-[#F4F3EF] hover:bg-[#FF4F18] hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 pb-4 border-b border-[#140F19]/10">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-2 border border-emerald-500/10">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <span className="text-[9px] font-black uppercase text-emerald-600 tracking-wider">Transaction Approved & Credit Verified</span>
              <h2 className="text-xl font-black font-display text-[#140F19]">Procurement Order Successful!</h2>
              <p className="text-xs text-[#140F19]/55">Order ID Reference: <span className="font-mono font-bold text-[#140F19]">{completedOrder.id}</span></p>
            </div>

            {/* Order Deliverables detail list */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#140F19]">Instant Digital File Deliverables</h3>
              <div className="space-y-3">
                {completedOrder.items.map(item => {
                  const lic = `ZAI-LIC-${item.productId.toUpperCase().slice(5, 9)}-${Math.floor(1000 + Math.random() * 9000)}-2026`;
                  return (
                    <div key={item.productId} className="p-4 rounded-2xl bg-[#F4F3EF]/50 border border-[#140F19]/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-black uppercase text-[#140F19]">{item.productName}</h4>
                        <div className="flex items-center space-x-1 text-[9px] text-[#140F19]/50 mt-1">
                          <Key className="w-3 h-3 text-amber-500" />
                          <span className="font-mono">License: {lic}</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => {
                          window.location.href = `/api/store/download/${completedOrder.id}?productId=${item.productId}`;
                        }}
                        className="inline-flex items-center justify-center px-4 py-2.5 bg-[#140F19] hover:bg-[#FF4F18] text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5 mr-1.5" />
                        <span>Download Blueprint ZIP</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Close / Action pathways */}
            <div className="pt-6 border-t border-[#140F19]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <button
                onClick={() => {
                  setCompletedOrder(null);
                  setStoreSection('vault');
                }}
                className="w-full sm:w-auto text-center font-bold text-[#FF4F18] hover:underline uppercase tracking-wider"
              >
                Go to Systems Vault Portal →
              </button>
              
              <button
                onClick={() => setCompletedOrder(null)}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#140F19] text-white rounded-full text-xs font-bold uppercase tracking-wider text-center"
              >
                Dismiss Receipt
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
