import React, { useState } from 'react';
import { CheckCircle2, Clock, AlertCircle, ShieldAlert, Shirt, X } from 'lucide-react';
import { InquiryStatus, VerificationStatus } from '../../types/sukilink';
import sukiLinkMark from '../../assets/images/sukilink_mark.png';

export const BrandLogo: React.FC<{
  onClick?: () => void;
  inverted?: boolean;
}> = ({ onClick, inverted = false }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 font-logo text-2xl tracking-tight whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6A2AA9] rounded-md"
      aria-label="SukiLink Home"
    >
      <span
        className={`inline-flex items-center justify-center shrink-0 ${
          inverted ? 'w-10 h-10 rounded-xl bg-white p-1 shadow-sm' : 'w-9 h-9'
        }`}
      >
        <img
          src={sukiLinkMark}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-contain"
        />
      </span>
      <span>
        <span className={inverted ? 'text-white' : 'text-[#6A2AA9]'}>Suki</span>
        <span className="text-[#DE4883]">Link</span>
      </span>
    </button>
  );
};

export const VerificationBadge: React.FC<{ status: VerificationStatus }> = ({ status }) => {
  if (status === 'Verified') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F6E59] whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-4 h-4 text-[#16A085]" aria-hidden="true" />
        <span>Verified Supplier</span>
      </span>
    );
  }
  if (status === 'Pending Verification') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A5B00] whitespace-nowrap shrink-0">
        <Clock className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
        <span>Pending Verification</span>
      </span>
    );
  }
  if (status === 'Rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap shrink-0">
        <ShieldAlert className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
        <span>Verification Rejected</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C556E] whitespace-nowrap shrink-0">
      <AlertCircle className="w-3.5 h-3.5 text-[#7B748F]" aria-hidden="true" />
      <span>Not Verified</span>
    </span>
  );
};

export const InquiryStatusLabel: React.FC<{ status: InquiryStatus }> = ({ status }) => {
  const styles: Record<InquiryStatus, string> = {
    Pending: 'text-[#9A5B00] bg-[#FEF3C7] border-[#FDE68A]',
    Responded: 'text-[#6A2AA9] bg-[#F3ECFA] border-[#E0D1F4]',
    'Quotation Sent': 'text-[#0F6E59] bg-[#E3FAF4] border-[#B6EFE1]',
    Accepted: 'text-[#0F6E59] bg-[#D1FAE5] border-[#A7F3D0]',
    Declined: 'text-[#B91C1C] bg-[#FEE2E2] border-[#FECACA]',
    Closed: 'text-[#4B5563] bg-[#F3F4F6] border-[#E5E7EB]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export const ResilientImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}> = ({ src, alt, className = '', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3ECFA] via-[#FAFAFC] to-[#E8FBF6] text-[#6A2AA9] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shirt className="w-8 h-8 mb-1.5 opacity-70" aria-hidden="true" />
        {fallbackTitle && (
          <span className="text-xs font-medium text-[#5C556E] text-center line-clamp-1">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const ToastBanner: React.FC<{
  toast: { message: string; tone: 'success' | 'info' | 'warning' } | null;
  onDismiss: () => void;
}> = ({ toast, onDismiss }) => {
  if (!toast) return null;
  const barColor =
    toast.tone === 'success'
      ? 'bg-[#181424] text-white border-[#64DABC]'
      : toast.tone === 'warning'
        ? 'bg-[#FFFBEB] text-[#78350F] border-[#F59E0B]'
        : 'bg-[#181424] text-white border-[#6A2AA9]';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md animate-in fade-in slide-in-from-bottom-2 duration-150">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${barColor}`}
        role="status"
      >
        <span className="flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded hover:bg-black/10 transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
