import React, { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Flag,
  Globe,
  Heart,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { ProductItem } from '../../types/sukilink';
import { ResilientImage, VerificationBadge } from '../common/BrandMark';
import { InquiryModal } from '../inquiries/InquiryModal';
import { OrderModal } from '../orders/OrderModal';

export const SupplierProfilePage: React.FC = () => {
  const {
    selectedSupplierId,
    suppliers,
    products,
    navigateTo,
    favoriteSupplierIds,
    toggleFavorite,
    submitSupplierReport,
  } = useSukiLink();

  const [inquiryProduct, setInquiryProduct] = useState<ProductItem | undefined>(undefined);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [orderProduct, setOrderProduct] = useState<ProductItem | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate pricing or MOQ');
  const [reportDetails, setReportDetails] = useState('');

  const supplier = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];
  if (!supplier) return null;

  const supplierProducts = products.filter((p) => p.supplierId === supplier.id);
  const isFav = favoriteSupplierIds.includes(supplier.id);

  const openQuoteModal = (product?: ProductItem) => {
    setInquiryProduct(product);
    setShowInquiryModal(true);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    submitSupplierReport(supplier.id, reportReason, reportDetails);
    setReportDetails('');
    setShowReportModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigateTo('directory')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6A2AA9] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Supplier Directory</span>
        </button>

        <button
          type="button"
          onClick={() => setShowReportModal(true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C556E] hover:text-[#B91C1C]"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Report Listing</span>
        </button>
      </div>

      {/* Hero Banner & Profile Header */}
      <section className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
        <div className="h-56 sm:h-64 relative bg-[#F3ECFA]">
          <ResilientImage
            src={supplier.coverImage}
            alt={`${supplier.businessName} facility`}
            className="w-full h-full object-cover"
            fallbackTitle={supplier.businessName}
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-xl text-white font-heading font-extrabold text-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: supplier.logoColor }}
            >
              {supplier.logoInitials}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <VerificationBadge status={supplier.verificationStatus} />
                <span className="text-xs text-[#5C556E]">·</span>
                <span className="text-xs font-medium text-[#5C556E]">{supplier.supplierType}</span>
                <span className="text-xs text-[#5C556E]">·</span>
                <span className="text-xs text-[#5C556E] tabular-nums">
                  Est. {supplier.yearEstablished}
                </span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424]">
                {supplier.businessName}
              </h1>
              <p className="text-sm text-[#5C556E] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#6A2AA9]" />
                  <span>{supplier.location}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F6E59]">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{supplier.supplyScope}</span>
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(supplier.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border transition-colors ${
                isFav
                  ? 'bg-[#FDF0F5] text-[#DE4883] border-[#DE4883]/40'
                  : 'bg-white text-[#181424] border-[#E6E2EE] hover:border-[#DE4883]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
              <span>{isFav ? 'Saved Supplier' : 'Save Supplier'}</span>
            </button>
            <button
              type="button"
              onClick={() => openQuoteModal(undefined)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Request Quotation</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Details & Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              About {supplier.businessName}
            </h2>
            <p className="text-sm text-[#5C556E] leading-relaxed">{supplier.fullDescription}</p>
            <div className="pt-4 border-t border-[#E6E2EE] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[#5C556E]">Clothing Categories</p>
                <p className="font-semibold text-[#181424] mt-0.5">
                  {supplier.categories.join(', ')}
                </p>
              </div>
              <div>
                <p className="text-[#5C556E]">Minimum Order Quantity</p>
                <p className="font-semibold text-[#6A2AA9] mt-0.5 tabular-nums">
                  {supplier.minOrderQuantity} pcs
                </p>
              </div>
              <div>
                <p className="text-[#5C556E]">Indicative Wholesale Range</p>
                <p className="font-semibold text-[#181424] mt-0.5 tabular-nums">
                  {supplier.wholesalePriceRange}
                </p>
              </div>
            </div>
          </div>

          {/* Product Catalog Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-[#181424]">
                Supplier Product Catalog ({supplierProducts.length})
              </h2>
            </div>

            {supplierProducts.length === 0 ? (
              <div className="bg-white border border-[#E6E2EE] rounded-xl p-8 text-center text-sm text-[#5C556E]">
                No individual products listed yet. Use Request Quotation to ask about custom runs.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {supplierProducts.map((prod) => (
                  <article
                    key={prod.id}
                    className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="h-44 bg-[#FAFAFC]">
                      <ResilientImage
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                        fallbackTitle={prod.name}
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-[#5C556E]">
                        <span className="font-medium text-[#6A2AA9]">{prod.category}</span>
                        <span>{prod.availability}</span>
                      </div>
                      <h3 className="font-heading text-base font-bold text-[#181424]">
                        {prod.name}
                      </h3>
                      <p className="text-xs text-[#5C556E] line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>
                      <div className="text-xs text-[#5C556E] space-y-1 pt-2 border-t border-[#E6E2EE] tabular-nums">
                        <p>
                          <strong className="text-[#181424]">Sizes:</strong>{' '}
                          {prod.sizes.join(', ')}
                        </p>
                        <p>
                          <strong className="text-[#181424]">Colors:</strong>{' '}
                          {prod.colors.join(', ')}
                        </p>
                      </div>
                      <div className="pt-2 flex items-center justify-between gap-2 mt-auto">
                        <div className="tabular-nums">
                          <span className="font-heading text-base font-bold text-[#181424]">
                            ₱{prod.indicativePrice.toLocaleString()}
                          </span>
                          <span className="text-xs text-[#5C556E] ml-1">
                            {prod.priceUnit} · MOQ {prod.moq}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openQuoteModal(prod)}
                            className="px-3 py-2 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 hover:bg-[#F3ECFA] rounded-lg whitespace-nowrap"
                          >
                            Inquire
                          </button>
                          <button
                            type="button"
                            onClick={() => setOrderProduct(prod)}
                            className="px-3 py-2 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg whitespace-nowrap"
                          >
                            Order
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Business Photos Gallery */}
          {supplier.galleryImages.length > 0 && (
            <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-4">
              <h2 className="font-heading text-lg font-bold text-[#181424]">
                Workshop & Sample Photographs
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {supplier.galleryImages.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="h-36 rounded-lg overflow-hidden border border-[#E6E2EE]"
                  >
                    <ResilientImage
                      src={img}
                      alt={`${supplier.businessName} photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Customer Reviews (Clearly marked as sample data) */}
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-[#181424]">
                Retailer Reviews & Feedback
              </h2>
              <span className="text-xs text-[#5C556E]">Sample Demonstration Data</span>
            </div>
            {supplier.reviews.length === 0 ? (
              <p className="text-sm text-[#5C556E]">
                No sample retailer reviews recorded yet for this supplier.
              </p>
            ) : (
              <div className="space-y-3">
                {supplier.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm font-bold text-[#181424]">
                        {rev.authorName} ·{' '}
                        <span className="font-normal text-[#5C556E]">{rev.authorBusiness}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#181424] tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#DE4883] fill-current" />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-sm text-[#5C556E]">{rev.comment}</p>
                    <p className="text-[11px] text-[#7B748F]">
                      {rev.date} · Sample Review Record
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar Info */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-4">
            <h2 className="font-heading text-base font-bold text-[#181424]">
              Business & Contact Details
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5 text-[#5C556E]">
                <Mail className="w-4 h-4 text-[#6A2AA9] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#7B748F]">Business Email</p>
                  <p className="text-[#181424] font-medium break-all">{supplier.contactEmail}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[#5C556E]">
                <Phone className="w-4 h-4 text-[#6A2AA9] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#7B748F]">Phone / Viber</p>
                  <p className="text-[#181424] font-medium tabular-nums">{supplier.contactPhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[#5C556E]">
                <Clock className="w-4 h-4 text-[#6A2AA9] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#7B748F]">Operating Hours & Lead Time</p>
                  <p className="text-[#181424] font-medium">{supplier.operatingHours}</p>
                  <p className="text-xs text-[#5C556E] mt-0.5">
                    Lead Time: {supplier.leadTimeDays}
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openQuoteModal(undefined)}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors"
            >
              Send General Inquiry
            </button>
          </div>

          <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#16A085]" />
              <h2 className="font-heading text-base font-bold text-[#181424]">
                Verification Record
              </h2>
            </div>
            <VerificationBadge status={supplier.verificationStatus} />
            {supplier.verificationSubmission ? (
              <div className="text-xs text-[#5C556E] space-y-1.5 pt-2 border-t border-[#E6E2EE]">
                <p>
                  <strong className="text-[#181424]">Business Reg / DTI / SEC:</strong>{' '}
                  {supplier.verificationSubmission.dtiOrSecNumber}
                </p>
                <p>
                  <strong className="text-[#181424]">Permit / Trade License:</strong>{' '}
                  {supplier.verificationSubmission.mayorsPermitNumber}
                </p>
                <p>{supplier.verificationSubmission.documentSummary}</p>
              </div>
            ) : (
              <p className="text-xs text-[#5C556E] leading-relaxed">
                This supplier has not yet submitted business registration documents for SukiLink
                administrator verification.
              </p>
            )}
          </div>
        </aside>
      </div>

      {showInquiryModal && (
        <InquiryModal
          supplier={supplier}
          product={inquiryProduct}
          onClose={() => setShowInquiryModal(false)}
        />
      )}

      {orderProduct && (
        <OrderModal
          supplier={supplier}
          product={orderProduct}
          onClose={() => setOrderProduct(null)}
        />
      )}

      {showReportModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowReportModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#181424]">
                Report Supplier Listing
              </h3>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#FAFAFC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                >
                  <option>Inaccurate pricing or MOQ</option>
                  <option>Unresponsive contact information</option>
                  <option>Suspected counterfeit or misleading claims</option>
                  <option>Other compliance concern</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Details *
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe the issue for SukiLink administrators..."
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#5C556E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#B91C1C] rounded-lg"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
