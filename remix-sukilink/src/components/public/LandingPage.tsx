import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { CLOTHING_CATEGORIES, IMAGES, SAMPLE_TESTIMONIALS } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { ResilientImage, VerificationBadge } from '../common/BrandMark';
import sukiLinkFullLogo from '../../assets/images/sukilink_logo.png';

export const LandingPage: React.FC = () => {
  const {
    currentUser,
    suppliers,
    products,
    navigateTo,
    openDirectoryWithFilter,
    viewSupplierProfile,
    favoriteSupplierIds,
    toggleFavorite,
  } = useSukiLink();
  const [heroQuery, setHeroQuery] = useState('');

  const featuredVerified = suppliers
    .filter((s) => s.isActive && s.verificationStatus === 'Verified')
    .slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openDirectoryWithFilter({ query: heroQuery, category: 'All' });
  };

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E6E2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#6A2AA9] tracking-tight">
                  SukiLink · Source Smart. Sell more.
                </p>
                <h1 className="font-heading font-bold text-[#181424] text-4xl sm:text-5xl leading-[1.12] tracking-tight text-balance">
                  Find Trusted Clothing Suppliers. Grow Your Business.
                </h1>
                <p className="text-base sm:text-lg text-[#5C556E] max-w-2xl leading-relaxed">
                  SukiLink connects retailers, online sellers, and aspiring entrepreneurs with
                  clothing suppliers, manufacturers, and distributors in one convenient platform.
                </p>
              </div>

              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 p-2 bg-[#FAFAFC] border border-[#E6E2EE] rounded-xl max-w-2xl"
              >
                <div className="relative flex-1 flex items-center">
                  <Search
                    className="w-4 h-4 text-[#5C556E] absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search supplier, city, country (Iligan, Taytay, Cebu, Bangkok)..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#E6E2EE] rounded-lg text-[#181424] placeholder:text-[#7B748F] focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                    aria-label="Search clothing suppliers"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Search Directory
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigateTo('directory')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Suppliers</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo(currentUser?.role === 'buyer' ? 'buyer-dashboard' : 'auth-buyer')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#6A2AA9] bg-white border border-[#6A2AA9]/30 hover:bg-[#F3ECFA] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Customer Portal</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo(
                      currentUser?.role === 'supplier' ? 'supplier-dashboard' : 'auth-supplier'
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#DE4883] bg-white border border-[#DE4883]/30 hover:bg-[#FDF0F5] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Supplier Portal</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#E6E2EE] relative">
                <ResilientImage
                  src={IMAGES.heroAtelier}
                  alt="Modern Philippine wholesale clothing showroom with tailored cotton shirts and linen dresses"
                  className="w-full h-full object-cover"
                  fallbackTitle="SukiLink Wholesale Atelier"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#181424]/85 via-[#181424]/45 to-transparent p-5 text-white">
                  <p className="text-xs font-medium text-[#64DABC]">
                    Verified Local, National & Global Network
                  </p>
                  <p className="font-heading text-base font-bold mt-0.5">
                    Iligan City · Taytay & Cebu · Bangkok · Ho Chi Minh · Guangzhou
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Grounded Directory Summary Strip */}
          <div className="mt-10 pt-8 border-t border-[#E6E2EE] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-heading text-2xl font-bold text-[#6A2AA9] tabular-nums">
                {suppliers.filter((s) => s.isActive).length} Suppliers
              </p>
              <p className="text-xs text-[#5C556E] mt-1">
                Local, nationwide PH & global manufacturers and OEM makers
              </p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold text-[#0F6E59] tabular-nums">
                {suppliers.filter((s) => s.verificationStatus === 'Verified').length} Verified
              </p>
              <p className="text-xs text-[#5C556E] mt-1">
                Reviewed with DTI/SEC, Mayor’s Permit & Global Trade credentials
              </p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold text-[#181424] tabular-nums">
                {products.length} Products
              </p>
              <p className="text-xs text-[#5C556E] mt-1">
                Indicative wholesale prices in Philippine Pesos (₱)
              </p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold text-[#DE4883] tabular-nums">
                9 Categories
              </p>
              <p className="text-xs text-[#5C556E] mt-1">
                Tees, polos, hoodies, denim, dresses & starter bundles
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Verified Suppliers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0F6E59]">
              Admin-Reviewed Businesses
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424] mt-1">
              Featured Verified Suppliers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('directory')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6A2AA9] hover:text-[#541E8A] whitespace-nowrap shrink-0"
          >
            <span>View Full Supplier Directory</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredVerified.map((supplier) => {
            const isFav = favoriteSupplierIds.includes(supplier.id);
            return (
              <article
                key={supplier.id}
                className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden flex flex-col hover:border-[#6A2AA9]/40 transition-colors"
              >
                <div className="h-44 relative bg-[#F3ECFA]">
                  <ResilientImage
                    src={supplier.coverImage}
                    alt={`${supplier.businessName} garment showcase`}
                    className="w-full h-full object-cover"
                    fallbackTitle={supplier.businessName}
                  />
                  <button
                    type="button"
                    onClick={() => toggleFavorite(supplier.id)}
                    aria-label={isFav ? 'Remove from saved suppliers' : 'Save supplier'}
                    className={`absolute top-3 right-3 p-2 rounded-lg bg-white/95 border border-[#E6E2EE] transition-colors ${
                      isFav ? 'text-[#DE4883]' : 'text-[#5C556E] hover:text-[#DE4883]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col space-y-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-lg text-white font-heading font-bold text-sm flex items-center justify-center shrink-0"
                      style={{ backgroundColor: supplier.logoColor }}
                    >
                      {supplier.logoInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <VerificationBadge status={supplier.verificationStatus} />
                      <h3 className="font-heading text-lg font-bold text-[#181424] truncate mt-0.5">
                        {supplier.businessName}
                      </h3>
                    </div>
                  </div>

                  <div className="text-xs text-[#5C556E] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {supplier.location}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{supplier.supplierType}</span>
                  </div>

                  <p className="text-sm text-[#5C556E] line-clamp-2 leading-relaxed">
                    {supplier.shortDescription}
                  </p>

                  <div className="pt-3 border-t border-[#E6E2EE] text-xs text-[#5C556E] flex items-center justify-between gap-2 tabular-nums">
                    <span>MOQ: {supplier.minOrderQuantity} pcs</span>
                    <span className="font-semibold text-[#181424]">
                      {supplier.wholesalePriceRange}
                    </span>
                  </div>

                  <div className="pt-1 flex items-center gap-2.5 mt-auto">
                    <button
                      type="button"
                      onClick={() => viewSupplierProfile(supplier.id)}
                      className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors whitespace-nowrap"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Popular Clothing Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#6A2AA9]">Browse by Apparel Line</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424] mt-1">
              Popular Clothing Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DE4883] hover:text-[#C4356E] whitespace-nowrap shrink-0"
          >
            <span>Browse All {products.length} Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CLOTHING_CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => openDirectoryWithFilter({ category: cat.name, query: '' })}
                className="text-left p-5 bg-white border border-[#E6E2EE] rounded-xl hover:border-[#6A2AA9] transition-colors flex flex-col justify-between gap-3 group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-[#181424] group-hover:text-[#6A2AA9]">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-medium text-[#5C556E] tabular-nums">
                      {count} listings
                    </span>
                  </div>
                  <p className="text-sm text-[#5C556E] mt-1.5 leading-relaxed">{cat.summary}</p>
                </div>
                <div className="text-xs text-[#6A2AA9] font-medium flex items-center justify-between pt-2 border-t border-[#E6E2EE]/70">
                  <span>Typical MOQ: {cat.typicalMoq}</span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* How SukiLink Works */}
      <section className="bg-white border-y border-[#E6E2EE] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#6A2AA9]">Structured B2B Sourcing</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424] mt-1">
              How SukiLink Works
            </h2>
            <p className="text-sm sm:text-base text-[#5C556E] mt-2 leading-relaxed">
              Move beyond scattered social media chats and unverified middlemen with a transparent
              four-step sourcing workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: '01. Discover & Filter',
                detail:
                  'Search clothing suppliers by city, country, shipping reach, garment category, MOQ, and verification status.',
                action: 'Open Directory',
                onClick: () => navigateTo('directory'),
              },
              {
                step: '02. Evaluate & Compare',
                detail:
                  'Review indicative wholesale pricing in pesos, factory capabilities, lead times, and side-by-side supplier comparisons.',
                action: 'View Catalog Prices',
                onClick: () => navigateTo('catalog'),
              },
              {
                step: '03. Request Quotations',
                detail:
                  'Send structured inquiries with quantities, sizes, and customization specs directly inside your Customer Portal.',
                action: 'Open Customer Portal',
                onClick: () =>
                  navigateTo(currentUser?.role === 'buyer' ? 'buyer-inquiries' : 'auth-buyer'),
              },
              {
                step: '04. Verify & Build Trust',
                detail:
                  'Suppliers submit DTI/SEC, Mayor’s Permits, or Export Licenses for Admin review so buyers can build dependable suki partnerships.',
                action: 'Open Admin Verification',
                onClick: () =>
                  navigateTo(
                    currentUser?.role === 'admin' ? 'admin-verifications' : 'auth-admin'
                  ),
              },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={item.onClick}
                className="text-left p-5 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#6A2AA9] transition-colors flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-2">
                  <h3 className="font-heading text-lg font-bold text-[#6A2AA9]">{item.step}</h3>
                  <p className="text-sm text-[#5C556E] leading-relaxed">{item.detail}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DE4883]">
                  <span>{item.action}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            ))}
          </div>

          <div className="pt-8 border-t border-[#E6E2EE] space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#DE4883]">Separated Portals by Account Role</p>
              <h3 className="font-heading text-xl font-bold text-[#181424] mt-0.5">
                Log In or Register in Your Dedicated Portal
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() =>
                  navigateTo(currentUser?.role === 'buyer' ? 'buyer-dashboard' : 'auth-buyer')
                }
                className="text-left p-5 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#6A2AA9] transition-colors space-y-1.5"
              >
                <p className="text-xs font-semibold text-[#6A2AA9]">Portal 1 · Retailer / Customer</p>
                <p className="font-heading text-base font-bold text-[#181424]">
                  Customer Log In & Register
                </p>
                <p className="text-xs text-[#5C556E] leading-relaxed">
                  Search local & global suppliers, place wholesale orders, and subscribe to ad-free
                  Customer Plans.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  navigateTo(
                    currentUser?.role === 'supplier' ? 'supplier-dashboard' : 'auth-supplier'
                  )
                }
                className="text-left p-5 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#DE4883] transition-colors space-y-1.5"
              >
                <p className="text-xs font-semibold text-[#DE4883]">Portal 2 · Maker / Wholesaler</p>
                <p className="font-heading text-base font-bold text-[#181424]">
                  Supplier Log In & Register
                </p>
                <p className="text-xs text-[#5C556E] leading-relaxed">
                  Manage garment listings, send ₱ quotes, and activate Featured Placement or
                  Verification Badges.
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  navigateTo(currentUser?.role === 'admin' ? 'admin-dashboard' : 'auth-admin')
                }
                className="text-left p-5 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#0F6E59] transition-colors space-y-1.5"
              >
                <p className="text-xs font-semibold text-[#0F6E59]">Portal 3 · Platform Oversight</p>
                <p className="font-heading text-base font-bold text-[#181424]">
                  Administrator Console
                </p>
                <p className="text-xs text-[#5C556E] leading-relaxed">
                  Approve or reject supplier verification applications, handle reports, and view
                  analytics.
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits for Business Owners & Suppliers + Why Choose SukiLink */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-7 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#F3ECFA] text-[#6A2AA9] flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-[#181424]">
                  For Business Owners & Retailers
                </h2>
                <p className="text-xs text-[#5C556E]">
                  Online sellers, boutique owners, and aspiring clothing brands
                </p>
              </div>
            </div>
            <ul className="space-y-3 text-sm text-[#181424]">
              {[
                'Filter strictly for admin-verified suppliers holding valid business permits.',
                'Compare up to three garment makers side-by-side by MOQ, location, and pricing.',
                'Keep all wholesale inquiries, specifications, and formal quotations organized in one inbox.',
                'Save trusted partners to your shortlist for faster holiday and seasonal restocks.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A085] shrink-0 mt-0.5" />
                  <span className="text-[#5C556E]">{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigateTo('customer-plans')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A2AA9] hover:underline"
              >
                <span>View Customer Subscriptions (1, 6, 12 Months from ₱49)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2EE] rounded-xl p-7 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#FDF0F5] text-[#DE4883] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-[#181424]">
                  For Clothing Suppliers & Makers
                </h2>
                <p className="text-xs text-[#5C556E]">
                  Garment factories, wholesalers, distributors, and OEM ateliers
                </p>
              </div>
            </div>
            <ul className="space-y-3 text-sm text-[#181424]">
              {[
                'Earn the Verified Supplier badge to build immediate credibility with buyers across the Philippines & globally.',
                'Showcase your product catalog with wholesale ₱ rates, MOQs, sizes, and available colorways.',
                'Receive structured quotation requests instead of vague “How much?” social media messages.',
                'Monitor profile views, product engagement, and inquiry response metrics from your dashboard.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#DE4883] shrink-0 mt-0.5" />
                  <span className="text-[#5C556E]">{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigateTo('supplier-promos')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DE4883] hover:underline"
              >
                <span>View Supplier Promotions & Verification Badge (from ₱249)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Why Choose SukiLink */}
        <div className="bg-[#6A2AA9] text-white rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#64DABC]">
              <ShieldCheck className="w-4 h-4" />
              <span>Why Choose SukiLink</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold leading-tight text-balance">
              Built on Filipino “Suki” Trust, Not Endless Guesswork.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              In Philippine commerce, a <strong className="text-white">suki</strong> relationship
              means dependable quality and fair business. SukiLink turns that tradition into a
              structured digital directory.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                title: 'Verification First',
                desc: 'Clear distinction between Verified, Pending, and Unverified suppliers.',
              },
              {
                title: 'Zero Checkout Lock-In',
                desc: 'We focus on discovery, comparison, and documented wholesale quotations.',
              },
              {
                title: 'Local-to-Global Reach',
                desc: 'Source locally in Iligan City, across Philippine hubs like Taytay & Cebu, or directly from global textile exporters.',
              },
            ].map((card) => (
              <div key={card.title} className="bg-white/10 rounded-xl p-4 space-y-1.5">
                <h3 className="font-heading text-sm font-bold text-[#64DABC]">{card.title}</h3>
                <p className="text-xs text-white/85 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#5C556E]">
              Sample Data · Illustrative User Stories
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424] mt-1">
              How Retailers & Suppliers Use SukiLink
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#E6E2EE] rounded-xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3 text-sm leading-relaxed">
                <p className="text-[#5C556E]">“{t.before}”</p>
                <p className="text-[#181424] font-medium">{t.outcome}</p>
              </div>
              <div className="pt-4 border-t border-[#E6E2EE]">
                <p className="font-heading text-sm font-bold text-[#181424]">{t.name}</p>
                <p className="text-xs text-[#5C556E]">
                  {t.role} · {t.business}
                </p>
                <p className="text-[11px] text-[#7B748F] mt-1">Sample Testimonial Data</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final Call-to-Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#E6E2EE] rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#DE4883]">Source Smart. Sell more.</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424]">
              Ready to Discover Verified Clothing Suppliers?
            </h2>
            <p className="text-sm sm:text-base text-[#5C556E]">
              Jump directly into the searchable local, Philippine, and global supplier directory or
              open the Customer and Supplier portals.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('directory')}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors whitespace-nowrap"
            >
              Explore Suppliers
            </button>
            <button
              type="button"
              onClick={() =>
                navigateTo(currentUser?.role === 'buyer' ? 'buyer-dashboard' : 'auth-buyer')
              }
              className="px-6 py-3 text-sm font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 hover:bg-[#F3ECFA] rounded-lg transition-colors whitespace-nowrap"
            >
              Customer Portal
            </button>
            <button
              type="button"
              onClick={() =>
                navigateTo(
                  currentUser?.role === 'supplier' ? 'supplier-dashboard' : 'auth-supplier'
                )
              }
              className="px-6 py-3 text-sm font-semibold text-[#181424] bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#DE4883] rounded-lg transition-colors whitespace-nowrap"
            >
              Supplier Portal
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export const CategoriesPage: React.FC = () => {
  const { products, openDirectoryWithFilter, navigateTo } = useSukiLink();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2EE] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#6A2AA9]">SukiLink Directory Index</p>
          <h1 className="font-heading text-3xl font-bold text-[#181424] mt-1">
            Clothing Categories
          </h1>
          <p className="text-sm text-[#5C556E] mt-1.5">
            Select any garment category to filter local, nationwide, and global suppliers and view
            indicative wholesale catalogs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('catalog')}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg whitespace-nowrap shrink-0"
        >
          View Full Product Catalog
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CLOTHING_CATEGORIES.map((cat) => {
          const matching = products.filter((p) => p.category === cat.name);
          const minPrice =
            matching.length > 0 ? Math.min(...matching.map((p) => p.indicativePrice)) : null;
          return (
            <div
              key={cat.name}
              className="bg-white border border-[#E6E2EE] rounded-xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-lg font-bold text-[#181424]">{cat.name}</h2>
                  <span className="text-xs font-semibold text-[#6A2AA9] tabular-nums">
                    {matching.length} products
                  </span>
                </div>
                <p className="text-sm text-[#5C556E] leading-relaxed">{cat.summary}</p>
              </div>
              <div className="space-y-3 pt-4 border-t border-[#E6E2EE]">
                <div className="flex items-center justify-between text-xs text-[#5C556E] tabular-nums">
                  <span>Typical MOQ: {cat.typicalMoq}</span>
                  {minPrice !== null && (
                    <span className="font-semibold text-[#181424]">
                      From ₱{minPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openDirectoryWithFilter({ category: cat.name, query: '' })}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors"
                >
                  Find {cat.name} Suppliers
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { navigateTo, currentUser } = useSukiLink();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-8 space-y-4">
          <p className="text-xs font-semibold text-[#6A2AA9]">About SukiLink · Source Smart. Sell more.</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#181424] text-balance">
            A Dedicated Discovery & Verification Directory Connecting Local & Global Clothing Trade
          </h1>
          <p className="text-base text-[#5C556E] leading-relaxed">
            SukiLink was designed to solve a persistent bottleneck for retail entrepreneurs:
            finding trustworthy clothing suppliers locally in Iligan City, across Philippine hubs,
            and worldwide without scattered social media chats or unverified middlemen.
          </p>
        </div>
        <div className="md:col-span-4 bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <img
            src={sukiLinkFullLogo}
            alt="Official SukiLink Logo"
            className="w-44 h-auto object-contain"
          />
          <p className="text-xs font-semibold text-[#5C556E] mt-3">“Source Smart. Sell more.”</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-2">
          <h2 className="font-heading text-lg font-bold text-[#6A2AA9]">Meaning of “SUKI”</h2>
          <p className="text-sm text-[#5C556E] leading-relaxed">
            In Filipino retail culture, a <strong>Suki</strong> is a loyal, recurring buyer-seller
            relationship built on fairness, consistent quality, and mutual trust.
          </p>
        </div>
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-2">
          <h2 className="font-heading text-lg font-bold text-[#DE4883]">Meaning of “LINK”</h2>
          <p className="text-sm text-[#5C556E] leading-relaxed">
            <strong>Link</strong> represents the direct digital bridge connecting emerging clothing
            sellers with legitimate manufacturers, wholesalers, and distributors locally and
            globally.
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#E6E2EE] rounded-xl p-7 space-y-4">
        <h2 className="font-heading text-xl font-bold text-[#181424]">
          Supplier Verification Standard
        </h2>
        <p className="text-sm text-[#5C556E] leading-relaxed">
          No supplier receives a Verified Supplier badge automatically. Every supplier starts as{' '}
          <strong>Not Verified</strong> until they submit business registration, trade or Mayor’s
          permits, and tax credentials for SukiLink Administrator review.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigateTo('directory')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] rounded-lg"
          >
            Explore Directory
          </button>
          <button
            type="button"
            onClick={() =>
              navigateTo(currentUser?.role === 'supplier' ? 'supplier-dashboard' : 'auth-supplier')
            }
            className="px-5 py-2.5 text-sm font-semibold text-[#DE4883] border border-[#DE4883]/30 rounded-lg"
          >
            Open Supplier Portal
          </button>
        </div>
      </div>
    </div>
  );
};
