import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useSukiLink } from '../../context/SukiLinkContext';
import { OrderStatus } from '../../types/sukilink';
import { VerificationBadge } from '../common/BrandMark';

const ORDER_FILTERS: (OrderStatus | 'All')[] = [
  'All',
  'Pending Confirmation',
  'Confirmed',
  'In Production',
  'Ready for Pickup / Delivery',
  'Completed',
  'Cancelled',
];

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  'Pending Confirmation': 'text-[#9A5B00] bg-[#FEF3C7] border-[#FDE68A]',
  Confirmed: 'text-[#6A2AA9] bg-[#F3ECFA] border-[#E0D1F4]',
  'In Production': 'text-[#1D4ED8] bg-[#DBEAFE] border-[#BFDBFE]',
  'Ready for Pickup / Delivery': 'text-[#0F6E59] bg-[#E3FAF4] border-[#64DABC]',
  Completed: 'text-[#0F6E59] bg-[#D1FAE5] border-[#A7F3D0]',
  Cancelled: 'text-[#B91C1C] bg-[#FEE2E2] border-[#FECACA]',
};

export const OrderManager: React.FC<{ mode: 'buyer' | 'supplier' }> = ({ mode }) => {
  const {
    currentUser,
    orders,
    suppliers,
    updateOrderStatus,
    viewSupplierProfile,
    navigateTo,
  } = useSukiLink();

  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!currentUser) return null;

  const scopedOrders = orders.filter((ord) =>
    mode === 'buyer'
      ? ord.buyerId === currentUser.id
      : ord.supplierId === currentUser.supplierId
  );

  const filtered = scopedOrders.filter((ord) =>
    statusFilter === 'All' ? true : ord.status === statusFilter
  );

  const activeOrder = filtered.find((o) => o.id === selectedId) || filtered[0] || null;
  const activeSupplier = activeOrder
    ? suppliers.find((s) => s.id === activeOrder.supplierId)
    : null;

  const activeStage = !activeOrder
    ? 0
    : activeOrder.status === 'Pending Confirmation'
      ? 1
      : activeOrder.status === 'Confirmed'
        ? 2
        : activeOrder.status === 'In Production'
          ? 3
          : activeOrder.status === 'Ready for Pickup / Delivery'
            ? 4
            : activeOrder.status === 'Completed'
              ? 5
              : 0;

  const stages = [
    { step: 1, title: '1. Order Placed', sub: 'Pending Confirmation' },
    { step: 2, title: '2. Confirmed', sub: 'Supplier Accepted' },
    { step: 3, title: '3. In Production', sub: 'Packing / Sewing' },
    { step: 4, title: '4. Ready / Delivery', sub: 'Pickup or Courier' },
    { step: 5, title: '5. Completed', sub: 'Order Received' },
  ];

  const nextSupplierAction = (): { label: string; nextStatus: OrderStatus } | null => {
    if (!activeOrder) return null;
    if (activeOrder.status === 'Pending Confirmation') {
      return { label: 'Confirm Wholesale Order', nextStatus: 'Confirmed' };
    }
    if (activeOrder.status === 'Confirmed') {
      return { label: 'Move to Production / Packing', nextStatus: 'In Production' };
    }
    if (activeOrder.status === 'In Production') {
      return {
        label: 'Mark Ready for Pickup / Delivery',
        nextStatus: 'Ready for Pickup / Delivery',
      };
    }
    if (activeOrder.status === 'Ready for Pickup / Delivery') {
      return { label: 'Mark Order Completed', nextStatus: 'Completed' };
    }
    return null;
  };

  const supplierAction = mode === 'supplier' ? nextSupplierAction() : null;

  return (
    <div className="space-y-6">
      {/* 5-Stage Visual Order Progress Guide */}
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#181424]">Wholesale Order Lifecycle</span>
          {activeOrder && activeOrder.status !== 'Cancelled' && (
            <span className="text-[#6A2AA9] font-semibold">
              {activeOrder.orderNumber}: Stage {activeStage} of 5 ({activeOrder.status})
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {stages.map((st) => {
            const isCurrent = activeStage === st.step;
            const isDone = activeStage > st.step || activeOrder?.status === 'Completed';
            return (
              <div
                key={st.step}
                className={`px-3 py-2 rounded-lg border text-xs transition-colors ${
                  isCurrent && activeOrder?.status !== 'Completed'
                    ? 'bg-[#F3ECFA] border-[#6A2AA9] text-[#181424]'
                    : isDone
                      ? 'bg-[#E3FAF4]/60 border-[#64DABC] text-[#0F6E59]'
                      : 'bg-[#FAFAFC] border-[#E6E2EE] text-[#5C556E]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-semibold">
                  <span className="truncate">{st.title}</span>
                  {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-[#0F6E59] shrink-0" />}
                </div>
                <p className="text-[11px] opacity-85 mt-0.5 truncate">{st.sub}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#E6E2EE] rounded-lg w-fit max-w-full">
        {ORDER_FILTERS.map((st) => {
          const count =
            st === 'All'
              ? scopedOrders.length
              : scopedOrders.filter((o) => o.status === st).length;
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

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-10 text-center space-y-3">
          <ShoppingBag className="w-8 h-8 text-[#6A2AA9] mx-auto opacity-75" />
          <h3 className="font-heading text-lg font-bold text-[#181424]">
            No wholesale orders matching this filter
          </h3>
          <p className="text-sm text-[#5C556E] max-w-md mx-auto">
            {mode === 'buyer'
              ? 'Browse the Product Catalog or open any local, national, or global supplier profile to place your first wholesale order.'
              : 'Orders placed by retail buyers will appear here for confirmation and fulfillment.'}
          </p>
          {mode === 'buyer' && (
            <button
              type="button"
              onClick={() => navigateTo('catalog')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#DE4883] rounded-lg"
            >
              Browse Product Catalog
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Orders List */}
          <div className="lg:col-span-5 bg-white border border-[#E6E2EE] rounded-xl divide-y divide-[#E6E2EE] overflow-hidden">
            {filtered.map((ord) => {
              const selected = activeOrder?.id === ord.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSelectedId(ord.id)}
                  className={`w-full text-left p-4 transition-colors space-y-2 ${
                    selected ? 'bg-[#F3ECFA]/60' : 'hover:bg-[#FAFAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#6A2AA9] tabular-nums">
                      {ord.orderNumber}
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border whitespace-nowrap ${ORDER_STATUS_STYLES[ord.status]}`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <p className="font-heading text-sm font-bold text-[#181424] line-clamp-1">
                    {ord.productName}
                  </p>
                  <div className="text-xs text-[#5C556E] flex items-center justify-between gap-2 tabular-nums">
                    <span className="truncate">
                      {mode === 'buyer' ? ord.supplierName : ord.buyerBusiness}
                    </span>
                    <span className="font-semibold text-[#181424] shrink-0">
                      {ord.quantity} pcs · ₱{ord.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Order Detail */}
          {activeOrder && (
            <div className="lg:col-span-7 bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E6E2EE]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md border whitespace-nowrap ${ORDER_STATUS_STYLES[activeOrder.status]}`}
                    >
                      {activeOrder.status}
                    </span>
                    <span className="text-xs text-[#5C556E] tabular-nums">
                      Placed {activeOrder.createdAt}
                    </span>
                    {activeSupplier && mode === 'buyer' && (
                      <VerificationBadge status={activeSupplier.verificationStatus} />
                    )}
                  </div>
                  <h2 className="font-heading text-xl font-bold text-[#181424]">
                    {activeOrder.productName}
                  </h2>
                  <p className="text-xs text-[#5C556E]">
                    {mode === 'buyer' ? (
                      <>
                        Supplier:{' '}
                        <button
                          type="button"
                          onClick={() => viewSupplierProfile(activeOrder.supplierId)}
                          className="font-semibold text-[#6A2AA9] hover:underline"
                        >
                          {activeOrder.supplierName}
                        </button>
                      </>
                    ) : (
                      <>
                        Buyer: <strong className="text-[#181424]">{activeOrder.buyerBusiness}</strong>{' '}
                        ({activeOrder.buyerName})
                      </>
                    )}
                  </p>
                </div>

                {/* Role Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {supplierAction && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(activeOrder.id, supplierAction.nextStatus)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F6E59] hover:bg-[#0B5545] rounded-lg"
                    >
                      <span>{supplierAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {mode === 'buyer' && activeOrder.status === 'Ready for Pickup / Delivery' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(activeOrder.id, 'Completed')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F6E59] hover:bg-[#0B5545] rounded-lg"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Order Received</span>
                    </button>
                  )}

                  {activeOrder.status === 'Pending Confirmation' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(activeOrder.id, 'Cancelled')}
                      className="px-3.5 py-2 text-xs font-semibold text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Next Step Prompt */}
              <div className="px-3.5 py-2.5 rounded-lg bg-[#F3ECFA]/55 border border-[#E0D1F4] text-xs text-[#181424]">
                <strong className="text-[#6A2AA9]">Next Step: </strong>
                {mode === 'buyer'
                  ? activeOrder.status === 'Pending Confirmation'
                    ? 'Waiting for the supplier to confirm your order. Switch to Supplier in the top bar to confirm & process it.'
                    : activeOrder.status === 'Ready for Pickup / Delivery'
                      ? 'Your wholesale batch is ready! Click "Mark Order Received" once collected or delivered.'
                      : activeOrder.status === 'Completed'
                        ? 'Order completed! You can reorder anytime from this supplier’s profile.'
                        : `Your order is currently ${activeOrder.status}.`
                  : supplierAction
                    ? `Click "${supplierAction.label}" above to advance this order and notify ${activeOrder.buyerBusiness}.`
                    : `This order is currently ${activeOrder.status}.`}
              </div>

              {/* Itemized Specifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] space-y-2">
                  <p className="font-bold text-[#181424] flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#6A2AA9]" />
                    <span>Garment Specifications</span>
                  </p>
                  <p className="text-[#5C556E]">
                    <strong className="text-[#181424]">Sizes:</strong>{' '}
                    {activeOrder.selectedSizes.join(', ')}
                  </p>
                  <p className="text-[#5C556E]">
                    <strong className="text-[#181424]">Colors:</strong>{' '}
                    {activeOrder.selectedColors.join(', ')}
                  </p>
                  {activeOrder.notes && (
                    <p className="text-[#5C556E]">
                      <strong className="text-[#181424]">Notes:</strong> {activeOrder.notes}
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] space-y-2">
                  <p className="font-bold text-[#181424] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#DE4883]" />
                    <span>Fulfillment & Payment</span>
                  </p>
                  <p className="text-[#5C556E]">
                    <strong className="text-[#181424]">Method:</strong>{' '}
                    {activeOrder.fulfillmentMethod}
                  </p>
                  <p className="text-[#5C556E] flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#6A2AA9]" />
                    <span>{activeOrder.deliveryAddress}</span>
                  </p>
                  <p className="text-[#5C556E]">
                    <strong className="text-[#181424]">Payment:</strong>{' '}
                    {activeOrder.paymentMethod}
                  </p>
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="p-4 rounded-xl bg-[#E3FAF4]/50 border border-[#64DABC] space-y-2 text-xs tabular-nums">
                <div className="flex justify-between text-[#5C556E]">
                  <span>
                    Garments ({activeOrder.quantity} pcs × ₱{activeOrder.unitPrice.toLocaleString()})
                  </span>
                  <span className="font-semibold text-[#181424]">
                    ₱{(activeOrder.unitPrice * activeOrder.quantity).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-[#5C556E]">
                  <span>{activeOrder.fulfillmentMethod}</span>
                  <span className="font-semibold text-[#181424]">
                    {activeOrder.deliveryFee === 0
                      ? '₱0'
                      : `₱${activeOrder.deliveryFee.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#64DABC]/50 text-sm font-bold text-[#181424]">
                  <span>Total Order Amount</span>
                  <span className="text-[#0F6E59]">
                    ₱{activeOrder.totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
