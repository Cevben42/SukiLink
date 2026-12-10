import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_INQUIRIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRODUCTS,
  INITIAL_REPORTS,
  INITIAL_SUPPLIERS,
  INITIAL_USERS,
  IMAGES,
} from '../data/seedData';
import {
  AnnouncementItem,
  AppView,
  ClothingCategory,
  InquiryRecord,
  InquiryStatus,
  NotificationItem,
  ProductItem,
  QuotationOffer,
  ReportRecord,
  SupplierProfile,
  SupplierType,
  UserAccount,
  UserRole,
  VerificationSubmission,
} from '../types/sukilink';

interface DemoPersistedState {
  users: UserAccount[];
  suppliers: SupplierProfile[];
  products: ProductItem[];
  inquiries: InquiryRecord[];
  notifications: NotificationItem[];
  reports: ReportRecord[];
  announcements: AnnouncementItem[];
  favoriteSupplierIds: string[];
  recentlyViewedIds: string[];
  currentUserId: string | null;
}

const STORAGE_KEY = 'sukilink_iligan_demo_v4';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface NewInquiryPayload {
  supplierId: string;
  productId?: string;
  productName?: string;
  subject: string;
  inquiryType: 'Product Availability' | 'Wholesale Pricing' | 'Quotation Request';
  requestedQuantity: number;
  specifications: string;
  messageBody: string;
}

interface SukiLinkContextValue {
  currentView: AppView;
  navigateTo: (view: AppView) => void;
  selectedSupplierId: string;
  viewSupplierProfile: (supplierId: string) => void;
  directorySearch: string;
  setDirectorySearch: (q: string) => void;
  directoryCategory: ClothingCategory | 'All';
  setDirectoryCategory: (cat: ClothingCategory | 'All') => void;
  openDirectoryWithFilter: (opts: { query?: string; category?: ClothingCategory | 'All' }) => void;

  currentUser: UserAccount;
  users: UserAccount[];
  suppliers: SupplierProfile[];
  products: ProductItem[];
  inquiries: InquiryRecord[];
  notifications: NotificationItem[];
  reports: ReportRecord[];
  announcements: AnnouncementItem[];

  favoriteSupplierIds: string[];
  toggleFavorite: (supplierId: string) => void;
  compareSupplierIds: string[];
  toggleCompareSupplier: (supplierId: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];

  switchRole: (role: UserRole) => void;
  updateCurrentUserProfile: (patch: Partial<UserAccount>) => void;

  sendInquiry: (payload: NewInquiryPayload) => boolean;
  replyToInquiry: (inquiryId: string, body: string) => void;
  sendQuotation: (inquiryId: string, quote: Omit<QuotationOffer, 'sentAt' | 'totalAmount'>) => void;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus) => void;

  updateSupplierProfile: (supplierId: string, patch: Partial<SupplierProfile>) => void;
  submitVerification: (supplierId: string, submission: Omit<VerificationSubmission, 'submittedAt'>) => void;
  addProduct: (product: Omit<ProductItem, 'id' | 'views' | 'createdAt'>) => void;
  updateProduct: (productId: string, patch: Partial<ProductItem>) => void;
  deleteProduct: (productId: string) => void;

  reviewVerification: (supplierId: string, decision: 'Verified' | 'Rejected', notes: string) => void;
  toggleSupplierFeatured: (supplierId: string) => void;
  toggleSupplierActive: (supplierId: string) => void;
  toggleUserStatus: (userId: string) => void;
  updateReportStatus: (reportId: string, status: ReportRecord['status']) => void;
  submitSupplierReport: (supplierId: string, reason: string, details: string) => void;
  addAnnouncement: (title: string, content: string, audience: AnnouncementItem['audience']) => void;
  toggleAnnouncement: (announcementId: string) => void;

  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;

  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone']) => void;
  dismissToast: () => void;
  resetDemoData: () => void;
}

const SukiLinkContext = createContext<SukiLinkContextValue | null>(null);

function loadInitialState(): DemoPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoPersistedState;
      if (parsed && Array.isArray(parsed.suppliers) && Array.isArray(parsed.products)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed state
  }
  return {
    users: INITIAL_USERS,
    suppliers: INITIAL_SUPPLIERS,
    products: INITIAL_PRODUCTS,
    inquiries: INITIAL_INQUIRIES,
    notifications: INITIAL_NOTIFICATIONS,
    reports: INITIAL_REPORTS,
    announcements: INITIAL_ANNOUNCEMENTS,
    favoriteSupplierIds: ['sup-1', 'sup-3'],
    recentlyViewedIds: ['sup-1', 'sup-2', 'sup-3'],
    currentUserId: 'user-buyer-1',
  };
}

export const SukiLinkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DemoPersistedState>(() => loadInitialState());
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('sup-1');
  const [directorySearch, setDirectorySearch] = useState<string>('');
  const [directoryCategory, setDirectoryCategory] = useState<ClothingCategory | 'All'>('All');
  const [compareSupplierIds, setCompareSupplierIds] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const showToast = (message: string, tone: ToastState['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  };

  const dismissToast = () => setToast(null);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) || state.users[0];

  const navigateTo = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDirectoryWithFilter = (opts: { query?: string; category?: ClothingCategory | 'All' }) => {
    if (opts.query !== undefined) setDirectorySearch(opts.query);
    if (opts.category !== undefined) setDirectoryCategory(opts.category);
    navigateTo('directory');
  };

  const viewSupplierProfile = (supplierId: string) => {
    setSelectedSupplierId(supplierId);
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId ? { ...s, profileViews: s.profileViews + 1 } : s
      ),
      recentlyViewedIds: [supplierId, ...prev.recentlyViewedIds.filter((id) => id !== supplierId)].slice(0, 6),
    }));
    navigateTo('supplier-profile');
  };

  const routeForRole = (role: UserRole): AppView => {
    if (role === 'buyer') return 'buyer-dashboard';
    if (role === 'supplier') return 'supplier-dashboard';
    return 'admin-dashboard';
  };

  const switchRole = (role: UserRole) => {
    const targetEmail =
      role === 'buyer'
        ? 'buyer@sukilink.ph'
        : role === 'supplier'
          ? 'supplier@sukilink.ph'
          : 'admin@sukilink.ph';
    const found =
      state.users.find((u) => u.email === targetEmail) ||
      state.users.find((u) => u.role === role);
    if (found) {
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      const label =
        role === 'buyer'
          ? 'Business Owner'
          : role === 'supplier'
            ? 'Clothing Supplier'
            : 'Administrator';
      showToast(`Switched to ${label} workspace (${found.businessName})`, 'info');
      navigateTo(routeForRole(found.role));
    }
  };

  const updateCurrentUserProfile = (patch: Partial<UserAccount>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)),
    }));
    showToast('Profile settings saved.');
  };

  const toggleFavorite = (supplierId: string) => {
    setState((prev) => {
      const exists = prev.favoriteSupplierIds.includes(supplierId);
      const next = exists
        ? prev.favoriteSupplierIds.filter((id) => id !== supplierId)
        : [supplierId, ...prev.favoriteSupplierIds];
      showToast(exists ? 'Removed from saved suppliers.' : 'Saved to your supplier shortlist.', 'info');
      return { ...prev, favoriteSupplierIds: next };
    });
  };

  const toggleCompareSupplier = (supplierId: string) => {
    setCompareSupplierIds((prev) => {
      if (prev.includes(supplierId)) {
        return prev.filter((id) => id !== supplierId);
      }
      if (prev.length >= 3) {
        showToast('You can compare up to 3 suppliers at a time.', 'warning');
        return prev;
      }
      return [...prev, supplierId];
    });
  };

  const clearCompare = () => setCompareSupplierIds([]);

  const sendInquiry = (payload: NewInquiryPayload): boolean => {
    const supplier = state.suppliers.find((s) => s.id === payload.supplierId);
    if (!supplier) return false;

    const nowDate = '2026-11-24';
    const newInquiry: InquiryRecord = {
      id: `inq-${Date.now().toString().slice(-5)}`,
      buyerId: currentUser.id,
      buyerName: currentUser.name,
      buyerBusiness: currentUser.businessName,
      supplierId: payload.supplierId,
      productId: payload.productId,
      productName: payload.productName,
      subject: payload.subject.trim(),
      inquiryType: payload.inquiryType,
      requestedQuantity: payload.requestedQuantity,
      specifications: payload.specifications.trim(),
      status: 'Pending',
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderRole: 'buyer',
          senderName: currentUser.name,
          body: payload.messageBody.trim(),
          timestamp: 'Just now',
        },
      ],
      createdAt: nowDate,
      updatedAt: nowDate,
    };

    const supplierNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: supplier.ownerUserId,
      title: `New ${payload.inquiryType} from ${currentUser.businessName}`,
      message: `${currentUser.name} inquired about ${payload.productName || payload.subject} (${payload.requestedQuantity} pcs).`,
      type: 'inquiry',
      isRead: false,
      createdAt: 'Just now',
      linkView: 'supplier-inquiries',
    };

    setState((prev) => ({
      ...prev,
      inquiries: [newInquiry, ...prev.inquiries],
      notifications: [supplierNotif, ...prev.notifications],
    }));

    showToast(`Inquiry sent to ${supplier.businessName}.`);
    return true;
  };

  const replyToInquiry = (inquiryId: string, body: string) => {
    if (!currentUser || !body.trim()) return;
    const isSupplier = currentUser.role === 'supplier';
    setState((prev) => {
      const target = prev.inquiries.find((i) => i.id === inquiryId);
      if (!target) return prev;
      const supplier = prev.suppliers.find((s) => s.id === target.supplierId);

      const newNotif: NotificationItem | null = isSupplier
        ? {
            id: `notif-${Date.now()}`,
            userId: target.buyerId,
            title: `Reply from ${supplier?.businessName || 'Supplier'}`,
            message: body.trim().slice(0, 90),
            type: 'inquiry',
            isRead: false,
            createdAt: 'Just now',
            linkView: 'buyer-inquiries',
          }
        : supplier
          ? {
              id: `notif-${Date.now()}`,
              userId: supplier.ownerUserId,
              title: `Message from ${currentUser.businessName}`,
              message: body.trim().slice(0, 90),
              type: 'inquiry',
              isRead: false,
              createdAt: 'Just now',
              linkView: 'supplier-inquiries',
            }
          : null;

      return {
        ...prev,
        inquiries: prev.inquiries.map((inq) => {
          if (inq.id !== inquiryId) return inq;
          const nextStatus: InquiryStatus =
            isSupplier && inq.status === 'Pending' ? 'Responded' : inq.status;
          return {
            ...inq,
            status: nextStatus,
            updatedAt: '2026-11-24',
            messages: [
              ...inq.messages,
              {
                id: `msg-${Date.now()}`,
                senderRole: isSupplier ? 'supplier' : 'buyer',
                senderName: isSupplier
                  ? `${currentUser.name} (${supplier?.businessName || currentUser.businessName})`
                  : currentUser.name,
                body: body.trim(),
                timestamp: 'Just now',
              },
            ],
          };
        }),
        notifications: newNotif ? [newNotif, ...prev.notifications] : prev.notifications,
      };
    });
    showToast('Reply sent.');
  };

  const sendQuotation = (
    inquiryId: string,
    quote: Omit<QuotationOffer, 'sentAt' | 'totalAmount'>
  ) => {
    if (!currentUser) return;
    const totalAmount = quote.unitPrice * quote.quantity;
    setState((prev) => {
      const target = prev.inquiries.find((i) => i.id === inquiryId);
      const supplier = prev.suppliers.find((s) => s.id === target?.supplierId);
      const buyerNotif: NotificationItem | null = target
        ? {
            id: `notif-${Date.now()}`,
            userId: target.buyerId,
            title: `Quotation Sent by ${supplier?.businessName || 'Supplier'}`,
            message: `₱${quote.unitPrice.toLocaleString()}/pc × ${quote.quantity} pcs (Total ₱${totalAmount.toLocaleString()})`,
            type: 'quotation',
            isRead: false,
            createdAt: 'Just now',
            linkView: 'buyer-quotations',
          }
        : null;

      return {
        ...prev,
        inquiries: prev.inquiries.map((inq) => {
          if (inq.id !== inquiryId) return inq;
          return {
            ...inq,
            status: 'Quotation Sent',
            updatedAt: '2026-11-24',
            quotation: {
              ...quote,
              totalAmount,
              sentAt: 'Just now',
            },
            messages: [
              ...inq.messages,
              {
                id: `msg-${Date.now()}`,
                senderRole: 'supplier',
                senderName: `${currentUser.name} (${supplier?.businessName || currentUser.businessName})`,
                body: `Formal Quotation Issued: ₱${quote.unitPrice.toLocaleString()}/pc for ${quote.quantity} pcs (Total ₱${totalAmount.toLocaleString()}). Lead time: ${quote.leadTime}.`,
                timestamp: 'Just now',
              },
            ],
          };
        }),
        notifications: buyerNotif ? [buyerNotif, ...prev.notifications] : prev.notifications,
      };
    });
    showToast('Formal wholesale quotation sent to buyer.');
  };

  const updateInquiryStatus = (inquiryId: string, status: InquiryStatus) => {
    setState((prev) => {
      const target = prev.inquiries.find((i) => i.id === inquiryId);
      const supplier = prev.suppliers.find((s) => s.id === target?.supplierId);
      const recipientId =
        currentUser?.role === 'buyer' ? supplier?.ownerUserId : target?.buyerId;

      const notif: NotificationItem | null =
        target && recipientId
          ? {
              id: `notif-${Date.now()}`,
              userId: recipientId,
              title: `Inquiry Updated: ${status}`,
              message: `"${target.subject}" was marked as ${status}.`,
              type: 'quotation',
              isRead: false,
              createdAt: 'Just now',
              linkView: currentUser?.role === 'buyer' ? 'supplier-inquiries' : 'buyer-inquiries',
            }
          : null;

      return {
        ...prev,
        inquiries: prev.inquiries.map((inq) =>
          inq.id === inquiryId ? { ...inq, status, updatedAt: '2026-11-24' } : inq
        ),
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      };
    });
    showToast(`Inquiry status updated to ${status}.`);
  };

  const updateSupplierProfile = (supplierId: string, patch: Partial<SupplierProfile>) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => (s.id === supplierId ? { ...s, ...patch } : s)),
    }));
    showToast('Supplier business profile updated.');
  };

  const submitVerification = (
    supplierId: string,
    submission: Omit<VerificationSubmission, 'submittedAt'>
  ) => {
    const supplier = state.suppliers.find((s) => s.id === supplierId);
    const adminUser = state.users.find((u) => u.role === 'admin');
    const adminNotif: NotificationItem | null =
      adminUser && supplier
        ? {
            id: `notif-${Date.now()}`,
            userId: adminUser.id,
            title: `Verification Application: ${supplier.businessName}`,
            message: `DTI/SEC ${submission.dtiOrSecNumber} submitted for review.`,
            type: 'verification',
            isRead: false,
            createdAt: 'Just now',
            linkView: 'admin-verifications',
          }
        : null;

    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId
          ? {
              ...s,
              verificationStatus: 'Pending Verification',
              verificationSubmission: {
                ...submission,
                submittedAt: '2026-11-24',
              },
            }
          : s
      ),
      notifications: adminNotif ? [adminNotif, ...prev.notifications] : prev.notifications,
    }));
    showToast('Verification application submitted! Status is now Pending Verification.');
  };

  const addProduct = (product: Omit<ProductItem, 'id' | 'views' | 'createdAt'>) => {
    const newProd: ProductItem = {
      ...product,
      id: `prod-${Date.now()}`,
      views: 0,
      createdAt: '2026-11-24',
    };
    setState((prev) => ({ ...prev, products: [newProd, ...prev.products] }));
    showToast(`Added "${product.name}" to your product catalog.`);
  };

  const updateProduct = (productId: string, patch: Partial<ProductItem>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
    }));
    showToast('Product listing updated.');
  };

  const deleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    showToast('Product listing removed.', 'info');
  };

  const reviewVerification = (
    supplierId: string,
    decision: 'Verified' | 'Rejected',
    notes: string
  ) => {
    const targetSupplier = state.suppliers.find((s) => s.id === supplierId);
    const notif: NotificationItem | null = targetSupplier
      ? {
          id: `notif-${Date.now()}`,
          userId: targetSupplier.ownerUserId,
          title:
            decision === 'Verified'
              ? 'Congratulations! Your Business is Now Verified'
              : 'Verification Application Requires Attention',
          message:
            decision === 'Verified'
              ? 'Your Verified Supplier badge is now live across the SukiLink directory.'
              : notes || 'Please review your submitted documents and re-apply.',
          type: 'verification',
          isRead: false,
          createdAt: 'Just now',
          linkView: 'supplier-edit-profile',
        }
      : null;

    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId
          ? {
              ...s,
              verificationStatus: decision,
              verificationSubmission: s.verificationSubmission
                ? {
                    ...s.verificationSubmission,
                    reviewedAt: '2026-11-24',
                    reviewerNotes: notes,
                  }
                : undefined,
            }
          : s
      ),
      notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
    }));
    showToast(
      decision === 'Verified'
        ? `${targetSupplier?.businessName} approved as Verified Supplier.`
        : `${targetSupplier?.businessName} verification marked Rejected.`,
      decision === 'Verified' ? 'success' : 'warning'
    );
  };

  const toggleSupplierFeatured = (supplierId: string) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId ? { ...s, isFeatured: !s.isFeatured } : s
      ),
    }));
    showToast('Featured listing status updated.');
  };

  const toggleSupplierActive = (supplierId: string) => {
    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId ? { ...s, isActive: !s.isActive } : s
      ),
    }));
    showToast('Supplier visibility updated.');
  };

  const toggleUserStatus = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' }
          : u
      ),
    }));
    showToast('User account status updated.');
  };

  const updateReportStatus = (reportId: string, status: ReportRecord['status']) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
    }));
    showToast(`Report marked as ${status}.`);
  };

  const submitSupplierReport = (supplierId: string, reason: string, details: string) => {
    const supplier = state.suppliers.find((s) => s.id === supplierId);
    if (!supplier) return;
    const newReport: ReportRecord = {
      id: `rep-${Date.now()}`,
      supplierId,
      supplierName: supplier.businessName,
      reporterName: currentUser?.name || 'Guest Visitor',
      reporterBusiness: currentUser?.businessName || 'Public Directory User',
      reason,
      details,
      status: 'Open',
      createdAt: '2026-11-24',
    };
    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
    }));
    showToast('Report submitted to SukiLink Administrators for review.', 'info');
  };

  const addAnnouncement = (
    title: string,
    content: string,
    audience: AnnouncementItem['audience']
  ) => {
    const newAnn: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      audience,
      isActive: true,
      publishedAt: '2026-11-24',
    };
    setState((prev) => ({
      ...prev,
      announcements: [newAnn, ...prev.announcements],
    }));
    showToast('Platform announcement published.');
  };

  const toggleAnnouncement = (announcementId: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === announcementId ? { ...a, isActive: !a.isActive } : a
      ),
    }));
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
    showToast('All notifications marked as read.', 'info');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: INITIAL_USERS,
      suppliers: INITIAL_SUPPLIERS,
      products: INITIAL_PRODUCTS,
      inquiries: INITIAL_INQUIRIES,
      notifications: INITIAL_NOTIFICATIONS,
      reports: INITIAL_REPORTS,
      announcements: INITIAL_ANNOUNCEMENTS,
      favoriteSupplierIds: ['sup-1', 'sup-3'],
      recentlyViewedIds: ['sup-1', 'sup-2', 'sup-3'],
      currentUserId: 'user-buyer-1',
    });
    setCompareSupplierIds([]);
    showToast('Demonstration dataset restored to defaults.', 'info');
    navigateTo('landing');
  };

  return (
    <SukiLinkContext.Provider
      value={{
        currentView,
        navigateTo,
        selectedSupplierId,
        viewSupplierProfile,
        directorySearch,
        setDirectorySearch,
        directoryCategory,
        setDirectoryCategory,
        openDirectoryWithFilter,
        currentUser,
        users: state.users,
        suppliers: state.suppliers,
        products: state.products,
        inquiries: state.inquiries,
        notifications: state.notifications,
        reports: state.reports,
        announcements: state.announcements,
        favoriteSupplierIds: state.favoriteSupplierIds,
        toggleFavorite,
        compareSupplierIds,
        toggleCompareSupplier,
        clearCompare,
        recentlyViewedIds: state.recentlyViewedIds,
        switchRole,
        updateCurrentUserProfile,
        sendInquiry,
        replyToInquiry,
        sendQuotation,
        updateInquiryStatus,
        updateSupplierProfile,
        submitVerification,
        addProduct,
        updateProduct,
        deleteProduct,
        reviewVerification,
        toggleSupplierFeatured,
        toggleSupplierActive,
        toggleUserStatus,
        updateReportStatus,
        submitSupplierReport,
        addAnnouncement,
        toggleAnnouncement,
        markNotificationRead,
        markAllNotificationsRead,
        toast,
        showToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </SukiLinkContext.Provider>
  );
};

export function useSukiLink(): SukiLinkContextValue {
  const ctx = useContext(SukiLinkContext);
  if (!ctx) throw new Error('useSukiLink must be used inside SukiLinkProvider');
  return ctx;
}
