import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  BUYER_SUBSCRIPTION_PLANS,
  IMAGES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_INQUIRIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REPORTS,
  INITIAL_SUPPLIERS,
  INITIAL_USERS,
  SUPPLIER_PROMOTION_OFFERS,
} from '../data/seedData';
import {
  AnnouncementItem,
  AppView,
  BuyerSubscriptionDuration,
  BuyerSubscriptionReceipt,
  ClothingCategory,
  InquiryRecord,
  InquiryStatus,
  NotificationItem,
  OrderStatus,
  ProductItem,
  QuotationOffer,
  ReportRecord,
  SupplierProfile,
  SupplierPromotionKind,
  SupplierPromotionReceipt,
  SupplierType,
  SupplyScope,
  UserAccount,
  UserRole,
  VerificationSubmission,
  WholesaleOrder,
} from '../types/sukilink';

interface DemoPersistedState {
  users: UserAccount[];
  suppliers: SupplierProfile[];
  products: ProductItem[];
  inquiries: InquiryRecord[];
  orders: WholesaleOrder[];
  notifications: NotificationItem[];
  reports: ReportRecord[];
  announcements: AnnouncementItem[];
  favoriteSupplierIds: string[];
  recentlyViewedIds: string[];
  currentUserId: string | null;
}

const STORAGE_KEY = 'sukilink_global_demo_v10';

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

  currentUser: UserAccount | null;
  users: UserAccount[];
  suppliers: SupplierProfile[];
  products: ProductItem[];
  inquiries: InquiryRecord[];
  orders: WholesaleOrder[];
  notifications: NotificationItem[];
  reports: ReportRecord[];
  announcements: AnnouncementItem[];

  favoriteSupplierIds: string[];
  toggleFavorite: (supplierId: string) => void;
  compareSupplierIds: string[];
  toggleCompareSupplier: (supplierId: string) => void;
  clearCompare: () => void;
  recentlyViewedIds: string[];

  loginAccount: (
    email: string,
    password: string,
    expectedRole: UserRole
  ) => { ok: boolean; error?: string };
  registerBuyerAccount: (payload: {
    name: string;
    email: string;
    password: string;
    businessName: string;
    location: string;
    phone: string;
    businessType: string;
  }) => { ok: boolean; error?: string };
  registerSupplierAccount: (payload: {
    name: string;
    email: string;
    password: string;
    businessName: string;
    location: string;
    country: string;
    supplyScope: SupplyScope;
    phone: string;
    supplierType: SupplierType;
    categories: ClothingCategory[];
    minOrderQuantity: number;
    wholesalePriceRange: string;
    shortDescription: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  updateCurrentUserProfile: (patch: Partial<UserAccount>) => void;

  sendInquiry: (payload: NewInquiryPayload) => boolean;
  replyToInquiry: (inquiryId: string, body: string) => void;
  sendQuotation: (inquiryId: string, quote: Omit<QuotationOffer, 'sentAt' | 'totalAmount'>) => void;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus) => void;

  placeOrder: (payload: {
    supplierId: string;
    productId?: string;
    productName: string;
    inquiryId?: string;
    unitPrice: number;
    quantity: number;
    selectedSizes: string[];
    selectedColors: string[];
    fulfillmentMethod: WholesaleOrder['fulfillmentMethod'];
    deliveryAddress: string;
    paymentMethod: WholesaleOrder['paymentMethod'];
    notes: string;
  }) => WholesaleOrder | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  updateSupplierProfile: (supplierId: string, patch: Partial<SupplierProfile>) => void;
  submitVerification: (supplierId: string, submission: Omit<VerificationSubmission, 'submittedAt'>) => void;
  subscribeBuyerPlan: (duration: BuyerSubscriptionDuration, paymentMethod: string) => void;
  cancelBuyerSubscription: () => void;
  purchaseSupplierPromotion: (
    supplierId: string,
    kind: SupplierPromotionKind,
    paymentMethod: string
  ) => void;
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
      if (
        parsed &&
        Array.isArray(parsed.suppliers) &&
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.orders)
      ) {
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
    orders: INITIAL_ORDERS,
    notifications: INITIAL_NOTIFICATIONS,
    reports: INITIAL_REPORTS,
    announcements: INITIAL_ANNOUNCEMENTS,
    favoriteSupplierIds: ['sup-1', 'sup-3'],
    recentlyViewedIds: ['sup-1', 'sup-2', 'sup-3'],
    currentUserId: null,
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

  const currentUser = state.currentUserId
    ? state.users.find((u) => u.id === state.currentUserId) || null
    : null;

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

  const loginAccount = (
    email: string,
    password: string,
    expectedRole: UserRole
  ): { ok: boolean; error?: string } => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      return { ok: false, error: 'Please enter both your email address and password.' };
    }
    const found = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found || found.password !== password) {
      return { ok: false, error: 'Incorrect email address or password.' };
    }
    if (found.role !== expectedRole) {
      const portalName =
        found.role === 'buyer'
          ? 'Customer Portal'
          : found.role === 'supplier'
            ? 'Supplier Portal'
            : 'Administrator Console';
      return {
        ok: false,
        error: `This email belongs to a ${found.role === 'buyer' ? 'Customer' : found.role === 'supplier' ? 'Supplier' : 'Administrator'} account. Please sign in through the ${portalName}.`,
      };
    }
    if (found.status === 'Suspended') {
      return { ok: false, error: 'This account is currently suspended. Contact SukiLink support.' };
    }

    setState((prev) => ({ ...prev, currentUserId: found.id }));
    const label =
      found.role === 'buyer'
        ? 'Customer Portal'
        : found.role === 'supplier'
          ? 'Supplier Portal'
          : 'Administrator Console';
    showToast(`Welcome back, ${found.name}! Signed in to ${label}.`);
    navigateTo(routeForRole(found.role));
    return { ok: true };
  };

  const registerBuyerAccount = (payload: {
    name: string;
    email: string;
    password: string;
    businessName: string;
    location: string;
    phone: string;
    businessType: string;
  }): { ok: boolean; error?: string } => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!payload.name.trim() || !payload.businessName.trim() || !cleanEmail || !payload.password) {
      return { ok: false, error: 'Please complete all required store and account fields.' };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Please log in instead.',
      };
    }

    const suffix = Date.now().toString().slice(-5);
    const newUserId = `user-buyer-${suffix}`;
    const today = '2026-12-13';
    const newUser: UserAccount = {
      id: newUserId,
      name: payload.name.trim(),
      email: cleanEmail,
      password: payload.password,
      role: 'buyer',
      businessName: payload.businessName.trim(),
      location: payload.location.trim() || 'Philippines',
      phone: payload.phone.trim() || '+63 900 000 0000',
      businessType: payload.businessType.trim() || 'Retail Store / Reseller',
      status: 'Active',
      createdAt: today,
      buyerSubscription: {
        tier: 'free',
        status: 'Active',
        history: [],
      },
    };

    const welcomeNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: newUserId,
      title: `Welcome to SukiLink Customer Portal, ${newUser.businessName}!`,
      message:
        'Browse verified local, nationwide, and global garment suppliers, request quotes, or upgrade to a Customer Subscription starting at ₱49.',
      type: 'system',
      isRead: false,
      createdAt: 'Just now',
      linkView: 'customer-plans',
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      notifications: [welcomeNotif, ...prev.notifications],
      currentUserId: newUserId,
    }));
    showToast(`Customer account created for ${newUser.businessName}!`);
    navigateTo('buyer-dashboard');
    return { ok: true };
  };

  const registerSupplierAccount = (payload: {
    name: string;
    email: string;
    password: string;
    businessName: string;
    location: string;
    country: string;
    supplyScope: SupplyScope;
    phone: string;
    supplierType: SupplierType;
    categories: ClothingCategory[];
    minOrderQuantity: number;
    wholesalePriceRange: string;
    shortDescription: string;
  }): { ok: boolean; error?: string } => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!payload.name.trim() || !payload.businessName.trim() || !cleanEmail || !payload.password) {
      return { ok: false, error: 'Please complete all required workshop and account fields.' };
    }
    if (payload.password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Please log in instead.',
      };
    }

    const suffix = Date.now().toString().slice(-5);
    const newUserId = `user-supplier-${suffix}`;
    const newSupplierId = `sup-${suffix}`;
    const today = '2026-12-13';
    const words = payload.businessName.trim().split(/\s+/);
    const initials = words
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || 'S')
      .join('');
    const chosenCategories: ClothingCategory[] =
      payload.categories.length > 0 ? payload.categories : ['T-Shirts'];
    const cleanCountry = payload.country.trim() || 'Philippines';
    const cleanLocation = payload.location.trim() || cleanCountry;
    const derivedRegion =
      cleanCountry.toLowerCase() === 'philippines'
        ? `${payload.location.split(',')[0]?.trim() || 'Philippines'} · Philippines`
        : `${cleanCountry} · International`;

    const newSupplier: SupplierProfile = {
      id: newSupplierId,
      ownerUserId: newUserId,
      businessName: payload.businessName.trim(),
      logoInitials: initials || 'SL',
      logoColor: '#DE4883',
      coverImage: IMAGES.sewingRoom,
      galleryImages: [IMAGES.sewingRoom, IMAGES.tees],
      verificationStatus: 'Not Verified',
      location: cleanLocation.includes(cleanCountry) ? cleanLocation : `${cleanLocation}, ${cleanCountry}`,
      country: cleanCountry,
      region: derivedRegion,
      supplyScope: payload.supplyScope,
      supplierType: payload.supplierType,
      categories: chosenCategories,
      shortDescription:
        payload.shortDescription.trim() ||
        `${payload.businessName.trim()} supplies wholesale ${chosenCategories.join(', ')} from ${cleanLocation}.`,
      fullDescription:
        payload.shortDescription.trim() ||
        `${payload.businessName.trim()} is a newly registered ${cleanCountry} apparel supplier open for wholesale inquiries and custom orders.`,
      productRange: chosenCategories.join(', '),
      minOrderQuantity: Math.max(1, payload.minOrderQuantity || 20),
      wholesalePriceRange: payload.wholesalePriceRange.trim() || '₱150 – ₱450 / pc',
      contactEmail: cleanEmail,
      contactPhone: payload.phone.trim() || '+63 900 000 0000',
      operatingHours: 'Mon–Sat, 8:00 AM – 6:00 PM PHT',
      leadTimeDays: '3–7 business days',
      yearEstablished: 2026,
      isFeatured: false,
      isActive: true,
      profileViews: 0,
      reviews: [],
      promotions: {
        featuredPlan: 'none',
        verificationBadgePaid: false,
        history: [],
      },
    };

    const newUser: UserAccount = {
      id: newUserId,
      name: payload.name.trim(),
      email: cleanEmail,
      password: payload.password,
      role: 'supplier',
      businessName: payload.businessName.trim(),
      location: newSupplier.location,
      phone: newSupplier.contactPhone,
      businessType: payload.supplierType,
      supplierId: newSupplierId,
      status: 'Active',
      createdAt: today,
    };

    const welcomeNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: newUserId,
      title: `Supplier Shop Registered: ${newSupplier.businessName}`,
      message:
        'Add your first wholesale products or activate Featured Placement (₱249/wk) & Verification Badge (₱1,499) in Promotions & Badge.',
      type: 'system',
      isRead: false,
      createdAt: 'Just now',
      linkView: 'supplier-promotions',
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      suppliers: [newSupplier, ...prev.suppliers],
      notifications: [welcomeNotif, ...prev.notifications],
      currentUserId: newUserId,
    }));
    showToast(`Supplier Portal account created for ${newSupplier.businessName}!`);
    navigateTo('supplier-dashboard');
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Signed out of your SukiLink account.', 'info');
    navigateTo('landing');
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
    if (!currentUser || currentUser.role !== 'buyer') {
      showToast('Please sign in to a Customer account to send wholesale inquiries.', 'warning');
      return false;
    }

    const actingBuyer = currentUser;

    const nowDate = '2026-11-24';
    const newInquiry: InquiryRecord = {
      id: `inq-${Date.now().toString().slice(-5)}`,
      buyerId: actingBuyer.id,
      buyerName: actingBuyer.name,
      buyerBusiness: actingBuyer.businessName,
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
          senderName: actingBuyer.name,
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
      title: `New ${payload.inquiryType} from ${actingBuyer.businessName}`,
      message: `${actingBuyer.name} inquired about ${payload.productName || payload.subject} (${payload.requestedQuantity} pcs).`,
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

    showToast(`Inquiry sent to ${supplier.businessName} as ${actingBuyer.businessName}.`);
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

  const placeOrder = (payload: {
    supplierId: string;
    productId?: string;
    productName: string;
    inquiryId?: string;
    unitPrice: number;
    quantity: number;
    selectedSizes: string[];
    selectedColors: string[];
    fulfillmentMethod: WholesaleOrder['fulfillmentMethod'];
    deliveryAddress: string;
    paymentMethod: WholesaleOrder['paymentMethod'];
    notes: string;
  }): WholesaleOrder | null => {
    const supplier = state.suppliers.find((s) => s.id === payload.supplierId);
    if (!supplier) return null;
    if (!currentUser || currentUser.role !== 'buyer') {
      showToast('Please sign in to a Customer account to place wholesale orders.', 'warning');
      return null;
    }

    const actingBuyer = currentUser;

    const isVipAnnualBuyer =
      actingBuyer.buyerSubscription?.tier === 'subscribed' &&
      actingBuyer.buyerSubscription?.duration === '1_year';
    const deliveryFee =
      payload.fulfillmentMethod === 'Domestic Courier (Philippines)'
        ? isVipAnnualBuyer
          ? 0
          : 120
        : payload.fulfillmentMethod === 'International Freight Shipping'
          ? isVipAnnualBuyer
            ? 650
            : 850
          : 0;
    const subtotal = payload.unitPrice * payload.quantity;
    const totalAmount = subtotal + deliveryFee;
    const suffix = Date.now().toString().slice(-4);
    const today = '2026-12-13';

    const newOrder: WholesaleOrder = {
      id: `ord-${Date.now().toString().slice(-5)}`,
      orderNumber: `ORD-2026-${suffix}`,
      buyerId: actingBuyer.id,
      buyerName: actingBuyer.name,
      buyerBusiness: actingBuyer.businessName,
      supplierId: supplier.id,
      supplierName: supplier.businessName,
      productId: payload.productId,
      productName: payload.productName,
      inquiryId: payload.inquiryId,
      unitPrice: payload.unitPrice,
      quantity: payload.quantity,
      deliveryFee,
      totalAmount,
      selectedSizes: payload.selectedSizes.length > 0 ? payload.selectedSizes : ['Assorted'],
      selectedColors: payload.selectedColors.length > 0 ? payload.selectedColors : ['Assorted'],
      fulfillmentMethod: payload.fulfillmentMethod,
      deliveryAddress: payload.deliveryAddress.trim() || actingBuyer.location,
      paymentMethod: payload.paymentMethod,
      notes: payload.notes.trim(),
      status: 'Pending Confirmation',
      createdAt: today,
      updatedAt: today,
    };

    const supplierNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: supplier.ownerUserId,
      title: `New Wholesale Order ${newOrder.orderNumber}`,
      message: `${actingBuyer.businessName} ordered ${payload.quantity} pcs of ${payload.productName} (₱${totalAmount.toLocaleString()}).`,
      type: 'order',
      isRead: false,
      createdAt: 'Just now',
      linkView: 'supplier-orders',
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      inquiries: payload.inquiryId
        ? prev.inquiries.map((inq) =>
            inq.id === payload.inquiryId ? { ...inq, status: 'Accepted', updatedAt: today } : inq
          )
        : prev.inquiries,
      notifications: [supplierNotif, ...prev.notifications],
    }));

    showToast(`Wholesale order ${newOrder.orderNumber} placed with ${supplier.businessName}!`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      const supplier = prev.suppliers.find((s) => s.id === target?.supplierId);
      const recipientId =
        currentUser?.role === 'buyer' ? supplier?.ownerUserId : target?.buyerId;

      const notif: NotificationItem | null =
        target && recipientId
          ? {
              id: `notif-${Date.now()}`,
              userId: recipientId,
              title: `Order ${target.orderNumber} · ${status}`,
              message: `${target.productName} (${target.quantity} pcs) status updated to ${status}.`,
              type: 'order',
              isRead: false,
              createdAt: 'Just now',
              linkView: currentUser?.role === 'buyer' ? 'supplier-orders' : 'buyer-orders',
            }
          : null;

      return {
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, status, updatedAt: '2026-12-13' } : o
        ),
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      };
    });
    showToast(`Order status updated to ${status}.`);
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

  const subscribeBuyerPlan = (
    duration: BuyerSubscriptionDuration,
    paymentMethod: string
  ) => {
    const plan = BUYER_SUBSCRIPTION_PLANS.find((p) => p.id === duration);
    if (!plan || !currentUser || currentUser.role !== 'buyer') {
      showToast('Please log in to a Customer account to subscribe.', 'warning');
      return;
    }
    const actingBuyer = currentUser;

    const today = '2026-12-13';
    const renewsAt =
      duration === '1_month'
        ? '2027-01-12'
        : duration === '6_months'
          ? '2027-06-13'
          : '2027-12-13';

    const receipt: BuyerSubscriptionReceipt = {
      id: `BUY-2026-${Date.now().toString().slice(-4)}`,
      planId: duration,
      planLabel: plan.label,
      amount: plan.price,
      paymentMethod,
      date: today,
    };

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: actingBuyer.id,
      title: `Suki Buyer Subscription Active: ${plan.label}`,
      message: `Ad-free access and buyer sourcing benefits unlocked for ₱${plan.price.toLocaleString()} via ${paymentMethod}.`,
      type: 'subscription',
      isRead: false,
      createdAt: 'Just now',
      linkView: 'buyer-subscription',
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== actingBuyer.id) return u;
        const prevHistory = u.buyerSubscription?.history || [];
        return {
          ...u,
          buyerSubscription: {
            tier: 'subscribed',
            duration,
            planLabel: plan.label,
            status: 'Active',
            startedAt: today,
            renewsAt,
            paymentMethod,
            history: [receipt, ...prevHistory],
          },
        };
      }),
      notifications: [notif, ...prev.notifications],
    }));

    showToast(`${plan.label} activated! Ad-free access & buyer perks are now live.`);
  };

  const cancelBuyerSubscription = () => {
    if (!currentUser || currentUser.role !== 'buyer') return;
    const actingBuyer = currentUser;

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== actingBuyer.id || !u.buyerSubscription) return u;
        return {
          ...u,
          buyerSubscription: {
            ...u.buyerSubscription,
            status: 'Cancelled',
          },
        };
      }),
    }));
    showToast('Auto-renewal cancelled. Your benefits stay active until renewal date.', 'info');
  };

  const purchaseSupplierPromotion = (
    supplierId: string,
    kind: SupplierPromotionKind,
    paymentMethod: string
  ) => {
    if (!currentUser || currentUser.role !== 'supplier') {
      showToast('Please sign in through the Supplier Portal to activate promotions.', 'warning');
      return;
    }
    const targetSupplier = state.suppliers.find((s) => s.id === supplierId);
    if (!targetSupplier) return;

    const today = '2026-12-13';
    const featuredOffer = SUPPLIER_PROMOTION_OFFERS.featured.find((f) => f.kind === kind);
    const isBadge = kind === 'verification_badge';
    const amount = isBadge
      ? SUPPLIER_PROMOTION_OFFERS.verificationBadge.price
      : featuredOffer?.price || 249;
    const title = isBadge
      ? SUPPLIER_PROMOTION_OFFERS.verificationBadge.label
      : featuredOffer?.label || 'Featured Placement';
    const durationLabel = isBadge
      ? 'One-time verification'
      : featuredOffer?.planKey === '1_week'
        ? '7 days'
        : '30 days';

    const receipt: SupplierPromotionReceipt = {
      id: `${isBadge ? 'VER' : 'PRO'}-2026-${Date.now().toString().slice(-4)}`,
      kind,
      title,
      durationLabel,
      amount,
      paymentMethod,
      date: today,
      status: isBadge ? 'Completed' : 'Active',
    };

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: targetSupplier.ownerUserId,
      title: `Promotion Activated: ${title}`,
      message: `${title} (${durationLabel}) activated for ₱${amount.toLocaleString()} via ${paymentMethod}.`,
      type: 'promotion',
      isRead: false,
      createdAt: 'Just now',
      linkView: 'supplier-promotions',
    };

    setState((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => {
        if (s.id !== supplierId) return s;
        const prevPromo = s.promotions || {
          featuredPlan: 'none' as const,
          verificationBadgePaid: false,
          history: [],
        };

        if (isBadge) {
          return {
            ...s,
            verificationStatus: 'Verified',
            verificationSubmission: s.verificationSubmission
              ? {
                  ...s.verificationSubmission,
                  reviewedAt: today,
                  reviewerNotes: 'Verified Badge promotion completed and DTI/Permit checked.',
                }
              : {
                  dtiOrSecNumber: 'REG-2026-PROMO',
                  mayorsPermitNumber: 'PERMIT-2026-FAST',
                  birTin: 'Submitted via Badge Package',
                  businessAddressProof: s.location,
                  documentSummary: 'Verified Supplier Badge package processed via SukiLink.',
                  submittedAt: today,
                  reviewedAt: today,
                  reviewerNotes: 'Verified Supplier Badge active.',
                },
            promotions: {
              ...prevPromo,
              verificationBadgePaid: true,
              verificationPaidAt: today,
              history: [receipt, ...prevPromo.history],
            },
          };
        }

        const planKey = featuredOffer?.planKey || '1_week';
        const expiresAt = planKey === '1_week' ? '2026-12-20' : '2027-01-12';
        return {
          ...s,
          isFeatured: true,
          promotions: {
            ...prevPromo,
            featuredPlan: planKey,
            featuredExpiresAt: expiresAt,
            history: [receipt, ...prevPromo.history],
          },
        };
      }),
      notifications: [notif, ...prev.notifications],
    }));

    showToast(`${title} activated for ${targetSupplier.businessName}!`);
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
      orders: INITIAL_ORDERS,
      notifications: INITIAL_NOTIFICATIONS,
      reports: INITIAL_REPORTS,
      announcements: INITIAL_ANNOUNCEMENTS,
      favoriteSupplierIds: ['sup-1', 'sup-3'],
      recentlyViewedIds: ['sup-1', 'sup-2', 'sup-3'],
      currentUserId: null,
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
        orders: state.orders,
        notifications: state.notifications,
        reports: state.reports,
        announcements: state.announcements,
        favoriteSupplierIds: state.favoriteSupplierIds,
        toggleFavorite,
        compareSupplierIds,
        toggleCompareSupplier,
        clearCompare,
        recentlyViewedIds: state.recentlyViewedIds,
        loginAccount,
        registerBuyerAccount,
        registerSupplierAccount,
        logout,
        updateCurrentUserProfile,
        sendInquiry,
        replyToInquiry,
        sendQuotation,
        updateInquiryStatus,
        placeOrder,
        updateOrderStatus,
        updateSupplierProfile,
        submitVerification,
        subscribeBuyerPlan,
        cancelBuyerSubscription,
        purchaseSupplierPromotion,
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
