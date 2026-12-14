import React from 'react';
import { CheckCircle2, Clock, XCircle, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function StatusBadge({ status }) {
  const { t } = useLanguage();

  const styles = {
    Approved: {
      cls: 'bg-[#E7F5EE] text-[#0F5132] border-[#B7DFCB]',
      icon: CheckCircle2,
      label: t.statuses.Approved,
    },
    Pending: {
      cls: 'bg-[#FEF5DC] text-[#854D0E] border-[#F3D88B]',
      icon: Clock,
      label: t.statuses.Pending,
    },
    Rejected: {
      cls: 'bg-[#FEECEB] text-[#991B1B] border-[#F7C2BE]',
      icon: XCircle,
      label: t.statuses.Rejected,
    },
    Resolved: {
      cls: 'bg-[#E7F5EE] text-[#0F5132] border-[#B7DFCB]',
      icon: CheckCircle2,
      label: 'Resolved',
    },
    'In Progress': {
      cls: 'bg-[#FEF5DC] text-[#854D0E] border-[#F3D88B]',
      icon: Clock,
      label: 'In Progress',
    },
    Open: {
      cls: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
      icon: AlertTriangle,
      label: 'Open',
    },
  };

  const cfg = styles[status] || styles.Pending;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.cls}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {cfg.label}
    </span>
  );
}
