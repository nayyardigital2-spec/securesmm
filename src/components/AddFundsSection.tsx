import React, { useState, useEffect, useMemo } from 'react';
import {
  QrCode,
  CheckCircle,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  RefreshCw,
  Wallet,
  Clock,
  XCircle,
  Zap,
  Smartphone,
  Info,
  Lock,
  Building2,
  Coins,
  Gift,
} from 'lucide-react';

interface AddFundsSectionProps {
  token: string;
  user: any;
  publicSettings: any;
  onRefreshProfile: () => void;
  isDarkMode: boolean;
  currency: string;
  formatAmount: (val: number) => string;
}

type PaymentMethodKey =
  | 'bharatpe'
  | 'phonepe'
  | 'phonepe_bonus'
  | 'paytm'
  | 'gpay'
  | 'all_upi'
  | 'crypto'
  | 'binance'
  | 'manual_bank';

interface MethodConfig {
  id: PaymentMethodKey;
  title: string;
  subtitle: string;
  badge: string;
  kind: 'upi' | 'crypto' | 'bank';
  backendLabel: string;
  accentClass: string;
  badgeClass: string;
  btnClass: string;
  vpaOrAddress: string;
  merchantName: string;
  customQrUrl: string;
  instructions: string;
  networkOrCurrency?: string;
  bonusPercent?: number;
  bonusMin?: number;
}

export const AddFundsSection: React.FC<AddFundsSectionProps> = ({
  token,
  user,
  publicSettings,
  onRefreshProfile,
  isDarkMode,
  formatAmount,
}) => {
  const minDepositRequired = Math.max(1, parseFloat(publicSettings?.minDeposit) || 10);
  const maxDepositAllowed = Math.max(minDepositRequired, parseFloat(publicSettings?.maxDeposit) || 50000);
  const autoCreditEnabled = publicSettings?.utrAutoCreditStatus !== 'disabled';

  const enabledMethods = useMemo<MethodConfig[]>(() => {
    const list: MethodConfig[] = [];

    if (publicSettings?.bharatpeStatus !== 'unlinked') {
      list.push({
        id: 'bharatpe',
        title: 'BharatPe UPI Gateway',
        subtitle: 'Instant auto-credit via any UPI app',
        badge: '0% Fee · Auto',
        kind: 'upi',
        backendLabel: 'BharatPe UPI QR',
        accentClass: 'border-emerald-500 ring-2 ring-emerald-500/25 bg-emerald-950/25',
        badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
        btnClass: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-600/25',
        vpaOrAddress: publicSettings?.bharatpeVpa || publicSettings?.allUpiVpa || 'BHARATPE2H0D0Q1Y4T29351@unitype',
        merchantName: publicSettings?.bharatpeMerchantName || 'PRIYA',
        customQrUrl: publicSettings?.bharatpeQrUrl || '',
        instructions:
          publicSettings?.bharatpeInstructions ||
          'Scan with PhonePe, Google Pay, Paytm, BHIM, or any UPI app and submit your 12-digit UTR for instant wallet credit.',
      });
    }

    if (publicSettings?.phonepeStatus !== 'disabled') {
      list.push({
        id: 'phonepe',
        title: publicSettings?.phonepeTitle || 'PhonePe Only',
        subtitle: 'Dynamic PhonePe QR · Fast UTR settlement',
        badge: 'Fast UPI',
        kind: 'upi',
        backendLabel: 'PhonePe QR',
        accentClass: 'border-purple-500 ring-2 ring-purple-500/25 bg-purple-950/25',
        badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/25',
        btnClass: 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-600/25',
        vpaOrAddress: publicSettings?.phonepeVpa || '8795005604@ybl',
        merchantName: publicSettings?.phonepeMerchantName || 'SecureSMM PhonePe',
        customQrUrl: publicSettings?.phonepeQrUrl || '',
        instructions: publicSettings?.phonepeInstructions || 'Scan using PhonePe app and submit the 12-digit UTR below.',
      });
    }

    if (publicSettings?.phonepeBonusStatus !== 'disabled') {
      const bPct = parseFloat(publicSettings?.phonepeBonusPercent || '2') || 2;
      const bMin = parseFloat(publicSettings?.phonepeBonusMinAmount || '1000') || 1000;
      list.push({
        id: 'phonepe_bonus',
        title: publicSettings?.phonepeBonusTitle || 'PhonePe Only (QR 2)',
        subtitle: `+${bPct}% Bonus on ₹${bMin}+ deposits`,
        badge: `+${bPct}% Bonus`,
        kind: 'upi',
        backendLabel: 'PhonePe QR 2 (Bonus)',
        accentClass: 'border-fuchsia-500 ring-2 ring-fuchsia-500/25 bg-fuchsia-950/25',
        badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/25',
        btnClass: 'bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500 shadow-fuchsia-600/25',
        vpaOrAddress: publicSettings?.phonepeBonusVpa || '8795005604@ibl',
        merchantName: publicSettings?.phonepeBonusMerchantName || 'SecureSMM PhonePe QR 2',
        customQrUrl: publicSettings?.phonepeBonusQrUrl || '',
        instructions:
          publicSettings?.phonepeBonusInstructions ||
          `Scan with PhonePe. Automatically receive a ${bPct}% bonus on deposits of ₹${bMin} or more.`,
        bonusPercent: bPct,
        bonusMin: bMin,
      });
    }

    if (publicSettings?.paytmStatus !== 'disabled') {
      list.push({
        id: 'paytm',
        title: publicSettings?.paytmTitle || 'Paytm Only',
        subtitle: 'Pay via Paytm UPI or Paytm Wallet',
        badge: 'Paytm',
        kind: 'upi',
        backendLabel: 'Paytm UPI',
        accentClass: 'border-sky-500 ring-2 ring-sky-500/25 bg-sky-950/25',
        badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
        btnClass: 'bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 shadow-sky-600/25',
        vpaOrAddress: publicSettings?.paytmVpa || '8795005604@paytm',
        merchantName: publicSettings?.paytmMerchantName || 'SecureSMM Paytm',
        customQrUrl: publicSettings?.paytmQrUrl || '',
        instructions: publicSettings?.paytmInstructions || 'Scan with Paytm app and enter your 12-digit UPI reference number.',
      });
    }

    if (publicSettings?.gpayStatus !== 'disabled') {
      list.push({
        id: 'gpay',
        title: publicSettings?.gpayTitle || 'Google Pay',
        subtitle: 'Pay directly via Google Pay UPI',
        badge: 'GPay',
        kind: 'upi',
        backendLabel: 'Google Pay UPI',
        accentClass: 'border-amber-500 ring-2 ring-amber-500/25 bg-amber-950/25',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
        btnClass: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-600/25',
        vpaOrAddress: publicSettings?.gpayVpa || '8795005604@okaxis',
        merchantName: publicSettings?.gpayMerchantName || 'SecureSMM Google Pay',
        customQrUrl: publicSettings?.gpayQrUrl || '',
        instructions: publicSettings?.gpayInstructions || 'Scan using Google Pay and submit the 12-digit UPI Ref No.',
      });
    }

    if (publicSettings?.allUpiStatus !== 'disabled') {
      list.push({
        id: 'all_upi',
        title: publicSettings?.allUpiTitle || 'All UPI Payments',
        subtitle: 'BHIM, CRED, Amazon Pay & any bank app',
        badge: 'Universal',
        kind: 'upi',
        backendLabel: 'All UPI QR',
        accentClass: 'border-teal-500 ring-2 ring-teal-500/25 bg-teal-950/25',
        badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/25',
        btnClass: 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 shadow-teal-600/25',
        vpaOrAddress: publicSettings?.allUpiVpa || 'BHARATPE2H0D0Q1Y4T29351@unitype',
        merchantName: publicSettings?.allUpiMerchantName || 'PRIYA',
        customQrUrl: publicSettings?.allUpiQrUrl || '',
        instructions: publicSettings?.allUpiInstructions || 'Scan with any UPI app and submit your 12-digit UTR below.',
      });
    }

    if (publicSettings?.cryptoStatus !== 'disabled') {
      list.push({
        id: 'crypto',
        title: publicSettings?.cryptoTitle || 'Heleket (Crypto)',
        subtitle: publicSettings?.cryptoNetwork || 'USDT (TRC20) / TRX',
        badge: 'Crypto',
        kind: 'crypto',
        backendLabel: 'Crypto (Heleket)',
        accentClass: 'border-cyan-500 ring-2 ring-cyan-500/25 bg-cyan-950/25',
        badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
        btnClass: 'bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-cyan-600/25',
        vpaOrAddress: publicSettings?.cryptoWalletAddress || 'TX9b57K8wX9q1mN4P2rS8tUvWxYzAbCdEf',
        merchantName: publicSettings?.cryptoMerchantName || 'SecureSMM Crypto Treasury',
        customQrUrl: publicSettings?.cryptoQrUrl || '',
        instructions: publicSettings?.cryptoInstructions || 'Send USDT (TRC20) or TRX and paste the TxHash / Transaction ID below.',
        networkOrCurrency: publicSettings?.cryptoNetwork || 'USDT (TRC20) / TRX',
      });
    }

    if (publicSettings?.binanceStatus !== 'disabled') {
      list.push({
        id: 'binance',
        title: publicSettings?.binanceTitle || 'Binance Pay',
        subtitle: `Zero-fee ${publicSettings?.binanceCurrency || 'USDT'} transfer`,
        badge: 'Binance ID',
        kind: 'crypto',
        backendLabel: 'Binance Pay',
        accentClass: 'border-yellow-500 ring-2 ring-yellow-500/25 bg-yellow-950/25',
        badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/25',
        btnClass: 'bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 shadow-yellow-600/25',
        vpaOrAddress: publicSettings?.binancePayId || '912837465',
        merchantName: publicSettings?.binanceMerchantName || 'SecureSMM Binance',
        customQrUrl: publicSettings?.binanceQrUrl || '',
        instructions: publicSettings?.binanceInstructions || 'Send via Binance Pay App and submit the Binance Order ID below.',
        networkOrCurrency: publicSettings?.binanceCurrency || 'USDT',
      });
    }

    if (publicSettings?.inrManualStatus === 'enabled') {
      list.push({
        id: 'manual_bank',
        title: 'Bank Transfer (IMPS / NEFT)',
        subtitle: 'Direct bank deposit with UTR reference',
        badge: 'Bank',
        kind: 'bank',
        backendLabel: 'Bank Transfer',
        accentClass: 'border-indigo-500 ring-2 ring-indigo-500/25 bg-indigo-950/25',
        badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
        btnClass: 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-indigo-600/25',
        vpaOrAddress: '',
        merchantName: 'Direct Bank Account',
        customQrUrl: '',
        instructions: publicSettings?.bankTransferInstructions || 'Transfer exact amount to our bank account and submit your IMPS/NEFT reference below.',
      });
    }

    return list;
  }, [publicSettings]);

  const [selectedMethodId, setSelectedMethodId] = useState<PaymentMethodKey>('bharatpe');
  const [amount, setAmount] = useState<string>('100');
  const [utr, setUtr] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [payments, setPayments] = useState<any[]>([]);
  const [copiedText, setCopiedText] = useState<string>('');
  const [viewAdminQr, setViewAdminQr] = useState<boolean>(false);

  useEffect(() => {
    if (enabledMethods.length > 0 && !enabledMethods.some((m) => m.id === selectedMethodId)) {
      setSelectedMethodId(enabledMethods[0].id);
    }
  }, [enabledMethods, selectedMethodId]);

  const activeMethod = enabledMethods.find((m) => m.id === selectedMethodId) || enabledMethods[0];

  const fetchPayments = async () => {
    try {
      const res = await fetch('/api/user/payments', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPayments(data);
      }
    } catch (err) {
      console.error('Error fetching payments:', err);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [token]);

  const handleCopy = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(''), 2000);
  };

  const parsedAmount = parseFloat(amount);
  const isAmountValid = !isNaN(parsedAmount) && parsedAmount >= minDepositRequired && parsedAmount <= maxDepositAllowed;

  const bonusCredit =
    activeMethod?.id === 'phonepe_bonus' && isAmountValid && activeMethod.bonusMin && activeMethod.bonusPercent && parsedAmount >= activeMethod.bonusMin
      ? Number(((parsedAmount * activeMethod.bonusPercent) / 100).toFixed(2))
      : 0;

  const dynamicUpiPayload = activeMethod?.kind === 'upi'
    ? isAmountValid
      ? `upi://pay?pa=${encodeURIComponent(activeMethod.vpaOrAddress)}&pn=${encodeURIComponent(activeMethod.merchantName)}&am=${parsedAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`SecureSMM-Deposit-${user?.id || 'User'}`)}`
      : `upi://pay?pa=${encodeURIComponent(activeMethod.vpaOrAddress)}&pn=${encodeURIComponent(activeMethod.merchantName)}&cu=INR&tn=${encodeURIComponent(`SecureSMM-Deposit-${user?.id || 'User'}`)}`
    : activeMethod?.vpaOrAddress || '';

  const dynamicQrImageUrl =
    activeMethod?.kind === 'upi' && isAmountValid
      ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(dynamicUpiPayload)}`
      : activeMethod?.kind === 'crypto' && activeMethod.vpaOrAddress
      ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(activeMethod.vpaOrAddress)}`
      : '';

  const displayQrImageUrl =
    viewAdminQr && activeMethod?.customQrUrl
      ? activeMethod.customQrUrl
      : dynamicQrImageUrl || activeMethod?.customQrUrl || '';

  const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMethod) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (isNaN(parsedAmount) || parsedAmount < minDepositRequired || parsedAmount > maxDepositAllowed) {
      setErrorMsg(`Please enter a valid deposit amount between ₹${minDepositRequired} and ₹${maxDepositAllowed}.`);
      return;
    }

    const isCryptoOrBank = activeMethod.kind !== 'upi';
    const cleanRef = isCryptoOrBank
      ? utr.trim().replace(/[^a-zA-Z0-9_-]/g, '')
      : utr.trim().replace(/\D/g, '');

    if (isCryptoOrBank) {
      if (cleanRef.length < 6 || cleanRef.length > 96) {
        setErrorMsg('Please enter a valid Transaction Hash or Order ID (6–96 characters).');
        return;
      }
    } else {
      if (cleanRef.length !== 12) {
        setErrorMsg('Invalid UTR format. Bank Reference Number (UTR) must be exactly 12 digits.');
        return;
      }
      const isRepeated = /^(\d)\1{11}$/.test(cleanRef);
      const isSequential = '01234567890123456789'.includes(cleanRef) || '98765432109876543210'.includes(cleanRef);
      if (isRepeated || isSequential) {
        setErrorMsg('Fake or dummy UTR detected. Please enter your genuine 12-digit UPI bank reference number.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/user/deposit/submit-utr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          utr: cleanRef,
          amount: parsedAmount,
          paymentMethod: activeMethod.backendLabel,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Payment could not be verified. Please check your reference number and try again.');
      } else {
        const addedAmount = data.amount ? `₹${data.amount}` : `₹${parsedAmount}`;
        setSuccessMsg(data.message || `Payment submitted! ${addedAmount} processed.`);
        setErrorMsg('');
        setUtr('');
        onRefreshProfile();
        fetchPayments();
      }
    } catch {
      setErrorMsg('Network error while verifying payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickAmounts = [10, 50, 100, 250, 500, 1000, 2000];

  const renderMethodIcon = (id: PaymentMethodKey) => {
    if (id === 'crypto' || id === 'binance') return <Coins className="w-5 h-5" />;
    if (id === 'manual_bank') return <Building2 className="w-5 h-5" />;
    if (id === 'phonepe_bonus') return <Gift className="w-5 h-5" />;
    if (id === 'bharatpe' || id === 'all_upi') return <Zap className="w-5 h-5" />;
    return <Smartphone className="w-5 h-5" />;
  };

  if (!activeMethod) {
    return (
      <div className="max-w-3xl mx-auto p-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-300 text-sm">
        No payment methods are currently enabled by the administrator. Please contact support.
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto pb-12 space-y-6 sm:space-y-8 min-w-0 animate-in fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20 shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <h1 className={`text-xl sm:text-2xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'} tracking-tight`}>
                Add Funds
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-wider">
                {autoCreditEnabled ? 'Instant Auto-Credit' : 'Fast Deposit'}
              </span>
            </div>
            <p className={`text-xs font-semibold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mt-0.5`}>
              Select your preferred UPI, Crypto, or Bank gateway (Min ₹{minDepositRequired})
            </p>
          </div>
        </div>

        <div
          className={`px-4 py-2.5 rounded-2xl border flex items-center space-x-3 ${
            isDarkMode ? 'bg-[#15181E] border-[#272B33]' : 'bg-white border-gray-200'
          } shadow-xs`}
        >
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Your Balance:</span>
          <span className="font-mono font-black text-emerald-400 text-lg tabular-nums">
            {formatAmount(user?.balance || 0)}
          </span>
        </div>
      </div>

      {/* Payment Method Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
        {enabledMethods.map((method) => {
          const isSelected = activeMethod.id === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => {
                setSelectedMethodId(method.id);
                setErrorMsg('');
                setSuccessMsg('');
                setViewAdminQr(false);
              }}
              className={`p-4 rounded-2xl border transition-all text-left flex items-center justify-between gap-3 cursor-pointer ${
                isSelected
                  ? method.accentClass
                  : isDarkMode
                  ? 'bg-[#15181E] border-[#272B33] hover:border-gray-600'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-white/10 text-white' : 'bg-white/5 text-gray-400'
                  }`}
                >
                  {renderMethodIcon(method.id)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-sm font-black truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {method.title}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black uppercase whitespace-nowrap ${method.badgeClass}`}>
                      {method.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5 truncate">{method.subtitle}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* STEP 1: Enter Deposit Amount */}
      <div className={`${isDarkMode ? 'bg-[#15181E] border-[#272B33]' : 'bg-white border-gray-200'} rounded-3xl p-5 sm:p-7 border shadow-xs space-y-4`}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2">
            <span className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-black text-white">
              1
            </span>
            <h2 className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Enter Deposit Amount
            </h2>
          </div>
          <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full tabular-nums">
            Limits: ₹{minDepositRequired} – ₹{maxDepositAllowed}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono font-black text-gray-400 text-xl pointer-events-none">
              ₹
            </span>
            <input
              type="number"
              min={minDepositRequired}
              max={maxDepositAllowed}
              step="any"
              required
              placeholder={`Enter ₹${minDepositRequired} or more`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`w-full pl-10 pr-4 py-4 rounded-2xl font-mono font-black text-2xl tabular-nums focus:outline-none transition-all box-border ${
                isDarkMode
                  ? 'bg-[#191C22] border border-[#272B33] text-white placeholder-gray-600 focus:border-emerald-500'
                  : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:border-emerald-500'
              }`}
            />
          </div>

          <div className="md:col-span-6 flex flex-wrap gap-2">
            {quickAmounts
              .filter((q) => q >= minDepositRequired && q <= maxDepositAllowed)
              .map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setAmount(q.toString())}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold font-mono tabular-nums transition-all cursor-pointer ${
                    amount === q.toString()
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                      : isDarkMode
                      ? 'bg-[#191C22] border border-[#272B33] text-gray-300 hover:border-gray-600'
                      : 'bg-gray-100 border border-gray-200 text-gray-700 hover:border-gray-400'
                  }`}
                >
                  ₹{q}
                </button>
              ))}
          </div>
        </div>

        {bonusCredit > 0 && (
          <div className="p-3 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-bold flex items-center gap-2">
            <Gift className="w-4 h-4 shrink-0" />
            <span>
              Bonus Eligible! You will receive <strong>₹{parsedAmount.toFixed(2)} + ₹{bonusCredit.toFixed(2)} bonus</strong> ={' '}
              <strong>₹{(parsedAmount + bonusCredit).toFixed(2)}</strong> total wallet credit.
            </span>
          </div>
        )}

        {!isAmountValid && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center space-x-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>
              Please enter an amount between <strong>₹{minDepositRequired}</strong> and <strong>₹{maxDepositAllowed}</strong> to proceed.
            </span>
          </div>
        )}
      </div>

      {/* STEP 2: QR / Payment Details & Reference Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: QR / Wallet / Bank Details Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`${isDarkMode ? 'bg-[#15181E] border-[#272B33]' : 'bg-white border-gray-200'} rounded-3xl p-6 border shadow-xs space-y-4`}>
            <div className="flex items-center justify-between gap-2">
              <span className={`px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider border flex items-center space-x-1.5 ${activeMethod.badgeClass}`}>
                <QrCode className="w-3.5 h-3.5" />
                <span>{activeMethod.title}</span>
              </span>

              {isAmountValid && activeMethod.kind !== 'bank' && (
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                  Ready to Pay
                </span>
              )}
            </div>

            {activeMethod.kind === 'bank' ? (
              <div className="p-4 rounded-2xl bg-[#191C22] border border-white/10 space-y-3">
                <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Official Bank Transfer Details</div>
                <pre className="text-xs font-mono text-gray-200 whitespace-pre-wrap leading-relaxed">
                  {activeMethod.instructions}
                </pre>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center pt-1">
                {isAmountValid ? (
                  <div className="space-y-3 w-full flex flex-col items-center">
                    {displayQrImageUrl && (
                      <div className="p-4 rounded-3xl bg-white shadow-2xl border-2 border-emerald-500/30 shrink-0">
                        <img
                          src={displayQrImageUrl}
                          alt={`${activeMethod.title} QR`}
                          className="w-52 h-52 sm:w-56 sm:h-56 object-contain rounded-2xl"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    <div className="text-center w-full">
                      <span className={`text-xs font-mono font-black px-4 py-1.5 rounded-xl text-white shadow-md inline-block max-w-full truncate ${activeMethod.btnClass}`}>
                        Pay Exact ₹{parsedAmount.toFixed(2)} via {activeMethod.title}
                      </span>
                    </div>

                    {activeMethod.customQrUrl && activeMethod.kind === 'upi' && (
                      <button
                        type="button"
                        onClick={() => setViewAdminQr(!viewAdminQr)}
                        className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold underline cursor-pointer transition-colors"
                      >
                        {viewAdminQr ? 'Switch to Dynamic Amount QR' : 'View Uploaded Merchant QR'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="w-full py-12 px-4 rounded-3xl border-2 border-dashed border-gray-700/50 flex flex-col items-center justify-center text-center space-y-3">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isDarkMode ? 'bg-white/5 text-gray-500' : 'bg-gray-100 text-gray-400'}`}>
                      <Lock className="w-8 h-8" />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>QR Code Locked</h4>
                      <p className="text-xs text-gray-500 mt-1 max-w-[220px]">
                        Enter <strong>₹{minDepositRequired} or more</strong> above to generate your payment QR.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Merchant / Wallet / Pay ID Copy Box */}
            {activeMethod.kind !== 'bank' && (
              <div className={`p-4 rounded-2xl border space-y-2 text-xs ${isDarkMode ? 'bg-[#191C22] border-[#272B33]' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-400 font-semibold">
                    {activeMethod.kind === 'crypto' ? 'Network / Account:' : 'Merchant:'}
                  </span>
                  <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                    {activeMethod.networkOrCurrency || activeMethod.merchantName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
                  <span className="text-gray-400 font-semibold shrink-0">
                    {activeMethod.id === 'binance'
                      ? 'Binance Pay ID:'
                      : activeMethod.kind === 'crypto'
                      ? 'Wallet Address:'
                      : 'UPI ID / VPA:'}
                  </span>
                  <div className="flex items-center space-x-1.5 min-w-0 max-w-full">
                    <span className="font-mono text-emerald-400 font-bold truncate max-w-[170px] sm:max-w-none text-[11px]">
                      {activeMethod.vpaOrAddress}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeMethod.vpaOrAddress, 'vpa')}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 cursor-pointer shrink-0 transition-colors"
                      title="Copy"
                    >
                      {copiedText === 'vpa' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* UPI Deep Link on Mobile */}
            {activeMethod.kind === 'upi' && isAmountValid && (
              <a
                href={dynamicUpiPayload}
                className={`w-full py-3 px-4 rounded-2xl text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg transition-all text-center cursor-pointer ${activeMethod.btnClass}`}
              >
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>Pay ₹{parsedAmount.toFixed(2)} on UPI App</span>
              </a>
            )}
          </div>
        </div>

        {/* Right: Verify Reference Form */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`${isDarkMode ? 'bg-[#15181E] border-[#272B33]' : 'bg-white border-gray-200'} rounded-3xl p-6 sm:p-7 border shadow-xs space-y-5`}>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-black text-white">
                  2
                </span>
                <h2 className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {activeMethod.kind === 'upi' ? 'Enter 12-Digit UTR to Verify' : 'Submit Transaction Hash / Order ID'}
                </h2>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                {activeMethod.kind === 'upi' && autoCreditEnabled ? 'Instant Wallet Credit' : 'Verified Processing'}
              </span>
            </div>

            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {activeMethod.instructions}
            </p>

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start space-x-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="min-w-0 flex-1 font-semibold leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start space-x-2.5">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-bold min-w-0 flex-1 leading-relaxed">{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleVerifyPayment} className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className={`block text-[11px] font-black uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {activeMethod.kind === 'upi' ? '12-Digit UPI Reference Number (UTR)' : 'Transaction Hash / Reference ID'}
                  </label>
                  {activeMethod.kind === 'upi' && (
                    <span className={`text-[10px] font-mono font-bold tabular-nums ${utr.length === 12 ? 'text-emerald-400' : 'text-gray-500'}`}>
                      {utr.length}/12 Digits
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  required
                  maxLength={activeMethod.kind === 'upi' ? 12 : 96}
                  placeholder={activeMethod.kind === 'upi' ? 'e.g. 528491038291' : 'Paste TxHash or Order Reference ID'}
                  value={utr}
                  onChange={(e) =>
                    setUtr(activeMethod.kind === 'upi' ? e.target.value.replace(/\D/g, '') : e.target.value)
                  }
                  className={`w-full px-4 py-4 rounded-2xl font-mono font-black ${
                    activeMethod.kind === 'upi' ? 'text-xl tracking-widest' : 'text-sm tracking-normal'
                  } focus:outline-none transition-all box-border ${
                    isDarkMode
                      ? 'bg-[#191C22] border border-[#272B33] text-white placeholder-gray-600 focus:border-emerald-500'
                      : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:border-emerald-500'
                  }`}
                />
              </div>

              <div className={`p-4 rounded-2xl border space-y-2 text-xs leading-relaxed ${isDarkMode ? 'bg-[#191C22] border-[#272B33] text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                <div className="flex items-center space-x-2 font-bold text-emerald-400 text-xs">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Verification Checklist:</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-gray-400">
                  <li>Complete payment of <strong>₹{isAmountValid ? parsedAmount.toFixed(2) : minDepositRequired.toFixed(2)}</strong> using <strong>{activeMethod.title}</strong>.</li>
                  <li>Copy your {activeMethod.kind === 'upi' ? '12-digit UTR / UPI Ref ID' : 'Transaction Hash / Reference ID'} from the receipt.</li>
                  <li>Submit above to verify and credit your wallet balance securely.</li>
                </ol>
              </div>

              <button
                type="submit"
                disabled={
                  submitting ||
                  !isAmountValid ||
                  (activeMethod.kind === 'upi' ? utr.length !== 12 : utr.trim().length < 6)
                }
                className={`w-full py-4 px-4 rounded-2xl font-black text-sm text-white shadow-xl disabled:opacity-50 transition-all flex items-center justify-center space-x-2 cursor-pointer ${activeMethod.btnClass}`}
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                    <span>Verifying Payment...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {activeMethod.kind === 'upi'
                        ? `Verify UTR & Add ₹${isAmountValid ? (parsedAmount + bonusCredit).toFixed(2) : '0'} to Wallet`
                        : `Submit Deposit ₹${isAmountValid ? parsedAmount.toFixed(2) : '0'}`}
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Deposit History */}
      <div className={`${isDarkMode ? 'bg-[#15181E] border-[#272B33]' : 'bg-white border-gray-200'} rounded-3xl p-5 sm:p-7 border shadow-xs space-y-4 w-full min-w-0`}>
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div className="min-w-0 flex-1">
            <h3 className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
              Your Deposit History
            </h3>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} truncate`}>
              Verified records of your UPI, Crypto &amp; Bank deposits
            </p>
          </div>
          <button
            type="button"
            onClick={fetchPayments}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
              isDarkMode ? 'bg-[#191C22] border-[#272B33] text-gray-300 hover:bg-[#272B33]' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
            }`}
            title="Refresh History"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto w-full max-w-full touch-scroll-x rounded-xl">
          <table className="w-full min-w-[520px] text-left border-collapse">
            <thead>
              <tr className={`border-b text-[11px] font-black uppercase tracking-wider ${isDarkMode ? 'border-[#272B33] text-gray-400 bg-[#191C22]' : 'border-gray-200 text-gray-600 bg-gray-50'}`}>
                <th className="px-4 py-3 rounded-l-xl">ID</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Reference / UTR</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right rounded-r-xl">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-xs font-semibold">
              {payments.length > 0 ? (
                payments.map((p) => (
                  <tr key={p.id} className={isDarkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50'}>
                    <td className="px-4 py-3.5 font-mono text-gray-500 tabular-nums">#{p.id}</td>
                    <td className={`px-4 py-3.5 font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {p.paymentMethod || p.method || 'UPI QR'}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-emerald-400 max-w-[160px] truncate">
                      {p.transactionId || '-'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-black text-emerald-400 tabular-nums">
                      +{formatAmount(p.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase inline-flex items-center space-x-1 ${
                          p.status === 'completed'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : p.status === 'pending'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {p.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                        {p.status === 'pending' && <Clock className="w-3 h-3" />}
                        {p.status === 'failed' && <XCircle className="w-3 h-3" />}
                        <span>{p.status === 'completed' ? 'Verified' : p.status}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-gray-500 tabular-nums">
                      {new Date(p.createdAt).toLocaleDateString()} {new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-500 text-xs">
                    No deposit transactions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
