import React, { useState, useEffect } from 'react';
import { Product, Order, Coupon, StoreConfig } from '../types/store';
import { 
  Lock, 
  BarChart3, 
  Settings, 
  Tag, 
  Layers, 
  Upload, 
  DollarSign, 
  Download, 
  Users, 
  ShoppingBag, 
  Check, 
  X, 
  Trash2, 
  Plus, 
  Edit, 
  ToggleLeft, 
  ToggleRight,
  Eye,
  AlertCircle
} from 'lucide-react';

interface StoreAdminPanelProps {
  products: Product[];
  onRefreshProducts: () => void;
}

export default function StoreAdminPanel({ products, onRefreshProducts }: StoreAdminPanelProps) {
  const [passcode, setPasscode] = useState('');
  const [token, setToken] = useState<string | null>(localStorage.getItem('zentrix_admin_token'));
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'analytics' | 'catalog' | 'coupons'>('analytics');

  // Analytics State
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [orderLogs, setOrderLogs] = useState<Order[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Coupon State
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponPercent, setNewCouponPercent] = useState(10);
  const [couponMsg, setCouponMsg] = useState('');

  // Catalog State: editing / adding product
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadProductId, setUploadProductId] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadingStatus, setUploadingStatus] = useState('');

  // Auto load analytics and coupons if logged in
  useEffect(() => {
    if (token) {
      loadAdminData();
    }
  }, [token]);

  const loadAdminData = async () => {
    setLoadingAnalytics(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      // Fetch analytics
      const resAna = await fetch('/api/store/admin/analytics', { headers });
      if (resAna.ok) {
        const data = await resAna.json();
        setAnalytics(data);
      }

      // Fetch order logs
      const resOrd = await fetch('/api/store/admin/orders', { headers });
      if (resOrd.ok) {
        const data = await resOrd.json();
        setOrderLogs(data.reverse()); // latest first
      }

      // Fetch coupons
      const resCoup = await fetch('/api/store/admin/coupons', { headers });
      if (resCoup.ok) {
        const data = await resCoup.json();
        setCoupons(data);
      }
    } catch (e) {
      console.error('Failed to load admin logs:', e);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch('/api/store/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });
      const data = await res.json();
      if (res.ok && data.token) {
        setToken(data.token);
        localStorage.setItem('zentrix_admin_token', data.token);
      } else {
        setLoginError(data.error || 'Invalid administrator secret key.');
      }
    } catch (err) {
      setLoginError('Error connecting to authentication portal.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('zentrix_admin_token');
    setAnalytics(null);
    setOrderLogs([]);
    setCoupons([]);
  };

  // --- COUPON ACTIONS ---
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim() || isNaN(newCouponPercent)) return;

    try {
      const res = await fetch('/api/store/admin/coupons', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          code: newCouponCode.trim().toUpperCase(), 
          discountPercent: Number(newCouponPercent) 
        })
      });
      if (res.ok) {
        setNewCouponCode('');
        setNewCouponPercent(10);
        loadAdminData();
        setCouponMsg('Coupon successfully loaded into database.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleCoupon = async (code: string) => {
    try {
      const res = await fetch('/api/store/admin/coupons/toggle', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code })
      });
      if (res.ok) loadAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!window.confirm(`Delete coupon ${code}?`)) return;
    try {
      const res = await fetch('/api/store/admin/coupons/delete', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code })
      });
      if (res.ok) loadAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  // --- CATALOG ACTIONS ---
  const handleToggleProduct = async (id: string) => {
    try {
      const res = await fetch('/api/store/admin/products/toggle', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        onRefreshProducts();
        loadAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      const res = await fetch('/api/store/admin/products', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingProduct)
      });
      if (res.ok) {
        setEditingProduct(null);
        onRefreshProducts();
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Base64 file upload helper
  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadProductId || !uploadFile) {
      setUploadingStatus('Select product and choose zip/txt file.');
      return;
    }

    setUploadingStatus('Parsing digital assets into byte chunks...');

    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = (reader.result as string).split(',')[1];
      try {
        const res = await fetch('/api/store/admin/upload', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: uploadProductId,
            filename: uploadFile.name,
            fileBase64: base64String
          })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setUploadingStatus(`Success: Unlocked Digital Delivery for "${uploadFile.name}"!`);
          setUploadFile(null);
          onRefreshProducts();
        } else {
          setUploadingStatus(data.error || 'Failed to upload administrative attachment.');
        }
      } catch (err) {
        setUploadingStatus('Network connection error during file upload.');
      }
    };
    reader.readAsDataURL(uploadFile);
  };

  // --- RENDER LOGIN VIEW ---
  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#F4F3EF] py-20 px-4" id="admin-login-view">
        <div className="max-w-md w-full bg-white border border-[#140F19]/10 rounded-2xl p-8 shadow-md">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-[#FF4F18] text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm shadow-[#FF4F18]/20">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black font-display text-[#140F19]">Administrator Authentication Portal</h2>
            <p className="text-xs text-[#140F19]/50 mt-1">Provide your master administrative credentials to access store configs.</p>
          </div>

          {loginError && (
            <div className="mb-4 bg-rose-50 border border-rose-500/10 p-3 rounded-xl text-xs text-rose-600 font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#140F19]/50 block mb-1">Administrative Passcode</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-4 py-3 text-xs font-semibold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
              />
            </div>
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full inline-flex items-center justify-center px-6 py-3.5 bg-[#140F19] hover:bg-[#FF4F18] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              {isLoggingIn ? 'Verifying Gateway Passcode...' : 'Secure Authorization Entry'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- RENDER LOGGED IN PANEL ---
  return (
    <div className="bg-[#F4F3EF] min-h-screen py-24 text-[#140F19]" id="admin-management-viewport">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between pb-6 border-b border-[#140F19]/10 gap-4 mb-8">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-[#FF4F18]">Marketplace Master Console</span>
            <h1 className="text-2xl font-black font-display text-[#140F19]">ZentrixAI Admin Dashboard</h1>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-white hover:bg-rose-50 text-rose-500 border border-rose-500/10 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
          >
            Terminal Logout
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex space-x-1 mb-8 border-b border-[#140F19]/10 pb-0.5">
          {[
            { id: 'analytics', label: 'Analytics & Orders', icon: BarChart3 },
            { id: 'catalog', label: 'Manage Catalog', icon: Layers },
            { id: 'coupons', label: 'Promotions / Coupons', icon: Tag },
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

        {/* ================= TAB CONTENT 1: ANALYTICS & ORDERS ================= */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Analytics Cards Grid */}
            {analytics ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-2xl border border-[#140F19]/10">
                  <span className="text-[9px] font-black uppercase text-[#140F19]/40 tracking-wider block mb-1">Gross Revenue (INR)</span>
                  <div className="text-2xl font-black font-display text-emerald-600">₹{analytics.revenueINR.toLocaleString()}</div>
                  <span className="text-[9px] text-[#140F19]/50 block font-semibold mt-1">From {analytics.orderCountINR} Indian orders</span>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-[#140F19]/10">
                  <span className="text-[9px] font-black uppercase text-[#140F19]/40 tracking-wider block mb-1">Gross Revenue (USD)</span>
                  <div className="text-2xl font-black font-display text-blue-600">${analytics.revenueUSD.toLocaleString()}</div>
                  <span className="text-[9px] text-[#140F19]/50 block font-semibold mt-1">From {analytics.orderCountUSD} Global orders</span>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-[#140F19]/10">
                  <span className="text-[9px] font-black uppercase text-[#140F19]/40 tracking-wider block mb-1">Total Deliveries Unlocked</span>
                  <div className="text-2xl font-black font-display text-[#140F19]">{analytics.totalDownloads} downloads</div>
                  <span className="text-[9px] text-[#140F19]/50 block font-semibold mt-1">Cumulative digital vault loads</span>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-[#140F19]/10">
                  <span className="text-[9px] font-black uppercase text-[#140F19]/40 tracking-wider block mb-1">Corporate Client Base</span>
                  <div className="text-2xl font-black font-display text-purple-600">{analytics.customerCount} businesses</div>
                  <span className="text-[9px] text-[#140F19]/50 block font-semibold mt-1">Unique customer database records</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">Initializing Ledger statistics logs...</div>
            )}

            {/* Orders Log Ledger */}
            <div className="bg-white rounded-2xl border border-[#140F19]/10 overflow-hidden">
              <div className="p-6 border-b border-[#140F19]/10 flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-[#140F19]">Direct Procurement Logs</h3>
                <button onClick={loadAdminData} className="text-xs font-bold text-[#FF4F18] uppercase hover:underline">Sync Logs</button>
              </div>

              {orderLogs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F4F3EF] border-b border-[#140F19]/10 font-bold text-[#140F19]/60 uppercase text-[9px] tracking-wider">
                        <th className="p-4">Order ID</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Items count</th>
                        <th className="p-4">Total Price</th>
                        <th className="p-4">System Gateways</th>
                        <th className="p-4">Downloads</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#140F19]/5 font-semibold text-[#140F19]/80">
                      {orderLogs.map(log => (
                        <tr key={log.id} className="hover:bg-[#F4F3EF]/35">
                          <td className="p-4 font-mono font-black text-[#140F19]">{log.id}</td>
                          <td className="p-4">
                            <div>{log.customerName}</div>
                            <div className="text-[10px] text-[#140F19]/45 font-sans">{log.email} | {log.companyName}</div>
                          </td>
                          <td className="p-4 text-xs font-sans">{new Date(log.createdAt).toLocaleDateString()}</td>
                          <td className="p-4 text-center">{log.items.length}</td>
                          <td className="p-4 font-bold">{log.currency === 'INR' ? '₹' : '$'}{log.totalAmount}</td>
                          <td className="p-4 text-xs uppercase tracking-wider text-[#140F19]/60">{log.paymentMethod}</td>
                          <td className="p-4 text-center text-amber-600 font-bold">{log.downloadsCount} download(s)</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-16 text-xs text-[#140F19]/40 font-bold">No registered transactions loaded.</div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB CONTENT 2: MANAGE CATALOG ================= */}
        {activeTab === 'catalog' && (
          <div className="space-y-10">
            {/* Base64 Upload widget */}
            <div className="bg-white border border-[#140F19]/10 rounded-2xl p-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#140F19] mb-4 flex items-center">
                <Upload className="w-5 h-5 mr-2 text-[#FF4F18]" />
                Link Premium Digital Files (.zip, .pdf, .txt)
              </h3>
              <form onSubmit={handleFileUpload} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Target Product</label>
                  <select
                    value={uploadProductId}
                    onChange={(e) => setUploadProductId(e.target.value)}
                    required
                    className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3 py-2 text-[#140F19] focus:outline-none"
                  >
                    <option value="">Select target blueprint...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Select File Asset</label>
                  <input
                    type="file"
                    required
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setUploadFile(e.target.files[0]);
                      }
                    }}
                    className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3 py-1.5 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-2 bg-[#140F19] hover:bg-[#FF4F18] text-white rounded-xl font-bold uppercase tracking-wider transition-colors text-xs h-9 flex items-center justify-center"
                >
                  Configure File Deliverable
                </button>
              </form>
              {uploadingStatus && (
                <span className="text-[10px] font-black text-[#FF4F18] block mt-2">{uploadingStatus}</span>
              )}
            </div>

            {/* List of Catalog products */}
            <div className="bg-white rounded-2xl border border-[#140F19]/10 overflow-hidden">
              <div className="p-6 border-b border-[#140F19]/10 flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-[#140F19]">Active System Catalog ({products.length})</h3>
                <span className="text-[10px] text-[#140F19]/40 font-bold">Manage statuses and dual currencies</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F4F3EF] border-b border-[#140F19]/10 font-bold text-[#140F19]/60 uppercase text-[9px] tracking-wider">
                      <th className="p-4">Blueprint Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Billed (INR)</th>
                      <th className="p-4">Billed (USD)</th>
                      <th className="p-4">Associated File Deliverable</th>
                      <th className="p-4 text-center">Status Toggle</th>
                      <th className="p-4 text-center">Quick Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#140F19]/5 font-semibold text-[#140F19]/80">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-[#F4F3EF]/35">
                        <td className="p-4 font-black">{p.name}</td>
                        <td className="p-4 text-xs font-sans text-[#FF4F18]">{p.category}</td>
                        <td className="p-4 font-mono font-bold text-[#140F19]/80">₹{p.salePriceINR.toLocaleString()}</td>
                        <td className="p-4 font-mono font-bold text-[#140F19]/80">${p.salePriceUSD}</td>
                        <td className="p-4 text-xs">
                          {p.filename ? (
                            <span className="text-emerald-600 font-bold">✓ {p.filename}</span>
                          ) : (
                            <span className="text-amber-500 font-semibold italic">Zentrix_Automation_Kit.txt (Fallback Template)</span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleToggleProduct(p.id)}
                            className="inline-flex"
                          >
                            {p.isEnabled ? (
                              <ToggleRight className="w-8 h-8 text-emerald-500 hover:scale-105 transition-all" />
                            ) : (
                              <ToggleLeft className="w-8 h-8 text-rose-500 hover:scale-105 transition-all" />
                            )}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => setEditingProduct(p)}
                            className="p-1.5 rounded-lg border border-[#140F19]/10 hover:bg-[#F4F3EF] text-[#140F19]/70 hover:text-[#140F19]"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Editing Product Modal Form */}
            {editingProduct && (
              <div className="fixed inset-0 z-50 overflow-y-auto bg-[#140F19]/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-3xl p-8 border border-[#140F19]/10 shadow-2xl relative">
                  <button
                    onClick={() => setEditingProduct(null)}
                    className="absolute top-4 right-4 p-2 rounded-full border border-[#140F19]/10 bg-[#F4F3EF]"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <h3 className="text-base font-black uppercase tracking-wider text-[#140F19] mb-4">Edit Digital System Details</h3>
                  <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Blueprint Title</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Category</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.category}
                        onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                        className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">original Price (INR)</label>
                      <input
                        type="number"
                        required
                        value={editingProduct.originalPriceINR}
                        onChange={(e) => setEditingProduct({ ...editingProduct, originalPriceINR: Number(e.target.value) })}
                        className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Sale Price (INR)</label>
                      <input
                        type="number"
                        required
                        value={editingProduct.salePriceINR}
                        onChange={(e) => setEditingProduct({ ...editingProduct, salePriceINR: Number(e.target.value) })}
                        className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Original Price (USD)</label>
                      <input
                        type="number"
                        required
                        value={editingProduct.originalPriceUSD}
                        onChange={(e) => setEditingProduct({ ...editingProduct, originalPriceUSD: Number(e.target.value) })}
                        className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Sale Price (USD)</label>
                      <input
                        type="number"
                        required
                        value={editingProduct.salePriceUSD}
                        onChange={(e) => setEditingProduct({ ...editingProduct, salePriceUSD: Number(e.target.value) })}
                        className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 font-bold"
                      />
                    </div>

                    <div className="col-span-1 sm:col-span-2">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Short Description</label>
                      <textarea
                        required
                        rows={3}
                        value={editingProduct.shortDescription}
                        onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                        className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-3.5 py-2.5 font-semibold"
                      />
                    </div>

                    <div className="col-span-1 sm:col-span-2 flex justify-end space-x-2 pt-4">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="px-5 py-2.5 rounded-full border border-[#140F19]/10 hover:bg-[#F4F3EF]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-[#140F19] text-white rounded-full font-bold uppercase hover:bg-[#FF4F18]"
                      >
                        Update Blueprint
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB CONTENT 3: PROMOTIONS / COUPONS ================= */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Add Coupon form (4 cols) */}
            <div className="lg:col-span-4 bg-white border border-[#140F19]/10 rounded-2xl p-6">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#140F19] mb-4">Draft New Discount Coupon</h3>
              
              {couponMsg && (
                <div className="mb-4 bg-emerald-50 border border-emerald-500/10 p-2.5 rounded-xl text-xs text-emerald-700 font-semibold">
                  {couponMsg}
                </div>
              )}

              <form onSubmit={handleAddCoupon} className="space-y-4 text-xs">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Coupon Code (e.g. HALFOFF)</label>
                  <input
                    type="text"
                    required
                    placeholder="WINTER30"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                    className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-4 py-3 font-bold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-[#140F19]/45 block mb-1">Discount rate (1-99%)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={99}
                    value={newCouponPercent}
                    onChange={(e) => setNewCouponPercent(Number(e.target.value))}
                    className="w-full bg-[#F4F3EF]/50 border border-[#140F19]/15 rounded-xl px-4 py-3 font-bold text-[#140F19] focus:outline-none focus:ring-1 focus:ring-[#FF4F18]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center px-4 py-3 bg-[#140F19] hover:bg-[#FF4F18] text-white rounded-xl font-bold uppercase tracking-wider transition-colors"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  <span>Insert Coupon</span>
                </button>
              </form>
            </div>

            {/* Coupons list (8 cols) */}
            <div className="lg:col-span-8 bg-white border border-[#140F19]/10 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-[#140F19]/10 flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-[#140F19]">Operational Coupons database</h3>
              </div>

              {coupons.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F4F3EF] border-b border-[#140F19]/10 font-bold text-[#140F19]/60 uppercase text-[9px] tracking-wider">
                        <th className="p-4">Coupon Code</th>
                        <th className="p-4 text-center">Discount Percent</th>
                        <th className="p-4 text-center">Active Status</th>
                        <th className="p-4 text-center">Delete Record</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#140F19]/5 font-semibold text-[#140F19]/80">
                      {coupons.map(c => (
                        <tr key={c.code} className="hover:bg-[#F4F3EF]/35">
                          <td className="p-4 font-mono font-black text-[#140F19]">{c.code}</td>
                          <td className="p-4 text-center font-bold text-emerald-600">{c.discountPercent}% OFF</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleToggleCoupon(c.code)}
                              className="inline-flex"
                            >
                              {c.isEnabled ? (
                                <ToggleRight className="w-8 h-8 text-emerald-500" />
                              ) : (
                                <ToggleLeft className="w-8 h-8 text-rose-500" />
                              )}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleDeleteCoupon(c.code)}
                              className="p-1.5 bg-rose-50 border border-rose-500/15 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-16 text-xs font-bold text-[#140F19]/40">No discount codes loaded.</div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
