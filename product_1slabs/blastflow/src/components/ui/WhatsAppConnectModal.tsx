import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { Modal } from './ReusableComponents';
import { WhatsAppAccount } from '../../types';

interface WhatsAppConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerRole: 'client' | 'provider';
  onConnect: (account: {
    phoneNumber: string;
    displayName: string;
    ownerRole: 'client' | 'provider';
    providerName: string;
    integrationType: WhatsAppAccount['integrationType'];
  }) => void;
}

export const WhatsAppConnectModal: React.FC<WhatsAppConnectModalProps> = ({
  isOpen,
  onClose,
  ownerRole,
  onConnect,
}) => {
  const [mode, setMode] = useState<'qr' | 'pairing' | 'cloudapi'>('qr');
  const [displayName, setDisplayName] = useState(
    ownerRole === 'provider' ? 'IndoGateway JKT Node #05' : 'Nusantara Customer Care #04'
  );
  const [phoneNumber, setPhoneNumber] = useState('+62 812-8840-5519');
  const [providerName, setProviderName] = useState(
    ownerRole === 'provider' ? 'IndoGateway JKT-DC1' : 'Meta Cloud API (Official WABA)'
  );
  const [isSimulating, setIsSimulating] = useState(false);
  const [pairingCode, setPairingCode] = useState('BF9X - 482K');

  const regenerateSimulatedCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    setPairingCode(`${part1} - ${part2}`);
  };

  const handleSimulateHandshake = () => {
    if (!displayName.trim() || !phoneNumber.trim()) return;
    setIsSimulating(true);
    window.setTimeout(() => {
      onConnect({
        phoneNumber: phoneNumber.trim(),
        displayName: displayName.trim(),
        ownerRole,
        providerName,
        integrationType:
          mode === 'cloudapi' || ownerRole === 'client'
            ? 'WhatsApp Business Platform (Cloud API)'
            : 'Provider Hosted Gateway',
      });
      setIsSimulating(false);
      onClose();
    }, 900);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        ownerRole === 'provider'
          ? 'Provision New WhatsApp Node (Simulation)'
          : 'Connect WhatsApp Business Account (Simulation)'
      }
      subtitle="Interactive prototype simulation — no external WhatsApp session is established."
      maxWidth="xl"
      footer={
        <>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#0F172A] bg-white border border-[#E2E8F0] hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSimulateHandshake}
            disabled={isSimulating}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors"
          >
            {isSimulating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Simulating Handshake...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Complete Simulated Connection
              </>
            )}
          </button>
        </>
      }
    >
      {/* Prototype Disclaimer Alert */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-relaxed">
          <span className="font-semibold">Prototype Simulation Mode:</span> The QR matrix and pairing code below are non-functional UI previews designed to demonstrate the onboarding flow. Production deployments integrate with the official{' '}
          <span className="font-semibold">WhatsApp Business Platform (Cloud API)</span>.
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
        <button
          type="button"
          onClick={() => setMode('qr')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            mode === 'qr'
              ? 'bg-white text-[#2563EB] shadow-subtle border border-[#E2E8F0]'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <QrCode className="w-4 h-4" />
          QR Code Preview
        </button>
        <button
          type="button"
          onClick={() => setMode('pairing')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            mode === 'pairing'
              ? 'bg-white text-[#2563EB] shadow-subtle border border-[#E2E8F0]'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Pairing Code Preview
        </button>
        <button
          type="button"
          onClick={() => setMode('cloudapi')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
            mode === 'cloudapi'
              ? 'bg-white text-[#2563EB] shadow-subtle border border-[#E2E8F0]'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          WABA Cloud API
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center pt-1">
        {/* Form Fields */}
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Account Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Nusantara Official Support"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              WhatsApp Business Phone Number
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+62 812-xxxx-xxxx"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Routing Cluster / Gateway Provider
            </label>
            <select
              value={providerName}
              onChange={(e) => setProviderName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            >
              <option value="Meta Cloud API (Official WABA)">Meta Cloud API (Official WABA)</option>
              <option value="IndoGateway JKT-DC1">IndoGateway JKT-DC1 (Primary Cluster)</option>
              <option value="IndoGateway SBY-DC2">IndoGateway SBY-DC2 (East Java Cluster)</option>
              <option value="RelayNodes Cloud Network">RelayNodes Cloud Network</option>
            </select>
          </div>
        </div>

        {/* Simulated Visual Preview Panel */}
        <div className="bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-5 flex flex-col items-center justify-center text-center">
          {mode === 'qr' && (
            <>
              <div className="relative p-3.5 bg-white rounded-xl border border-[#E2E8F0] shadow-subtle">
                {/* Faux Stylized SVG QR Representation (Clearly non-scannable demo preview) */}
                <svg className="w-36 h-36 text-[#0F172A]" viewBox="0 0 120 120" fill="none">
                  <rect x="6" y="6" width="32" height="32" rx="4" stroke="currentColor" strokeWidth="6" />
                  <rect x="16" y="16" width="12" height="12" rx="2" fill="#2563EB" />
                  <rect x="82" y="6" width="32" height="32" rx="4" stroke="currentColor" strokeWidth="6" />
                  <rect x="92" y="16" width="12" height="12" rx="2" fill="#2563EB" />
                  <rect x="6" y="82" width="32" height="32" rx="4" stroke="currentColor" strokeWidth="6" />
                  <rect x="16" y="92" width="12" height="12" rx="2" fill="#2563EB" />
                  <rect x="48" y="14" width="8" height="8" fill="currentColor" />
                  <rect x="62" y="14" width="8" height="18" fill="currentColor" />
                  <rect x="48" y="30" width="10" height="10" fill="#2563EB" />
                  <rect x="14" y="48" width="16" height="8" fill="currentColor" />
                  <rect x="36" y="48" width="12" height="12" fill="currentColor" />
                  <rect x="54" y="48" width="18" height="18" rx="4" fill="#2563EB" />
                  <rect x="78" y="48" width="10" height="16" fill="currentColor" />
                  <rect x="96" y="48" width="14" height="8" fill="currentColor" />
                  <rect x="48" y="74" width="12" height="12" fill="currentColor" />
                  <rect x="68" y="74" width="16" height="10" fill="currentColor" />
                  <rect x="92" y="70" width="16" height="16" fill="#2563EB" />
                  <rect x="48" y="94" width="20" height="12" fill="currentColor" />
                  <rect x="76" y="92" width="12" height="18" fill="currentColor" />
                  <rect x="96" y="96" width="14" height="14" fill="currentColor" />
                </svg>
                <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#2563EB] text-white shadow">
                  Demo Preview
                </span>
              </div>
              <p className="mt-3 text-xs font-semibold text-[#0F172A]">
                Simulated QR Handshake Preview
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                Click &ldquo;Complete Simulated Connection&rdquo; below to test adding this node.
              </p>
            </>
          )}

          {mode === 'pairing' && (
            <>
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-3">
                <Smartphone className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Simulated 8-Digit Pairing Token
              </p>
              <div className="my-3 px-4 py-2.5 bg-white rounded-xl border border-[#BFDBFE] font-mono text-lg font-bold tracking-widest text-[#1D4ED8] shadow-subtle">
                {pairingCode}
              </div>
              <button
                type="button"
                onClick={regenerateSimulatedCode}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Generate New Demo Token
              </button>
            </>
          )}

          {mode === 'cloudapi' && (
            <div className="text-left w-full space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                WhatsApp Business Platform (Official WABA)
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] text-[11px] font-mono text-[#64748B] space-y-1">
                <div>WABA_ID: 109482719384712</div>
                <div>PHONE_NUMBER_ID: 339182736451092</div>
                <div>WEBHOOK_VERIFY: bf_waba_verified_token</div>
              </div>
              <p className="text-[11px] text-[#64748B]">
                Simulates official Meta Cloud API OAuth embedded signup handshake.
              </p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

