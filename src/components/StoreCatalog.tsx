import React, { useState } from 'react';
import { Product } from '../types/store';
import { 
  Search, 
  Sparkles, 
  Star, 
  ShoppingBag, 
  Eye, 
  Heart, 
  ChevronRight, 
  Filter, 
  SlidersHorizontal,
  Rocket,
  Home,
  UserCheck,
  Mail,
  Video,
  Gift,
  FileText,
  Cpu,
  Brain,
  Smartphone,
  CheckCircle2,
  Lock
} from 'lucide-react';

interface StoreCatalogProps {
  products: Product[];
  currency: 'INR' | 'USD';
  onProductClick: (productId: string) => void;
  onBuyClick: (product: Product) => void;
}

const ICON_MAP: Record<string, any> = {
  'prod-d2c-launch-kit': Rocket,
  'prod-real-estate': Home,
  'prod-client-onboarding': UserCheck,
  'prod-lead-gen-machine': Mail,
  'prod-influencer-factory': Video,
  'prod-festival-campaign': Gift,
  'prod-invoice-digest': FileText,
  'prod-proposal-autopilot': Cpu,
  'prod-learning-machine': Brain,
  'prod-outreach-sms': Smartphone,
};

export default function StoreCatalog({ products, currency, onProductClick, onBuyClick }: StoreCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [wishlist, setWishlist] = useState<string[]>([]);

  const categories = ['All', 'Marketing & Launch', 'Sales & Lead Gen', 'Operations & Finance', 'Education & Research'];

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Filter and Sort products
  const filteredProducts = products
    .filter(p => p.isEnabled)
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      const priceA = currency === 'INR' ? a.salePriceINR : a.salePriceUSD;
      const priceB = currency === 'INR' ? b.salePriceINR : b.salePriceUSD;

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      return b.businessCount - a.businessCount; // Default Popularity
    });

  return (
    <section className="py-16 bg-[#F4F3EF]" id="catalog-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Filter Toolbar Header */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10 pb-6 border-b border-[#140F19]/10">
          
          {/* Left: Interactive Category Pill Selector */}
          <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-2">
            <Filter className="w-4 h-4 text-[#140F19]/60 shrink-0 hidden sm:block" />
            <div className="flex space-x-1.5 shrink-0">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                    selectedCategory === cat
                      ? 'bg-[#140F19] text-white'
                      : 'bg-white hover:bg-[#140F19]/5 border border-[#140F19]/10 text-[#140F19]/80'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Smart Search & Sorting Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#140F19]/40" />
              <input
                type="text"
                placeholder="Search systems..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-full border border-[#140F19]/15 bg-white text-[#140F19] placeholder-[#140F19]/40 focus:outline-none focus:ring-2 focus:ring-[#FF4F18]/50"
              />
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#140F19]/60" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto text-xs bg-white border border-[#140F19]/15 rounded-full px-4 py-2 text-[#140F19]/80 focus:outline-none focus:ring-2 focus:ring-[#FF4F18]/50"
              >
                <option value="popular">Most Popular</option>
                <option value="rating">Top Rated (4.9+)</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map(product => {
              const IconComp = ICON_MAP[product.id] || Cpu;
              const origPrice = currency === 'INR' ? product.originalPriceINR : product.originalPriceUSD;
              const salePrice = currency === 'INR' ? product.salePriceINR : product.salePriceUSD;
              const symbol = currency === 'INR' ? '₹' : '$';

              return (
                <div
                  key={product.id}
                  onClick={() => onProductClick(product.id)}
                  className="group relative flex flex-col justify-between overflow-hidden bg-white rounded-2xl border border-[#140F19]/10 shadow-[0_4px_30px_rgba(20,15,25,0.03)] hover:shadow-[0_12px_40px_rgba(255,79,24,0.08)] hover:border-[#FF4F18]/30 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                >
                  {/* Card Header Media */}
                  <div className="p-6 pb-4 border-b border-[#140F19]/5">
                    <div className="flex items-center justify-between">
                      {/* Product Category & Badge */}
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF4F18]">
                        {product.category}
                      </span>
                      {product.badge && (
                        <span className="inline-flex items-center bg-[#BEF264]/45 text-[#140F19] text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider border border-[#140F19]/10">
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-4 mt-4">
                      {/* Interactive Product Icon */}
                      <div className="p-3.5 rounded-xl bg-[#140F19]/5 text-[#140F19] group-hover:bg-[#FF4F18] group-hover:text-white transition-colors duration-300 shadow-inner">
                        <IconComp className="w-6 h-6" />
                      </div>

                      {/* Name and Rating */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-extrabold text-[#140F19] group-hover:text-[#FF4F18] transition-colors duration-200 truncate leading-tight">
                          {product.name}
                        </h3>
                        <div className="flex items-center space-x-1.5 mt-1.5">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span className="text-xs font-bold text-[#140F19]">{product.rating}</span>
                          <span className="text-xs text-[#140F19]/50">•</span>
                          <span className="text-xs text-[#140F19]/60 font-semibold">{product.businessCount}+ Deployed</span>
                        </div>
                      </div>
                    </div>

                    {/* Short Description */}
                    <p className="mt-4 text-xs font-sans text-[#140F19]/75 leading-relaxed">
                      {product.shortDescription}
                    </p>
                  </div>

                  {/* Bullet features list */}
                  <div className="px-6 py-4 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/40 block mb-2.5">
                      Included Capabilities
                    </span>
                    <ul className="space-y-2">
                      {product.features.slice(0, 4).map((feat, index) => (
                        <li key={index} className="flex items-start text-[11px] text-[#140F19]/80 font-sans">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#BEF264] fill-[#140F19] mr-2 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Purchase Footer Bar */}
                  <div className="p-6 bg-[#F4F3EF]/30 border-t border-[#140F19]/5">
                    {/* Pricing Display */}
                    <div className="flex items-baseline justify-between mb-4">
                      <div className="flex items-baseline space-x-2">
                        <span className="text-2xl font-black font-display text-[#140F19]">
                          {symbol}{salePrice.toLocaleString()}
                        </span>
                        <span className="text-xs line-through text-[#140F19]/40 font-semibold">
                          {symbol}{origPrice.toLocaleString()}
                        </span>
                      </div>
                      <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Save {product.discountPercentage}%
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-4 gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onBuyClick(product);
                        }}
                        className="col-span-3 inline-flex items-center justify-center px-4 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white bg-[#140F19] hover:bg-[#FF4F18] transition-all duration-300 group"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 mr-2 shrink-0 group-hover:scale-110 transition-transform" />
                        <span>Buy Now</span>
                      </button>

                      <div className="grid grid-cols-2 gap-1.5 col-span-1">
                        <button
                          title="Quick View Details"
                          onClick={(e) => {
                            e.stopPropagation();
                            onProductClick(product.id);
                          }}
                          className="flex items-center justify-center rounded-full border border-[#140F19]/10 bg-white hover:bg-[#140F19]/5 text-[#140F19]/70 hover:text-[#140F19]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          title="Add to Wishlist"
                          onClick={(e) => toggleWishlist(product.id, e)}
                          className="flex items-center justify-center rounded-full border border-[#140F19]/10 bg-white hover:bg-rose-50 text-rose-500 hover:text-rose-600 transition-colors"
                        >
                          <Heart className={`w-4 h-4 ${wishlist.includes(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Value highlights */}
                    <div className="flex items-center justify-center space-x-4 mt-4 pt-4 border-t border-[#140F19]/5 text-[9px] font-bold uppercase tracking-wider text-[#140F19]/40">
                      <span>✓ One-Time</span>
                      <span>✓ Lifetime Access</span>
                      <span>✓ Commercial Lic</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#140F19]/10">
            <SlidersHorizontal className="w-12 h-12 text-[#140F19]/20 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-[#140F19]">No matching automation found</h3>
            <p className="text-xs text-[#140F19]/60 mt-1 max-w-sm mx-auto">
              Try clearing your search query or choosing a different category tab.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
