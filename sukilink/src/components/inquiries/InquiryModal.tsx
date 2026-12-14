import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { ProductItem, SupplierProfile } from '../../types/sukilink';
import { VerificationBadge } from '../common/BrandMark';

export const InquiryModal: React.FC<{
  supplier: SupplierProfile;
  product?: ProductItem;
  onClose: () => void;
}> = ({ supplier, product, onClose }) => {
  const { currentUser, sendInquiry, logout, navigateTo } = useSukiLink();
  const [inquiryType, setInquiryType] = useState<
    'Product Availability' | 'Wholesale Pricing' | 'Quotation Request'
  >(product ? 'Quotation Request' : 'Wholesale Pricing');
  const [subject, setSubject] = useState(
    product
      ? `Quotation inquiry for ${product.name}`
      : `Wholesale sourcing inquiry for ${supplier.businessName}`
  );
  const [requestedQuantity, setRequestedQuantity] = useState(
    product ? product.moq : supplier.minOrderQuantity
  );
  const [specifications, setSpecifications] = useState(
    product
      ? `Sizes: ${product.sizes.slice(0, 3).join(', ')} · Preferred colors: ${product.colors
          .slice(0, 2)
          .join(', ')}`
      : ''
  );
  const [messageBody, setMessageBody] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isCustomer = currentUser?.role === 'buyer';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !messageBody.trim()) return;
    const ok = sendInquiry({
      supplierId: supplier.id,
      productId: product?.id,
      productName: product?.name,
      subject,
      inquiryType,
      requestedQuantity: Math.max(1, requestedQuantity),
      specifications,
      messageBody,
    });
    if (ok) setSubmitted(true);
  };

  const goToBuyerInquiries = () => {
    onClose();
    navigateTo('buyer-inquiries');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E6E2EE] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E2EE] pb-4">
          <div>
            <VerificationBadge status={supplier.verificationStatus} />
            <h2 className="font-heading text-lg font-bold text-[#181424] mt-1">
              {submitted ? 'Inquiry Sent Successfully' : `Contact ${supplier.businessName}`}
            </h2>
            {product && !submitted && (
              <p className="text-xs text-[#6A2AA9] font-medium mt-0.5">
                Regarding: {product.name} (Indicative ₱{product.indicativePrice.toLocaleString()}{' '}
                {product.priceUnit})
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5C556E] hover:bg-[#FAFAFC]"
            aria-label="Close inquiry modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isCustomer ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-[#F3ECFA]/60 border border-[#6A2AA9]/20 space-y-1.5">
              <p className="text-sm font-bold text-[#181424]">
                {currentUser
                  ? 'Customer Account Required for Inquiries'
                  : 'Sign In as a Customer to Send Inquiries'}
              </p>
              <p className="text-xs text-[#5C556E] leading-relaxed">
                {currentUser
                  ? `You are signed into the ${currentUser.role === 'supplier' ? 'Supplier Portal' : 'Admin Console'}. Log out and sign in through the Customer Portal to contact suppliers.`
                  : 'Log in or register a free Customer store account so suppliers can reply directly with formal Philippine Peso quotations.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    logout();
                    navigateTo('auth-buyer');
                  }}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg"
                >
                  Log Out & Go to Customer Login
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigateTo('auth-buyer');
                  }}
                  className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg"
                >
                  Customer Log In / Register
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 px-4 text-xs font-semibold text-[#5C556E] border border-[#E6E2EE] rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : submitted ? (
          <div className="space-y-5 py-2">
            <div className="p-4 rounded-xl bg-[#E3FAF4] border border-[#64DABC] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#0F6E59] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#0F6E59]">
                  Your {inquiryType.toLowerCase()} has been delivered to {supplier.businessName}.
                </p>
                <p className="text-xs text-[#181424] leading-relaxed">
                  Status is now <strong>Pending</strong> ({requestedQuantity} pcs). The supplier can
                  reply or send back a formal Philippine Peso (₱) quotation.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#5C556E]">What would you like to do next?</p>
              <button
                type="button"
                onClick={goToBuyerInquiries}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors"
              >
                <span>Track in My Customer Inquiries</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 text-xs font-semibold text-[#5C556E] hover:text-[#181424]"
              >
                Keep Browsing Suppliers
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-[#5C556E] bg-[#FAFAFC] border border-[#E6E2EE] rounded-lg px-3 py-2">
              Enter your target quantity and garment notes below so the supplier can prepare an
              accurate wholesale quote.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Inquiry Type
                </label>
                <select
                  value={inquiryType}
                  onChange={(e) =>
                    setInquiryType(
                      e.target.value as
                        | 'Product Availability'
                        | 'Wholesale Pricing'
                        | 'Quotation Request'
                    )
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                >
                  <option value="Quotation Request">Quotation Request</option>
                  <option value="Wholesale Pricing">Wholesale Pricing</option>
                  <option value="Product Availability">Product Availability</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Target Quantity (pcs/bundles)
                </label>
                <input
                  type="number"
                  min={1}
                  value={requestedQuantity}
                  onChange={(e) => setRequestedQuantity(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">Subject *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Size Breakdown, Colors & Specifications
              </label>
              <input
                type="text"
                value={specifications}
                onChange={(e) => setSpecifications(e.target.value)}
                placeholder="e.g. 20 S, 40 M, 40 L in Ivory and Sage; neck label printing needed"
                className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Message to Supplier *
              </label>
              <textarea
                rows={3}
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Introduce your store, city/country, and any questions on stock, shipping, or wholesale tiers..."
                className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#5C556E] border border-[#E6E2EE] rounded-lg hover:bg-[#FAFAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors"
              >
                Send Inquiry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
