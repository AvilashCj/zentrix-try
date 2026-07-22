import React, { useState, useEffect } from 'react';
import { Product } from '../types/store';
import { 
  Gift, 
  Check, 
  ShoppingBag, 
  Plus, 
  Sparkles, 
  Star, 
  Zap, 
  Info,
  CheckSquare,
  Square
} from 'lucide-react';

interface StoreBundlesProps {
  products: Product[];
  currency: 'INR' | 'USD';
  onBuyBundle: (selectedProducts: Product[]) => void;
}

export default function StoreBundles({ products, currency, onBuyBundle }: StoreBundlesProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tierInfo, setTierInfo] = useState({ discount: 0, label: 'Select systems to begin' });

  const activeProducts = products.filter(p => p.isEnabled);
  const symbol = currency === 'INR' ? '₹' : '$';

  // Toggle selection
  const handleToggleProduct = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Select all 10
  const handleSelectAll = () => {
    if (selectedIds.length === activeProducts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(activeProducts.map(p => p.id));
    }
  };

  // Compute pricing
  const rawSubtotal = selectedIds.reduce((sum, id) => {
    const prod = activeProducts.find(p => p.id === id);
    if (!prod) return sum;
    return sum + (currency === 'INR' ? prod.salePriceINR : prod.salePriceUSD);
  }, 0);

  const itemCount = selectedIds.length;
  let finalPrice = rawSubtotal;
  let discountPercent = 0;
  let tierLabel = 'Select 2 or more products to activate custom bundles!';

  if (itemCount === 10 && activeProducts.length === 10) {
    finalPrice = currency === 'INR' ? 179999 : 2499;
    discountPercent = Math.round((1 - finalPrice / rawSubtotal) * 100);
    tierLabel = '👑 Complete 10-System Ultimate Enterprise Suite!';
  } else if (itemCount >= 5) {
    discountPercent = 20;
    finalPrice = rawSubtotal * 0.8;
    tierLabel = '🔥 Choose 5 Pack Unlocked (20% Flat Discount!)';
  } else if (itemCount >= 3) {
    discountPercent = 15;
    finalPrice = rawSubtotal * 0.85;
    tierLabel = '⭐ Choose 3 Pack Unlocked (15% Flat Discount!)';
  } else if (itemCount >= 2) {
    discountPercent = 10;
    finalPrice = rawSubtotal * 0.9;
    tierLabel = '✓ Choose 2 Pack Unlocked (10% Flat Discount!)';
  }

  const savings = rawSubtotal - finalPrice;

  return (
    <section className="py-20 bg-[#140F19] text-white relative overflow-hidden" id="bundle-offers">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:24px_24px] opacity-10 pointer-events-none" />
      <div className="absolute top-[20%] left-[5%] w-[50%] h-[50%] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,79,24,0.08)_0,transparent_60%)] blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[5%] w-[50%] h-[50%] rounded-full bg-[radial-gradient(circle_at_center,rgba(190,242,100,0.06)_0,transparent_60%)] blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-4">
            <Gift className="w-4 h-4 text-[#BEF264]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">Premium Pack Aggregators</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white mb-4">
            Interactive Bundle Builder
          </h2>
          <p className="text-sm text-white/60 font-sans max-w-xl mx-auto">
            Choose multiple enterprise systems to design a custom integration plan. Watch the discount multiplier expand in real time.
          </p>
        </div>

        {/* 2-Column interactive dashboard layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Checklist (8 cols) */}
          <div className="lg:col-span-7 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-sm font-black uppercase tracking-wider text-white/90">Select Desired Automation Blueprints</h3>
              <button
                onClick={handleSelectAll}
                className="text-xs font-bold text-[#BEF264] hover:underline uppercase tracking-wider"
              >
                {selectedIds.length === activeProducts.length ? 'Deselect All' : 'Select All 10'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2 no-scrollbar">
              {activeProducts.map(prod => {
                const isSelected = selectedIds.includes(prod.id);
                return (
                  <div
                    key={prod.id}
                    onClick={() => handleToggleProduct(prod.id)}
                    className={`flex items-center space-x-3 p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#FF4F18] bg-[#FF4F18]/5 text-white'
                        : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    <div className="shrink-0 text-[#BEF264]">
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-[#FF4F18]" />
                      ) : (
                        <Square className="w-5 h-5 text-white/20" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-extrabold truncate leading-tight">{prod.name}</h4>
                      <span className="text-[10px] text-white/40 block mt-0.5">{prod.category}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Summary Invoice Receipt Card (5 cols) */}
          <div className="lg:col-span-5 bg-[#F4F3EF] text-[#140F19] rounded-2xl border border-white/10 p-8 shadow-xl space-y-6">
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-[#140F19]/40 block mb-1">Live Bundle Metrics</span>
              <h3 className="text-lg font-black font-display text-[#140F19]">Operational Cost Summary</h3>
              <p className="text-xs text-[#140F19]/60 font-sans mt-1">Check systems on the left to activate scaling discount models.</p>
            </div>

            {/* Discount Status Box */}
            <div className="bg-[#140F19] text-white p-4 rounded-xl border border-white/15">
              <span className="text-[8px] font-bold uppercase text-[#BEF264] tracking-widest block mb-1">Active Status Tier</span>
              <div className="text-xs font-extrabold">{tierLabel}</div>
            </div>

            {/* Price Ledger List */}
            <div className="space-y-3 pt-4 border-t border-[#140F19]/10 text-xs">
              <div className="flex justify-between text-[#140F19]/60 font-semibold">
                <span>Selected Blueprints ({itemCount})</span>
                <span>{symbol}{rawSubtotal.toLocaleString()}</span>
              </div>

              {discountPercent > 0 && (
                <div className="flex justify-between text-[#FF4F18] font-bold bg-[#FF4F18]/5 p-2.5 rounded-lg border border-[#FF4F18]/10">
                  <span>Multiplier Off ({discountPercent}%)</span>
                  <span>-{symbol}{Math.round(savings).toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-black text-[#140F19] pt-4 border-t border-[#140F19]/10">
                <span>Procurement Fee</span>
                <span className="text-xl font-black font-display">
                  {symbol}{Math.round(finalPrice).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Procure Button */}
            <button
              onClick={() => {
                if (selectedIds.length === 0) return;
                const itemsToBuy = activeProducts.filter(p => selectedIds.includes(p.id));
                onBuyBundle(itemsToBuy);
              }}
              disabled={selectedIds.length === 0}
              className="w-full inline-flex items-center justify-center px-6 py-4 rounded-full text-xs font-black uppercase tracking-wider text-white bg-[#140F19] hover:bg-[#FF4F18] transition-all disabled:opacity-40 disabled:cursor-not-allowed group shadow-md shadow-[#140F19]/10"
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              <span>Procure Selected Bundle</span>
            </button>

            {/* Multiplier Tiers Info Cards */}
            <div className="pt-6 border-t border-[#140F19]/10 space-y-2">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/40 block mb-1">Scaling Discount Tiers:</span>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                <div className={`p-2 rounded-lg border ${itemCount >= 2 && itemCount < 3 ? 'border-amber-400 bg-amber-50' : 'border-[#140F19]/10'}`}>
                  <span>Choose 2: 10% Off</span>
                </div>
                <div className={`p-2 rounded-lg border ${itemCount >= 3 && itemCount < 5 ? 'border-amber-400 bg-amber-50' : 'border-[#140F19]/10'}`}>
                  <span>Choose 3: 15% Off</span>
                </div>
                <div className={`p-2 rounded-lg border ${itemCount >= 5 && itemCount < 10 ? 'border-amber-400 bg-amber-50' : 'border-[#140F19]/10'}`}>
                  <span>Choose 5: 20% Off</span>
                </div>
                <div className={`p-2 rounded-lg border ${itemCount === 10 ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-[#140F19]/10'}`}>
                  <span>Complete Suite: Save ~30%+</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
