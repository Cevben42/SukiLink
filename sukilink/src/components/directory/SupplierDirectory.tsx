import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Heart,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CLOTHING_CATEGORIES } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { ClothingCategory, SupplierProfile, SupplierType } from '../../types/sukilink';
import { ResilientImage, VerificationBadge } from '../common/BrandMark';
import { InquiryModal } from '../inquiries/InquiryModal';

export const SupplierDirectory: React.FC = () => {
  const {
    suppliers,
    directorySearch,
    setDirectorySearch,
    directoryCategory,
    setDirectoryCategory,
    viewSupplierProfile,
    favoriteSupplierIds,
    toggleFavorite,
    compareSupplierIds,
    toggleCompareSupplier,
    clearCompare,
  } = useSukiLink();

  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<SupplierType | 'All'>('All');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [maxMoq, setMaxMoq] = useState<string>('All');
  const [inquirySupplier, setInquirySupplier] = useState<SupplierProfile | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const regions = useMemo(() => {
    const set = new Set(suppliers.filter((s) => s.isActive).map((s) => s.region));
    return ['All', ...Array.from(set)];
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return suppliers.filter((s) => {
      if (!s.isActive) return false;
      if (verifiedOnly && s.verificationStatus !== 'Verified') return false;
      if (directoryCategory !== 'All' && !s.categories.includes(directoryCategory)) return false;
      if (locationFilter !== 'All' && s.region !== locationFilter) return false;
      if (typeFilter !== 'All' && s.supplierType !== typeFilter) return false;
      if (maxMoq !== 'All' && s.minOrderQuantity > Number(maxMoq)) return false;
      if (q) {
        const hay = `${s.businessName} ${s.location} ${s.region} ${s.supplierType} ${s.shortDescription} ${s.productRange} ${s.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    suppliers,
    directorySearch,
    directoryCategory,
    locationFilter,
    typeFilter,
    verifiedOnly,
    maxMoq,
  ]);

  const comparedSuppliers = suppliers.filter((s) => compareSupplierIds.includes(s.id));

  const resetFilters = () => {
    setDirectorySearch('');
    setDirectoryCategory('All');
    setLocationFilter('All');
    setTypeFilter('All');
    setVerifiedOnly(false);
    setMaxMoq('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E2EE] pb-5">
        <div>
          <p className="text-xs font-semibold text-[#6A2AA9]">
            SukiLink Iligan Wholesale Network · Sample Local Directory
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424] mt-1">
            Iligan City Clothing Supplier Directory
          </h1>
          <p className="text-sm text-[#5C556E] mt-1">
            Search garment manufacturers, wholesalers, and distributors across Pala-o, Poblacion,
            Tibanga, Hinaplanon, Tubod, and nearby Iligan City barangays.
          </p>
        </div>
        <div className="text-xs text-[#5C556E] tabular-nums shrink-0">
          Showing <strong className="text-[#181424]">{filteredSuppliers.length}</strong> of{' '}
          {suppliers.filter((s) => s.isActive).length} suppliers
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative flex items-center">
            <Search
              className="w-4 h-4 text-[#5C556E] absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={directorySearch}
              onChange={(e) => setDirectorySearch(e.target.value)}
              placeholder="Search supplier name, barangay (Pala-o, Tibanga), or garment..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
              aria-label="Search suppliers"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={directoryCategory}
              onChange={(e) => setDirectoryCategory(e.target.value as ClothingCategory | 'All')}
              aria-label="Filter by clothing category"
              className="w-full px-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
            >
              <option value="All">All Clothing Categories</option>
              {CLOTHING_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by location"
              className="w-full px-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Iligan City Areas' : r}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as SupplierType | 'All')}
              aria-label="Filter by supplier type"
              className="w-full px-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
            >
              <option value="All">All Types</option>
              <option value="Manufacturer">Manufacturer</option>
              <option value="Wholesaler">Wholesaler</option>
              <option value="Distributor">Distributor</option>
              <option value="OEM / Custom Maker">OEM / Custom Maker</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E2EE]">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#181424] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#0F6E59] rounded"
              />
              <ShieldCheck className="w-4 h-4 text-[#16A085]" />
              <span>Verified Suppliers Only</span>
            </label>

            <div className="flex items-center gap-2 text-xs text-[#5C556E]">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Max MOQ:</span>
              <select
                value={maxMoq}
                onChange={(e) => setMaxMoq(e.target.value)}
                aria-label="Filter by minimum order quantity"
                className="px-2.5 py-1 text-xs border border-[#E6E2EE] rounded-md bg-white text-[#181424]"
              >
                <option value="All">Any MOQ</option>
                <option value="15">Up to 15 pcs</option>
                <option value="25">Up to 25 pcs</option>
                <option value="30">Up to 30 pcs</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-[#6A2AA9] hover:underline"
          >
            Clear All Filters
          </button>
        </div>
      </div>

      {/* Compare Bar */}
      {comparedSuppliers.length > 0 && (
        <div className="bg-[#181424] text-white rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <ArrowLeftRight className="w-4 h-4 text-[#64DABC]" />
            <span className="font-semibold">
              Compare Suppliers ({comparedSuppliers.length}/3):
            </span>
            <span className="text-white/80">
              {comparedSuppliers.map((s) => s.businessName).join(' · ')}
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={clearCompare}
              className="px-3 py-1.5 text-xs text-white/80 hover:text-white"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setShowCompareModal(true)}
              disabled={comparedSuppliers.length < 2}
              className="px-4 py-1.5 text-xs font-semibold bg-[#64DABC] text-[#181424] rounded-lg disabled:opacity-40"
            >
              Compare Side-by-Side
            </button>
          </div>
        </div>
      )}

      {/* Supplier Grid */}
      {filteredSuppliers.length === 0 ? (
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-12 text-center space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#181424]">
            No suppliers match your current filters
          </h2>
          <p className="text-sm text-[#5C556E]">
            Try broadening your location, turning off Verified Only, or resetting your search terms.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] rounded-lg"
          >
            Reset Directory Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((supplier) => {
            const isFav = favoriteSupplierIds.includes(supplier.id);
            const isCompared = compareSupplierIds.includes(supplier.id);
            return (
              <article
                key={supplier.id}
                className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden flex flex-col hover:border-[#6A2AA9]/40 transition-colors"
              >
                <div className="h-40 relative bg-[#F3ECFA]">
                  <ResilientImage
                    src={supplier.coverImage}
                    alt={`${supplier.businessName} showroom cover`}
                    className="w-full h-full object-cover"
                    fallbackTitle={supplier.businessName}
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleCompareSupplier(supplier.id)}
                      title="Compare supplier"
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        isCompared
                          ? 'bg-[#6A2AA9] text-white border-[#6A2AA9]'
                          : 'bg-white/95 text-[#181424] border-[#E6E2EE] hover:border-[#6A2AA9]'
                      }`}
                    >
                      {isCompared ? 'Comparing' : 'Compare'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(supplier.id)}
                      aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                      className={`p-2 rounded-lg bg-white/95 border border-[#E6E2EE] transition-colors ${
                        isFav ? 'text-[#DE4883]' : 'text-[#5C556E] hover:text-[#DE4883]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-lg text-white font-heading font-bold text-sm flex items-center justify-center shrink-0"
                      style={{ backgroundColor: supplier.logoColor }}
                    >
                      {supplier.logoInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <VerificationBadge status={supplier.verificationStatus} />
                      <h2 className="font-heading text-lg font-bold text-[#181424] truncate mt-0.5">
                        {supplier.businessName}
                      </h2>
                    </div>
                  </div>

                  <div className="text-xs text-[#5C556E] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {supplier.location}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#181424]">{supplier.supplierType}</span>
                  </div>

                  <p className="text-xs font-medium text-[#6A2AA9]">
                    {supplier.categories.join(' · ')}
                  </p>

                  <p className="text-sm text-[#5C556E] line-clamp-2 leading-relaxed">
                    {supplier.shortDescription}
                  </p>

                  <div className="text-xs text-[#5C556E] pt-2 border-t border-[#E6E2EE] space-y-1 tabular-nums">
                    <p className="truncate">
                      <span className="font-medium text-[#181424]">Product Range:</span>{' '}
                      {supplier.productRange}
                    </p>
                    <div className="flex items-center justify-between">
                      <span>MOQ: {supplier.minOrderQuantity} pcs</span>
                      <span className="font-semibold text-[#181424]">
                        {supplier.wholesalePriceRange}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => viewSupplierProfile(supplier.id)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg transition-colors whitespace-nowrap"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setInquirySupplier(supplier)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-[#DE4883] border border-[#DE4883]/35 hover:bg-[#FDF0F5] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Contact Supplier</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {inquirySupplier && (
        <InquiryModal
          supplier={inquirySupplier}
          onClose={() => setInquirySupplier(null)}
        />
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && comparedSuppliers.length >= 2 && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowCompareModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E6E2EE] pb-3">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#181424]">
                  Supplier Comparison
                </h2>
                <p className="text-xs text-[#5C556E]">
                  Evaluate verification, location, MOQ, and wholesale range side-by-side.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#FAFAFC]"
                aria-label="Close comparison"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E2EE]">
                    <th className="py-3 pr-4 text-xs font-semibold text-[#5C556E] w-40">
                      Criteria
                    </th>
                    {comparedSuppliers.map((s) => (
                      <th key={s.id} className="py-3 px-4 font-heading font-bold text-[#181424]">
                        {s.businessName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2EE] text-xs">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Verification</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4">
                        <VerificationBadge status={s.verificationStatus} />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Supplier Type</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4 text-[#181424]">
                        {s.supplierType}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Location</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4 text-[#181424]">
                        {s.location}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Min. Order Qty</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4 font-semibold tabular-nums text-[#6A2AA9]">
                        {s.minOrderQuantity} pcs
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Wholesale Range</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4 tabular-nums text-[#181424]">
                        {s.wholesalePriceRange}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Lead Time</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4 text-[#181424]">
                        {s.leadTimeDays}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Categories</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4 text-[#5C556E]">
                        {s.categories.join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#5C556E]">Actions</td>
                    {comparedSuppliers.map((s) => (
                      <td key={s.id} className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCompareModal(false);
                            viewSupplierProfile(s.id);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
                        >
                          Open Profile
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
