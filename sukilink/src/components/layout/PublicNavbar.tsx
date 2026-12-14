import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { AppView } from '../../types/sukilink';
import { BrandLogo } from '../common/BrandMark';

export const PublicNavbar: React.FC = () => {
  const { currentView, navigateTo, currentUser, logout } = useSukiLink();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; view: AppView }[] = [
    { label: 'Home', view: 'landing' },
    { label: 'Find Suppliers', view: 'directory' },
    { label: 'Product Catalog', view: 'catalog' },
    { label: 'Customer Plans', view: 'customer-plans' },
    { label: 'Supplier Promos', view: 'supplier-promos' },
  ];

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    navigateTo(view);
  };

  const activeDashboardView: AppView =
    currentUser?.role === 'buyer'
      ? 'buyer-dashboard'
      : currentUser?.role === 'supplier'
        ? 'supplier-dashboard'
        : 'admin-dashboard';

  const activePortalLabel =
    currentUser?.role === 'buyer'
      ? 'Customer Portal'
      : currentUser?.role === 'supplier'
        ? 'Supplier Portal'
        : 'Admin Console';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E6E2EE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <BrandLogo onClick={() => handleNav('landing')} />

        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-[#6A2AA9] border-[#6A2AA9] font-semibold'
                    : 'text-[#5C556E] border-transparent hover:text-[#181424] hover:border-[#D4CEE0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {currentUser ? (
            <>
              <button
                type="button"
                onClick={() => handleNav(activeDashboardView)}
                className={`px-4 py-2 text-xs font-semibold text-white rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  currentUser.role === 'supplier'
                    ? 'bg-[#DE4883] hover:bg-[#C4356E]'
                    : currentUser.role === 'admin'
                      ? 'bg-[#0F6E59] hover:bg-[#0B5545]'
                      : 'bg-[#6A2AA9] hover:bg-[#541E8A]'
                }`}
              >
                {activePortalLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="px-3 py-2 text-xs font-semibold text-[#5C556E] border border-[#E6E2EE] hover:text-[#181424] hover:bg-[#FAFAFC] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('auth-buyer')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  currentView === 'auth-buyer'
                    ? 'border-[#6A2AA9] bg-[#F3ECFA] text-[#6A2AA9]'
                    : 'border-[#E6E2EE] text-[#6A2AA9] hover:bg-[#F3ECFA]'
                }`}
              >
                Customer Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('auth-supplier')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Supplier Portal
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-lg text-[#181424] hover:bg-[#F3ECFA]"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E6E2EE] bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => handleNav(item.view)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentView === item.view
                  ? 'bg-[#F3ECFA] text-[#6A2AA9] font-semibold'
                  : 'text-[#181424] hover:bg-[#FAFAFC]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 border-t border-[#E6E2EE] space-y-2">
            {currentUser ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNav(activeDashboardView)}
                  className="py-2.5 px-3 text-xs font-semibold rounded-lg bg-[#6A2AA9] text-white"
                >
                  {activePortalLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="py-2.5 px-3 text-xs font-semibold rounded-lg bg-[#FAFAFC] text-[#181424] border border-[#E6E2EE]"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleNav('auth-buyer')}
                  className="py-2.5 px-3 text-xs font-semibold rounded-lg bg-[#F3ECFA] text-[#6A2AA9]"
                >
                  Customer Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('auth-supplier')}
                  className="py-2.5 px-3 text-xs font-semibold rounded-lg bg-[#DE4883] text-white"
                >
                  Supplier Portal
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export const PublicFooter: React.FC = () => {
  const { navigateTo, resetDemoData } = useSukiLink();
  const [legalModal, setLegalModal] = useState<'contact' | 'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-[#181424] text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo onClick={() => navigateTo('landing')} inverted />
            <p className="text-sm text-white/75 max-w-md leading-relaxed">
              Source Smart. Sell more. SukiLink connects clothing retailers, online sellers, and
              aspiring fashion entrepreneurs with verified garment suppliers, manufacturers, and
              exporters locally, nationwide, and globally.
            </p>
            <p className="text-xs text-[#64DABC] font-medium">
              Interactive Demonstration Prototype — All businesses, prices, and inquiries shown are
              sample local, Philippine, and international wholesale data.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold text-white mb-3">Platform</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('directory')}
                  className="hover:text-white transition-colors"
                >
                  Find Suppliers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('catalog')}
                  className="hover:text-white transition-colors"
                >
                  Product Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('categories')}
                  className="hover:text-white transition-colors"
                >
                  Clothing Categories
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('customer-plans')}
                  className="hover:text-white transition-colors"
                >
                  Customer Subscriptions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('supplier-promos')}
                  className="hover:text-white transition-colors"
                >
                  Supplier Promotions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('about')}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold text-white mb-3">Portals & Legal</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('auth-buyer')}
                  className="hover:text-white transition-colors"
                >
                  Customer Portal Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('auth-supplier')}
                  className="hover:text-white transition-colors"
                >
                  Supplier Portal Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('auth-admin')}
                  className="hover:text-[#64DABC] transition-colors"
                >
                  Admin Console Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModal('contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModal('privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModal('terms')}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="text-white/60 hover:text-[#64DABC] transition-colors text-xs pt-1"
                >
                  Reset Demonstration Data
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <span>©️ 2026 SukiLink Company. All rights reserved.</span>
          <span>Source Smart. Sell more.</span>
        </div>
      </div>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-white text-[#181424] rounded-xl max-w-lg w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">
                {legalModal === 'contact'
                  ? 'Contact SukiLink'
                  : legalModal === 'privacy'
                    ? 'Privacy Policy'
                    : 'Terms of Service'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg hover:bg-[#FAFAFC]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {legalModal === 'contact' && (
              <div className="text-sm text-[#5C556E] space-y-2 leading-relaxed">
                <p>
                  SukiLink Directory Operations — Iligan City & Global Supplier Desk.
                </p>
                <p>Email: support@sukilink.ph (Sample Demonstration Contact)</p>
                <p>Hours: Monday to Saturday, 8:00 AM – 6:00 PM PHT</p>
              </div>
            )}
            {legalModal === 'privacy' && (
              <p className="text-sm text-[#5C556E] leading-relaxed">
                SukiLink collects business profile details, verification documents (business
                registration and trade/Mayor’s permits), and inquiry records solely to facilitate
                trusted B2B supplier discovery. In this interactive prototype, all session data
                stays locally in your browser.
              </p>
            )}
            {legalModal === 'terms' && (
              <p className="text-sm text-[#5C556E] leading-relaxed">
                SukiLink serves as a clothing supplier discovery, verification, and quotation
                directory. Indicative wholesale prices are provided by suppliers for inquiry
                guidance; final commercial terms are agreed directly between buyers and suppliers.
              </p>
            )}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#6A2AA9] rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
