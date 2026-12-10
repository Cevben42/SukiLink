export type UserRole = 'buyer' | 'supplier' | 'admin';

export type VerificationStatus =
  | 'Not Verified'
  | 'Pending Verification'
  | 'Verified'
  | 'Rejected';

export type InquiryStatus =
  | 'Pending'
  | 'Responded'
  | 'Quotation Sent'
  | 'Accepted'
  | 'Declined'
  | 'Closed';

export type SupplierType =
  | 'Manufacturer'
  | 'Wholesaler'
  | 'Distributor'
  | 'OEM / Custom Maker';

export type ClothingCategory =
  | 'T-Shirts'
  | 'Polo Shirts'
  | 'Hoodies'
  | 'Dresses'
  | 'Pants & Jeans'
  | 'Jackets'
  | "Children's Clothing"
  | 'Sportswear'
  | 'Wholesale Bundles';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  businessName: string;
  location: string;
  phone: string;
  businessType: string;
  supplierId?: string;
  status: 'Active' | 'Suspended';
  createdAt: string;
}

export interface VerificationSubmission {
  dtiOrSecNumber: string;
  mayorsPermitNumber: string;
  birTin: string;
  businessAddressProof: string;
  documentSummary: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewerNotes?: string;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  authorBusiness: string;
  rating: number;
  comment: string;
  date: string;
  isSampleData: boolean;
}

export interface SupplierProfile {
  id: string;
  ownerUserId: string;
  businessName: string;
  logoInitials: string;
  logoColor: string;
  coverImage: string;
  galleryImages: string[];
  verificationStatus: VerificationStatus;
  verificationSubmission?: VerificationSubmission;
  location: string;
  region: string;
  supplierType: SupplierType;
  categories: ClothingCategory[];
  shortDescription: string;
  fullDescription: string;
  productRange: string;
  minOrderQuantity: number;
  wholesalePriceRange: string;
  contactEmail: string;
  contactPhone: string;
  operatingHours: string;
  leadTimeDays: string;
  yearEstablished: number;
  isFeatured: boolean;
  isActive: boolean;
  profileViews: number;
  reviews: ReviewItem[];
}

export interface ProductItem {
  id: string;
  supplierId: string;
  name: string;
  category: ClothingCategory;
  description: string;
  indicativePrice: number;
  priceUnit: string;
  moq: number;
  sizes: string[];
  colors: string[];
  image: string;
  availability: 'In Stock' | 'Made to Order' | 'Limited Stock' | 'Unavailable';
  views: number;
  createdAt: string;
}

export interface QuotationOffer {
  unitPrice: number;
  quantity: number;
  totalAmount: number;
  leadTime: string;
  validUntil: string;
  terms: string;
  sentAt: string;
}

export interface InquiryMessage {
  id: string;
  senderRole: 'buyer' | 'supplier';
  senderName: string;
  body: string;
  timestamp: string;
}

export interface InquiryRecord {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerBusiness: string;
  supplierId: string;
  productId?: string;
  productName?: string;
  subject: string;
  inquiryType: 'Product Availability' | 'Wholesale Pricing' | 'Quotation Request';
  requestedQuantity: number;
  specifications: string;
  status: InquiryStatus;
  quotation?: QuotationOffer;
  messages: InquiryMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'inquiry' | 'quotation' | 'verification' | 'system';
  isRead: boolean;
  createdAt: string;
  linkView?: string;
}

export interface ReportRecord {
  id: string;
  supplierId: string;
  supplierName: string;
  reporterName: string;
  reporterBusiness: string;
  reason: string;
  details: string;
  status: 'Open' | 'Under Review' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  audience: 'All Users' | 'Business Owners' | 'Suppliers';
  isActive: boolean;
  publishedAt: string;
}

export type AppView =
  | 'landing'
  | 'directory'
  | 'catalog'
  | 'categories'
  | 'about'
  | 'supplier-profile'
  | 'buyer-dashboard'
  | 'buyer-saved'
  | 'buyer-inquiries'
  | 'buyer-quotations'
  | 'buyer-notifications'
  | 'buyer-profile'
  | 'buyer-settings'
  | 'supplier-dashboard'
  | 'supplier-edit-profile'
  | 'supplier-products'
  | 'supplier-inquiries'
  | 'supplier-quotations'
  | 'supplier-analytics'
  | 'supplier-notifications'
  | 'supplier-settings'
  | 'admin-dashboard'
  | 'admin-users'
  | 'admin-suppliers'
  | 'admin-verifications'
  | 'admin-products'
  | 'admin-reports'
  | 'admin-settings';
