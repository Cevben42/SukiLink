import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Receipt,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { BUYER_SUBSCRIPTION_PLANS } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { BuyerSubscriptionDuration, BuyerSubscriptionPlan } from '../../types/sukilink';

const PAYMENT_OPTIONS = [
  'GCash',
  'Maya Business',
  'Debit / Credit Card',
  'BPI / BDO Bank Transfer',
];

export const BuyerSubscriptionView: React.FC<{
  mode: 'public' | 'buyer';
}> = ({ mode }) => {
  const {
    currentUser,
    subscribeBuyerPlan,
    cancelBuyerSubscription,
    navigateTo,
    showToast,
  } = useSukiLink();

  const buyerAccount = currentUser?.role === 'buyer' ? currentUser : null;

  const sub = buyerAccount?.buyerSubscription || {
    tier: 'free' as const,
    status: 'Active' as const,
    history: [],
  };

  const [checkoutPlan, setCheckoutPlan] = useState<BuyerSubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>(sub.paymentMethod || 'GCash');
  const [checkoutDone, setCheckoutDone] = useState<BuyerSubscriptionPlan | null>(null);

  const openCheckout = (plan: BuyerSubscriptionPlan) => {
    if (!currentUser) {
      showToast('Please log in or register a Customer account to subscribe.', 'info');
      navigateTo('auth-buyer');
      return;
    }
    if (currentUser.role !== 'buyer') {
      showToast(
        'Customer Subscriptions are for Retail Buyers only. Log out and sign in via Customer Portal.',
        'warning'
      );
      return;
    }
    setCheckoutDone(null);
    setCheckoutPlan(plan);
    setPaymentMethod(sub.paymentMethod || 'GCash');
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan) return;
    subscribeBuyerPlan(checkoutPlan.id, paymentMethod);
    setCheckoutDone(checkoutPlan);
  };

  const isSubscribed = sub.tier === 'subscribed';
  const activeDuration: BuyerSubscriptionDuration | undefined = sub.duration;

  return (
    <div className={mode === 'public' ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10' : 'space-y-10'}>
      {/* Standalone Customer Interface Header (Public Customer Plans Page) */}
      {mode === 'public' && (
        <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#6A2AA9]">
              Customer Portal · Retail Store & Reseller Membership
            </p>
            <h1 className="font-heading text-xl font-bold text-[#181424]">
              {buyerAccount
                ? `Signed in as ${buyerAccount.businessName}`
                : 'Customer Subscriptions (1 Month, 6 Months, 1 Year)'}
            </h1>
            <p className="text-xs text-[#5C556E]">
              {buyerAccount
                ? isSubscribed
                  ? `Active Plan: ${sub.planLabel} · Ad-free sourcing unlocked.`
                  : 'Currently on Free Buyer Access. Upgrade any time below.'
                : 'Log in or register a Customer store account to activate ad-free sourcing and wholesale perks.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {buyerAccount ? (
              <button
                type="button"
                onClick={() => navigateTo('buyer-subscription')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors whitespace-nowrap"
              >
                Manage in Customer Portal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('auth-buyer')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors whitespace-nowrap"
              >
                Customer Log In / Register
              </button>
            )}
          </div>
        </section>
      )}

      {/* Current Customer Subscription Status (Buyer Workspace) */}
      {mode === 'buyer' && buyerAccount && (
        <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#6A2AA9]">Customer Account Plan</span>
              <span className="text-[#5C556E]" aria-hidden="true">
                ·
              </span>
              <span
                className={`font-semibold ${
                  isSubscribed
                    ? sub.status === 'Active'
                      ? 'text-[#0F6E59]'
                      : 'text-[#D97706]'
                    : 'text-[#5C556E]'
                }`}
              >
                {isSubscribed
                  ? sub.status === 'Active'
                    ? 'Active Subscription'
                    : 'Cancels at period end'
                  : 'Free Buyer Access'}
              </span>
            </div>

            <h2 className="font-heading text-2xl font-bold text-[#181424]">
              {isSubscribed ? sub.planLabel : 'Free Buyer Account (With Sponsored Ads)'}
            </h2>

            <p className="text-xs text-[#5C556E] tabular-nums">
              {buyerAccount.businessName} ·{' '}
              {isSubscribed
                ? `Ad-free sourcing active · Renews ${sub.renewsAt} · Paid via ${sub.paymentMethod}`
                : 'Upgrade below for ad-free browsing, priority supplier quotes, sample discounts & free domestic courier.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isSubscribed && sub.status === 'Active' && (
              <button
                type="button"
                onClick={cancelBuyerSubscription}
                className="px-4 py-2 text-xs font-medium text-[#5C556E] border border-[#E6E2EE] hover:text-[#B91C1C] hover:border-[#FECACA] rounded-lg transition-colors whitespace-nowrap"
              >
                Cancel Auto-Renewal
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('directory')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors whitespace-nowrap"
            >
              Browse Suppliers
            </button>
          </div>
        </section>
      )}

      {/* Centered AI-Platform Style Customer Subscription Header */}
      <section className="text-center max-w-3xl mx-auto space-y-3">
        <p className="text-xs font-semibold text-[#6A2AA9]">
          Customer Subscription · Retail Store Owners & Resellers
        </p>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#181424] text-balance">
          Unlock Ad-Free Sourcing & Wholesale Buyer Perks
        </h2>
        <p className="text-sm sm:text-base text-[#5C556E] leading-relaxed">
          Choose a low-cost <strong className="text-[#181424]">1 Month</strong>,{' '}
          <strong className="text-[#181424]">6 Months</strong>, or{' '}
          <strong className="text-[#181424]">1 Year</strong> Suki Buyer Pass. Beyond ad-free
          browsing, every plan saves you real money on courier fees, samples, and faster supplier
          quotations.
        </p>
      </section>

      {/* 3-Column Customer Subscription Cards (1 Month, 6 Months, 1 Year) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {BUYER_SUBSCRIPTION_PLANS.map((plan) => {
          const isPopular = plan.id === '6_months';
          const isBestValue = plan.id === '1_year';
          const isCurrentPlan = isSubscribed && activeDuration === plan.id;

          return (
            <article
              key={plan.id}
              className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                isPopular
                  ? 'bg-white border-2 border-[#6A2AA9]'
                  : isBestValue
                    ? 'bg-[#FAFAFC] border border-[#D4CEE0]'
                    : 'bg-white border border-[#E6E2EE]'
              }`}
            >
              <div className="space-y-5">
                {/* Title + Status / Badge */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-xl font-bold text-[#181424]">{plan.label}</h3>
                    {isCurrentPlan ? (
                      <span className="text-xs font-bold text-[#0F6E59]">Current Plan</span>
                    ) : plan.badgeText ? (
                      <span
                        className={`text-xs font-bold ${
                          isPopular ? 'text-[#6A2AA9]' : 'text-[#DE4883]'
                        }`}
                      >
                        {plan.badgeText}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm text-[#5C556E] leading-relaxed">{plan.tagline}</p>
                </div>

                {/* Price Block */}
                <div className="pt-4 border-t border-[#E6E2EE] space-y-1.5">
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="font-heading text-4xl font-bold text-[#181424]">
                      ₱{plan.price.toLocaleString()}
                    </span>
                    <span className="text-sm text-[#5C556E]">/ {plan.shortLabel}</span>
                  </div>
                  <p className="text-xs font-medium text-[#0F6E59] tabular-nums">
                    Only ₱{plan.monthlyEquivalent}/month{' '}
                    {plan.months > 1
                      ? `(Save ₱${49 * plan.months - plan.price} vs. monthly)`
                      : '— flexible 30-day pass'}
                  </p>
                </div>

                {/* Subscribe CTA */}
                <div>
                  {isCurrentPlan ? (
                    <div className="w-full py-2.5 px-4 text-sm font-semibold text-[#0F6E59] bg-[#E3FAF4] border border-[#B6EFE1] rounded-xl text-center">
                      Active Subscription
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openCheckout(plan)}
                      className={`w-full py-2.5 px-4 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
                        isPopular
                          ? 'bg-[#6A2AA9] hover:bg-[#541E8A] text-white'
                          : isBestValue
                            ? 'bg-[#181424] hover:bg-[#2B2440] text-white'
                            : 'bg-[#FAFAFC] hover:bg-[#F3ECFA] text-[#181424] border border-[#E6E2EE]'
                      }`}
                    >
                      Subscribe {plan.shortLabel} — ₱{plan.price}
                    </button>
                  )}
                </div>

                {/* Benefits List */}
                <div className="pt-4 border-t border-[#E6E2EE] space-y-3">
                  <p className="text-xs font-semibold text-[#181424]">
                    Benefits you get in {plan.shortLabel}:
                  </p>
                  <ul className="space-y-2.5">
                    {plan.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPopular
                              ? 'text-[#6A2AA9]'
                              : isBestValue
                                ? 'text-[#DE4883]'
                                : 'text-[#0F6E59]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="text-xs sm:text-sm leading-snug text-[#181424]">
                          {benefit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Free vs Subscribed Customer Comparison Matrix */}
      <section className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[#E6E2EE] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#181424]">
              Compare Customer Benefits (Free vs. Paid Subscriptions)
            </h3>
            <p className="text-xs text-[#5C556E]">
              See what changes when a retail buyer upgrades from Free to 1 Month, 6 Months, or 1
              Year.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#6A2AA9]">Low Student-Friendly Rates</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead className="bg-[#FAFAFC] border-b border-[#E6E2EE] text-[#5C556E]">
              <tr>
                <th className="py-3.5 px-5 font-semibold">Buyer Benefit</th>
                <th className="py-3.5 px-5 font-semibold">Free (₱0)</th>
                <th className="py-3.5 px-5 font-semibold">1 Month (₱49)</th>
                <th className="py-3.5 px-5 font-semibold text-[#6A2AA9]">6 Months (₱249)</th>
                <th className="py-3.5 px-5 font-semibold text-[#181424]">1 Year (₱449)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2EE] tabular-nums">
              {[
                ['Browsing Experience', 'Includes supplier ads', '100% Ad-Free', '100% Ad-Free', '100% Ad-Free'],
                ['Supplier Side-by-Side Compare', 'Up to 3 suppliers', 'Unlimited', 'Unlimited', 'Unlimited'],
                ['Quotation Request Priority', 'Standard queue', 'Priority Inbox Pin', 'Priority Inbox Pin', 'VIP Priority + Badge'],
                ['Direct Contact & Address Unlock', 'Basic inquiry chat', 'Instant unlock', 'Instant unlock', 'Instant unlock'],
                ['Sample / Swatch Discounts', '—', '—', 'Included', 'Included'],
                ['Early Seasonal / Clearance Access', '—', '—', '24h Early Access', '48h Early Access'],
                ['1-Click Wholesale Reorder & Receipts', 'Basic order list', 'Standard tracking', 'Receipts + Reorder', 'Receipts + Reorder'],
                ['Domestic Courier Fee (PH)', '₱120 / delivery', '₱120 / delivery', '₱120 / delivery', '₱0 Free Delivery'],
                ['Custom Garment Matchmaking', '—', '—', '—', 'Included'],
              ].map(([benefit, free, m1, m6, y1]) => (
                <tr key={benefit} className="hover:bg-[#FAFAFC]">
                  <td className="py-3 px-5 font-medium text-[#181424]">{benefit}</td>
                  <td className="py-3 px-5 text-[#5C556E]">{free}</td>
                  <td className="py-3 px-5 text-[#181424]">{m1}</td>
                  <td className="py-3 px-5 font-semibold text-[#6A2AA9]">{m6}</td>
                  <td className="py-3 px-5 font-semibold text-[#0F6E59]">{y1}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Highlights Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: Sparkles,
            title: 'Zero Distractions (Ad-Free)',
            desc: 'Remove sponsored supplier banners and browse local, national & global factories purely by price, MOQ, and rating.',
          },
          {
            icon: Truck,
            title: 'Pays for Itself in 4 Deliveries',
            desc: 'The 1-Year Pass costs ₱449 total and waives the ₱120 domestic courier fee on every wholesale order.',
          },
          {
            icon: ShieldCheck,
            title: 'Faster Supplier Replies',
            desc: 'Priority quotations and the Trusted Suki Buyer badge signal serious bulk intent to verified garment workshops and exporters.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-2"
            >
              <Icon className="w-5 h-5 text-[#6A2AA9]" />
              <h4 className="font-heading text-sm font-bold text-[#181424]">{item.title}</h4>
              <p className="text-xs text-[#5C556E] leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Customer Billing History */}
      {mode === 'buyer' && (
        <section className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#E6E2EE] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#6A2AA9]" />
              <h3 className="font-heading text-base font-bold text-[#181424]">
                Subscription Payment History
              </h3>
            </div>
            <span className="text-xs text-[#5C556E] tabular-nums">
              {sub.history.length} receipt{sub.history.length === 1 ? '' : 's'}
            </span>
          </div>
          {sub.history.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5C556E]">
              No subscription payments yet. Pick 1 Month (₱49), 6 Months (₱249), or 1 Year (₱449)
              above to activate ad-free sourcing.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#FAFAFC] border-b border-[#E6E2EE] text-[#5C556E]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Receipt Ref</th>
                    <th className="py-3 px-4 font-semibold">Plan</th>
                    <th className="py-3 px-4 font-semibold">Payment Method</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                    <th className="py-3 px-4 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2EE] tabular-nums">
                  {sub.history.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#FAFAFC]">
                      <td className="py-3 px-4 font-semibold text-[#181424]">{rec.id}</td>
                      <td className="py-3 px-4 text-[#181424]">{rec.planLabel}</td>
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
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setCheckoutPlan(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E6E2EE] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#6A2AA9]">
                  Customer Subscription Checkout
                </p>
                <h2 className="font-heading text-xl font-bold text-[#181424] mt-0.5">
                  {checkoutDone ? 'Suki Buyer Pass Activated' : `Subscribe to ${checkoutPlan.label}`}
                </h2>
                <p className="text-xs text-[#5C556E] mt-0.5">
                  Store Account:{' '}
                  <strong className="text-[#181424]">
                    {buyerAccount?.businessName || 'Customer Account'}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="p-1.5 rounded-lg text-[#5C556E] hover:bg-[#FAFAFC]"
                aria-label="Close checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {checkoutDone ? (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-[#E3FAF4] border border-[#B6EFE1] space-y-2">
                  <div className="flex items-center gap-2 text-[#0F6E59] font-heading font-bold text-base">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{checkoutDone.label} is Now Active</span>
                  </div>
                  <p className="text-xs text-[#0F6E59] leading-relaxed tabular-nums">
                    Ad-free browsing and all buyer benefits are now unlocked for{' '}
                    {buyerAccount?.businessName} (₱{checkoutDone.price.toLocaleString()} via{' '}
                    {paymentMethod}).
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutPlan(null);
                      navigateTo('buyer-subscription');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Open Buyer Subscription</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutPlan(null);
                      navigateTo('directory');
                    }}
                    className="py-2.5 px-4 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 rounded-lg hover:bg-[#F3ECFA]"
                  >
                    Browse Ad-Free Directory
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
                    {checkoutPlan.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#0F6E59] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-[#E6E2EE] flex items-center justify-between tabular-nums">
                  <div>
                    <p className="text-xs text-[#5C556E]">Total Due ({checkoutPlan.shortLabel})</p>
                    <p className="font-heading text-2xl font-bold text-[#181424]">
                      ₱{checkoutPlan.price.toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-xl transition-colors"
                  >
                    <span>Confirm & Subscribe</span>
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
