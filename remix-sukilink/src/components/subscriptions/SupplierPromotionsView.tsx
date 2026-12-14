import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  CreditCard,
  Megaphone,
  Receipt,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import { SUPPLIER_PROMOTION_OFFERS } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { SupplierPromotionKind } from '../../types/sukilink';
import { VerificationBadge } from '../common/BrandMark';

const PAYMENT_OPTIONS = [
  'GCash',
  'Maya Business',
  'Debit / Credit Card',
  'BPI / BDO Bank Transfer',
];

export const SupplierPromotionsView: React.FC<{
  mode: 'public' | 'supplier';
}> = ({ mode }) => {
  const { currentUser, suppliers, purchaseSupplierPromotion, navigateTo, showToast } =
    useSukiLink();

  const supplierAccount = currentUser?.role === 'supplier' ? currentUser : null;
  const targetSupplier = supplierAccount
    ? suppliers.find((s) => s.id === supplierAccount.supplierId) || null
    : null;
  const promos = targetSupplier?.promotions || {
    featuredPlan: 'none' as const,
    verificationBadgePaid: false,
    history: [],
  };

  const [selectedFeaturedKind, setSelectedFeaturedKind] = useState<
    'featured_weekly' | 'featured_monthly'
  >(promos.featuredPlan === '1_week' ? 'featured_weekly' : 'featured_monthly');

  const [checkoutKind, setCheckoutKind] = useState<SupplierPromotionKind | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('GCash');
  const [checkoutDone, setCheckoutDone] = useState<{
    title: string;
    amount: number;
  } | null>(null);

  const selectedFeaturedOffer =
    SUPPLIER_PROMOTION_OFFERS.featured.find((f) => f.kind === selectedFeaturedKind) ||
    SUPPLIER_PROMOTION_OFFERS.featured[0];
  const badgeOffer = SUPPLIER_PROMOTION_OFFERS.verificationBadge;

  const checkoutDetails =
    checkoutKind === 'verification_badge'
      ? {
          title: badgeOffer.label,
          subtitle: 'One-time permit review & trust seal',
          price: badgeOffer.price,
          benefits: badgeOffer.benefits,
        }
      : checkoutKind
        ? {
            title:
              SUPPLIER_PROMOTION_OFFERS.featured.find((f) => f.kind === checkoutKind)?.label ||
              'Featured Placement',
            subtitle:
              checkoutKind === 'featured_weekly' ? '7-day spotlight boost' : '30-day spotlight boost',
            price:
              SUPPLIER_PROMOTION_OFFERS.featured.find((f) => f.kind === checkoutKind)?.price || 249,
            benefits:
              SUPPLIER_PROMOTION_OFFERS.featured.find((f) => f.kind === checkoutKind)?.benefits ||
              [],
          }
        : null;

  const openCheckout = (kind: SupplierPromotionKind) => {
    if (!currentUser) {
      showToast('Please log in or register your Supplier shop to promote your listing.', 'info');
      navigateTo('auth-supplier');
      return;
    }
    if (currentUser.role !== 'supplier' || !targetSupplier) {
      showToast(
        'Featured Placement & Verification Badges are for Suppliers only. Sign in through the Supplier Portal.',
        'warning'
      );
      return;
    }
    setCheckoutDone(null);
    setCheckoutKind(kind);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutKind || !checkoutDetails || !targetSupplier) return;
    purchaseSupplierPromotion(targetSupplier.id, checkoutKind, paymentMethod);
    setCheckoutDone({ title: checkoutDetails.title, amount: checkoutDetails.price });
  };

  return (
    <div className={mode === 'public' ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10' : 'space-y-10'}>
      {/* Standalone Supplier Interface Header (Public Supplier Promos Page) */}
      {mode === 'public' && (
        <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#DE4883]">
              Supplier Portal · Garment Maker Visibility & Verification
            </p>
            <h1 className="font-heading text-xl font-bold text-[#181424]">
              {targetSupplier
                ? `Signed in as ${targetSupplier.businessName}`
                : 'Supplier Promotions & Verification Badge'}
            </h1>
            <p className="text-xs text-[#5C556E]">
              {targetSupplier
                ? 'Activate Featured Placement (1 Week ₱249 / 1 Month ₱799) or your Verification Badge (₱1,499) below.'
                : 'Log in or register your clothing workshop in the Supplier Portal to promote your shop.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {targetSupplier ? (
              <button
                type="button"
                onClick={() => navigateTo('supplier-promotions')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors whitespace-nowrap"
              >
                Open Supplier Portal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('auth-supplier')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors whitespace-nowrap"
              >
                Supplier Log In / Register
              </button>
            )}
          </div>
        </section>
      )}

      {/* Active Promotion Status Bar (Supplier Workspace) */}
      {mode === 'supplier' && targetSupplier && (
        <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-semibold text-[#DE4883]">Supplier Market Promotions</span>
              <span className="text-[#5C556E]" aria-hidden="true">
                ·
              </span>
              <VerificationBadge status={targetSupplier.verificationStatus} />
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#181424]">
              {targetSupplier.businessName}
            </h2>
            <p className="text-xs text-[#5C556E] tabular-nums">
              Featured Placement:{' '}
              <strong className="text-[#181424]">
                {targetSupplier.isFeatured
                  ? promos.featuredPlan === '1_week'
                    ? `Active (1 Week · expires ${promos.featuredExpiresAt})`
                    : `Active (1 Month · expires ${promos.featuredExpiresAt || '2027-01-12'})`
                  : 'Not Featured'}
              </strong>{' '}
              · Verification Badge:{' '}
              <strong className="text-[#0F6E59]">
                {targetSupplier.verificationStatus === 'Verified'
                  ? 'Verified Badge Active'
                  : targetSupplier.verificationStatus}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('directory')}
            className="px-4 py-2 text-xs font-semibold text-[#6A2AA9] bg-[#F3ECFA] hover:bg-[#E8DAF7] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Preview Directory Placement
          </button>
        </section>
      )}

      {/* Centered Header */}
      <section className="text-center max-w-3xl mx-auto space-y-3">
        <p className="text-xs font-semibold text-[#DE4883]">
          For Clothing Suppliers · Pay Only for Market Promotion & Trust
        </p>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#181424] text-balance">
          Get Discovered Locally, Nationwide & Globally
        </h2>
        <p className="text-sm sm:text-base text-[#5C556E] leading-relaxed">
          Listing your garment shop on SukiLink is free—no software subscription required. Pay only
          when you want <strong className="text-[#181424]">Featured Placement</strong> or the{' '}
          <strong className="text-[#181424]">Verified Supplier Badge</strong> to stand out and win
          more wholesale orders.
        </p>
      </section>

      {/* Two-Pillar Supplier Promotion Layout: Featured Placement | Verification Badge */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Pillar 1: Featured Placement (1 Week / 1 Month) */}
        <article className="bg-white border-2 border-[#6A2AA9] rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#6A2AA9] flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Promotion 1 · Visibility Boost</span>
                </p>
                <h3 className="font-heading text-2xl font-bold text-[#181424]">
                  Featured Placement
                </h3>
              </div>
              {mode === 'supplier' && targetSupplier?.isFeatured && (
                <span className="text-xs font-bold text-[#0F6E59]">Active Spotlight</span>
              )}
            </div>

            <p className="text-sm text-[#5C556E] leading-relaxed">
              Pin your workshop or factory at the top of the SukiLink Homepage, Supplier Directory,
              and Product Catalog so retail buyers everywhere find you first.
            </p>

            {/* 1 Week vs 1 Month Selector */}
            <div className="grid grid-cols-2 gap-3">
              {SUPPLIER_PROMOTION_OFFERS.featured.map((opt) => {
                const active = selectedFeaturedKind === opt.kind;
                return (
                  <button
                    key={opt.kind}
                    type="button"
                    onClick={() => setSelectedFeaturedKind(opt.kind)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[#6A2AA9] bg-[#F3ECFA]/50'
                        : 'border-[#E6E2EE] bg-[#FAFAFC] hover:border-[#6A2AA9]/40'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#5C556E]">
                      {opt.planKey === '1_week' ? '1 Week' : '1 Month'}
                    </p>
                    <p className="font-heading text-2xl font-bold text-[#181424] tabular-nums mt-0.5">
                      ₱{opt.price}
                    </p>
                    <p className="text-[11px] font-medium text-[#0F6E59] mt-0.5">
                      {opt.planKey === '1_week' ? '7-day spotlight' : '30 days · Save ₱197'}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#E6E2EE] space-y-3">
              <p className="text-xs font-semibold text-[#181424]">
                What you get with {selectedFeaturedOffer.label}:
              </p>
              <ul className="space-y-2.5">
                {selectedFeaturedOffer.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#6A2AA9] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#181424] leading-snug">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openCheckout(selectedFeaturedOffer.kind)}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <span>
              Promote with {selectedFeaturedOffer.planKey === '1_week' ? '1 Week' : '1 Month'} — ₱
              {selectedFeaturedOffer.price}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </article>

        {/* Pillar 2: Verification Badge (One-Time Low Fee) */}
        <article className="bg-[#FAFAFC] border border-[#D4CEE0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#0F6E59] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Promotion 2 · Trust & Credibility</span>
                </p>
                <h3 className="font-heading text-2xl font-bold text-[#181424]">
                  Verification Badge
                </h3>
              </div>
              {mode === 'supplier' && targetSupplier?.verificationStatus === 'Verified' && (
                <span className="text-xs font-bold text-[#0F6E59]">Verified</span>
              )}
            </div>

            <p className="text-sm text-[#5C556E] leading-relaxed">
              {badgeOffer.tagline} Retail buyers filter for Verified suppliers first before sending
              bulk quotations or deposits.
            </p>

            <div className="p-4 rounded-xl bg-white border border-[#E6E2EE] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#5C556E]">
                  One-Time Permit Verification Fee
                </p>
                <div className="flex items-baseline gap-1.5 tabular-nums mt-0.5">
                  <span className="font-heading text-3xl font-bold text-[#181424]">
                    ₱{badgeOffer.price}
                  </span>
                  <span className="text-xs text-[#5C556E]">one-time payment</span>
                </div>
              </div>
              <Award className="w-8 h-8 text-[#0F6E59] shrink-0" />
            </div>

            <div className="pt-4 border-t border-[#E6E2EE] space-y-3">
              <p className="text-xs font-semibold text-[#181424]">
                What you get with the Verified Supplier Badge:
              </p>
              <ul className="space-y-2.5">
                {badgeOffer.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#0F6E59] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#181424] leading-snug">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {mode === 'supplier' && targetSupplier?.verificationStatus === 'Verified' ? (
            <div className="w-full py-3 px-4 text-sm font-semibold text-[#0F6E59] bg-[#E3FAF4] border border-[#B6EFE1] rounded-xl text-center">
              Verified Supplier Badge is Active
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openCheckout('verification_badge')}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0F6E59] hover:bg-[#0B5545] rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <span>Get Verification Badge — ₱{badgeOffer.price}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </article>
      </section>

      {/* Summary Pricing Strip */}
      <section className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-[#E6E2EE]">
          <h3 className="font-heading text-base font-bold text-[#181424]">
            Supplier Promotion Rate Summary
          </h3>
          <p className="text-xs text-[#5C556E]">
            Transparent promotion rates for local, nationwide Philippine, and global garment
            suppliers.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead className="bg-[#FAFAFC] border-b border-[#E6E2EE] text-[#5C556E]">
              <tr>
                <th className="py-3 px-5 font-semibold">Promotion Option</th>
                <th className="py-3 px-5 font-semibold">Duration</th>
                <th className="py-3 px-5 font-semibold">Price</th>
                <th className="py-3 px-5 font-semibold">Market Benefit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2EE] tabular-nums">
              <tr>
                <td className="py-3 px-5 font-semibold text-[#181424]">Featured Placement</td>
                <td className="py-3 px-5 text-[#5C556E]">1 Week (7 days)</td>
                <td className="py-3 px-5 font-bold text-[#6A2AA9]">₱249</td>
                <td className="py-3 px-5 text-[#5C556E]">
                  Homepage Spotlight + top directory ranking for short drops
                </td>
              </tr>
              <tr>
                <td className="py-3 px-5 font-semibold text-[#181424]">Featured Placement</td>
                <td className="py-3 px-5 text-[#5C556E]">1 Month (30 days)</td>
                <td className="py-3 px-5 font-bold text-[#6A2AA9]">₱799</td>
                <td className="py-3 px-5 text-[#5C556E]">
                  Full-month top rank across Directory, Categories & Catalog
                </td>
              </tr>
              <tr>
                <td className="py-3 px-5 font-semibold text-[#181424]">Verification Badge</td>
                <td className="py-3 px-5 text-[#5C556E]">One-time review</td>
                <td className="py-3 px-5 font-bold text-[#0F6E59]">₱1,499</td>
                <td className="py-3 px-5 text-[#5C556E]">
                  Verified Supplier seal, Business Reg / Trade License check & Verified-only filter
                  visibility
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Supplier Promotion Payment History */}
      {mode === 'supplier' && (
        <section className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#E6E2EE] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#DE4883]" />
              <h3 className="font-heading text-base font-bold text-[#181424]">
                Promotion & Badge Receipts
              </h3>
            </div>
            <span className="text-xs text-[#5C556E] tabular-nums">
              {promos.history.length} record{promos.history.length === 1 ? '' : 's'}
            </span>
          </div>

          {promos.history.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5C556E]">
              No promotions purchased yet. Activate Featured Placement or the Verification Badge above
              to boost visibility.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#FAFAFC] border-b border-[#E6E2EE] text-[#5C556E]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Reference</th>
                    <th className="py-3 px-4 font-semibold">Promotion</th>
                    <th className="py-3 px-4 font-semibold">Duration</th>
                    <th className="py-3 px-4 font-semibold">Payment Method</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                    <th className="py-3 px-4 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2EE] tabular-nums">
                  {promos.history.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#FAFAFC]">
                      <td className="py-3 px-4 font-semibold text-[#181424]">{rec.id}</td>
                      <td className="py-3 px-4 text-[#181424]">{rec.title}</td>
                      <td className="py-3 px-4 text-[#5C556E]">{rec.durationLabel}</td>
                      <td className="py-3 px-4 text-[#5C556E]">{rec.paymentMethod}</td>
                      <td className="py-3 px-4 text-[#5C556E]">{rec.date}</td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0F6E59]">
                        ₱{rec.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Checkout Modal */}
      {checkoutKind && checkoutDetails && targetSupplier && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setCheckoutKind(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E6E2EE] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#DE4883]">Supplier Promotion Checkout</p>
                <h2 className="font-heading text-xl font-bold text-[#181424] mt-0.5">
                  {checkoutDone ? 'Promotion Activated' : checkoutDetails.title}
                </h2>
                <p className="text-xs text-[#5C556E] mt-0.5">
                  Supplier: <strong className="text-[#181424]">{targetSupplier.businessName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutKind(null)}
                className="p-1.5 rounded-lg text-[#5C556E] hover:bg-[#FAFAFC]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {checkoutDone ? (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-[#E3FAF4] border border-[#B6EFE1] space-y-2">
                  <div className="flex items-center gap-2 text-[#0F6E59] font-heading font-bold text-base">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{checkoutDone.title} is Live</span>
                  </div>
                  <p className="text-xs text-[#0F6E59] leading-relaxed tabular-nums">
                    Confirmed for {targetSupplier.businessName} (₱
                    {checkoutDone.amount.toLocaleString()} via {paymentMethod}). Your visibility
                    boost is now active in the SukiLink Directory.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutKind(null);
                      navigateTo('supplier-promotions');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg"
                  >
                    <Store className="w-4 h-4" />
                    <span>Open Supplier Promotions</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutKind(null);
                      navigateTo('directory');
                    }}
                    className="py-2.5 px-4 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 rounded-lg hover:bg-[#F3ECFA]"
                  >
                    View Directory
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirm} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#181424]">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPaymentMethod(opt)}
                        className={`px-3 py-2 rounded-lg border text-xs font-medium text-left flex items-center gap-2 transition-colors ${
                          paymentMethod === opt
                            ? 'border-[#6A2AA9] bg-[#F3ECFA]/50 text-[#6A2AA9] font-semibold'
                            : 'border-[#E6E2EE] text-[#5C556E] hover:text-[#181424]'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{opt}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] space-y-2">
                  <p className="text-xs font-semibold text-[#181424]">Included Benefits:</p>
                  <ul className="space-y-1 text-xs text-[#5C556E]">
                    {checkoutDetails.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#0F6E59] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-[#E6E2EE] flex items-center justify-between tabular-nums">
                  <div>
                    <p className="text-xs text-[#5C556E]">{checkoutDetails.subtitle}</p>
                    <p className="font-heading text-2xl font-bold text-[#181424]">
                      ₱{checkoutDetails.price.toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-xl transition-colors"
                  >
                    <span>Confirm & Activate</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
