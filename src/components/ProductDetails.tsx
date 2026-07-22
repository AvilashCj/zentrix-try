import React, { useState } from 'react';
import { Product } from '../types/store';
import { 
  ArrowLeft, 
  ShoppingBag, 
  Check, 
  Star, 
  Calendar, 
  BookOpen, 
  Layers, 
  HelpCircle, 
  History, 
  ShieldAlert, 
  MessageSquare, 
  ExternalLink,
  ChevronRight,
  Monitor,
  FileCheck,
  CheckCircle,
  TrendingUp,
  Workflow,
  Sparkles
} from 'lucide-react';

interface ProductDetailsProps {
  product: Product;
  currency: 'INR' | 'USD';
  onBackClick: () => void;
  onBuyClick: (product: Product) => void;
  onBookDemoClick: () => void;
  allProducts: Product[];
  onProductClick: (productId: string) => void;
}

export default function ProductDetails({ 
  product, 
  currency, 
  onBackClick, 
  onBuyClick, 
  onBookDemoClick,
  allProducts,
  onProductClick
}: ProductDetailsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'technical' | 'installation'>('overview');
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState<{ code: string; percent: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const origPrice = currency === 'INR' ? product.originalPriceINR : product.originalPriceUSD;
  const salePrice = currency === 'INR' ? product.salePriceINR : product.salePriceUSD;
  const symbol = currency === 'INR' ? '₹' : '$';

  const currentPrice = couponApplied 
    ? salePrice * (1 - couponApplied.percent / 100) 
    : salePrice;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsApplying(true);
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
        setCouponError(data.error || 'Invalid or expired coupon.');
      }
    } catch (e) {
      setCouponError('Network error verifying coupon.');
    } finally {
      setIsApplying(false);
    }
  };

  // Find 2 related products
  const related = allProducts
    .filter(p => p.id !== product.id && p.isEnabled)
    .slice(0, 2);

  return (
    <div className="bg-[#F4F3EF] min-h-screen py-24 text-[#140F19]" id="product-details-viewport">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back navigation header */}
        <button
          onClick={onBackClick}
          className="inline-flex items-center space-x-2 text-[#140F19]/60 hover:text-[#FF4F18] font-bold text-xs uppercase tracking-wider mb-8 transition-colors"
          id="product-back-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Store Catalog</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          
          {/* LEFT 2 COLUMNS: Main product landing page documentation */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* 1. Header & Hero Meta */}
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <span className="text-xs font-black uppercase tracking-wider text-[#FF4F18]">
                  {product.category}
                </span>
                {product.badge && (
                  <span className="bg-[#BEF264]/40 text-[#140F19] text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-[#140F19]/10">
                    {product.badge}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight leading-none mb-4">
                {product.name}
              </h1>
              
              <p className="text-base text-[#140F19]/75 font-sans leading-relaxed">
                {product.fullDescription}
              </p>

              <div className="flex items-center space-x-6 mt-6 pb-6 border-b border-[#140F19]/10">
                <div className="flex items-center space-x-1.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                  <span className="text-xs font-bold text-[#140F19] ml-1">{product.rating} Rating</span>
                </div>
                <div className="text-xs font-semibold text-[#140F19]/60">
                  ⚡ Installed by <span className="font-bold text-[#140F19]">{product.businessCount}+ businesses</span>
                </div>
              </div>
            </div>

            {/* 2. TABBED SEGMENTED CONTROL */}
            <div className="flex space-x-1.5 border-b border-[#140F19]/10 pb-0.5">
              {[
                { id: 'overview', label: 'Overview & Benefits', icon: BookOpen },
                { id: 'technical', label: 'Technical Blueprint', icon: Layers },
                { id: 'installation', label: 'Installation Manual', icon: FileCheck },
              ].map(tab => {
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 px-4 py-3 border-b-2 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'border-[#FF4F18] text-[#FF4F18]'
                        : 'border-transparent text-[#140F19]/55 hover:text-[#140F19]'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 3. DYNAMIC TAB VIEW CONTENT */}
            <div className="space-y-12">
              
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-12">
                  
                  {/* Business Problems Solved & Benefits (Split layout) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Problems Solved */}
                    <div className="bg-white rounded-2xl border border-rose-500/10 p-6 shadow-sm">
                      <div className="inline-flex p-2.5 rounded-xl bg-rose-50 text-rose-500 mb-4 border border-rose-500/5">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-extrabold text-[#140F19] mb-4">Critical Friction Removed</h3>
                      <ul className="space-y-3.5">
                        {product.problemsSolved.map((prob, i) => (
                          <li key={i} className="flex items-start text-xs text-[#140F19]/80 font-sans">
                            <span className="text-rose-500 font-bold mr-2 text-sm">✕</span>
                            <span>{prob}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Benefits */}
                    <div className="bg-[#BEF264]/10 rounded-2xl border border-[#BEF264]/20 p-6 shadow-sm">
                      <div className="inline-flex p-2.5 rounded-xl bg-[#BEF264]/20 text-[#140F19] mb-4 border border-[#BEF264]/20">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-extrabold text-[#140F19] mb-4">Strategic Business Benefits</h3>
                      <ul className="space-y-3.5">
                        {product.benefits.map((ben, i) => (
                          <li key={i} className="flex items-start text-xs text-[#140F19]/80 font-sans">
                            <Check className="w-4 h-4 text-[#FF4F18] mr-2 shrink-0 mt-0.5" />
                            <span>{ben}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Industries Served */}
                  <div>
                    <h3 className="text-base font-extrabold text-[#140F19] mb-4">Ideal Sectors & Industries</h3>
                    <div className="flex flex-wrap gap-2">
                      {product.industries.map((ind, i) => (
                        <span key={i} className="px-4 py-2 bg-white rounded-full border border-[#140F19]/10 text-xs font-semibold text-[#140F19]/70">
                          {ind}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* What's Included */}
                  <div className="bg-white rounded-2xl border border-[#140F19]/10 p-6">
                    <h3 className="text-base font-extrabold text-[#140F19] mb-4">What's in the Download Package?</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {product.whatsIncluded.map((item, i) => (
                        <div key={i} className="flex items-center space-x-3 p-3 rounded-lg bg-[#F4F3EF]/30 border border-[#140F19]/5">
                          <CheckCircle className="w-4.5 h-4.5 text-[#BEF264] fill-[#140F19] shrink-0" />
                          <span className="text-xs font-semibold text-[#140F19]/80">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: TECHNICAL BLUEPRINT */}
              {activeTab === 'technical' && (
                <div className="space-y-12">
                  
                  {/* Workflow Steps Tracker */}
                  {product.workflowSteps && (
                    <div>
                      <h3 className="text-base font-extrabold text-[#140F19] mb-6 flex items-center">
                        <Workflow className="w-5 h-5 mr-2 text-[#FF4F18]" />
                        Sequential Execution Pipeline
                      </h3>
                      <div className="relative pl-6 border-l border-[#140F19]/10 space-y-8">
                        {product.workflowSteps.map((step, i) => (
                          <div key={i} className="relative">
                            {/* Chronology index dot */}
                            <span className="absolute -left-[31px] top-0 w-6 h-6 rounded-full bg-[#140F19] text-[#BEF264] text-[10px] font-black flex items-center justify-center border border-[#140F19]">
                              {i + 1}
                            </span>
                            <h4 className="text-xs font-black uppercase tracking-wider text-[#140F19] mb-1.5">
                              {step.title}
                            </h4>
                            <p className="text-xs text-[#140F19]/70 font-sans leading-relaxed">
                              {step.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SVG Nodes Architecture Diagram */}
                  {product.architectureNodes && (
                    <div className="bg-[#140F19] rounded-2xl border border-white/5 p-6 text-white relative overflow-hidden">
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
                      <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-6 flex items-center z-10 relative">
                        <Layers className="w-4 h-4 mr-2 text-[#BEF264]" />
                        Interactive Topology Node Map
                      </h3>

                      {/* Render nodes */}
                      <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 py-4">
                        {product.architectureNodes.map((node, i) => (
                          <React.Fragment key={i}>
                            <div className="flex flex-col items-center bg-white/5 border border-white/10 rounded-xl px-4 py-3 hover:bg-white/10 hover:border-[#FF4F18]/50 transition-all text-center max-w-[140px] shrink-0">
                              <span className="text-[9px] font-bold uppercase tracking-widest text-[#BEF264]/80 mb-1">{node.type}</span>
                              <span className="text-xs font-black font-display leading-tight truncate w-full">{node.label}</span>
                            </div>
                            {i < product.architectureNodes.length - 1 && (
                              <ChevronRight className="w-4 h-4 text-[#BEF264]/40 shrink-0 hidden md:block" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* System Requirements */}
                  <div>
                    <h3 className="text-base font-extrabold text-[#140F19] mb-4">Core System Requirements</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {product.systemRequirements.map((reqItem, i) => (
                        <div key={i} className="flex items-center space-x-2 bg-white rounded-xl border border-[#140F19]/10 p-3 text-xs text-[#140F19]/80 font-semibold font-sans">
                          <Check className="w-4 h-4 text-[#FF4F18] shrink-0" />
                          <span>{reqItem}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 3: INSTALLATION MANUAL */}
              {activeTab === 'installation' && (
                <div className="space-y-8 bg-white rounded-2xl border border-[#140F19]/10 p-8">
                  <div>
                    <h3 className="text-base font-extrabold text-[#140F19] mb-2 flex items-center">
                      <BookOpen className="w-5 h-5 mr-2 text-[#FF4F18]" />
                      Deployment Guide
                    </h3>
                    <p className="text-xs text-[#140F19]/60 font-sans mb-4">
                      Follow these precise steps after downloading to establish this automated pipeline within your organization.
                    </p>
                    <pre className="whitespace-pre-line font-mono text-xs text-[#140F19]/80 bg-[#F4F3EF] border border-[#140F19]/10 rounded-xl p-5 leading-relaxed overflow-x-auto">
                      {product.installationGuide}
                    </pre>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#140F19]/10">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-[#140F19] mb-1.5">Support Information</h4>
                      <p className="text-xs text-[#140F19]/70 font-sans leading-relaxed">{product.supportInfo}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-[#140F19] mb-1.5">Licensing Terms</h4>
                      <p className="text-xs text-[#140F19]/70 font-sans leading-relaxed">{product.licenseInfo}</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* 4. PRODUCT SPECIFIC FAQS */}
            <div>
              <h3 className="text-base font-extrabold text-[#140F19] mb-6 flex items-center">
                <HelpCircle className="w-5 h-5 mr-2 text-[#FF4F18]" />
                Frequently Asked Questions
              </h3>
              <div className="space-y-4">
                {product.faqs.map((faq, i) => (
                  <div key={i} className="bg-white rounded-xl border border-[#140F19]/10 p-5">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#140F19] mb-2">
                      {faq.question}
                    </h4>
                    <p className="text-xs text-[#140F19]/70 font-sans leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. VERSION LOGS */}
            <div>
              <h3 className="text-base font-extrabold text-[#140F19] mb-6 flex items-center">
                <History className="w-5 h-5 mr-2 text-[#FF4F18]" />
                Releases & Version History
              </h3>
              <div className="space-y-4">
                {product.versionHistory.map((ver, i) => (
                  <div key={i} className="border-l-2 border-[#140F19]/20 pl-4 py-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-[#140F19]">
                        {ver.version}
                      </span>
                      <span className="text-[10px] text-[#140F19]/50 font-semibold">{ver.date}</span>
                    </div>
                    <ul className="space-y-1 text-xs text-[#140F19]/70 font-sans list-disc list-inside">
                      {ver.changes.map((ch, idx) => (
                        <li key={idx}>{ch}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. TRUSTED TESTIMONIALS */}
            <div>
              <h3 className="text-base font-extrabold text-[#140F19] mb-6 flex items-center">
                <MessageSquare className="w-5 h-5 mr-2 text-[#FF4F18]" />
                Customer Deployment Reviews
              </h3>
              <div className="grid grid-cols-1 gap-6">
                {product.testimonials.map((test, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-[#140F19]/10 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-[#140F19] leading-tight">
                          {test.name}
                        </h4>
                        <span className="text-[10px] text-[#140F19]/50 font-semibold">{test.role} at {test.company}</span>
                      </div>
                      <div className="flex">
                        {[...Array(test.rating)].map((_, rIdx) => (
                          <Star key={rIdx} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#140F19]/75 italic font-sans leading-relaxed">
                      "{test.content}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT 1 COLUMN: STICKY PURCHASE SIDEBAR */}
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-2xl border border-[#140F19]/12 p-6 shadow-md shadow-[#140F19]/5">
              
              <span className="text-[9px] font-black uppercase tracking-widest text-[#140F19]/40 block mb-1">Single License Fee</span>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-black font-display text-[#140F19]">
                  {symbol}{Math.round(currentPrice).toLocaleString()}
                </span>
                <span className="text-sm line-through text-[#140F19]/35 font-semibold">
                  {symbol}{origPrice.toLocaleString()}
                </span>
              </div>
              
              <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-1">
                Save {product.discountPercentage}% Instant Discount
              </span>

              {/* Coupon inputs */}
              <div className="mt-6 pt-6 border-t border-[#140F19]/10 space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block">Apply Promotional Coupon</span>
                {couponApplied ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-500/20 rounded-xl px-4 py-2.5 text-xs text-emerald-700 font-semibold">
                    <span>✓ {couponApplied.code} Applied ({couponApplied.percent}% off)</span>
                    <button onClick={() => setCouponApplied(null)} className="text-[#FF4F18] font-bold text-xs uppercase hover:underline">Remove</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. ZENTRIX10"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1 bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={isApplying}
                      className="px-4 py-2.5 bg-[#140F19] hover:bg-[#FF4F18] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                    >
                      {isApplying ? 'Checking...' : 'Apply'}
                    </button>
                  </div>
                )}
                {couponError && <span className="text-[10px] text-rose-500 font-bold block">{couponError}</span>}
              </div>

              {/* Bullet checklist highlights */}
              <div className="mt-6 space-y-3 pb-6 border-b border-[#140F19]/10">
                {[
                  'Lifetime Blueprint Updates included',
                  'Full Commercial Licensing Rights',
                  'Complete Setup Files & Guides',
                  'Eemail developer response support',
                  'Instant download access post-checkout'
                ].map((item, i) => (
                  <div key={i} className="flex items-center space-x-2 text-[11px] text-[#140F19]/80 font-semibold font-sans">
                    <Check className="w-3.5 h-3.5 text-[#BEF264] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* Purchase Buttons */}
              <div className="mt-6 space-y-3">
                <button
                  onClick={() => onBuyClick(product)}
                  className="w-full inline-flex items-center justify-center px-6 py-4 rounded-full text-xs font-extrabold uppercase tracking-wider text-white bg-[#140F19] hover:bg-[#FF4F18] transition-all duration-300 shadow-md shadow-[#140F19]/10"
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  <span>Procure System Now</span>
                </button>
                <button
                  onClick={onBookDemoClick}
                  className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-[#140F19] bg-[#BEF264] hover:bg-[#a6d54d] transition-all duration-300"
                >
                  <span>Book Free Demo Call</span>
                </button>
              </div>
            </div>

            {/* Related products card list */}
            {related.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#140F19]/10 p-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#140F19]/45">Complementary Systems</h3>
                <div className="space-y-3">
                  {related.map(p => (
                    <div
                      key={p.id}
                      onClick={() => onProductClick(p.id)}
                      className="group flex items-center space-x-3 p-2.5 rounded-xl border border-transparent hover:border-[#FF4F18]/20 hover:bg-[#F4F3EF]/20 cursor-pointer transition-all"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#F4F3EF] flex items-center justify-center text-[#140F19] group-hover:bg-[#FF4F18] group-hover:text-white transition-colors">
                        <Layers className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-extrabold text-[#140F19] truncate leading-tight">{p.name}</h4>
                        <span className="text-[10px] text-[#FF4F18] font-bold">{p.category}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
