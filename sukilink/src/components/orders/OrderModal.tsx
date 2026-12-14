import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShoppingBag, Truck, X } from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { InquiryRecord, ProductItem, SupplierProfile, WholesaleOrder } from '../../types/sukilink';
import { VerificationBadge } from '../common/BrandMark';

export const OrderModal: React.FC<{
  supplier: SupplierProfile;
  product?: ProductItem;
  inquiry?: InquiryRecord;
  onClose: () => void;
}> = ({ supplier, product, inquiry, onClose }) => {
  const { currentUser, placeOrder, logout, navigateTo } = useSukiLink();
  const isCustomer = currentUser?.role === 'buyer';

  const initialPrice = inquiry?.quotation?.unitPrice ?? product?.indicativePrice ?? 200;
  const minQty = product?.moq ?? supplier.minOrderQuantity ?? 1;
  const initialQty = inquiry?.quotation?.quantity ?? inquiry?.requestedQuantity ?? minQty;
  const availableSizes = product?.sizes ?? ['S', 'M', 'L', 'XL'];
  const availableColors = product?.colors ?? ['Black', 'White', 'Navy'];

  const [quantity, setQuantity] = useState<number>(initialQty);
  const [selectedSizes, setSelectedSizes] = useState<string[]>(availableSizes.slice(0, 2));
  const [selectedColors, setSelectedColors] = useState<string[]>(availableColors.slice(0, 2));
  const defaultFulfillment: WholesaleOrder['fulfillmentMethod'] =
    supplier.supplyScope === 'Global / International'
      ? 'International Freight Shipping'
      : supplier.supplyScope === 'Nationwide (Philippines)'
        ? 'Domestic Courier (Philippines)'
        : 'Workshop / Factory Pickup';
  const [fulfillmentMethod, setFulfillmentMethod] =
    useState<WholesaleOrder['fulfillmentMethod']>(defaultFulfillment);
  const [deliveryAddress, setDeliveryAddress] = useState<string>(
    currentUser?.role === 'buyer' ? currentUser.location : 'Philippines'
  );
  const [paymentMethod, setPaymentMethod] = useState<WholesaleOrder['paymentMethod']>(
    'Cash on Pickup / Delivery'
  );
  const [notes, setNotes] = useState<string>(
    inquiry ? `Order placed from quotation: ${inquiry.subject}` : ''
  );
  const [createdOrder, setCreatedOrder] = useState<WholesaleOrder | null>(null);

  const productName = inquiry?.productName || product?.name || `${supplier.businessName} Custom Batch`;
  const isVipFreeCourier =
    currentUser?.role === 'buyer' &&
    currentUser.buyerSubscription?.tier === 'subscribed' &&
    currentUser.buyerSubscription?.duration === '1_year';
  const deliveryFee =
    fulfillmentMethod === 'Domestic Courier (Philippines)'
      ? isVipFreeCourier
        ? 0
        : 120
      : fulfillmentMethod === 'International Freight Shipping'
        ? isVipFreeCourier
          ? 650
          : 850
        : 0;
  const subtotal = initialPrice * Math.max(1, quantity);
  const totalAmount = subtotal + deliveryFee;
  const belowMoq = !inquiry && quantity < minQty;

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (belowMoq) return;
    const order = placeOrder({
      supplierId: supplier.id,
      productId: product?.id || inquiry?.productId,
      productName,
      inquiryId: inquiry?.id,
      unitPrice: initialPrice,
      quantity: Math.max(1, quantity),
      selectedSizes,
      selectedColors,
      fulfillmentMethod,
      deliveryAddress:
        fulfillmentMethod === 'Workshop / Factory Pickup' ? supplier.location : deliveryAddress,
      paymentMethod,
      notes,
    });
    if (order) setCreatedOrder(order);
  };

  const goToBuyerOrders = () => {
    onClose();
    navigateTo('buyer-orders');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E6E2EE] rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E2EE] pb-4">
          <div>
            <VerificationBadge status={supplier.verificationStatus} />
            <h2 className="font-heading text-lg font-bold text-[#181424] mt-1">
              {createdOrder
                ? `Wholesale Order Confirmed (${createdOrder.orderNumber})`
                : `Place Wholesale Order — ${supplier.businessName}`}
            </h2>
            {!createdOrder && (
              <p className="text-xs text-[#6A2AA9] font-medium mt-0.5 tabular-nums">
                {productName} · ₱{initialPrice.toLocaleString()} {product?.priceUnit || 'per piece'} ·
                MOQ {minQty} pcs
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5C556E] hover:bg-[#FAFAFC]"
            aria-label="Close order modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isCustomer ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-[#F3ECFA]/60 border border-[#6A2AA9]/20 space-y-1.5">
              <p className="text-sm font-bold text-[#181424]">
                {currentUser
                  ? 'Customer Account Required to Place Orders'
                  : 'Sign In as a Customer to Place Wholesale Orders'}
              </p>
              <p className="text-xs text-[#5C556E] leading-relaxed">
                {currentUser
                  ? `You are signed into the ${currentUser.role === 'supplier' ? 'Supplier Portal' : 'Admin Console'}. Log out and sign in through the Customer Portal to place wholesale orders.`
                  : 'Log in or register a Customer store account to submit wholesale orders and track Workshop Pickup, Domestic Courier, or International Freight delivery.'}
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
        ) : createdOrder ? (
          <div className="space-y-5 py-1">
            <div className="p-4 rounded-xl bg-[#E3FAF4] border border-[#64DABC] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#0F6E59] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#0F6E59]">
                  Order {createdOrder.orderNumber} sent to {createdOrder.supplierName}
                </p>
                <p className="text-xs text-[#181424] leading-relaxed tabular-nums">
                  <strong>{createdOrder.quantity} pcs</strong> of {createdOrder.productName} · Total{' '}
                  <strong>₱{createdOrder.totalAmount.toLocaleString()}</strong> · Status is{' '}
                  <strong>Pending Confirmation</strong>.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#5C556E]">What would you like to do next?</p>
              <button
                type="button"
                onClick={goToBuyerOrders}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors"
              >
                <span>Track Order in My Customer Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 text-xs font-semibold text-[#5C556E] hover:text-[#181424]"
              >
                Keep Browsing
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Order Quantity (Min {minQty} pcs) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                  required
                />
                {belowMoq && (
                  <p className="text-[11px] text-[#B91C1C] font-medium mt-1">
                    Minimum wholesale order is {minQty} pcs. Increase quantity to proceed.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as WholesaleOrder['paymentMethod'])
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                >
                  <option value="Cash on Pickup / Delivery">Cash on Pickup / Delivery</option>
                  <option value="GCash / Maya Business">GCash / Maya Business</option>
                  <option value="Bank Transfer (50% Deposit)">Bank Transfer (50% Deposit)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-[#181424] mb-1.5">Select Sizes</p>
                <div className="flex flex-wrap gap-1.5">
                  {availableSizes.map((sz) => {
                    const active = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleItem(selectedSizes, sz, setSelectedSizes)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                          active
                            ? 'bg-[#6A2AA9] text-white border-[#6A2AA9]'
                            : 'bg-white text-[#5C556E] border-[#E6E2EE]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#181424] mb-1.5">Select Colors</p>
                <div className="flex flex-wrap gap-1.5">
                  {availableColors.map((col) => {
                    const active = selectedColors.includes(col);
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => toggleItem(selectedColors, col, setSelectedColors)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                          active
                            ? 'bg-[#DE4883] text-white border-[#DE4883]'
                            : 'bg-white text-[#5C556E] border-[#E6E2EE]'
                        }`}
                      >
                        {col}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#181424] mb-1.5">
                Fulfillment & Shipping Method
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFulfillmentMethod('Workshop / Factory Pickup')}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    fulfillmentMethod === 'Workshop / Factory Pickup'
                      ? 'border-[#6A2AA9] bg-[#F3ECFA]/60'
                      : 'border-[#E6E2EE] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#181424]">
                    <span className="inline-flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5 text-[#6A2AA9]" />
                      <span>Factory Pickup</span>
                    </span>
                    <span className="text-[#0F6E59]">Free</span>
                  </div>
                  <p className="text-[11px] text-[#5C556E] mt-1 truncate">{supplier.location}</p>
                </button>

                <button
                  type="button"
                  onClick={() => setFulfillmentMethod('Domestic Courier (Philippines)')}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    fulfillmentMethod === 'Domestic Courier (Philippines)'
                      ? 'border-[#6A2AA9] bg-[#F3ECFA]/60'
                      : 'border-[#E6E2EE] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#181424]">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#DE4883]" />
                      <span>PH Courier</span>
                    </span>
                    {isVipFreeCourier ? (
                      <span className="tabular-nums text-[#0F6E59] inline-flex items-center gap-1">
                        <span className="line-through text-[#5C556E] font-normal">₱120</span>
                        <span>₱0</span>
                      </span>
                    ) : (
                      <span className="tabular-nums text-[#181424]">₱120</span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5C556E] mt-1">
                    {isVipFreeCourier ? 'Waived via 1-Yr VIP' : 'Nationwide PH delivery'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setFulfillmentMethod('International Freight Shipping')}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    fulfillmentMethod === 'International Freight Shipping'
                      ? 'border-[#6A2AA9] bg-[#F3ECFA]/60'
                      : 'border-[#E6E2EE] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#181424]">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#0F6E59]" />
                      <span>Global Freight</span>
                    </span>
                    {isVipFreeCourier ? (
                      <span className="tabular-nums text-[#0F6E59] inline-flex items-center gap-1">
                        <span className="line-through text-[#5C556E] font-normal">₱850</span>
                        <span>₱650</span>
                      </span>
                    ) : (
                      <span className="tabular-nums text-[#181424]">₱850</span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5C556E] mt-1">
                    {isVipFreeCourier ? '₱200 VIP discount' : 'Cross-border air/sea'}
                  </p>
                </button>
              </div>
            </div>

            {fulfillmentMethod !== 'Workshop / Factory Pickup' && (
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Delivery Store / Warehouse Address *
                </label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. Street, City, Country"
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Order Notes / Size Breakdown
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. 20 M, 20 L, 10 XL; pack by colorway..."
                className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
              />
            </div>

            {/* Order Total Box */}
            <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#5C556E]">
                <span>
                  Subtotal ({quantity} pcs × ₱{initialPrice.toLocaleString()})
                </span>
                <span className="font-medium text-[#181424]">₱{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#5C556E]">
                <span>{fulfillmentMethod}</span>
                <span className="font-medium text-[#181424]">
                  {fulfillmentMethod === 'Workshop / Factory Pickup'
                    ? '₱0 (Pickup)'
                    : deliveryFee === 0
                      ? '₱0 (1-Yr VIP Free)'
                      : `₱${deliveryFee.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E6E2EE] text-sm font-bold text-[#181424]">
                <span>Total Wholesale Order</span>
                <span className="text-[#6A2AA9]">₱{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#5C556E] border border-[#E6E2EE] rounded-lg hover:bg-[#FAFAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={belowMoq}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors disabled:opacity-45"
              >
                Confirm Wholesale Order
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
