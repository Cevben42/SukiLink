import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CheckSquare,
  ClipboardList,
  FileText,
  Flag,
  Heart,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Search,
  Settings,
  ShieldCheck,
  Store,
  User,
  Users,
  X,
} from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { AppView } from '../../types/sukilink';
import { BrandLogo } from '../common/BrandMark';

interface NavEntry {
  label: string;
  view: AppView;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export const DashboardLayout: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const { currentUser, currentView, navigateTo, switchRole, notifications, resetDemoData } =
    useSukiLink();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!currentUser) return null;

  const unreadCount = notifications.filter((n) => n.userId === currentUser.id && !n.isRead).length;

  const buyerLinks: NavEntry[] = [
    { label: 'Dashboard', view: 'buyer-dashboard', icon: LayoutDashboard },
    { label: 'Find Suppliers', view: 'directory', icon: Search },
    { label: 'Product Catalog', view: 'catalog', icon: Package },
    { label: 'Saved Suppliers', view: 'buyer-saved', icon: Heart },
    { label: 'My Inquiries', view: 'buyer-inquiries', icon: MessageSquare },
    { label: 'Quotations', view: 'buyer-quotations', icon: FileText },
    { label: 'Notifications', view: 'buyer-notifications', icon: Bell, badge: unreadCount },
    { label: 'My Profile', view: 'buyer-profile', icon: User },
    { label: 'Settings', view: 'buyer-settings', icon: Settings },
  ];

  const supplierLinks: NavEntry[] = [
    { label: 'Dashboard', view: 'supplier-dashboard', icon: LayoutDashboard },
    { label: 'Business Profile', view: 'supplier-edit-profile', icon: Building2 },
    { label: 'My Products', view: 'supplier-products', icon: Package },
    { label: 'Manage Inquiries', view: 'supplier-inquiries', icon: MessageSquare },
    { label: 'Quotations', view: 'supplier-quotations', icon: FileText },
    { label: 'Analytics', view: 'supplier-analytics', icon: BarChart3 },
    { label: 'Notifications', view: 'supplier-notifications', icon: Bell, badge: unreadCount },
    { label: 'Settings', view: 'supplier-settings', icon: Settings },
  ];

  const adminLinks: NavEntry[] = [
    { label: 'Dashboard', view: 'admin-dashboard', icon: LayoutDashboard },
    { label: 'Users', view: 'admin-users', icon: Users },
    { label: 'Suppliers', view: 'admin-suppliers', icon: Store },
    { label: 'Verification Requests', view: 'admin-verifications', icon: ShieldCheck },
    { label: 'Product Listings', view: 'admin-products', icon: ClipboardList },
    { label: 'Reports', view: 'admin-reports', icon: Flag },
    { label: 'System Settings', view: 'admin-settings', icon: Settings },
  ];

  const links =
    currentUser.role === 'buyer'
      ? buyerLinks
      : currentUser.role === 'supplier'
        ? supplierLinks
        : adminLinks;

  const roleLabel =
    currentUser.role === 'buyer'
      ? 'Business Owner'
      : currentUser.role === 'supplier'
        ? 'Clothing Supplier'
        : 'System Administrator';

  const handleLinkClick = (view: AppView) => {
    setSidebarOpen(false);
    navigateTo(view);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E6E2EE]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E6E2EE]">
        <BrandLogo onClick={() => handleLinkClick('landing')} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#5C556E] hover:bg-[#FAFAFC]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-[#E6E2EE]">
        <p className="text-xs font-medium text-[#5C556E]">{roleLabel}</p>
        <p className="font-heading text-sm font-bold text-[#181424] truncate mt-0.5">
          {currentUser.businessName}
        </p>
        <p className="text-xs text-[#5C556E] truncate">{currentUser.name}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace navigation">
        {links.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => handleLinkClick(item.view)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#6A2AA9] text-white font-semibold'
                  : 'text-[#181424] hover:bg-[#F3ECFA] hover:text-[#6A2AA9]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#5C556E]'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded ${
                    active ? 'bg-[#DE4883] text-white' : 'bg-[#F3ECFA] text-[#6A2AA9]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E6E2EE] space-y-2">
        <div className="px-2 pt-1">
          <p className="text-[11px] font-semibold text-[#5C556E] mb-1.5">Switch Role View</p>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { role: 'buyer', label: 'Buyer' },
                { role: 'supplier', label: 'Supplier' },
                { role: 'admin', label: 'Admin' },
              ] as const
            ).map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  switchRole(item.role);
                }}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors ${
                  currentUser.role === item.role
                    ? 'bg-[#6A2AA9] text-white'
                    : 'bg-[#FAFAFC] text-[#5C556E] border border-[#E6E2EE] hover:text-[#181424]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleLinkClick('landing')}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#5C556E] hover:bg-[#FAFAFC] hover:text-[#181424]"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Public Homepage</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAFC]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/40 flex"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="w-72 h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E6E2EE] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#181424] hover:bg-[#F3ECFA]"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#5C556E]">
                <span>SukiLink</span>
                <span aria-hidden="true">/</span>
                <span>{roleLabel}</span>
              </div>
              <h1 className="font-heading text-lg font-bold text-[#181424] truncate">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-block text-xs text-[#5C556E] whitespace-nowrap">
              Demo Mode · Sample Data
            </span>
            <button
              type="button"
              onClick={resetDemoData}
              className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-[#5C556E] border border-[#E6E2EE] rounded-lg hover:bg-[#FAFAFC] whitespace-nowrap shrink-0"
            >
              Reset Demo
            </button>
            {currentUser.role !== 'admin' && (
              <button
                type="button"
                onClick={() => navigateTo('directory')}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Browse Directory
              </button>
            )}
          </div>
        </header>

        {subtitle && (
          <div className="bg-white/70 border-b border-[#E6E2EE] px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-[#5C556E]">
            {subtitle}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
