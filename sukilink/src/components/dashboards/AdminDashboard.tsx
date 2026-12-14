import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Flag,
  Megaphone,
  Search,
  ShieldCheck,
  Store,
  Users,
  XCircle,
} from 'lucide-react';
import { CLOTHING_CATEGORIES } from '../../data/seedData';
import { useSukiLink } from '../../context/SukiLinkContext';
import { AnnouncementItem, ReportRecord, VerificationStatus } from '../../types/sukilink';
import { VerificationBadge } from '../common/BrandMark';

export const AdminDashboard: React.FC = () => {
  const {
    currentView,
    users,
    suppliers,
    products,
    inquiries,
    orders,
    reports,
    announcements,
    navigateTo,
    viewSupplierProfile,
    reviewVerification,
    toggleSupplierFeatured,
    toggleSupplierActive,
    toggleUserStatus,
    updateReportStatus,
    addAnnouncement,
    toggleAnnouncement,
    deleteProduct,
    resetDemoData,
  } = useSukiLink();

  const [verifFilter, setVerifFilter] = useState<VerificationStatus | 'All'>('All');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [userSearch, setUserSearch] = useState('');
  const [prodSearch, setProdSearch] = useState('');
  const [annForm, setAnnForm] = useState({
    title: '',
    content: '',
    audience: 'All Users' as AnnouncementItem['audience'],
  });

  const totalBuyers = users.filter((u) => u.role === 'buyer').length;
  const totalSuppliersCount = suppliers.length;
  const verifiedSuppliersCount = suppliers.filter(
    (s) => s.verificationStatus === 'Verified'
  ).length;
  const pendingVerifs = suppliers.filter(
    (s) => s.verificationStatus === 'Pending Verification'
  );
  const openReports = reports.filter((r) => r.status === 'Open' || r.status === 'Under Review');

  const topViewedSuppliers = useMemo(
    () => [...suppliers].sort((a, b) => b.profileViews - a.profileViews).slice(0, 5),
    [suppliers]
  );

  const popularCategories = useMemo(() => {
    return CLOTHING_CATEGORIES.map((c) => {
      const matching = products.filter((p) => p.category === c.name);
      const views = matching.reduce((sum, p) => sum + p.views, 0);
      return { name: c.name, count: matching.length, views };
    }).sort((a, b) => b.views - a.views);
  }, [products]);

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.content.trim()) return;
    addAnnouncement(annForm.title, annForm.content, annForm.audience);
    setAnnForm({ title: '', content: '', audience: 'All Users' });
  };

  if (currentView === 'admin-verifications') {
    const filteredVerifs = suppliers.filter((s) =>
      verifFilter === 'All' ? true : s.verificationStatus === verifFilter
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#181424]">
              Supplier Verification Review Queue
            </h2>
            <p className="text-xs text-[#5C556E]">
              Inspect submitted business registrations, trade/Mayor’s permits, and tax credentials
              before granting the Verified Supplier badge.
            </p>
            <p className="text-xs text-[#6A2AA9] font-medium mt-1">
              Lifecycle: Not Verified → Supplier Submits Permits → Pending Verification → Admin
              Approves (Verified) or Rejects
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-[#E6E2EE] rounded-lg">
            {(
              ['All', 'Pending Verification', 'Verified', 'Not Verified', 'Rejected'] as const
            ).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setVerifFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                  verifFilter === st
                    ? 'bg-[#6A2AA9] text-white'
                    : 'text-[#5C556E] hover:text-[#181424]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredVerifs.map((sup) => (
            <div
              key={sup.id}
              className="bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-heading text-lg font-bold text-[#181424]">
                      {sup.businessName}
                    </h3>
                    <VerificationBadge status={sup.verificationStatus} />
                  </div>
                  <p className="text-xs text-[#5C556E] mt-0.5">
                    {sup.location} · {sup.supplierType} · {sup.contactEmail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => viewSupplierProfile(sup.id)}
                  className="text-xs font-semibold text-[#6A2AA9] hover:underline self-start sm:self-center"
                >
                  View Directory Listing
                </button>
              </div>

              {sup.verificationSubmission ? (
                <div className="p-4 rounded-lg bg-[#FAFAFC] border border-[#E6E2EE] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-[#5C556E]">Business Reg / DTI / SEC</p>
                    <p className="font-semibold text-[#181424] mt-0.5">
                      {sup.verificationSubmission.dtiOrSecNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5C556E]">Permit / Trade License</p>
                    <p className="font-semibold text-[#181424] mt-0.5">
                      {sup.verificationSubmission.mayorsPermitNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#5C556E]">Tax ID & Submitted Date</p>
                    <p className="font-semibold text-[#181424] mt-0.5 tabular-nums">
                      {sup.verificationSubmission.birTin || 'N/A'} ·{' '}
                      {sup.verificationSubmission.submittedAt}
                    </p>
                  </div>
                  <div className="sm:col-span-3 pt-2 border-t border-[#E6E2EE]">
                    <p className="text-[#5C556E]">
                      <strong className="text-[#181424]">Address & Summary:</strong>{' '}
                      {sup.verificationSubmission.businessAddressProof} —{' '}
                      {sup.verificationSubmission.documentSummary}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#5C556E] italic">
                  No verification documents submitted by this supplier yet.
                </p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <input
                  type="text"
                  value={reviewNotes[sup.id] || ''}
                  onChange={(e) =>
                    setReviewNotes((prev) => ({ ...prev, [sup.id]: e.target.value }))
                  }
                  placeholder="Optional administrator review note (e.g. Permits verified)..."
                  className="flex-1 px-3 py-2 text-xs border border-[#E6E2EE] rounded-lg"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      reviewVerification(
                        sup.id,
                        'Verified',
                        reviewNotes[sup.id] || 'Approved by SukiLink Administrator.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F6E59] hover:bg-[#0B5545] rounded-lg"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Verification</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      reviewVerification(
                        sup.id,
                        'Rejected',
                        reviewNotes[sup.id] ||
                          'Please upload a valid current Business / Trade Permit and registration.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#B91C1C] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (currentView === 'admin-users') {
    const filteredUsers = users.filter((u) => {
      const q = userSearch.trim().toLowerCase();
      if (!q) return true;
      return `${u.name} ${u.email} ${u.businessName} ${u.role}`.toLowerCase().includes(q);
    });
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E6E2EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              Registered Platform Users ({users.length})
            </h2>
            <p className="text-xs text-[#5C556E]">
              Manage Business Owners, Clothing Suppliers, and Administrator accounts.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#5C556E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#E6E2EE] rounded-lg"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#FAFAFC] border-b border-[#E6E2EE] text-[#5C556E]">
              <tr>
                <th className="py-3 px-4 font-semibold">Name & Business</th>
                <th className="py-3 px-4 font-semibold">Email</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Plan / Subscription</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2EE]">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAFAFC]">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#181424]">{u.name}</p>
                    <p className="text-[#5C556E]">{u.businessName}</p>
                  </td>
                  <td className="py-3 px-4 text-[#5C556E]">{u.email}</td>
                  <td className="py-3 px-4 capitalize font-medium text-[#6A2AA9]">{u.role}</td>
                  <td className="py-3 px-4 text-xs">
                    {u.role === 'buyer' ? (
                      u.buyerSubscription?.tier === 'subscribed' ? (
                        <span className="font-semibold text-[#0F6E59]">
                          {u.buyerSubscription.planLabel}
                        </span>
                      ) : (
                        <span className="text-[#5C556E]">Free Buyer</span>
                      )
                    ) : (
                      <span className="text-[#7B748F]">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[#5C556E]">{u.location}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        u.status === 'Active' ? 'text-[#0F6E59]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.id)}
                        className="px-3 py-1 text-xs font-medium border border-[#E6E2EE] rounded-md hover:bg-white"
                      >
                        {u.status === 'Active' ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (currentView === 'admin-suppliers') {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E6E2EE]">
          <h2 className="font-heading text-lg font-bold text-[#181424]">
            Supplier Directory Accounts ({suppliers.length})
          </h2>
          <p className="text-xs text-[#5C556E]">
            Manage featured directory placement, active visibility, and verification status.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#FAFAFC] border-b border-[#E6E2EE] text-[#5C556E]">
              <tr>
                <th className="py-3 px-4 font-semibold">Supplier</th>
                <th className="py-3 px-4 font-semibold">Type & Location</th>
                <th className="py-3 px-4 font-semibold">Verification</th>
                <th className="py-3 px-4 font-semibold">Market Promotion</th>
                <th className="py-3 px-4 font-semibold text-right">Views</th>
                <th className="py-3 px-4 font-semibold">Featured</th>
                <th className="py-3 px-4 font-semibold">Visibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2EE]">
              {suppliers.map((s) => {
                const feat = s.promotions?.featuredPlan || 'none';
                const badgePaid = s.promotions?.verificationBadgePaid;
                return (
                <tr key={s.id} className="hover:bg-[#FAFAFC]">
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => viewSupplierProfile(s.id)}
                      className="font-semibold text-[#6A2AA9] hover:underline text-left"
                    >
                      {s.businessName}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-[#5C556E]">
                    {s.supplierType} · {s.location}
                  </td>
                  <td className="py-3 px-4">
                    <VerificationBadge status={s.verificationStatus} />
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <span className="font-semibold text-[#181424]">
                      {feat === '1_month'
                        ? 'Featured (1 Mo)'
                        : feat === '1_week'
                          ? 'Featured (1 Wk)'
                          : 'Standard'}
                    </span>
                    {badgePaid && <span className="text-[#0F6E59]"> · Badge Paid</span>}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums font-medium">
                    {s.profileViews.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSupplierFeatured(s.id)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                        s.isFeatured
                          ? 'bg-[#FDF0F5] text-[#DE4883] border-[#DE4883]/30'
                          : 'bg-white text-[#5C556E] border-[#E6E2EE]'
                      }`}
                    >
                      {s.isFeatured ? 'Featured' : 'Standard'}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSupplierActive(s.id)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                        s.isActive
                          ? 'bg-[#E3FAF4] text-[#0F6E59] border-[#B6EFE1]'
                          : 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]'
                      }`}
                    >
                      {s.isActive ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (currentView === 'admin-products') {
    const filteredProds = products.filter((p) => {
      const q = prodSearch.trim().toLowerCase();
      if (!q) return true;
      return `${p.name} ${p.category}`.toLowerCase().includes(q);
    });
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E6E2EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              Product Listings Monitor ({products.length})
            </h2>
            <p className="text-xs text-[#5C556E]">
              Review wholesale pricing, MOQs, and product availability across all suppliers.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#5C556E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={prodSearch}
              onChange={(e) => setProdSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#E6E2EE] rounded-lg"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#FAFAFC] border-b border-[#E6E2EE] text-[#5C556E]">
              <tr>
                <th className="py-3 px-4 font-semibold">Product Name</th>
                <th className="py-3 px-4 font-semibold">Supplier</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-right">Indicative ₱</th>
                <th className="py-3 px-4 font-semibold text-right">MOQ</th>
                <th className="py-3 px-4 font-semibold text-right">Views</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2EE]">
              {filteredProds.map((p) => {
                const sup = suppliers.find((s) => s.id === p.supplierId);
                return (
                  <tr key={p.id} className="hover:bg-[#FAFAFC]">
                    <td className="py-3 px-4 font-semibold text-[#181424]">{p.name}</td>
                    <td className="py-3 px-4 text-[#5C556E]">{sup?.businessName || 'Unknown'}</td>
                    <td className="py-3 px-4 text-[#6A2AA9]">{p.category}</td>
                    <td className="py-3 px-4 text-right tabular-nums font-medium">
                      ₱{p.indicativePrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">{p.moq}</td>
                    <td className="py-3 px-4 text-right tabular-nums">{p.views}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="text-xs font-medium text-[#B91C1C] hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (currentView === 'admin-reports') {
    return (
      <div className="space-y-8">
        {/* Reported Suppliers & Complaints */}
        <section className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              Reported Suppliers & Complaints ({reports.length})
            </h2>
            <p className="text-xs text-[#5C556E]">
              Investigate buyer complaints and update resolution statuses.
            </p>
          </div>
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E6E2EE] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#181424]">{rep.supplierName}</span>
                    <span className="text-[#5C556E]">·</span>
                    <span className="text-[#B91C1C] font-semibold">{rep.reason}</span>
                    <span className="text-[#5C556E]">· {rep.createdAt}</span>
                  </div>
                  <p className="text-xs text-[#5C556E]">{rep.details}</p>
                  <p className="text-[11px] text-[#7B748F]">
                    Reported by {rep.reporterName} ({rep.reporterBusiness})
                  </p>
                </div>
                <select
                  value={rep.status}
                  onChange={(e) =>
                    updateReportStatus(rep.id, e.target.value as ReportRecord['status'])
                  }
                  className="px-3 py-1.5 text-xs font-semibold border border-[#E6E2EE] rounded-lg bg-white shrink-0"
                >
                  <option value="Open">Open</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Dismissed">Dismissed</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Announcements */}
        <section className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#6A2AA9]" />
            <h2 className="font-heading text-lg font-bold text-[#181424]">
              Platform Announcements
            </h2>
          </div>

          <form onSubmit={handlePublishAnnouncement} className="space-y-3 pb-5 border-b border-[#E6E2EE]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={annForm.title}
                  onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                  placeholder="Announcement headline..."
                  className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
                  required
                />
              </div>
              <select
                value={annForm.audience}
                onChange={(e) =>
                  setAnnForm({
                    ...annForm,
                    audience: e.target.value as AnnouncementItem['audience'],
                  })
                }
                className="px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg bg-white"
              >
                <option value="All Users">All Users</option>
                <option value="Business Owners">Business Owners</option>
                <option value="Suppliers">Suppliers</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={annForm.content}
              onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
              placeholder="Write announcement details..."
              className="w-full px-3 py-2 text-sm border border-[#E6E2EE] rounded-lg"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
            >
              Publish Announcement
            </button>
          </form>

          <div className="space-y-2.5">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="p-3.5 rounded-lg border border-[#E6E2EE] flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-[#181424]">{a.title}</p>
                  <p className="text-xs text-[#5C556E]">
                    {a.audience} · {a.publishedAt} — {a.content}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleAnnouncement(a.id)}
                  className={`px-3 py-1 text-xs font-semibold rounded border shrink-0 ${
                    a.isActive
                      ? 'bg-[#E3FAF4] text-[#0F6E59] border-[#B6EFE1]'
                      : 'bg-[#FAFAFC] text-[#5C556E] border-[#E6E2EE]'
                  }`}
                >
                  {a.isActive ? 'Active' : 'Archived'}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (currentView === 'admin-settings') {
    return (
      <div className="bg-white border border-[#E6E2EE] rounded-xl p-6 max-w-2xl space-y-5">
        <h2 className="font-heading text-lg font-bold text-[#181424]">System Settings</h2>
        <p className="text-sm text-[#5C556E]">
          SukiLink is running in Demonstration Prototype Mode with browser-local persistence. Reset
          the sample dataset anytime before a live pitch or walkthrough.
        </p>
        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg"
        >
          Reset Complete Demonstration Dataset
        </button>
      </div>
    );
  }

  // Default: admin-dashboard
  const maxSupplierViews = Math.max(1, ...topViewedSuppliers.map((s) => s.profileViews));
  const maxCatViews = Math.max(1, ...popularCategories.map((c) => c.views));

  return (
    <div className="space-y-8">
      {/* 3-Step Admin Quick Guide */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            step: '1',
            title: 'Verify Business Permits',
            desc: 'Inspect Business Reg and Trade/Mayor’s Permits before granting the Verified badge.',
            cta: `Review Queue (${pendingVerifs.length} pending)`,
            onClick: () => navigateTo('admin-verifications'),
            accent: 'text-[#0F6E59] bg-[#E3FAF4]',
          },
          {
            step: '2',
            title: 'Manage Directory & Featured',
            desc: 'Control featured placement and active directory visibility for local & global suppliers.',
            cta: 'Manage Suppliers',
            onClick: () => navigateTo('admin-suppliers'),
            accent: 'text-[#6A2AA9] bg-[#F3ECFA]',
          },
          {
            step: '3',
            title: 'Resolve Reports & Notices',
            desc: 'Review buyer listing complaints and post platform-wide announcements.',
            cta: `Open Reports (${openReports.length} active)`,
            onClick: () => navigateTo('admin-reports'),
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

      {/* KPI Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 tabular-nums">
        {[
          { label: 'Total Users', value: users.length, icon: Users, color: 'text-[#181424]' },
          { label: 'Business Owners', value: totalBuyers, icon: Users, color: 'text-[#6A2AA9]' },
          { label: 'Total Suppliers', value: totalSuppliersCount, icon: Store, color: 'text-[#181424]' },
          {
            label: 'Verified Suppliers',
            value: verifiedSuppliersCount,
            icon: ShieldCheck,
            color: 'text-[#0F6E59]',
          },
          {
            label: 'Pending Verif.',
            value: pendingVerifs.length,
            icon: ShieldCheck,
            color: 'text-[#D97706]',
          },
          {
            label: 'Listed Products',
            value: products.length,
            icon: ClipboardList,
            color: 'text-[#181424]',
          },
          {
            label: 'Total Inquiries',
            value: inquiries.length,
            icon: Flag,
            color: 'text-[#DE4883]',
          },
          {
            label: 'Wholesale Orders',
            value: orders.length,
            icon: ClipboardList,
            color: 'text-[#6A2AA9]',
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-[#E6E2EE] rounded-xl p-4">
            <p className="text-xs text-[#5C556E] truncate">{stat.label}</p>
            <p className={`font-heading text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </section>

      {/* Pending Verifications & Open Reports Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-[#181424]">
              Pending Verification Applications ({pendingVerifs.length})
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('admin-verifications')}
              className="text-xs font-semibold text-[#6A2AA9] hover:underline"
            >
              Review Queue
            </button>
          </div>
          {pendingVerifs.length === 0 ? (
            <p className="text-sm text-[#5C556E]">All verification requests are reviewed.</p>
          ) : (
            <div className="divide-y divide-[#E6E2EE]">
              {pendingVerifs.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#181424] truncate">{s.businessName}</p>
                    <p className="text-xs text-[#5C556E] truncate">
                      {s.location} · DTI/SEC: {s.verificationSubmission?.dtiOrSecNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('admin-verifications')}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#6A2AA9] rounded-lg shrink-0"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E6E2EE] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-[#181424]">
              Active Reports & Complaints ({openReports.length})
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('admin-reports')}
              className="text-xs font-semibold text-[#DE4883] hover:underline"
            >
              Manage Reports
            </button>
          </div>
          {openReports.length === 0 ? (
            <p className="text-sm text-[#5C556E]">No open supplier reports.</p>
          ) : (
            <div className="divide-y divide-[#E6E2EE]">
              {openReports.map((r) => (
                <div key={r.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#181424]">{r.supplierName}</span>
                    <span className="text-[#D97706] font-semibold">{r.status}</span>
                  </div>
                  <p className="text-xs text-[#5C556E]">{r.reason}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-[#181424]">
            Most Viewed Suppliers
          </h2>
          <div className="space-y-3">
            {topViewedSuppliers.map((s) => {
              const pct = Math.round((s.profileViews / maxSupplierViews) * 100);
              return (
                <div key={s.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#181424]">{s.businessName}</span>
                    <span className="text-[#5C556E] tabular-nums">
                      {s.profileViews.toLocaleString()} views
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#F3ECFA] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#6A2AA9] rounded-full"
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#E6E2EE] rounded-xl p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-[#181424]">
            Most Popular Product Categories
          </h2>
          <div className="space-y-3">
            {popularCategories.slice(0, 5).map((cat) => {
              const pct = Math.round((cat.views / maxCatViews) * 100);
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#181424]">
                      {cat.name} ({cat.count} products)
                    </span>
                    <span className="text-[#5C556E] tabular-nums">
                      {cat.views.toLocaleString()} views
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#FDF0F5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#DE4883] rounded-full"
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
