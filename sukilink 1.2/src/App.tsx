import React from 'react';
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
import { SukiLinkProvider, useSukiLink } from './context/SukiLinkContext';
import { AppView } from './types/sukilink';

const VIEW_META: Record<AppView, { title: string; subtitle?: string }> = {
  landing: { title: 'SukiLink' },
  directory: {
    title: 'Find Suppliers',
    subtitle: 'Search and filter Iligan City clothing suppliers.',
  },
  catalog: {
    title: 'Product Catalog',
    subtitle: 'Wholesale apparel items with indicative ₱ pricing.',
  },
  categories: { title: 'Categories' },
  about: { title: 'About SukiLink' },
  'supplier-profile': { title: 'Supplier Profile' },
  'buyer-dashboard': {
    title: 'Business Owner Dashboard',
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
  const { currentView, currentUser, toast, dismissToast, navigateTo } = useSukiLink();

  const isBuyerRoute = currentView.startsWith('buyer-');
  const isSupplierRoute = currentView.startsWith('supplier-');
  const isAdminRoute = currentView.startsWith('admin-');

  const isBuyerBrowsingDirectory =
    currentUser.role === 'buyer' &&
    (currentView === 'directory' ||
      currentView === 'catalog' ||
      currentView === 'supplier-profile');

  // Render inside role DashboardLayout
  if (isBuyerRoute || isSupplierRoute || isAdminRoute || isBuyerBrowsingDirectory) {
    const meta = VIEW_META[currentView];
    let content: React.ReactNode = null;

    if (currentView === 'directory') content = <SupplierDirectory />;
    else if (currentView === 'catalog') content = <ProductCatalogPage />;
    else if (currentView === 'supplier-profile') content = <SupplierProfilePage />;
    else if (isBuyerRoute && currentUser.role === 'buyer') content = <BuyerDashboard />;
    else if (isSupplierRoute && currentUser.role === 'supplier') content = <SupplierDashboard />;
    else if (isAdminRoute && currentUser.role === 'admin') content = <AdminDashboard />;
    else {
      content = (
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-8 text-center space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#181424]">
            Switch to matching role dashboard
          </h2>
          <p className="text-sm text-[#5C556E]">
            You are currently viewing the {currentUser.role} workspace.
          </p>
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
            Go to Active Workspace
          </button>
        </div>
      );
    }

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
