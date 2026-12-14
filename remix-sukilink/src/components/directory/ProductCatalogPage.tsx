import React, { useMemo, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { CLOTHING_CATEGORIES } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { ClothingCategory, ProductItem, SupplierProfile } from '../../types/sukilink';
import { ResilientImage, VerificationBadge } from '../common/BrandMark';
import { InquiryModal } from '../inquiries/InquiryModal';
import { OrderModal } from '../orders/OrderModal';

export const ProductCatalogPage: React.FC = () => {
  const { products, suppliers, viewSupplierProfile } = useSukiLink();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ClothingCategory | 'All'>('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'moq-asc'>(
    'popular'
  );
  const [quoteTarget, setQuoteTarget] = useState<{
    supplier: SupplierProfile;
    product: ProductItem;
  } | null>(null);
  const [orderTarget, setOrderTarget] = useState<{
    supplier: SupplierProfile;
    product: ProductItem;
  } | null>(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const sup = suppliers.find((s) => s.id === p.supplierId);
      if (!sup || !sup.isActive) return false;
      if (verifiedOnly && sup.verificationStatus !== 'Verified') return false;
      if (category !== 'All' && p.category !== category) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.category} ${sup.businessName} ${sup.location} ${sup.country} ${sup.supplyScope}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.indicativePrice - b.indicativePrice;
      if (sortBy === 'price-desc') return b.indicativePrice - a.indicativePrice;
      if (sortBy === 'moq-asc') return a.moq - b.moq;
      return b.views - a.views;
    });
  }, [products, suppliers, query, category, verifiedOnly, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E2EE] pb-5">
        <div>
          <p className="text-xs font-semibold text-[#6A2AA9]">
            Wholesale Garment Catalog · Indicative Prices in Philippine Pesos (₱)
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#181424] mt-1">
            Clothing Product Catalog
          </h1>
          <p className="text-sm text-[#5C556E] mt-1">
            Explore wholesale clothing items with transparent MOQs, size runs, and supplier
            verification status.
          </p>
        </div>
        <span className="text-xs text-[#5C556E] tabular-nums shrink-0">
          {filteredProducts.length} wholesale listings
        </span>
      </div>

      {/* Filters & Sort */}
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative flex items-center">
            <Search className="w-4 h-4 text-[#5C556E] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hoodies, linen dresses, 240gsm tees, denim..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6A2AA9]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ClothingCategory | 'All')}
              className="w-full px-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg bg-white"
            >
              <option value="All">All Categories</option>
              {CLOTHING_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc' | 'moq-asc')
              }
              className="w-full px-3 py-2.5 text-sm border border-[#E6E2EE] rounded-lg bg-white"
            >
              <option value="popular">Most Viewed</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="moq-asc">Lowest MOQ</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#181424] cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 accent-[#0F6E59]"
              />
              <ShieldCheck className="w-4 h-4 text-[#16A085]" />
              <span>Verified Only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-10 text-center space-y-2">
          <h2 className="font-heading text-lg font-bold text-[#181424]">
            No products match your search
          </h2>
          <p className="text-sm text-[#5C556E]">
            Try selecting All Categories or clearing your search keyword.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((prod) => {
            const sup = suppliers.find((s) => s.id === prod.supplierId);
            if (!sup) return null;
            return (
              <article
                key={prod.id}
                className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden flex flex-col hover:border-[#6A2AA9]/40 transition-colors"
              >
                <div className="h-48 bg-[#FAFAFC]">
                  <ResilientImage
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                    fallbackTitle={prod.name}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#6A2AA9]">{prod.category}</span>
                    <span className="text-[#5C556E]">{prod.availability}</span>
                  </div>

                  <h2 className="font-heading text-base font-bold text-[#181424] line-clamp-1">
                    {prod.name}
                  </h2>

                  <p className="text-xs text-[#5C556E] line-clamp-2 leading-relaxed">
                    {prod.description}
                  </p>

                  <div className="text-xs text-[#5C556E] space-y-1 pt-2 border-t border-[#E6E2EE]">
                    <p className="truncate">
                      <strong className="text-[#181424]">Sizes:</strong> {prod.sizes.join(', ')}
                    </p>
                    <p className="truncate">
                      <strong className="text-[#181424]">Colors:</strong> {prod.colors.join(', ')}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#E6E2EE] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => viewSupplierProfile(sup.id)}
                      className="text-left min-w-0 group"
                    >
                      <p className="text-xs font-semibold text-[#181424] group-hover:text-[#6A2AA9] truncate">
                        {sup.businessName}
                      </p>
                      <p className="text-[11px] text-[#5C556E] truncate mb-0.5">{sup.location}</p>
                      <VerificationBadge status={sup.verificationStatus} />
                    </button>
                    <div className="text-right tabular-nums shrink-0">
                      <p className="font-heading text-lg font-bold text-[#181424]">
                        ₱{prod.indicativePrice.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-[#5C556E]">
                        {prod.priceUnit} · MOQ {prod.moq}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 flex items-center gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => setOrderTarget({ supplier: sup, product: prod })}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg transition-colors whitespace-nowrap"
                    >
                      Order Now
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteTarget({ supplier: sup, product: prod })}
                      className="py-2 px-3 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 hover:bg-[#F3ECFA] rounded-lg transition-colors whitespace-nowrap"
                    >
                      Request Quote
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {quoteTarget && (
        <InquiryModal
          supplier={quoteTarget.supplier}
          product={quoteTarget.product}
          onClose={() => setQuoteTarget(null)}
        />
      )}

      {orderTarget && (
        <OrderModal
          supplier={orderTarget.supplier}
          product={orderTarget.product}
          onClose={() => setOrderTarget(null)}
        />
      )}
    </div>
  );
};
