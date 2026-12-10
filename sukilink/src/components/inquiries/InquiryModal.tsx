import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { ProductItem, SupplierProfile } from '../../types/sukilink';
import { VerificationBadge } from '../common/BrandMark';

export const InquiryModal: React.FC<{
  supplier: SupplierProfile;
  product?: ProductItem;
  onClose: () => void;
}> = ({ supplier, product, onClose }) => {
  const { sendInquiry } = useSukiLink();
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
    if (ok) onClose();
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
              Contact {supplier.businessName}
            </h2>
            {product && (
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

        <form onSubmit={handleSubmit} className="space-y-4">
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
              placeholder="Introduce your store, target delivery city, and any questions on stock or wholesale tiers..."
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
      </div>
    </div>
  );
};
