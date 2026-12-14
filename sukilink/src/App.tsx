import React from 'react';
import { PortalAuthPage } from './components/auth/PortalAuthPage';
import { ToastBanner } from './components/common/BrandMark';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { BuyerDashboard } from './components/dashboards/BuyerDashboard';
import { SupplierDashboard } from './components/dashboards/SupplierDashboard';
import { ProductCatalogPage } from './components/directory/ProductCatalogPage';
import { SupplierDirectory } from './components/directory/SupplierDirectory';
import { SupplierProfilePage } from './components/directory/SupplierProfilePage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { PublicFooter, PublicNavbar } from './components/layout/PublicNavbar';
import { AboutPage, CategoriesPage, LandingPage } from './components/public/LandingPage';
import { BuyerSubscriptionView } from './components/subscriptions/BuyerSubscriptionView';
import { SupplierPromotionsView } from './components/subscriptions/SupplierPromotionsView';
import { SukiLinkProvider, useSukiLink } from './context/SukiLinkContext';
import { AppView } from './types/sukilink';

const VIEW_META: Record<AppView, { title: string; subtitle?: string }> = {
  landing: { title: 'SukiLink' },
  directory: {
    title: 'Find Suppliers',
    subtitle: 'Search and filter local, nationwide, and global clothing suppliers.',
  },
  catalog: {
    title: 'Product Catalog',
    subtitle: 'Wholesale apparel items with indicative ₱ pricing.',
  },
  categories: { title: 'Categories' },
  'customer-plans': { title: 'Customer Subscriptions' },
  'supplier-promos': { title: 'Supplier Promotions' },
  'auth-buyer': { title: 'Customer Portal Log In & Register' },
  'auth-supplier': { title: 'Supplier Portal Log In & Register' },
  'auth-admin': { title: 'Administrator Console Log In' },
  about: { title: 'About SukiLink' },
  'supplier-profile': { title: 'Supplier Profile' },
  'buyer-dashboard': {
    title: 'Customer Dashboard',
    subtitle: 'Discover verified suppliers, track inquiries, and manage your saved shortlist.',
  },
  'buyer-saved': {
    title: 'Saved Suppliers',
    subtitle: 'Your shortlisted clothing suppliers for quick quotation and restock access.',
  },
  'buyer-inquiries': {
    title: 'My Inquiries',
    subtitle: 'Track supplier messages, availability checks, and quotation requests.',
  },
  'buyer-quotations': {
    title: 'Quotations',
    subtitle: 'Review formal wholesale price quotes and accept or decline offers.',
  },
  'buyer-orders': {
    title: 'My Wholesale Orders',
    subtitle: 'Place orders from suppliers or accepted quotes and track pickup, domestic, or global delivery.',
  },
  'buyer-subscription': {
    title: 'Subscription & Perks',
    subtitle: 'Manage your 1-Month, 6-Month, or 1-Year Ad-Free Suki Buyer Pass.',
  },
  'buyer-notifications': { title: 'Notifications' },
  'buyer-profile': { title: 'My Business Profile' },
  'buyer-settings': { title: 'Account Settings' },
  'supplier-dashboard': {
    title: 'Supplier Dashboard',
    subtitle: 'Monitor profile views, product engagement, verification status, and buyer inquiries.',
  },
  'supplier-edit-profile': {
    title: 'Business Profile & Verification',
    subtitle: 'Update directory information and submit business permits for verification.',
  },
  'supplier-products': {
    title: 'My Products',
    subtitle: 'Manage wholesale clothing listings, indicative ₱ prices, MOQs, and availability.',
  },
  'supplier-inquiries': {
    title: 'Manage Inquiries',
    subtitle: 'Respond to business owners and update inquiry statuses.',
  },
  'supplier-quotations': {
    title: 'Quotations',
    subtitle: 'Prepare and track formal wholesale quotations sent to retailers.',
  },
  'supplier-orders': {
    title: 'Wholesale Orders',
    subtitle: 'Confirm buyer orders and update production, pickup, and domestic or international shipping.',
  },
  'supplier-promotions': {
    title: 'Promotions & Badge',
    subtitle: 'Promote your shop with Featured Placement (1 Week / 1 Month) or the Verified Supplier Badge.',
  },
  'supplier-analytics': {
    title: 'Visibility & Engagement Analytics',
    subtitle: 'Track buyer views across your business profile and garment catalog.',
  },
  'supplier-notifications': { title: 'Notifications' },
  'supplier-settings': { title: 'Supplier Settings' },
  'admin-dashboard': {
    title: 'Administrator Overview',
    subtitle: 'Platform-wide statistics, verification queue, and category engagement.',
  },
  'admin-users': { title: 'User Management' },
  'admin-suppliers': { title: 'Supplier Listings Management' },
  'admin-verifications': {
    title: 'Verification Requests',
    subtitle: 'Approve or reject supplier verification applications.',
  },
  'admin-products': { title: 'Product Listings Monitor' },
  'admin-reports': { title: 'Reports & Announcements' },
  'admin-settings': { title: 'System Settings' },
};

const AppShell: React.FC = () => {
  const { currentView, currentUser, logout, toast, dismissToast, navigateTo } = useSukiLink();

  const isBuyerRoute = currentView.startsWith('buyer-');
  const isSupplierRoute = currentView.startsWith('supplier-');
  const isAdminRoute = currentView.startsWith('admin-');

  const isBuyerBrowsingDirectory =
    currentUser?.role === 'buyer' &&
    (currentView === 'directory' ||
      currentView === 'catalog' ||
      currentView === 'supplier-profile');

  // If user tries to access a role portal while signed out or signed in as another role
  if (isBuyerRoute || isSupplierRoute || isAdminRoute || isBuyerBrowsingDirectory) {
    const requiredRole = isSupplierRoute ? 'supplier' : isAdminRoute ? 'admin' : 'buyer';

    if (!currentUser || currentUser.role !== requiredRole) {
      const targetAuthView: AppView =
        requiredRole === 'buyer'
          ? 'auth-buyer'
          : requiredRole === 'supplier'
            ? 'auth-supplier'
            : 'auth-admin';
      const targetLabel =
        requiredRole === 'buyer'
          ? 'Customer Portal'
          : requiredRole === 'supplier'
            ? 'Supplier Portal'
            : 'Administrator Console';

      return (
        <div className="min-h-screen flex flex-col bg-[#FAFAFC]">
          <PublicNavbar />
          <main className="flex-1 flex items-center justify-center p-4">
            <div className="bg-white border border-[#E6E2EE] rounded-2xl max-w-md w-full p-8 text-center space-y-4">
              <h2 className="font-heading text-xl font-bold text-[#181424]">
                {currentUser
                  ? `${targetLabel} Separated`
                  : `Sign In Required for ${targetLabel}`}
              </h2>
              <p className="text-sm text-[#5C556E] leading-relaxed">
                {currentUser
                  ? `You are currently signed in to the ${
                      currentUser.role === 'buyer'
                        ? 'Customer Portal'
                        : currentUser.role === 'supplier'
                          ? 'Supplier Portal'
                          : 'Administrator Console'
                    }. Log out first to enter the ${targetLabel}.`
                  : `Customer and Supplier portals are strictly separated. Sign in or register to continue into the ${targetLabel}.`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                {currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          currentUser.role === 'buyer'
                            ? 'buyer-dashboard'
                            : currentUser.role === 'supplier'
                              ? 'supplier-dashboard'
                              : 'admin-dashboard'
                        )
                      }
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
                    >
                      Return to My Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        navigateTo(targetAuthView);
                      }}
                      className="px-4 py-2 text-xs font-semibold text-[#DE4883] border border-[#DE4883]/30 rounded-lg"
                    >
                      Log Out & Switch
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigateTo(targetAuthView)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-xl"
                  >
                    Go to {targetLabel} Log In
                  </button>
                )}
              </div>
            </div>
          </main>
          <PublicFooter />
          <ToastBanner toast={toast} onDismiss={dismissToast} />
        </div>
      );
    }

    const meta = VIEW_META[currentView];
    let content: React.ReactNode = null;

    if (currentView === 'directory') content = <SupplierDirectory />;
    else if (currentView === 'catalog') content = <ProductCatalogPage />;
    else if (currentView === 'supplier-profile') content = <SupplierProfilePage />;
    else if (isBuyerRoute) content = <BuyerDashboard />;
    else if (isSupplierRoute) content = <SupplierDashboard />;
    else if (isAdminRoute) content = <AdminDashboard />;

    return (
      <>
        <DashboardLayout title={meta.title} subtitle={meta.subtitle}>
          {content}
        </DashboardLayout>
        <ToastBanner toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  // Public Shell
  let publicContent: React.ReactNode = <LandingPage />;
  if (currentView === 'directory') publicContent = <SupplierDirectory />;
  else if (currentView === 'catalog') publicContent = <ProductCatalogPage />;
  else if (currentView === 'categories') publicContent = <CategoriesPage />;
  else if (currentView === 'customer-plans') publicContent = <BuyerSubscriptionView mode="public" />;
  else if (currentView === 'supplier-promos') publicContent = <SupplierPromotionsView mode="public" />;
  else if (currentView === 'auth-buyer') publicContent = <PortalAuthPage portal="buyer" />;
  else if (currentView === 'auth-supplier') publicContent = <PortalAuthPage portal="supplier" />;
  else if (currentView === 'auth-admin') publicContent = <PortalAuthPage portal="admin" />;
  else if (currentView === 'about') publicContent = <AboutPage />;
  else if (currentView === 'supplier-profile') publicContent = <SupplierProfilePage />;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFC]">
      <PublicNavbar />
      <main className="flex-1">{publicContent}</main>
      <PublicFooter />
      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
};

export default function App() {
  return (
    <SukiLinkProvider>
      <AppShell />
    </SukiLinkProvider>
  );
}
