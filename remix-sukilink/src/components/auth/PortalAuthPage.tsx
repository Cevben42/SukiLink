import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
} from 'lucide-react';
import { CLOTHING_CATEGORIES } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { ClothingCategory, SupplierType, SupplyScope } from '../../types/sukilink';

export const PortalAuthPage: React.FC<{
  portal: 'buyer' | 'supplier' | 'admin';
}> = ({ portal }) => {
  const {
    currentUser,
    loginAccount,
    registerBuyerAccount,
    registerSupplierAccount,
    logout,
    navigateTo,
  } = useSukiLink();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState<string>('');

  // Shared login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Buyer register fields
  const [buyerForm, setBuyerForm] = useState({
    name: '',
    businessName: '',
    businessType: 'Online Clothing Store & Reseller',
    location: 'Tibanga, Iligan City',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Supplier register fields
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    businessName: '',
    supplierType: 'Manufacturer' as SupplierType,
    categories: ['T-Shirts', 'Polo Shirts'] as ClothingCategory[],
    location: '',
    country: 'Philippines',
    supplyScope: 'Nationwide (Philippines)' as SupplyScope,
    phone: '',
    minOrderQuantity: 20,
    wholesalePriceRange: '₱150 – ₱450 / pc',
    shortDescription: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginAccount(loginEmail, loginPassword, portal);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const quickDemoLogin = (email: string, password: string) => {
    setError('');
    const res = loginAccount(email, password, portal);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const handleBuyerRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (buyerForm.password !== buyerForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const res = registerBuyerAccount({
      name: buyerForm.name,
      email: buyerForm.email,
      password: buyerForm.password,
      businessName: buyerForm.businessName,
      location: buyerForm.location,
      phone: buyerForm.phone,
      businessType: buyerForm.businessType,
    });
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const handleSupplierRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (supplierForm.password !== supplierForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const res = registerSupplierAccount({
      name: supplierForm.name,
      email: supplierForm.email,
      password: supplierForm.password,
      businessName: supplierForm.businessName,
      location: supplierForm.location,
      country: supplierForm.country,
      supplyScope: supplierForm.supplyScope,
      phone: supplierForm.phone,
      supplierType: supplierForm.supplierType,
      categories: supplierForm.categories,
      minOrderQuantity: supplierForm.minOrderQuantity,
      wholesalePriceRange: supplierForm.wholesalePriceRange,
      shortDescription: supplierForm.shortDescription,
    });
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const toggleSupplierCategory = (cat: ClothingCategory) => {
    setSupplierForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  // If already logged into a different role or matching role, show clear portal status
  if (currentUser) {
    const portalDashboard =
      currentUser.role === 'buyer'
        ? 'buyer-dashboard'
        : currentUser.role === 'supplier'
          ? 'supplier-dashboard'
          : 'admin-dashboard';
    const currentPortalName =
      currentUser.role === 'buyer'
        ? 'Customer Portal'
        : currentUser.role === 'supplier'
          ? 'Supplier Portal'
          : 'Administrator Console';
    const targetPortalName =
      portal === 'buyer'
        ? 'Customer Portal'
        : portal === 'supplier'
          ? 'Supplier Portal'
          : 'Administrator Console';

    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#E6E2EE] rounded-2xl p-7 space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F3ECFA] text-[#6A2AA9] flex items-center justify-center mx-auto">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#6A2AA9]">Active Session</p>
            <h1 className="font-heading text-2xl font-bold text-[#181424]">
              Signed in as {currentUser.businessName}
            </h1>
            <p className="text-sm text-[#5C556E] leading-relaxed">
              You are currently logged into the <strong>{currentPortalName}</strong> as{' '}
              {currentUser.name} ({currentUser.email}).
              {currentUser.role !== portal && (
                <>
                  {' '}
                  To access the <strong>{targetPortalName}</strong>, log out first to keep Customer
                  and Supplier accounts strictly separated.
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigateTo(portalDashboard)}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-xl transition-colors"
            >
              Open {currentPortalName}
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 text-sm font-semibold text-[#B91C1C] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-xl transition-colors"
            >
              Log Out & Switch Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Admin Login (Standalone Console Entry)
  if (portal === 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-14 space-y-6">
        <div className="bg-white border border-[#E6E2EE] rounded-2xl p-7 space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#0F6E59] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>SukiLink Platform Oversight</span>
            </p>
            <h1 className="font-heading text-2xl font-bold text-[#181424]">
              Administrator Console Log In
            </h1>
            <p className="text-xs text-[#5C556E]">
              Verify supplier business registrations and trade licenses, review buyer reports, and
              monitor directory listings worldwide.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Admin Email
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@sukilink.ph"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F6E59]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F6E59]"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F6E59] hover:bg-[#0B5545] rounded-xl transition-colors"
            >
              Sign In to Admin Console
            </button>
          </form>

          <div className="pt-4 border-t border-[#E6E2EE] space-y-2">
            <p className="text-xs font-semibold text-[#5C556E]">Quick Demo Admin Account:</p>
            <button
              type="button"
              onClick={() => quickDemoLogin('admin@sukilink.ph', 'demo1234')}
              className="w-full text-left p-3 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#0F6E59] transition-colors flex items-center justify-between text-xs"
            >
              <span>
                <strong className="text-[#181424] block">Andrea Reyes · Iligan Operations</strong>
                <span className="text-[#5C556E]">admin@sukilink.ph · demo1234</span>
              </span>
              <ArrowRight className="w-4 h-4 text-[#0F6E59]" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isBuyerPortal = portal === 'buyer';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Dedicated Portal Overview */}
        <section className="lg:col-span-5 space-y-6">
          <div
            className={`rounded-2xl p-7 border space-y-5 ${
              isBuyerPortal
                ? 'bg-white border-[#6A2AA9]/30'
                : 'bg-white border-[#DE4883]/30'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  isBuyerPortal
                    ? 'bg-[#F3ECFA] text-[#6A2AA9]'
                    : 'bg-[#FDF0F5] text-[#DE4883]'
                }`}
              >
                {isBuyerPortal ? (
                  <Store className="w-5 h-5" />
                ) : (
                  <Building2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <p
                  className={`text-xs font-bold ${
                    isBuyerPortal ? 'text-[#6A2AA9]' : 'text-[#DE4883]'
                  }`}
                >
                  {isBuyerPortal ? 'Dedicated Customer Portal' : 'Dedicated Supplier Portal'}
                </p>
                <h1 className="font-heading text-2xl font-bold text-[#181424]">
                  {isBuyerPortal
                    ? 'Retail Buyer & Boutique Access'
                    : 'Garment Maker & Wholesaler Access'}
                </h1>
              </div>
            </div>

            <p className="text-sm text-[#5C556E] leading-relaxed">
              {isBuyerPortal
                ? 'Sign in or create a Customer account for your retail store, online shop, or clothing brand. Browse verified local, Philippine, and global factories, request wholesale quotes, place orders, and manage your Customer Subscription.'
                : 'Sign in or register your garment factory, wholesale hub, or OEM sewing shop from Iligan City, anywhere in the Philippines, or globally. Manage your catalog, answer quotations, and activate Featured Placement or your Verification Badge.'}
            </p>

            <ul className="space-y-3 text-xs sm:text-sm text-[#181424] pt-2 border-t border-[#E6E2EE]">
              {(isBuyerPortal
                ? [
                    'Send structured wholesale inquiries & track Philippine Peso quotations',
                    'Place wholesale orders with Factory Pickup, PH Courier, or International Freight',
                    'Subscribe (1 Month ₱49 / 6 Months ₱249 / 1 Year ₱449) for ad-free browsing & VIP perks',
                  ]
                : [
                    'Free global & nationwide supplier listing with product catalog management',
                    'Receive structured wholesale inquiries and send formal ₱ price quotes',
                    'Pay only for Featured Placement (₱249 / ₱799) or Verification Badge (₱1,499)',
                  ]
              ).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isBuyerPortal ? 'text-[#6A2AA9]' : 'text-[#DE4883]'
                    }`}
                  />
                  <span className="text-[#5C556E]">{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-[#E6E2EE] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#5C556E]">
                {isBuyerPortal
                  ? 'Are you a garment supplier?'
                  : 'Looking to buy wholesale apparel?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  navigateTo(isBuyerPortal ? 'auth-supplier' : 'auth-buyer');
                }}
                className={`font-semibold hover:underline inline-flex items-center gap-1 ${
                  isBuyerPortal ? 'text-[#DE4883]' : 'text-[#6A2AA9]'
                }`}
              >
                <span>
                  {isBuyerPortal ? 'Go to Supplier Portal' : 'Go to Customer Portal'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Right Log In / Register Form Card */}
        <section className="lg:col-span-7 bg-white border border-[#E6E2EE] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Login vs Register Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E2EE] pb-5">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#181424]">
                {mode === 'login'
                  ? isBuyerPortal
                    ? 'Customer Log In'
                    : 'Supplier Log In'
                  : isBuyerPortal
                    ? 'Register Customer Store'
                    : 'Register Supplier Workshop'}
              </h2>
              <p className="text-xs text-[#5C556E] mt-0.5">
                {mode === 'login'
                  ? `Enter your ${isBuyerPortal ? 'retailer' : 'supplier'} account credentials below.`
                  : `Create a new ${isBuyerPortal ? 'buyer / boutique' : 'clothing supplier'} account in seconds.`}
              </p>
            </div>

            <div
              className="inline-flex items-center p-1 bg-[#FAFAFC] border border-[#E6E2EE] rounded-xl shrink-0"
              role="tablist"
              aria-label="Choose Log In or Register"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? isBuyerPortal
                      ? 'bg-[#6A2AA9] text-white'
                      : 'bg-[#DE4883] text-white'
                    : 'text-[#5C556E] hover:text-[#181424]'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? isBuyerPortal
                      ? 'bg-[#6A2AA9] text-white'
                      : 'bg-[#DE4883] text-white'
                    : 'text-[#5C556E] hover:text-[#181424]'
                }`}
              >
                Register
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <div className="space-y-6">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-[#7B748F] absolute left-3.5 pointer-events-none" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder={
                        isBuyerPortal ? 'buyer@sukilink.ph' : 'supplier@sukilink.ph'
                      }
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="w-4 h-4 text-[#7B748F] absolute left-3.5 pointer-events-none" />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 px-4 text-sm font-semibold text-white rounded-xl transition-colors flex items-center justify-center gap-2 ${
                    isBuyerPortal
                      ? 'bg-[#6A2AA9] hover:bg-[#541E8A]'
                      : 'bg-[#DE4883] hover:bg-[#C4356E]'
                  }`}
                >
                  <span>
                    {isBuyerPortal ? 'Log In to Customer Portal' : 'Log In to Supplier Portal'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick Demo Account Buttons for Class Presentation */}
              <div className="pt-5 border-t border-[#E6E2EE] space-y-3">
                <p className="text-xs font-semibold text-[#5C556E] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#6A2AA9]" />
                  <span>
                    Quick Demo {isBuyerPortal ? 'Customer' : 'Supplier'} Sign-In (For Class
                    Walkthrough)
                  </span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(isBuyerPortal
                    ? [
                        {
                          name: 'Mikaela Santos',
                          biz: 'Hiraya Boutique Iligan (Free Plan)',
                          email: 'buyer@sukilink.ph',
                        },
                        {
                          name: 'Marco Villanueva',
                          biz: 'Maria Cristina Streetwear (6-Mo Pass)',
                          email: 'marco@streetnorth.ph',
                        },
                      ]
                    : [
                        {
                          name: 'Rafael Mendoza',
                          biz: 'Kalinaw Garments Iligan (Local · Verified)',
                          email: 'supplier@sukilink.ph',
                        },
                        {
                          name: 'Nattapong Chaiyaporn',
                          biz: 'Pratunam Silk Export · Thailand (Global)',
                          email: 'export@pratunamsilk.co.th',
                        },
                      ]
                  ).map((demo) => (
                    <button
                      key={demo.email}
                      type="button"
                      onClick={() => quickDemoLogin(demo.email, 'demo1234')}
                      className="text-left p-3.5 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#6A2AA9] transition-colors space-y-0.5"
                    >
                      <p className="text-xs font-bold text-[#181424]">{demo.biz}</p>
                      <p className="text-[11px] text-[#5C556E]">
                        {demo.name} · {demo.email}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : isBuyerPortal ? (
            <form onSubmit={handleBuyerRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={buyerForm.name}
                    onChange={(e) => setBuyerForm({ ...buyerForm, name: e.target.value })}
                    placeholder="e.g. Bianca Ramos"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Store / Brand Name *
                  </label>
                  <input
                    type="text"
                    value={buyerForm.businessName}
                    onChange={(e) => setBuyerForm({ ...buyerForm, businessName: e.target.value })}
                    placeholder="e.g. Lanao Wear Boutique"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Store Type
                  </label>
                  <select
                    value={buyerForm.businessType}
                    onChange={(e) => setBuyerForm({ ...buyerForm, businessType: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                  >
                    <option value="Online Clothing Store & Reseller">
                      Online Clothing Store & Reseller
                    </option>
                    <option value="Physical Boutique / Retail Shop">
                      Physical Boutique / Retail Shop
                    </option>
                    <option value="Startup Streetwear Brand">Startup Streetwear Brand</option>
                    <option value="Corporate / School Merch Buyer">
                      Corporate / School Merch Buyer
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    City / Location *
                  </label>
                  <input
                    type="text"
                    value={buyerForm.location}
                    onChange={(e) => setBuyerForm({ ...buyerForm, location: e.target.value })}
                    placeholder="e.g. Tibanga, Iligan City / Cebu / Manila"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="text"
                    value={buyerForm.phone}
                    onChange={(e) => setBuyerForm({ ...buyerForm, phone: e.target.value })}
                    placeholder="+63 917 000 0000"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={buyerForm.email}
                    onChange={(e) => setBuyerForm({ ...buyerForm, email: e.target.value })}
                    placeholder="owner@yourstore.ph"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    value={buyerForm.password}
                    onChange={(e) => setBuyerForm({ ...buyerForm, password: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    value={buyerForm.confirmPassword}
                    onChange={(e) =>
                      setBuyerForm({ ...buyerForm, confirmPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-xl transition-colors"
              >
                Create Customer Account & Enter Portal
              </button>
            </form>
          ) : (
            <form onSubmit={handleSupplierRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Owner / Contact Person *
                  </label>
                  <input
                    type="text"
                    value={supplierForm.name}
                    onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                    placeholder="e.g. Danilo Cruz"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Workshop / Supplier Name *
                  </label>
                  <input
                    type="text"
                    value={supplierForm.businessName}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, businessName: e.target.value })
                    }
                    placeholder="e.g. Pala-o Stitch Factory"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Supplier Type
                  </label>
                  <select
                    value={supplierForm.supplierType}
                    onChange={(e) =>
                      setSupplierForm({
                        ...supplierForm,
                        supplierType: e.target.value as SupplierType,
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                  >
                    <option value="Manufacturer">Manufacturer</option>
                    <option value="Wholesaler">Wholesaler</option>
                    <option value="Distributor">Distributor</option>
                    <option value="OEM / Custom Maker">OEM / Custom Maker</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Supply Reach / Coverage *
                  </label>
                  <select
                    value={supplierForm.supplyScope}
                    onChange={(e) =>
                      setSupplierForm({
                        ...supplierForm,
                        supplyScope: e.target.value as SupplyScope,
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                  >
                    <option value="Local (Iligan City)">Local (Iligan City)</option>
                    <option value="Nationwide (Philippines)">Nationwide (Philippines)</option>
                    <option value="Global / International">Global / International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Country *
                  </label>
                  <select
                    value={supplierForm.country}
                    onChange={(e) => setSupplierForm({ ...supplierForm, country: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                  >
                    <option value="Philippines">Philippines</option>
                    <option value="Thailand">Thailand</option>
                    <option value="Vietnam">Vietnam</option>
                    <option value="China">China</option>
                    <option value="Indonesia">Indonesia</option>
                    <option value="South Korea">South Korea</option>
                    <option value="Bangladesh">Bangladesh</option>
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                    <option value="Other International">Other International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    City / Location *
                  </label>
                  <input
                    type="text"
                    value={supplierForm.location}
                    onChange={(e) => setSupplierForm({ ...supplierForm, location: e.target.value })}
                    placeholder="e.g. Pala-o, Iligan City / Taytay / Bangkok"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Workshop Phone *
                  </label>
                  <input
                    type="text"
                    value={supplierForm.phone}
                    onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                    placeholder="+63 917 000 0000"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Minimum Order Qty (pcs)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={supplierForm.minOrderQuantity}
                    onChange={(e) =>
                      setSupplierForm({
                        ...supplierForm,
                        minOrderQuantity: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Wholesale Price Range
                  </label>
                  <input
                    type="text"
                    value={supplierForm.wholesalePriceRange}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, wholesalePriceRange: e.target.value })
                    }
                    placeholder="₱150 – ₱450 / pc"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Business Email *
                  </label>
                  <input
                    type="email"
                    value={supplierForm.email}
                    onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                    placeholder="orders@yourworkshop.ph"
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    value={supplierForm.password}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, password: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    value={supplierForm.confirmPassword}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, confirmPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                    required
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#181424] mb-1.5">
                  Clothing Categories Supplied
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CLOTHING_CATEGORIES.map((c) => {
                    const active = supplierForm.categories.includes(c.name);
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => toggleSupplierCategory(c.name)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#DE4883] text-white border-[#DE4883]'
                            : 'bg-[#FAFAFC] text-[#5C556E] border-[#E6E2EE] hover:border-[#DE4883]'
                        }`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Short Workshop Description
                </label>
                <textarea
                  rows={2}
                  value={supplierForm.shortDescription}
                  onChange={(e) =>
                    setSupplierForm({ ...supplierForm, shortDescription: e.target.value })
                  }
                  placeholder="Describe your garment specialties, sewing capacity, and pickup/delivery options..."
                  className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DE4883]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-xl transition-colors"
              >
                Register Supplier Shop & Enter Portal
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
