import React from 'react';
import { CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { HREmailStatus, HRPromotedStatus } from '../../../../services/api';

export const ELIGIBLE_ONBOARDING_STATUSES: HRPromotedStatus[] = [
  'passed_interview',
  'offered',
  'accepted',
  'onboarding_pending',
  'documents_pending',
  'hr_verification',
  'active_employee'
];

export function getEmailStatusBadge(status: HREmailStatus) {
  switch (status) {
    case 'replied':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          <CheckCircle2 className="w-3 h-3" /> Dibalas
        </span>
      );
    case 'sent':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
          <Send className="w-3 h-3" /> Terkirim
        </span>
      );
    case 'delivered':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200/60">
          <CheckCircle2 className="w-3 h-3" /> Delivered
        </span>
      );
    case 'failed':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/60">
          <AlertCircle className="w-3 h-3" /> Gagal
        </span>
      );
    case 'bounced':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-50 text-orange-700 border border-orange-200/60">
          <AlertCircle className="w-3 h-3" /> Bounced
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200">
          Belum Dikontak
        </span>
      );
  }
}

export function getRecruitmentBadge(status: HRPromotedStatus) {
  switch (status) {
    case 'new_candidate':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/60 whitespace-nowrap">New Application</span>;
    case 'contacted':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200 whitespace-nowrap">Contacted</span>;
    case 'responded':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 whitespace-nowrap">Responded</span>;
    case 'screening':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 whitespace-nowrap">Under Review</span>;
    case 'interview_scheduled':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200/60 whitespace-nowrap">Interview Scheduled</span>;
    case 'interview_completed':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200/60 whitespace-nowrap">Interview Completed</span>;
    case 'passed_interview':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/60 whitespace-nowrap">Passed Interview</span>;
    case 'offered':
    case 'accepted':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 whitespace-nowrap">Accepted / Selected</span>;
    case 'onboarding_pending':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60 whitespace-nowrap">Onboarding Pending</span>;
    case 'documents_pending':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">Documents Pending</span>;
    case 'hr_verification':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-100 text-violet-800 border border-violet-300 whitespace-nowrap">HR Verification</span>;
    case 'active_employee':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-900 text-white whitespace-nowrap">Active Employee</span>;
    case 'rejected':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">Rejected</span>;
    case 'withdrawn':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200 whitespace-nowrap">Withdrawn</span>;
    case 'on_hold':
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-50 text-orange-700 border border-orange-200/60 whitespace-nowrap">On Hold</span>;
    default:
      return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-600 whitespace-nowrap">{status}</span>;
  }
}

export function getDocMiniBadge(label: string, status?: string) {
  const s = status || 'not_started';
  if (s === 'fully_signed') {
    return <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">{label}: Fully Signed</span>;
  }
  if (s === 'pending_pm_signature' || s === 'candidate_signed') {
    return <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">{label}: TTD Kandidat ✓</span>;
  }
  if (s === 'pending_candidate_signature') {
    return <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-blue-50 text-blue-700 border border-blue-200">{label}: Menunggu</span>;
  }
  return <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-zinc-100 text-zinc-400">{label}: -</span>;
}

export function getSourceBadge(source: string) {
  switch (source) {
    case 'linkedin':
      return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/60">LinkedIn</span>;
    case 'website':
      return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-900 text-white">Careers Page</span>;
    case 'projects_co_id':
      return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/60">Projects.co.id</span>;
    case 'job_portal':
      return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">Job Portal</span>;
    case 'referral':
      return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200/60">Referral</span>;
    default:
      return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-100 text-zinc-600 capitalize">{source}</span>;
  }
}

export function formatTimeAgo(dateStr: string) {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / (1000 * 60));
    if (mins < 60) return `${Math.max(1, mins)}m lalu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}j lalu`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}h lalu`;
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

