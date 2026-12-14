import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, MessageSquare, Send, ShoppingBag } from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { InquiryRecord, InquiryStatus, ProductItem } from '../../types/sukilink';
import { InquiryStatusLabel, VerificationBadge } from '../common/BrandMark';
import { OrderModal } from '../orders/OrderModal';

const ALL_STATUSES: InquiryStatus[] = [
  'Pending',
  'Responded',
  'Quotation Sent',
  'Accepted',
  'Declined',
  'Closed',
];

export const InquiryManager: React.FC<{
  mode: 'buyer' | 'supplier';
  quotationsOnly?: boolean;
}> = ({ mode, quotationsOnly = false }) => {
  const {
    currentUser,
    inquiries,
    suppliers,
    products,
    replyToInquiry,
    sendQuotation,
    updateInquiryStatus,
    viewSupplierProfile,
    navigateTo,
  } = useSukiLink();

  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [orderInquiry, setOrderInquiry] = useState<InquiryRecord | null>(null);

  // Quotation form state (supplier)
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [unitPrice, setUnitPrice] = useState(160);
  const [quoteQty, setQuoteQty] = useState(50);
  const [leadTime, setLeadTime] = useState('5 business days');
  const [validUntil, setValidUntil] = useState('2026-12-15');
  const [terms, setTerms] = useState('50% downpayment upon order confirmation, 50% prior to dispatch.');

  if (!currentUser) return null;

  const scopedInquiries = inquiries.filter((inq) => {
    const matchesOwner =
      mode === 'buyer'
        ? inq.buyerId === currentUser.id
        : inq.supplierId === currentUser.supplierId;
    if (!matchesOwner) return false;
    if (quotationsOnly) {
      return (
        inq.inquiryType === 'Quotation Request' ||
        inq.quotation !== undefined ||
        inq.status === 'Quotation Sent' ||
        inq.status === 'Accepted'
      );
    }
    return true;
  });

  const filtered = scopedInquiries.filter((inq) =>
    statusFilter === 'All' ? true : inq.status === statusFilter
  );

  const activeInquiry =
    filtered.find((i) => i.id === selectedId) || filtered[0] || null;
  const activeSupplier = activeInquiry
    ? suppliers.find((s) => s.id === activeInquiry.supplierId)
    : null;

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInquiry || !replyText.trim()) return;
    replyToInquiry(activeInquiry.id, replyText);
    setReplyText('');
  };

  const handleSendQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInquiry) return;
    sendQuotation(activeInquiry.id, {
      unitPrice: Math.max(1, unitPrice),
      quantity: Math.max(1, quoteQty),
      leadTime,
      validUntil,
      terms,
    });
    setShowQuoteForm(false);
  };

  const activeStage = !activeInquiry
    ? 0
    : activeInquiry.status === 'Pending'
      ? 1
      : activeInquiry.status === 'Responded'
        ? 2
        : activeInquiry.status === 'Quotation Sent'
          ? 3
          : 4;

  const stageItems = [
    { step: 1, title: '1. Buyer Inquires', sub: 'Status: Pending' },
    { step: 2, title: '2. Supplier Replies', sub: 'Status: Responded' },
    { step: 3, title: '3. Formal ₱ Quote', sub: 'Status: Quotation Sent' },
    { step: 4, title: '4. Final Decision', sub: 'Accepted / Declined / Closed' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#181424]">
            How Inquiries & Quotations Work
          </span>
          {activeInquiry && (
            <span className="text-[#6A2AA9] font-semibold">
              Selected Thread: Stage {activeStage} of 4 ({activeInquiry.status})
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {stageItems.map((item) => {
            const isActive = activeStage === item.step;
            const isCompleted = activeStage > item.step;
            return (
              <div
                key={item.step}
                className={`px-3 py-2 rounded-lg border text-xs transition-colors ${
                  isActive
                    ? 'bg-[#F3ECFA] border-[#6A2AA9] text-[#181424]'
                    : isCompleted
                      ? 'bg-[#E3FAF4]/60 border-[#64DABC] text-[#0F6E59]'
                      : 'bg-[#FAFAFC] border-[#E6E2EE] text-[#5C556E]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-semibold">
                  <span>{item.title}</span>
                  {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-[#0F6E59] shrink-0" />}
                </div>
                <p className="text-[11px] opacity-85 mt-0.5">{item.sub}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#E6E2EE] rounded-lg">
          <button
            type="button"
            onClick={() => setStatusFilter('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              statusFilter === 'All'
                ? 'bg-[#6A2AA9] text-white'
                : 'text-[#5C556E] hover:text-[#181424]'
            }`}
          >
            All ({scopedInquiries.length})
          </button>
          {ALL_STATUSES.map((st) => {
            const count = scopedInquiries.filter((i) => i.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
                  statusFilter === st
                    ? 'bg-[#6A2AA9] text-white'
                    : 'text-[#5C556E] hover:text-[#181424]'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-10 text-center space-y-3">
          <MessageSquare className="w-8 h-8 text-[#6A2AA9] mx-auto opacity-75" />
          <h3 className="font-heading text-lg font-bold text-[#181424]">
            No {quotationsOnly ? 'quotations' : 'inquiries'} matching this filter
          </h3>
          <p className="text-sm text-[#5C556E] max-w-md mx-auto">
            {mode === 'buyer'
              ? 'Explore the SukiLink directory to connect with verified clothing suppliers and request wholesale quotations.'
              : 'Incoming buyer inquiries and quotation requests will appear here once business owners reach out.'}
          </p>
          {mode === 'buyer' && (
            <button
              type="button"
              onClick={() => navigateTo('directory')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#DE4883] rounded-lg"
            >
              Find Suppliers
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Inquiry List */}
          <div className="lg:col-span-5 bg-white border border-[#E6E2EE] rounded-xl divide-y divide-[#E6E2EE] overflow-hidden">
            {filtered.map((inq) => {
              const sup = suppliers.find((s) => s.id === inq.supplierId);
              const selected = activeInquiry?.id === inq.id;
              return (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(inq.id);
                    setShowQuoteForm(false);
                    setQuoteQty(inq.requestedQuantity);
                  }}
                  className={`w-full text-left p-4 transition-colors space-y-2 ${
                    selected ? 'bg-[#F3ECFA]/60' : 'hover:bg-[#FAFAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#6A2AA9] truncate">
                      {mode === 'buyer'
                        ? sup?.businessName || 'Supplier'
                        : `${inq.buyerBusiness} (${inq.buyerName})`}
                    </span>
                    <InquiryStatusLabel status={inq.status} />
                  </div>
                  <p className="font-heading text-sm font-bold text-[#181424] line-clamp-1">
                    {inq.subject}
                  </p>
                  <div className="text-xs text-[#5C556E] flex items-center justify-between gap-2 tabular-nums">
                    <span>
                      {inq.inquiryType} · {inq.requestedQuantity} pcs
                    </span>
                    <span>{inq.updatedAt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Thread & Quotation Workspace */}
          {activeInquiry && (
            <div className="lg:col-span-7 bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E6E2EE]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <InquiryStatusLabel status={activeInquiry.status} />
                    <span className="text-xs text-[#5C556E]">{activeInquiry.inquiryType}</span>
                    {activeSupplier && mode === 'buyer' && (
                      <VerificationBadge status={activeSupplier.verificationStatus} />
                    )}
                  </div>
                  <h2 className="font-heading text-xl font-bold text-[#181424]">
                    {activeInquiry.subject}
                  </h2>
                  <p className="text-xs text-[#5C556E] tabular-nums">
                    {mode === 'buyer' ? (
                      <>
                        Supplier:{' '}
                        <button
                          type="button"
                          onClick={() => viewSupplierProfile(activeInquiry.supplierId)}
                          className="font-semibold text-[#6A2AA9] hover:underline"
                        >
                          {activeSupplier?.businessName}
                        </button>
                      </>
                    ) : (
                      <>
                        Buyer: <strong className="text-[#181424]">{activeInquiry.buyerBusiness}</strong>{' '}
                        ({activeInquiry.buyerName})
                      </>
                    )}{' '}
                    · Requested Qty: {activeInquiry.requestedQuantity} pcs
                  </p>
                </div>

                {mode === 'supplier' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={activeInquiry.status}
                      onChange={(e) =>
                        updateInquiryStatus(activeInquiry.id, e.target.value as InquiryStatus)
                      }
                      aria-label="Update inquiry status"
                      className="px-3 py-1.5 text-xs font-semibold border border-[#E6E2EE] rounded-lg bg-white"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          Status: {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setQuoteQty(activeInquiry.requestedQuantity);
                        setShowQuoteForm((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{activeInquiry.quotation ? 'Revise Quotation' : 'Send Quotation'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Contextual What's Next Hint */}
              <div className="px-3.5 py-2.5 rounded-lg bg-[#F3ECFA]/55 border border-[#E0D1F4] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#181424]">
                  <strong className="text-[#6A2AA9]">Next Step: </strong>
                  {mode === 'buyer'
                    ? activeInquiry.status === 'Quotation Sent'
                      ? 'Review the Formal Wholesale Quotation below and click Accept or Decline.'
                      : activeInquiry.status === 'Accepted'
                        ? 'Quotation accepted! Coordinate pickup or delivery details with the supplier.'
                        : 'Waiting on supplier reply. Switch to Supplier in the top bar to reply & quote.'
                    : activeInquiry.status === 'Pending' || activeInquiry.status === 'Responded'
                      ? 'Click "Send Quotation" above to issue a formal ₱ offer, or reply in the chat below.'
                      : activeInquiry.status === 'Quotation Sent'
                        ? 'Quote sent! Switch to Buyer in the top bar to accept or decline this offer.'
                        : `This inquiry is currently marked ${activeInquiry.status}.`}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#6A2AA9] shrink-0 hidden sm:block" />
              </div>

              {/* Specifications */}
              {(activeInquiry.productName || activeInquiry.specifications) && (
                <div className="p-3.5 rounded-lg bg-[#FAFAFC] border border-[#E6E2EE] text-xs space-y-1">
                  {activeInquiry.productName && (
                    <p>
                      <span className="font-semibold text-[#181424]">Product:</span>{' '}
                      <span className="text-[#5C556E]">{activeInquiry.productName}</span>
                    </p>
                  )}
                  {activeInquiry.specifications && (
                    <p>
                      <span className="font-semibold text-[#181424]">Specifications:</span>{' '}
                      <span className="text-[#5C556E]">{activeInquiry.specifications}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Formal Quotation Summary Box */}
              {activeInquiry.quotation && (
                <div className="p-4 rounded-xl bg-[#E3FAF4]/60 border border-[#64DABC] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold text-[#0F6E59]">
                      Formal Wholesale Quotation
                    </span>
                    <span className="text-xs text-[#0F6E59] tabular-nums">
                      Valid until {activeInquiry.quotation.validUntil}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
                    <div>
                      <p className="text-[#5C556E]">Unit Price</p>
                      <p className="font-bold text-sm text-[#181424]">
                        ₱{activeInquiry.quotation.unitPrice.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5C556E]">Quantity</p>
                      <p className="font-bold text-sm text-[#181424]">
                        {activeInquiry.quotation.quantity} pcs
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5C556E]">Total Estimate</p>
                      <p className="font-bold text-sm text-[#6A2AA9]">
                        ₱{activeInquiry.quotation.totalAmount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#181424]">
                    <strong>Lead Time:</strong> {activeInquiry.quotation.leadTime} ·{' '}
                    <strong>Terms:</strong> {activeInquiry.quotation.terms}
                  </p>

                  {mode === 'buyer' && activeInquiry.status === 'Quotation Sent' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => updateInquiryStatus(activeInquiry.id, 'Accepted')}
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0F6E59] hover:bg-[#0B5545] rounded-lg"
                      >
                        Accept Quotation
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderInquiry(activeInquiry)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Accept & Place Order</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateInquiryStatus(activeInquiry.id, 'Declined')}
                        className="px-4 py-1.5 text-xs font-semibold text-[#B91C1C] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg"
                      >
                        Decline Quotation
                      </button>
                    </div>
                  )}

                  {mode === 'buyer' && activeInquiry.status === 'Accepted' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setOrderInquiry(activeInquiry)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Place Wholesale Order from Quote</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Supplier Quotation Builder */}
              {mode === 'supplier' && showQuoteForm && (
                <form
                  onSubmit={handleSendQuote}
                  className="p-4 rounded-xl bg-[#FAFAFC] border border-[#6A2AA9]/30 space-y-3"
                >
                  <h3 className="font-heading text-sm font-bold text-[#6A2AA9]">
                    Prepare Wholesale Quotation
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#181424] mb-1">
                        Unit Price (₱)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white tabular-nums"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#181424] mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={quoteQty}
                        onChange={(e) => setQuoteQty(Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white tabular-nums"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#181424] mb-1">
                        Valid Until
                      </label>
                      <input
                        type="date"
                        value={validUntil}
                        onChange={(e) => setValidUntil(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#181424] mb-1">
                        Estimated Lead Time
                      </label>
                      <input
                        type="text"
                        value={leadTime}
                        onChange={(e) => setLeadTime(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#181424] mb-1">
                        Payment / Dispatch Terms
                      </label>
                      <input
                        type="text"
                        value={terms}
                        onChange={(e) => setTerms(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                        required
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold text-[#181424] tabular-nums">
                      Total Quote: ₱{(unitPrice * quoteQty).toLocaleString()}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowQuoteForm(false)}
                        className="px-3 py-1.5 text-xs font-medium text-[#5C556E]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
                      >
                        Send Formal Quote
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Message Thread */}
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {activeInquiry.messages.map((msg) => {
                  const isMine = msg.senderRole === mode;
                  return (
                    <div
                      key={msg.id}
                      className={`p-3.5 rounded-xl text-sm ${
                        isMine
                          ? 'bg-[#F3ECFA] text-[#181424] ml-6'
                          : 'bg-[#FAFAFC] border border-[#E6E2EE] text-[#181424] mr-6'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5C556E] mb-1">
                        <span className="font-semibold text-[#181424]">{msg.senderName}</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <p className="leading-relaxed">{msg.body}</p>
                    </div>
                  );
                })}
              </div>

              {/* Reply Input */}
              {activeInquiry.status !== 'Closed' && (
                <form onSubmit={handleSendReply} className="flex gap-2 pt-2 border-t border-[#E6E2EE]">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a message to continue this inquiry..."
                    className="flex-1 px-3.5 py-2.5 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              )}

              {mode === 'buyer' && activeInquiry.status !== 'Closed' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => updateInquiryStatus(activeInquiry.id, 'Closed')}
                    className="text-xs font-medium text-[#5C556E] hover:text-[#181424] underline"
                  >
                    Mark Inquiry as Closed
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {orderInquiry &&
        (() => {
          const orderSup = suppliers.find((s) => s.id === orderInquiry.supplierId);
          if (!orderSup) return null;
          const orderProd: ProductItem | undefined = orderInquiry.productId
            ? products.find((p) => p.id === orderInquiry.productId)
            : undefined;
          return (
            <OrderModal
              supplier={orderSup}
              product={orderProd}
              inquiry={orderInquiry}
              onClose={() => setOrderInquiry(null)}
            />
          );
        })()}
    </div>
  );
};
