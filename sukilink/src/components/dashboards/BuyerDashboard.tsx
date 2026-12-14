import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  FileText,
  Heart,
  MapPin,
  MessageSquare,
  Search,
  Sparkles,
} from 'lucide-react';
import { CLOTHING_CATEGORIES } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { InquiryStatusLabel, ResilientImage, VerificationBadge } from '../common/BrandMark';
import { InquiryManager } from '../inquiries/InquiryManager';
import { OrderManager } from '../orders/OrderManager';
import { BuyerSubscriptionView } from '../subscriptions/BuyerSubscriptionView';
import { AppView } from '../../types/sukilink';

export const BuyerDashboard: React.FC = () => {
  const {
    currentView,
    currentUser,
    suppliers,
    inquiries,
    orders,
    notifications,
    announcements,
    favoriteSupplierIds,
    recentlyViewedIds,
    toggleFavorite,
    viewSupplierProfile,
    openDirectoryWithFilter,
    navigateTo,
    markNotificationRead,
    markAllNotificationsRead,
    updateCurrentUserProfile,
    resetDemoData,
  } = useSukiLink();

  const [quickQuery, setQuickQuery] = useState('');
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    businessName: currentUser?.businessName || '',
    location: currentUser?.location || '',
    phone: currentUser?.phone || '',
    businessType: currentUser?.businessType || '',
  });

  if (!currentUser) return null;

  const myInquiries = inquiries.filter((i) => i.buyerId === currentUser.id);
  const myOrders = orders.filter((o) => o.buyerId === currentUser.id);
  const pendingQuotations = myInquiries.filter(
    (i) => i.status === 'Quotation Sent' || (i.inquiryType === 'Quotation Request' && i.status === 'Pending')
  );
  const myNotifications = notifications.filter((n) => n.userId === currentUser.id);
  const savedSuppliers = suppliers.filter((s) => favoriteSupplierIds.includes(s.id));
  const recentlyViewed = recentlyViewedIds
    .map((id) => suppliers.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const featuredVerified = suppliers
    .filter((s) => s.isActive && s.verificationStatus === 'Verified')
    .slice(0, 3);
  const recommendedSuppliers = suppliers
    .filter((s) => s.isActive && !favoriteSupplierIds.includes(s.id))
    .slice(0, 3);
  const activeAnnouncements = announcements.filter(
    (a) => a.isActive && (a.audience === 'All Users' || a.audience === 'Business Owners')
  );

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openDirectoryWithFilter({ query: quickQuery, category: 'All' });
  };

  if (currentView === 'buyer-saved') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#5C556E] tabular-nums">
            {savedSuppliers.length} saved supplier{savedSuppliers.length === 1 ? '' : 's'} in your
            shortlist.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('directory')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
          >
            Discover More Suppliers
          </button>
        </div>

        {savedSuppliers.length === 0 ? (
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-10 text-center space-y-3">
            <Heart className="w-8 h-8 text-[#DE4883] mx-auto opacity-75" />
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              No saved suppliers yet
            </h2>
            <p className="text-sm text-[#5C556E]">
              Save verified garment makers and wholesalers as you browse the directory to organize
              your restock shortlist.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('directory')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#DE4883] rounded-lg"
            >
              Explore Directory
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedSuppliers.map((sup) => (
              <article
                key={sup.id}
                className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="h-36 bg-[#F3ECFA]">
                  <ResilientImage
                    src={sup.coverImage}
                    alt={sup.businessName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col space-y-3">
                  <VerificationBadge status={sup.verificationStatus} />
                  <h3 className="font-heading text-lg font-bold text-[#181424]">
                    {sup.businessName}
                  </h3>
                  <p className="text-xs text-[#5C556E]">
                    {sup.location} · {sup.supplierType} · MOQ {sup.minOrderQuantity} pcs
                  </p>
                  <p className="text-sm text-[#5C556E] line-clamp-2">{sup.shortDescription}</p>
                  <div className="pt-2 flex items-center gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => viewSupplierProfile(sup.id)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(sup.id)}
                      className="py-2 px-3 text-xs font-medium text-[#B91C1C] border border-[#E6E2EE] rounded-lg hover:bg-[#FEF2F2]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (currentView === 'buyer-inquiries') {
    return <InquiryManager mode="buyer" />;
  }

  if (currentView === 'buyer-quotations') {
    return <InquiryManager mode="buyer" quotationsOnly />;
  }

  if (currentView === 'buyer-orders') {
    return <OrderManager mode="buyer" />;
  }

  if (currentView === 'buyer-subscription') {
    return <BuyerSubscriptionView mode="buyer" />;
  }

  const buyerSub = currentUser.buyerSubscription;
  const isSubscribed = buyerSub?.tier === 'subscribed';

  if (currentView === 'buyer-notifications') {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl divide-y divide-[#E6E2EE]">
        <div className="p-5 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#181424]">Notifications</h2>
            <p className="text-xs text-[#5C556E]">
              Updates on supplier replies, formal quotations, and directory notices.
            </p>
          </div>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A2AA9] hover:underline"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>
        </div>

        {myNotifications.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5C556E]">No notifications yet.</div>
        ) : (
          myNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start justify-between gap-4 ${
                n.isRead ? 'bg-white' : 'bg-[#F3ECFA]/35'
              }`}
            >
              <div className="space-y-1">
                <p className="font-heading text-sm font-bold text-[#181424]">{n.title}</p>
                <p className="text-sm text-[#5C556E]">{n.message}</p>
                <p className="text-xs text-[#7B748F]">{n.createdAt}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.linkView && (
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigateTo(n.linkView as AppView);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 rounded-lg"
                  >
                    Open
                  </button>
                )}
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs text-[#5C556E] hover:text-[#181424]"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  if (currentView === 'buyer-profile') {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 max-w-2xl space-y-5">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#181424]">Business Profile</h2>
          <p className="text-xs text-[#5C556E]">
            Keep your retail business details accurate so clothing suppliers can prepare tailored
            quotations.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCurrentUserProfile(profileForm);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Business / Store Name
              </label>
              <input
                type="text"
                value={profileForm.businessName}
                onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                City / Location
              </label>
              <input
                type="text"
                value={profileForm.location}
                onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#181424] mb-1">
              Business Classification
            </label>
            <input
              type="text"
              value={profileForm.businessType}
              onChange={(e) => setProfileForm({ ...profileForm, businessType: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-[#E6E2EE] rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] rounded-lg"
          >
            Save Business Profile
          </button>
        </form>
      </div>
    );
  }

  if (currentView === 'buyer-settings') {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 max-w-2xl space-y-5">
        <h2 className="font-heading text-lg font-bold text-[#181424]">Account Settings</h2>
        <div className="text-sm text-[#5C556E] space-y-2 border-b border-[#E6E2EE] pb-4">
          <p>
            <strong className="text-[#181424]">Registered Email:</strong> {currentUser.email}
          </p>
          <p>
            <strong className="text-[#181424]">Account Role:</strong> Business Owner / Buyer
          </p>
          <p>
            <strong className="text-[#181424]">Environment:</strong> Interactive Demonstration Mode
            (browser-local persistence)
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigateTo('buyer-profile')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
          >
            Edit Business Profile
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 py-2 text-xs font-semibold text-[#B91C1C] border border-[#FECACA] rounded-lg hover:bg-[#FEF2F2]"
          >
            Reset All Demo Data
          </button>
        </div>
      </div>
    );
  }

  // Default: buyer-dashboard
  return (
    <div className="space-y-8">
      {/* Welcome & Search */}
      <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#6A2AA9]">
                Source Smart. Sell more. · {currentUser.location}
              </span>
              <span className="text-[#5C556E]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => navigateTo('buyer-subscription')}
                className="font-semibold text-[#0F6E59] hover:underline"
              >
                {isSubscribed
                  ? `${buyerSub?.planLabel} (Ad-Free Active)`
                  : 'Free Plan · Upgrade for Ad-Free & Perks'}
              </button>
            </div>
            <h2 className="font-heading text-2xl font-bold text-[#181424] mt-0.5">
              Welcome back, {currentUser.name}
            </h2>
            <p className="text-sm text-[#5C556E] mt-1">
              Manage wholesale inquiries for {currentUser.businessName} or discover verified
              clothing partners.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('buyer-subscription')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#181424] bg-[#FAFAFC] border border-[#E6E2EE] hover:border-[#6A2AA9] hover:text-[#6A2AA9] rounded-lg whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#6A2AA9]" />
              <span>{isSubscribed ? 'My Suki Pass' : 'Go Ad-Free (₱49/mo)'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('directory')}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg whitespace-nowrap"
            >
              Find Suppliers
            </button>
            <button
              type="button"
              onClick={() => navigateTo('catalog')}
              className="px-4 py-2.5 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 hover:bg-[#F3ECFA] rounded-lg whitespace-nowrap"
            >
              Product Catalog
            </button>
          </div>
        </div>

        <form onSubmit={handleQuickSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-[#5C556E] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search suppliers by name, city, country (Iligan, Taytay, Bangkok), hoodies..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg whitespace-nowrap"
          >
            Search Suppliers
          </button>
        </form>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 pt-3 border-t border-[#E6E2EE] tabular-nums">
          <div>
            <p className="text-xs text-[#5C556E]">Saved Suppliers</p>
            <p className="font-heading text-xl font-bold text-[#181424] mt-0.5">
              {savedSuppliers.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C556E]">My Inquiries</p>
            <p className="font-heading text-xl font-bold text-[#6A2AA9] mt-0.5">
              {myInquiries.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C556E]">Pending Quotations</p>
            <p className="font-heading text-xl font-bold text-[#DE4883] mt-0.5">
              {pendingQuotations.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5C556E]">Wholesale Orders</p>
            <button
              type="button"
              onClick={() => navigateTo('buyer-orders')}
              className="font-heading text-xl font-bold text-[#6A2AA9] hover:underline mt-0.5"
            >
              {myOrders.length}
            </button>
          </div>
          <div>
            <p className="text-xs text-[#5C556E]">Unread Notifications</p>
            <p className="font-heading text-xl font-bold text-[#0F6E59] mt-0.5">
              {myNotifications.filter((n) => !n.isRead).length}
            </p>
          </div>
        </div>
      </section>

      {/* Platform Announcements */}
      {activeAnnouncements.length > 0 && (
        <section className="bg-[#F3ECFA]/55 border border-[#E0D1F4] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#6A2AA9]">
              Platform Notice · {activeAnnouncements[0].publishedAt}
            </p>
            <p className="text-sm font-semibold text-[#181424]">{activeAnnouncements[0].title}</p>
            <p className="text-xs text-[#5C556E]">{activeAnnouncements[0].content}</p>
          </div>
        </section>
      )}

      {/* 3-Step Buyer Quick Guide */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            step: '1',
            title: 'Discover & Compare',
            desc: 'Filter local, nationwide, and global suppliers by city, country, category, or Verified badge.',
            cta: 'Open Directory',
            onClick: () => navigateTo('directory'),
            accent: 'text-[#6A2AA9] bg-[#F3ECFA]',
          },
          {
            step: '2',
            title: 'Browse Wholesale ₱ Prices',
            desc: 'Check indicative product rates, sizes, colors, and minimum order quantities.',
            cta: 'Open Product Catalog',
            onClick: () => navigateTo('catalog'),
            accent: 'text-[#DE4883] bg-[#FDF0F5]',
          },
          {
            step: '3',
            title: 'Track Inquiries & Quotes',
            desc: 'Reply to suppliers and accept or decline formal ₱ wholesale quotations.',
            cta: 'Open My Inquiries',
            onClick: () => navigateTo('buyer-inquiries'),
            accent: 'text-[#0F6E59] bg-[#E3FAF4]',
          },
        ].map((item) => (
          <button
            key={item.step}
            type="button"
            onClick={item.onClick}
            className="text-left bg-white border border-[#E6E2EE] hover:border-[#6A2AA9] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors group"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${item.accent}`}
                >
                  {item.step}
                </span>
                <h3 className="font-heading text-sm font-bold text-[#181424] group-hover:text-[#6A2AA9]">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs text-[#5C556E] leading-relaxed">{item.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A2AA9]">
              <span>{item.cta}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>
        ))}
      </section>

      {/* Recent Inquiries & Pending Quotations + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#181424] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#6A2AA9]" />
              <span>Recent Inquiries & Quotation Requests</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('buyer-inquiries')}
              className="text-xs font-semibold text-[#6A2AA9] hover:underline"
            >
              Manage All
            </button>
          </div>

          {myInquiries.length === 0 ? (
            <p className="text-sm text-[#5C556E]">No inquiries sent yet.</p>
          ) : (
            <div className="divide-y divide-[#E6E2EE]">
              {myInquiries.slice(0, 4).map((inq) => {
                const sup = suppliers.find((s) => s.id === inq.supplierId);
                return (
                  <div
                    key={inq.id}
                    className="py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#181424] truncate">{inq.subject}</p>
                      <p className="text-xs text-[#5C556E] truncate tabular-nums">
                        {sup?.businessName} · {inq.requestedQuantity} pcs · Updated {inq.updatedAt}
                      </p>
                    </div>
                    <InquiryStatusLabel status={inq.status} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#181424] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#DE4883]" />
              <span>Recent Notifications</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('buyer-notifications')}
              className="text-xs font-semibold text-[#6A2AA9] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {myNotifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="p-3 rounded-lg bg-[#FAFAFC] border border-[#E6E2EE] space-y-1"
              >
                <p className="text-xs font-bold text-[#181424]">{n.title}</p>
                <p className="text-xs text-[#5C556E] line-clamp-2">{n.message}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#E6E2EE]">
            <button
              type="button"
              onClick={() => navigateTo('buyer-quotations')}
              className="w-full py-2 px-3 text-xs font-semibold text-[#6A2AA9] bg-[#F3ECFA] rounded-lg flex items-center justify-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Review Quotation History ({pendingQuotations.length} active)</span>
            </button>
          </div>
        </section>
      </div>

      {/* Featured Verified + Recommended + Recently Viewed */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-bold text-[#181424]">
            Featured Verified Suppliers
          </h3>
          <button
            type="button"
            onClick={() => navigateTo('directory')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A2AA9] hover:underline"
          >
            <span>Browse All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredVerified.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => viewSupplierProfile(s.id)}
              className="text-left bg-white border border-[#E6E2EE] rounded-xl p-4 hover:border-[#6A2AA9] transition-colors space-y-2"
            >
              <VerificationBadge status={s.verificationStatus} />
              <p className="font-heading text-base font-bold text-[#181424]">{s.businessName}</p>
              <p className="text-xs text-[#5C556E] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {s.location}
              </p>
              <p className="text-xs text-[#6A2AA9] font-medium">
                {s.categories.join(' · ')} · MOQ {s.minOrderQuantity}
              </p>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-3">
          <h3 className="font-heading text-base font-bold text-[#181424]">
            Recommended for Your Store
          </h3>
          <div className="divide-y divide-[#E6E2EE]">
            {recommendedSuppliers.map((s) => (
              <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#181424] truncate">{s.businessName}</p>
                  <p className="text-xs text-[#5C556E] truncate">
                    {s.location} · {s.categories.join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => viewSupplierProfile(s.id)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 rounded-lg shrink-0"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-3">
          <h3 className="font-heading text-base font-bold text-[#181424]">
            Recently Viewed & Popular Categories
          </h3>
          <div className="space-y-2">
            {recentlyViewed.slice(0, 3).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => viewSupplierProfile(s.id)}
                className="w-full text-left p-2.5 rounded-lg bg-[#FAFAFC] hover:bg-[#F3ECFA]/50 flex items-center justify-between text-xs"
              >
                <span className="font-semibold text-[#181424]">{s.businessName}</span>
                <span className="text-[#5C556E]">{s.location}</span>
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-[#E6E2EE]">
            <p className="text-xs font-semibold text-[#5C556E] mb-2">Quick Category Jump</p>
            <div className="flex flex-wrap gap-1.5">
              {CLOTHING_CATEGORIES.slice(0, 6).map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => openDirectoryWithFilter({ category: c.name })}
                  className="px-2.5 py-1 text-xs font-medium bg-[#FAFAFC] border border-[#E6E2EE] rounded-md hover:border-[#6A2AA9] hover:text-[#6A2AA9]"
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
