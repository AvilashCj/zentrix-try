import React, { useState } from 'react';
import { Order } from '../types/store';
import { 
  Download, 
  Search, 
  Key, 
  FileCheck, 
  HelpCircle, 
  Mail, 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  Info,
  ExternalLink,
  ChevronRight,
  BookOpen
} from 'lucide-react';

interface StoreCustomerDashboardProps {
  products: any[];
}

export default function StoreCustomerDashboard({ products }: StoreCustomerDashboardProps) {
  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [lookupError, setLookupError] = useState('');

  // Local helper to look up details of product
  const getProductDetails = (id: string) => {
    return products.find(p => p.id === id);
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !email) return;

    setLoading(true);
    setLookupError('');
    setOrder(null);

    try {
      const res = await fetch('/api/store/orders/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: orderId.trim(), email: email.trim().toLowerCase() })
      });

      const data = await res.json();
      if (res.ok) {
        setOrder(data);
      } else {
        setLookupError(data.error || 'No matching order found. Please double check credentials.');
      }
    } catch (err) {
      setLookupError('Failed to communicate with order lookup registry.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (productId: string) => {
    if (!order) return;
    // Trigger direct browser file stream download
    const url = `/api/store/download/${order.id}?productId=${productId}`;
    window.location.href = url;
  };

  // Generate deterministic license key
  const generateLicenseKey = (prodId: string, ordId: string) => {
    const seed = `${prodId}-${ordId}`.toUpperCase().replace(/[^A-Z0-9]/g, '');
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    const num = Math.abs(hash).toString().substring(0, 8);
    return `ZAI-LIC-${prodId.toUpperCase().slice(5, 9)}-${num}-2026`;
  };

  return (
    <section className="py-20 bg-[#F4F3EF]" id="customer-vault">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#FF4F18]">
            Customer Support Panel
          </span>
          <h2 className="text-3xl font-black font-display text-[#140F19] mt-2 mb-4">
            Customer Systems Vault
          </h2>
          <p className="text-xs text-[#140F19]/60 font-sans leading-relaxed">
            Retrieve your purchased automation blueprints, license records, and custom system setup manuals at any time.
          </p>
        </div>

        {/* LOOKUP PANEL OR DASHBOARD */}
        {!order ? (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#140F19]/10 p-8 shadow-md">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#140F19] mb-4">
              Enter Procurement Details
            </h3>

            {lookupError && (
              <div className="mb-4 bg-rose-50 border border-rose-500/10 p-3 rounded-xl text-xs text-rose-600 font-semibold flex items-center space-x-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}

            <form onSubmit={handleLookup} className="space-y-4">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">
                  Order ID Number (ZAI-ORD-XXXXXX)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ZAI-ORD-210492"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                  className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">
                  Procurement Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="sid@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-full text-xs font-black uppercase tracking-wider text-white bg-[#140F19] hover:bg-[#FF4F18] transition-colors disabled:opacity-50"
              >
                {loading ? 'Validating Vault Access...' : 'Unlock Systems Vault'}
              </button>
            </form>

            <div className="text-center mt-6 pt-6 border-t border-[#140F19]/10 text-[10px] text-[#140F19]/40 font-bold">
              Questions? Contact billing at <span className="text-[#140F19]/80">billing@zentrix.ai</span>
            </div>
          </div>
        ) : (
          /* ACTIVE USER VAULT CONTENT */
          <div className="space-y-8">
            
            {/* Header statistics block */}
            <div className="bg-[#140F19] text-white rounded-2xl border border-white/5 p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
              
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-bold text-[#BEF264] uppercase tracking-widest block">Authorization Vault Unlocked</span>
                <h3 className="text-xl font-black font-display text-white">Hello, {order.customerName}!</h3>
                <p className="text-xs text-white/50 font-sans">Corporate entity: <span className="text-white/80 font-semibold">{order.companyName}</span></p>
              </div>

              <div className="relative z-10 flex flex-wrap gap-4 text-xs">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                  <span className="text-[8px] font-bold uppercase text-white/45 block mb-1">Receipt Order ID</span>
                  <span className="font-mono font-bold text-[#BEF264]">{order.id}</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                  <span className="text-[8px] font-bold uppercase text-white/45 block mb-1">Licensing Date</span>
                  <span className="font-bold">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                  <span className="text-[8px] font-bold uppercase text-white/45 block mb-1">Billed Amount</span>
                  <span className="font-bold text-[#BEF264]">{order.currency === 'INR' ? '₹' : '$'}{order.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* List of purchased products */}
            <div className="space-y-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#140F19]/80 flex items-center">
                <ShieldCheck className="w-5 h-5 mr-2 text-emerald-500" />
                Licensed AI Automation Blueprints
              </h3>

              <div className="grid grid-cols-1 gap-6">
                {order.items.map(item => {
                  const details = getProductDetails(item.productId);
                  const license = generateLicenseKey(item.productId, order.id);

                  return (
                    <div 
                      key={item.productId}
                      className="bg-white rounded-2xl border border-[#140F19]/10 p-6 flex flex-col md:flex-row items-stretch justify-between gap-6 shadow-sm hover:shadow-md transition-shadow"
                    >
                      {/* Left: Metadata */}
                      <div className="flex-1 space-y-4">
                        <div className="flex items-center space-x-2.5">
                          <span className="p-2 bg-[#F4F3EF] rounded-lg text-[#140F19] font-bold">
                            📦
                          </span>
                          <div>
                            <h4 className="text-sm font-black uppercase tracking-wider text-[#140F19]">
                              {item.productName}
                            </h4>
                            <span className="text-[10px] text-[#140F19]/50 block font-semibold">{details?.category || 'Commercial Automation'}</span>
                          </div>
                        </div>

                        {/* License key display */}
                        <div className="flex flex-wrap items-center gap-3 bg-[#F4F3EF]/50 border border-[#140F19]/5 rounded-xl px-4 py-2.5 max-w-md">
                          <div className="flex items-center space-x-1.5 text-[#140F19]/50 font-bold text-[9px] uppercase tracking-wider">
                            <Key className="w-3.5 h-3.5 text-amber-500" />
                            <span>System License Code:</span>
                          </div>
                          <span className="font-mono text-xs font-black text-[#140F19]/80 tracking-wider">
                            {license}
                          </span>
                        </div>

                        {/* Description & Guide summary */}
                        <div className="text-xs text-[#140F19]/70 font-sans leading-relaxed">
                          {details ? details.shortDescription : 'Complete custom business system integrated via n8n/Make blueprints.'}
                        </div>
                      </div>

                      {/* Right: Download Actions & Installation Manual toggle */}
                      <div className="md:w-[250px] shrink-0 flex flex-col justify-center space-y-3 p-4 bg-[#F4F3EF]/20 rounded-xl border border-[#140F19]/5">
                        <button
                          onClick={() => handleDownload(item.productId)}
                          className="w-full inline-flex items-center justify-center px-4 py-3 bg-[#140F19] hover:bg-[#FF4F18] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-[#140F19]/5"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          <span>Download Zip / Files</span>
                        </button>
                        
                        <div className="flex items-center justify-center space-x-1.5 text-[9px] font-bold uppercase tracking-wider text-[#140F19]/40 mt-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>License Active</span>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* Back action */}
            <div className="flex justify-between items-center pt-6 border-t border-[#140F19]/10">
              <button
                onClick={() => setOrder(null)}
                className="text-xs font-bold text-[#FF4F18] hover:underline uppercase tracking-wider"
              >
                ← Query Another Order ID
              </button>
              
              <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50">
                <span>Direct Tech Desk: support@zentrix.ai</span>
              </div>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}
