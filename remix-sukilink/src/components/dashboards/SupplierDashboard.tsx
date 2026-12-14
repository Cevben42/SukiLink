import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CheckCheck,
  Edit3,
  Eye,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CLOTHING_CATEGORIES, IMAGES } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import {
  AppView,
  ClothingCategory,
  ProductItem,
  SupplierType,
  SupplyScope,
} from '../../types/sukilink';
import { InquiryStatusLabel, ResilientImage, VerificationBadge } from '../common/BrandMark';
import { InquiryManager } from '../inquiries/InquiryManager';
import { OrderManager } from '../orders/OrderManager';
import { SupplierPromotionsView } from '../subscriptions/SupplierPromotionsView';

export const SupplierDashboard: React.FC = () => {
  const {
    currentView,
    currentUser,
    suppliers,
    products,
    inquiries,
    orders,
    notifications,
    announcements,
    navigateTo,
    viewSupplierProfile,
    updateSupplierProfile,
    submitVerification,
    addProduct,
    updateProduct,
    deleteProduct,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  } = useSukiLink();

  const supplier = suppliers.find((s) => s.id === currentUser?.supplierId) || suppliers[0];

  // Profile Editor State
  const [profileEdit, setProfileEdit] = useState({
    businessName: supplier?.businessName || '',
    location: supplier?.location || '',
    country: supplier?.country || 'Philippines',
    region: supplier?.region || '',
    supplyScope: supplier?.supplyScope || ('Nationwide (Philippines)' as SupplyScope),
    supplierType: supplier?.supplierType || ('Manufacturer' as SupplierType),
    minOrderQuantity: supplier?.minOrderQuantity || 20,
    wholesalePriceRange: supplier?.wholesalePriceRange || '',
    contactEmail: supplier?.contactEmail || '',
    contactPhone: supplier?.contactPhone || '',
    operatingHours: supplier?.operatingHours || '',
    leadTimeDays: supplier?.leadTimeDays || '',
    shortDescription: supplier?.shortDescription || '',
    fullDescription: supplier?.fullDescription || '',
    logoColor: supplier?.logoColor || '#6A2AA9',
    coverImage: supplier?.coverImage || IMAGES.heroAtelier,
    categories: supplier?.categories || (['T-Shirts'] as ClothingCategory[]),
  });

  // Verification Submission State
  const [verifForm, setVerifForm] = useState({
    dtiOrSecNumber: supplier?.verificationSubmission?.dtiOrSecNumber || '',
    mayorsPermitNumber: supplier?.verificationSubmission?.mayorsPermitNumber || '',
    birTin: supplier?.verificationSubmission?.birTin || '',
    businessAddressProof: supplier?.verificationSubmission?.businessAddressProof || supplier?.location || '',
    documentSummary:
      supplier?.verificationSubmission?.documentSummary ||
      'Business Registration Certificate, Trade / Mayor’s Permit, and Tax ID submitted for review.',
  });

  // Product Form State
  const [showResubmitForm, setShowResubmitForm] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'T-Shirts' as ClothingCategory,
    description: '',
    indicativePrice: 180,
    priceUnit: 'per piece',
    moq: 20,
    sizesText: 'S, M, L, XL',
    colorsText: 'Ivory, Charcoal, Navy',
    image: IMAGES.tees,
    availability: 'In Stock' as ProductItem['availability'],
  });

  if (!currentUser || !supplier) return null;

  const myProducts = products.filter((p) => p.supplierId === supplier.id);
  const myInquiries = inquiries.filter((i) => i.supplierId === supplier.id);
  const myOrders = orders.filter((o) => o.supplierId === supplier.id);
  const pendingInquiries = myInquiries.filter((i) => i.status === 'Pending');
  const respondedInquiries = myInquiries.filter((i) => i.status !== 'Pending');
  const totalProductViews = myProducts.reduce((sum, p) => sum + p.views, 0);
  const myNotifications = notifications.filter((n) => n.userId === currentUser.id);
  const activeAnnouncements = announcements.filter(
    (a) => a.isActive && (a.audience === 'All Users' || a.audience === 'Suppliers')
  );

  const toggleProfileCategory = (cat: ClothingCategory) => {
    setProfileEdit((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSupplierProfile(supplier.id, {
      ...profileEdit,
      productRange: profileEdit.categories.join(', '),
    });
  };

  const handleVerificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifForm.dtiOrSecNumber.trim() || !verifForm.mayorsPermitNumber.trim()) return;
    submitVerification(supplier.id, verifForm);
    setShowResubmitForm(false);
  };

  const openEditProduct = (p: ProductItem) => {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name,
      category: p.category,
      description: p.description,
      indicativePrice: p.indicativePrice,
      priceUnit: p.priceUnit,
      moq: p.moq,
      sizesText: p.sizes.join(', '),
      colorsText: p.colors.join(', '),
      image: p.image,
      availability: p.availability,
    });
    setShowAddProduct(true);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim()) return;
    const payload = {
      supplierId: supplier.id,
      name: prodForm.name.trim(),
      category: prodForm.category,
      description: prodForm.description.trim(),
      indicativePrice: Math.max(1, prodForm.indicativePrice),
      priceUnit: prodForm.priceUnit.trim() || 'per piece',
      moq: Math.max(1, prodForm.moq),
      sizes: prodForm.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: prodForm.colorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: prodForm.image,
      availability: prodForm.availability,
    };

    if (editingProductId) {
      updateProduct(editingProductId, payload);
    } else {
      addProduct(payload);
    }
    setShowAddProduct(false);
    setEditingProductId(null);
    setProdForm({
      name: '',
      category: 'T-Shirts',
      description: '',
      indicativePrice: 180,
      priceUnit: 'per piece',
      moq: 20,
      sizesText: 'S, M, L, XL',
      colorsText: 'Ivory, Charcoal, Navy',
      image: IMAGES.tees,
      availability: 'In Stock',
    });
  };

  if (currentView === 'supplier-inquiries') {
    return <InquiryManager mode="supplier" />;
  }

  if (currentView === 'supplier-quotations') {
    return <InquiryManager mode="supplier" quotationsOnly />;
  }

  if (currentView === 'supplier-orders') {
    return <OrderManager mode="supplier" />;
  }

  if (currentView === 'supplier-promotions') {
    return <SupplierPromotionsView mode="supplier" />;
  }

  if (currentView === 'supplier-edit-profile') {
    return (
      <div className="space-y-8">
        {/* Verification Submission Panel */}
        <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E2EE] pb-4">
            <div>
              <p className="text-xs font-semibold text-[#0F6E59]">
                SukiLink Verification Workflow
              </p>
              <h2 className="font-heading text-xl font-bold text-[#181424] mt-0.5">
                Business Verification Status
              </h2>
            </div>
            <VerificationBadge status={supplier.verificationStatus} />
          </div>

          {supplier.verificationStatus === 'Verified' && (
            <div className="p-4 rounded-xl bg-[#E3FAF4] border border-[#B6EFE1] text-sm text-[#0F6E59] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="font-bold">Your business is verified on SukiLink.</p>
                <p className="text-xs">
                  Reviewed on {supplier.verificationSubmission?.reviewedAt} · Notes:{' '}
                  {supplier.verificationSubmission?.reviewerNotes || 'Approved.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowResubmitForm((prev) => !prev)}
                className="px-3.5 py-2 text-xs font-semibold text-[#0F6E59] bg-white border border-[#64DABC] rounded-lg hover:bg-[#FAFAFC] shrink-0"
              >
                {showResubmitForm ? 'Hide Permit Form' : 'Update / Renew Permits'}
              </button>
            </div>
          )}

          {supplier.verificationStatus === 'Pending Verification' && (
            <div className="p-4 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-sm text-[#9A5B00] space-y-1">
              <p className="font-bold">Application Submitted — Pending Administrator Review</p>
              <p className="text-xs">
                Submitted DTI/SEC Ref: {supplier.verificationSubmission?.dtiOrSecNumber} · Mayor’s
                Permit: {supplier.verificationSubmission?.mayorsPermitNumber}
              </p>
            </div>
          )}

          {supplier.verificationStatus === 'Rejected' && (
            <div className="p-4 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-sm text-[#B91C1C] space-y-1">
              <p className="font-bold">Verification Requires Resubmission</p>
              <p className="text-xs">
                Reviewer Note: {supplier.verificationSubmission?.reviewerNotes}
              </p>
            </div>
          )}

          {(supplier.verificationStatus === 'Not Verified' ||
            supplier.verificationStatus === 'Rejected' ||
            showResubmitForm) && (
            <form onSubmit={handleVerificationSubmit} className="space-y-4">
              <p className="text-xs text-[#5C556E]">
                Submit your national or local business registration details below to apply for the
                Verified Supplier badge. An administrator will review your submission.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Business Reg / DTI / SEC No. *
                  </label>
                  <input
                    type="text"
                    value={verifForm.dtiOrSecNumber}
                    onChange={(e) =>
                      setVerifForm({ ...verifForm, dtiOrSecNumber: e.target.value })
                    }
                    placeholder="e.g. DTI-R10-2026-44108 or DBD-TH"
                    className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Permit / Trade License No. *
                  </label>
                  <input
                    type="text"
                    value={verifForm.mayorsPermitNumber}
                    onChange={(e) =>
                      setVerifForm({ ...verifForm, mayorsPermitNumber: e.target.value })
                    }
                    placeholder="e.g. BP-2026-0419 or Export License"
                    className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Tax ID / BIR TIN
                  </label>
                  <input
                    type="text"
                    value={verifForm.birTin}
                    onChange={(e) => setVerifForm({ ...verifForm, birTin: e.target.value })}
                    placeholder="e.g. 412-890-221-000"
                    className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Verified Workshop / Warehouse Address
                  </label>
                  <input
                    type="text"
                    value={verifForm.businessAddressProof}
                    onChange={(e) =>
                      setVerifForm({ ...verifForm, businessAddressProof: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181424] mb-1">
                    Supporting Document Summary
                  </label>
                  <input
                    type="text"
                    value={verifForm.documentSummary}
                    onChange={(e) =>
                      setVerifForm({ ...verifForm, documentSummary: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F6E59] hover:bg-[#0B5545] rounded-lg"
              >
                Submit Verification Application
              </button>
            </form>
          )}
        </section>

        {/* Business Profile Editor */}
        <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-[#181424]">
              Edit Supplier Business Profile
            </h2>
            <button
              type="button"
              onClick={() => viewSupplierProfile(supplier.id)}
              className="text-xs font-semibold text-[#6A2AA9] hover:underline"
            >
              Preview Public Profile
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  value={profileEdit.businessName}
                  onChange={(e) =>
                    setProfileEdit({ ...profileEdit, businessName: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Business Location (City & Address)
                </label>
                <input
                  type="text"
                  value={profileEdit.location}
                  onChange={(e) => setProfileEdit({ ...profileEdit, location: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Supply Reach / Coverage
                </label>
                <select
                  value={profileEdit.supplyScope}
                  onChange={(e) =>
                    setProfileEdit({
                      ...profileEdit,
                      supplyScope: e.target.value as SupplyScope,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                >
                  <option value="Local (Iligan City)">Local (Iligan City)</option>
                  <option value="Nationwide (Philippines)">Nationwide (Philippines)</option>
                  <option value="Global / International">Global / International</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={profileEdit.country}
                  onChange={(e) => setProfileEdit({ ...profileEdit, country: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Region / State / Hub
                </label>
                <input
                  type="text"
                  value={profileEdit.region}
                  onChange={(e) => setProfileEdit({ ...profileEdit, region: e.target.value })}
                  placeholder="e.g. CALABARZON, Central Visayas, Bangkok"
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Supplier Type
                </label>
                <select
                  value={profileEdit.supplierType}
                  onChange={(e) =>
                    setProfileEdit({
                      ...profileEdit,
                      supplierType: e.target.value as SupplierType,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                >
                  <option value="Manufacturer">Manufacturer</option>
                  <option value="Wholesaler">Wholesaler</option>
                  <option value="Distributor">Distributor</option>
                  <option value="OEM / Custom Maker">OEM / Custom Maker</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Minimum Order Qty
                </label>
                <input
                  type="number"
                  min={1}
                  value={profileEdit.minOrderQuantity}
                  onChange={(e) =>
                    setProfileEdit({
                      ...profileEdit,
                      minOrderQuantity: Number(e.target.value) || 1,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Wholesale Price Range
                </label>
                <input
                  type="text"
                  value={profileEdit.wholesalePriceRange}
                  onChange={(e) =>
                    setProfileEdit({ ...profileEdit, wholesalePriceRange: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={profileEdit.contactEmail}
                  onChange={(e) =>
                    setProfileEdit({ ...profileEdit, contactEmail: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={profileEdit.contactPhone}
                  onChange={(e) =>
                    setProfileEdit({ ...profileEdit, contactPhone: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Cover Photo Preset
                </label>
                <select
                  value={profileEdit.coverImage}
                  onChange={(e) => setProfileEdit({ ...profileEdit, coverImage: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                >
                  <option value={IMAGES.heroAtelier}>Wholesale Showroom</option>
                  <option value={IMAGES.workshop}>Garment Manufacturing Floor</option>
                  <option value={IMAGES.tees}>Cotton Tees & Polos Stack</option>
                  <option value={IMAGES.hoodies}>Hoodies & Knitwear Rack</option>
                  <option value={IMAGES.denimResort}>Denim & Resortwear Display</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1.5">
                Clothing Categories
              </label>
              <div className="flex flex-wrap gap-2">
                {CLOTHING_CATEGORIES.map((c) => {
                  const active = profileEdit.categories.includes(c.name);
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => toggleProfileCategory(c.name)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                        active
                          ? 'bg-[#6A2AA9] text-white border-[#6A2AA9]'
                          : 'bg-white text-[#5C556E] border-[#E6E2EE]'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Short Directory Summary
              </label>
              <input
                type="text"
                value={profileEdit.shortDescription}
                onChange={(e) =>
                  setProfileEdit({ ...profileEdit, shortDescription: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Detailed Business Description
              </label>
              <textarea
                rows={3}
                value={profileEdit.fullDescription}
                onChange={(e) =>
                  setProfileEdit({ ...profileEdit, fullDescription: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6A2AA9] hover:bg-[#541E8A] rounded-lg"
            >
              Save Business Profile
            </button>
          </form>
        </section>
      </div>
    );
  }

  if (currentView === 'supplier-products') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-[#5C556E] tabular-nums">
              Managing {myProducts.length} clothing product{myProducts.length === 1 ? '' : 's'} for{' '}
              <strong className="text-[#181424]">{supplier.businessName}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingProductId(null);
              setShowAddProduct((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddProduct ? 'Close Form' : 'Add Clothing Product'}</span>
          </button>
        </div>

        {showAddProduct && (
          <form
            onSubmit={handleProductSubmit}
            className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              {editingProductId ? 'Edit Product Listing' : 'Add New Wholesale Product'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  placeholder="e.g. 240gsm Heavyweight Boxy Tee"
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Category
                </label>
                <select
                  value={prodForm.category}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, category: e.target.value as ClothingCategory })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                >
                  {CLOTHING_CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Availability
                </label>
                <select
                  value={prodForm.availability}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      availability: e.target.value as ProductItem['availability'],
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Made to Order">Made to Order</option>
                  <option value="Limited Stock">Limited Stock</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Indicative Price (₱)
                </label>
                <input
                  type="number"
                  min={1}
                  value={prodForm.indicativePrice}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, indicativePrice: Number(e.target.value) || 1 })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Price Unit
                </label>
                <input
                  type="text"
                  value={prodForm.priceUnit}
                  onChange={(e) => setProdForm({ ...prodForm, priceUnit: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">MOQ</label>
                <input
                  type="number"
                  min={1}
                  value={prodForm.moq}
                  onChange={(e) => setProdForm({ ...prodForm, moq: Number(e.target.value) || 1 })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Product Photo
                </label>
                <select
                  value={prodForm.image}
                  onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
                >
                  <option value={IMAGES.tees}>Cotton Tees & Polos</option>
                  <option value={IMAGES.hoodies}>Hoodies & Knitwear</option>
                  <option value={IMAGES.denimResort}>Denim & Dresses</option>
                  <option value={IMAGES.heroAtelier}>Wholesale Bundles</option>
                  <option value={IMAGES.workshop}>Workshop / Activewear</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Available Sizes (comma-separated)
                </label>
                <input
                  type="text"
                  value={prodForm.sizesText}
                  onChange={(e) => setProdForm({ ...prodForm, sizesText: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181424] mb-1">
                  Available Colors (comma-separated)
                </label>
                <input
                  type="text"
                  value={prodForm.colorsText}
                  onChange={(e) => setProdForm({ ...prodForm, colorsText: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#181424] mb-1">
                Product Description
              </label>
              <textarea
                rows={2}
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddProduct(false)}
                className="px-4 py-2 text-xs font-medium text-[#5C556E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
              >
                {editingProductId ? 'Update Product' : 'Publish Product'}
              </button>
            </div>
          </form>
        )}

        {myProducts.length === 0 ? (
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-10 text-center space-y-2">
            <Package className="w-8 h-8 text-[#6A2AA9] mx-auto opacity-75" />
            <h3 className="font-heading text-lg font-bold text-[#181424]">
              No products listed yet
            </h3>
            <p className="text-sm text-[#5C556E]">
              Add your first clothing item with wholesale pricing and MOQ to attract retail
              inquiries.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myProducts.map((p) => (
              <article
                key={p.id}
                className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="h-40 bg-[#FAFAFC]">
                  <ResilientImage src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-4 flex-1 flex flex-col space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#6A2AA9]">{p.category}</span>
                    <span className="text-[#5C556E]">{p.availability}</span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-[#181424]">{p.name}</h3>
                  <p className="text-xs text-[#5C556E] line-clamp-2">{p.description}</p>
                  <div className="text-xs text-[#181424] font-semibold tabular-nums pt-2 border-t border-[#E6E2EE]">
                    ₱{p.indicativePrice.toLocaleString()} {p.priceUnit} · MOQ {p.moq} ·{' '}
                    <span className="text-[#5C556E] font-normal">{p.views} views</span>
                  </div>
                  <div className="pt-2 flex items-center gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-3 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 rounded-lg hover:bg-[#F3ECFA]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      className="inline-flex items-center justify-center gap-1 py-1.5 px-3 text-xs font-medium text-[#B91C1C] border border-[#FECACA] rounded-lg hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (currentView === 'supplier-analytics') {
    const maxViews = Math.max(1, ...myProducts.map((p) => p.views));
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-5">
            <p className="text-xs text-[#5C556E]">Total Profile Views</p>
            <p className="font-heading text-2xl font-bold text-[#6A2AA9] mt-1">
              {supplier.profileViews.toLocaleString()}
            </p>
          </div>
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-5">
            <p className="text-xs text-[#5C556E]">Total Product Views</p>
            <p className="font-heading text-2xl font-bold text-[#181424] mt-1">
              {totalProductViews.toLocaleString()}
            </p>
          </div>
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-5">
            <p className="text-xs text-[#5C556E]">Inquiry Conversion</p>
            <p className="font-heading text-2xl font-bold text-[#0F6E59] mt-1">
              {myInquiries.length} inquiries
            </p>
          </div>
          <div className="bg-white border border-[#E6E2EE] rounded-xl p-5">
            <p className="text-xs text-[#5C556E]">Quotations Accepted</p>
            <p className="font-heading text-2xl font-bold text-[#DE4883] mt-1">
              {myInquiries.filter((i) => i.status === 'Accepted').length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              Product Engagement Breakdown
            </h2>
            <span className="text-xs text-[#5C556E]">Views per listed garment</span>
          </div>

          {myProducts.length === 0 ? (
            <p className="text-sm text-[#5C556E]">Add products to monitor engagement metrics.</p>
          ) : (
            <div className="space-y-3">
              {myProducts.map((p) => {
                const pct = Math.round((p.views / maxViews) * 100);
                return (
                  <div key={p.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#181424]">{p.name}</span>
                      <span className="text-[#5C556E] tabular-nums">{p.views} views</span>
                    </div>
                    <div className="h-2.5 bg-[#F3ECFA] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#6A2AA9] rounded-full"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (currentView === 'supplier-notifications') {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl divide-y divide-[#E6E2EE]">
        <div className="p-5 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-[#181424]">Supplier Notifications</h2>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A2AA9] hover:underline"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>
        </div>
        {myNotifications.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5C556E]">No notifications yet.</div>
        ) : (
          myNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start justify-between gap-4 ${
                n.isRead ? 'bg-white' : 'bg-[#F3ECFA]/35'
              }`}
            >
              <div className="space-y-1">
                <p className="font-heading text-sm font-bold text-[#181424]">{n.title}</p>
                <p className="text-sm text-[#5C556E]">{n.message}</p>
                <p className="text-xs text-[#7B748F]">{n.createdAt}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.linkView && (
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigateTo(n.linkView as AppView);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 rounded-lg"
                  >
                    Open
                  </button>
                )}
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs font-semibold text-[#6A2AA9] shrink-0"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  if (currentView === 'supplier-settings') {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 max-w-2xl space-y-5">
        <h2 className="font-heading text-lg font-bold text-[#181424]">Supplier Account Settings</h2>
        <div className="text-sm text-[#5C556E] space-y-2 border-b border-[#E6E2EE] pb-4">
          <p>
            <strong className="text-[#181424]">Account Owner:</strong> {currentUser.name}
          </p>
          <p>
            <strong className="text-[#181424]">Email:</strong> {currentUser.email}
          </p>
          <p>
            <strong className="text-[#181424]">Supplier Listing Status:</strong>{' '}
            {supplier.isActive ? 'Visible in Directory' : 'Hidden by Admin'}
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 text-xs font-semibold text-[#B91C1C] border border-[#FECACA] rounded-lg hover:bg-[#FEF2F2]"
        >
          Reset Demonstration Data
        </button>
      </div>
    );
  }

  // Default: supplier-dashboard
  return (
    <div className="space-y-8">
      {/* Header Status Banner */}
      <section className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <VerificationBadge status={supplier.verificationStatus} />
            <span className="text-xs text-[#5C556E]">·</span>
            <span className="text-xs text-[#5C556E]">{supplier.location}</span>
            <span className="text-xs text-[#5C556E]">·</span>
            <button
              type="button"
              onClick={() => navigateTo('supplier-promotions')}
              className="text-xs font-semibold text-[#DE4883] hover:underline"
            >
              {supplier.isFeatured ? 'Featured Spotlight Active' : 'Promote Listing'}
            </button>
          </div>
          <h2 className="font-heading text-2xl font-bold text-[#181424]">
            {supplier.businessName}
          </h2>
          <p className="text-sm text-[#5C556E]">
            Monitor profile visibility, manage wholesale listings, and respond to retailer
            quotation requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('supplier-promotions')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#DE4883] bg-[#FDF0F5] border border-[#DE4883]/30 hover:bg-[#FBE2EC] rounded-lg whitespace-nowrap"
          >
            <Megaphone className="w-4 h-4" />
            <span>Promotions & Badge</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('supplier-edit-profile')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#6A2AA9] border border-[#6A2AA9]/30 hover:bg-[#F3ECFA] rounded-lg whitespace-nowrap"
          >
            <Building2 className="w-4 h-4" />
            <span>Edit Business Info</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('supplier-products')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#DE4883] hover:bg-[#C4356E] rounded-lg whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Manage Products</span>
          </button>
        </div>
      </section>

      {activeAnnouncements.length > 0 && (
        <section className="bg-[#F3ECFA]/55 border border-[#E0D1F4] rounded-xl p-4">
          <p className="text-xs font-semibold text-[#6A2AA9]">
            SukiLink Advisory · {activeAnnouncements[0].publishedAt}
          </p>
          <p className="text-sm font-semibold text-[#181424] mt-0.5">
            {activeAnnouncements[0].title}
          </p>
          <p className="text-xs text-[#5C556E] mt-0.5">{activeAnnouncements[0].content}</p>
        </section>
      )}

      {/* 3-Step Supplier Quick Guide */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            step: '1',
            title: 'Profile & Permits',
            desc: 'Keep your local, national, or global factory info updated and submit Business / Trade Permits.',
            cta: 'Manage Profile & Permits',
            onClick: () => navigateTo('supplier-edit-profile'),
            accent: 'text-[#0F6E59] bg-[#E3FAF4]',
          },
          {
            step: '2',
            title: 'Publish Garment Catalog',
            desc: 'Add products with indicative wholesale ₱ pricing, MOQs, sizes, and colors.',
            cta: 'Manage Products',
            onClick: () => navigateTo('supplier-products'),
            accent: 'text-[#6A2AA9] bg-[#F3ECFA]',
          },
          {
            step: '3',
            title: 'Reply & Send ₱ Quotes',
            desc: 'Answer buyer messages and generate formal wholesale price quotations.',
            cta: 'Open Inquiry Inbox',
            onClick: () => navigateTo('supplier-inquiries'),
            accent: 'text-[#DE4883] bg-[#FDF0F5]',
          },
        ].map((item) => (
          <button
            key={item.step}
            type="button"
            onClick={item.onClick}
            className="text-left bg-white border border-[#E6E2EE] hover:border-[#6A2AA9] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors group"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${item.accent}`}
                >
                  {item.step}
                </span>
                <h3 className="font-heading text-sm font-bold text-[#181424] group-hover:text-[#6A2AA9]">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs text-[#5C556E] leading-relaxed">{item.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A2AA9]">
              <span>{item.cta}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>
        ))}
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 tabular-nums">
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-4">
          <p className="text-xs text-[#5C556E] flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#6A2AA9]" />
            <span>Profile Views</span>
          </p>
          <p className="font-heading text-2xl font-bold text-[#181424] mt-1">
            {supplier.profileViews.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-4">
          <p className="text-xs text-[#5C556E] flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-[#0F6E59]" />
            <span>Product Views</span>
          </p>
          <p className="font-heading text-2xl font-bold text-[#181424] mt-1">
            {totalProductViews.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-4">
          <p className="text-xs text-[#5C556E]">Total Inquiries</p>
          <p className="font-heading text-2xl font-bold text-[#6A2AA9] mt-1">
            {myInquiries.length}
          </p>
        </div>
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-4">
          <p className="text-xs text-[#5C556E]">Pending Inquiries</p>
          <p className="font-heading text-2xl font-bold text-[#DE4883] mt-1">
            {pendingInquiries.length}
          </p>
        </div>
        <div className="bg-white border border-[#E6E2EE] rounded-xl p-4">
          <p className="text-xs text-[#5C556E]">Responded / Quoted</p>
          <p className="font-heading text-2xl font-bold text-[#0F6E59] mt-1">
            {respondedInquiries.length}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('supplier-orders')}
          className="text-left bg-white border border-[#E6E2EE] hover:border-[#6A2AA9] rounded-xl p-4 transition-colors"
        >
          <p className="text-xs text-[#5C556E]">Wholesale Orders</p>
          <p className="font-heading text-2xl font-bold text-[#6A2AA9] mt-1">{myOrders.length}</p>
        </button>
      </section>

      {/* Recent Business Owner Activity & Verification Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#181424] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#6A2AA9]" />
              <span>Recent Business Owner Inquiries</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('supplier-inquiries')}
              className="text-xs font-semibold text-[#6A2AA9] hover:underline"
            >
              Respond in Inbox
            </button>
          </div>

          {myInquiries.length === 0 ? (
            <p className="text-sm text-[#5C556E]">No inquiries received yet.</p>
          ) : (
            <div className="divide-y divide-[#E6E2EE]">
              {myInquiries.slice(0, 4).map((inq) => (
                <div
                  key={inq.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#181424] truncate">{inq.buyerBusiness}</p>
                    <p className="text-xs text-[#5C556E] truncate tabular-nums">
                      {inq.subject} · {inq.requestedQuantity} pcs
                    </p>
                  </div>
                  <InquiryStatusLabel status={inq.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-[#181424] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#16A085]" />
              <span>Verification & Alerts</span>
            </h3>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] space-y-2">
            <VerificationBadge status={supplier.verificationStatus} />
            <p className="text-xs text-[#5C556E] leading-relaxed">
              {supplier.verificationStatus === 'Verified'
                ? 'Your Verified Supplier badge is visible across the public directory and product catalog.'
                : supplier.verificationStatus === 'Pending Verification'
                  ? 'Your documents are queued for administrator review.'
                  : 'Complete your business profile and submit DTI/Mayor’s Permit documents to apply for verification.'}
            </p>
            <button
              type="button"
              onClick={() => navigateTo('supplier-edit-profile')}
              className="text-xs font-semibold text-[#6A2AA9] hover:underline"
            >
              Manage Verification Details
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#5C556E] flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" />
              <span>Latest Notifications</span>
            </p>
            {myNotifications.slice(0, 2).map((n) => (
              <div key={n.id} className="text-xs p-2.5 rounded-lg bg-[#FAFAFC] border border-[#E6E2EE]">
                <p className="font-semibold text-[#181424]">{n.title}</p>
                <p className="text-[#5C556E] line-clamp-1">{n.message}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
