import React, { useState, useEffect } from 'react';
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
  const isBharatpeActive = publicSettings?.bharatpeStatus !== 'unlinked';

  const bharatpeVpa =
    publicSettings?.bharatpeVpa || 'BHARATPE2H0D0Q1Y4T29351@unitype';
  const bharatpeMerchantName =
    publicSettings?.bharatpeMerchantName || 'PRIYA';
  const bharatpeCustomQrUrl = publicSettings?.bharatpeQrUrl || '';
  const bharatpeInstructions =
    publicSettings?.bharatpeInstructions ||
    'Scan the generated BharatPe QR using any UPI app (PhonePe, GPay, Paytm, BHIM) and enter the 12-digit UTR below.';

  // Empty initial amount so user enters amount first, then QR generates dynamically
  const [amount, setAmount] = useState<string>('');
  const [utr, setUtr] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [payments, setPayments] = useState<any[]>([]);
  const [copiedText, setCopiedText] = useState<string>('');
  const [viewAdminQr, setViewAdminQr] = useState<boolean>(false);

  const fetchPayments = async () => {
    try {
      const res = await fetch('/api/user/payments', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPayments(Array.isArray(data) ? data : []);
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
  const isAmountValid =
    !isNaN(parsedAmount) &&
    parsedAmount >= minDepositRequired &&
    parsedAmount <= maxDepositAllowed;

  const dynamicUpiPayload = isAmountValid
    ? `upi://pay?pa=${encodeURIComponent(bharatpeVpa)}&pn=${encodeURIComponent(
        bharatpeMerchantName
      )}&am=${parsedAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(
        `SecureSMM-${user?.id || 'User'}`
      )}`
    : '';

  const dynamicQrImageUrl = isAmountValid
    ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(
        dynamicUpiPayload
      )}`
    : '';

  const displayQrImageUrl =
    viewAdminQr && bharatpeCustomQrUrl
      ? bharatpeCustomQrUrl
      : dynamicQrImageUrl || bharatpeCustomQrUrl;

  const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isAmountValid) {
      setErrorMsg(
        `Please enter a valid deposit amount between ₹${minDepositRequired} and ₹${maxDepositAllowed}.`
      );
      return;
    }

    const cleanUtr = utr.trim().replace(/\D/g, '');
    if (cleanUtr.length !== 12) {
      setErrorMsg(
        'Invalid UTR format. Bank Reference Number (UTR) must be exactly 12 digits.'
      );
      return;
    }

    const isRepeated = /^(\d)\1{11}$/.test(cleanUtr);
    const isSequential =
      '01234567890123456789'.includes(cleanUtr) ||
      '98765432109876543210'.includes(cleanUtr);
    if (isRepeated || isSequential) {
      setErrorMsg(
        'Fake or dummy UTR detected. Please enter your genuine 12-digit UPI bank reference number.'
      );
      return;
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
          utr: cleanUtr,
          amount: parsedAmount,
          paymentMethod: 'BharatPe UPI QR',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(
          data.error ||
            'Payment could not be verified. Please check your 12-digit UTR and try again.'
        );
      } else {
        const addedAmount = data.amount
          ? `₹${data.amount}`
          : `₹${parsedAmount}`;
        setSuccessMsg(
          data.message ||
            `Payment verified! ${addedAmount} added to your wallet balance.`
        );
        setErrorMsg('');
        setUtr('');
        onRefreshProfile();
        fetchPayments();
      }
    } catch {
      setErrorMsg('Network error while verifying UTR. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickAmounts = [10, 50, 100, 250, 500, 1000, 2000];

  return (
    <div className="w-full max-w-4xl mx-auto pb-12 space-y-6 min-w-0 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/25 shrink-0">
            <Wallet className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2 flex-wrap gap-1">
              <h1
                className={`text-lg sm:text-2xl font-black ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                } tracking-tight`}
              >
                Add Funds
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-wider">
                BharatPe UPI Only
              </span>
            </div>
            <p
              className={`text-[11px] sm:text-xs font-semibold ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              } mt-0.5`}
            >
              Step 1: Enter Amount → Step 2: Scan Generated QR → Step 3: Enter 12-Digit UTR Below QR
            </p>
          </div>
        </div>

        <div
          className={`w-full sm:w-auto px-4 py-2.5 rounded-2xl border flex items-center justify-between sm:justify-start space-x-3 ${
            isDarkMode
              ? 'bg-[#15181E] border-[#272B33]'
              : 'bg-white border-gray-200'
          } shadow-xs`}
        >
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Your Balance:
          </span>
          <span className="font-mono font-black text-emerald-400 text-base sm:text-lg tabular-nums">
            {formatAmount(user?.balance || 0)}
          </span>
        </div>
      </div>

      {/* Exclusive Active Gateway Banner (BharatPe UPI) */}
      <div
        className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
          isDarkMode
            ? 'bg-gradient-to-r from-emerald-950/35 to-teal-950/20 border-emerald-500/30'
            : 'bg-emerald-50 border-emerald-200'
        }`}
      >
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/30">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-sm font-black ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}
              >
                BharatPe UPI Gateway
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase">
                {autoCreditEnabled ? '0% Fee · Instant Auto-Credit' : '0% Fee · Verified'}
              </span>
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5 truncate">
              Pay via PhonePe, Google Pay, Paytm, BHIM, or any UPI app using BharatPe QR
            </p>
          </div>
        </div>
      </div>

      {!isBharatpeActive ? (
        <div className="p-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-300 text-sm">
          BharatPe UPI gateway is currently disabled by the administrator. Please check back shortly.
        </div>
      ) : (
        <div className="space-y-6">
          {/* STEP 1: ENTER DEPOSIT AMOUNT */}
          <div
            className={`${
              isDarkMode
                ? 'bg-[#15181E] border-[#272B33]'
                : 'bg-white border-gray-200'
            } rounded-3xl p-5 sm:p-7 border shadow-xs space-y-4`}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center space-x-2.5">
                <span className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-black text-white">
                  1
                </span>
                <h2
                  className={`text-base font-black ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  Enter Amount to Generate BharatPe QR
                </h2>
              </div>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full tabular-nums">
                Min ₹{minDepositRequired} – Max ₹{maxDepositAllowed}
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
                  placeholder={`Enter amount (min ₹${minDepositRequired})`}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3.5 sm:py-4 rounded-2xl font-mono font-black text-xl sm:text-2xl tabular-nums focus:outline-none transition-all box-border ${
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
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold font-mono tabular-nums transition-all cursor-pointer flex-1 sm:flex-none min-w-[68px] ${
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

            {!isAmountValid && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center space-x-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  Enter <strong>₹{minDepositRequired} or more</strong> above to generate your BharatPe UPI QR code below.
                </span>
              </div>
            )}
          </div>

          {/* STEP 2: GENERATED BHARATPE QR CODE + STEP 3: UTR INPUT DIRECTLY BELOW QR */}
          <div
            className={`${
              isDarkMode
                ? 'bg-[#15181E] border-[#272B33]'
                : 'bg-white border-gray-200'
            } rounded-3xl p-5 sm:p-7 border shadow-xs space-y-6`}
          >
            {/* QR Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-black text-white">
                    2
                  </span>
                  <h2
                    className={`text-base font-black ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Scan Generated BharatPe QR Code
                  </h2>
                </div>

                {isAmountValid && (
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                    Dynamic QR Ready · ₹{parsedAmount.toFixed(2)}
                  </span>
                )}
              </div>

              {isAmountValid ? (
                <div className="flex flex-col items-center justify-center space-y-4 py-2">
                  {/* Coral/Teal BharatPe Standee Card */}
                  <div
                    className="w-full max-w-[260px] rounded-[2rem] p-4 border border-[#02a08b]/30 shadow-2xl relative overflow-hidden flex flex-col items-center select-none"
                    style={{
                      background:
                        'linear-gradient(171deg, #f26c5f 63%, #017f6e 63%)',
                    }}
                  >
                    <div className="w-full text-center mb-3 pt-1">
                      <div className="text-white text-[9px] tracking-[0.18em] uppercase font-bold leading-none opacity-95 mb-1">
                        HAI YAKEEN
                      </div>
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-[#35cac0] flex items-center justify-center shadow-sm">
                          <span className="w-2 h-2 rounded-full border-[1.5px] border-white border-t-transparent border-l-transparent transform -rotate-45"></span>
                        </span>
                        <span className="text-white text-base font-black tracking-tight leading-none">
                          Bharat<span className="font-light">Pe</span>
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-white rounded-[1.25rem] p-3.5 flex flex-col items-center shadow-lg">
                      <div className="text-center font-black text-sm text-gray-950 tracking-wider uppercase mb-2 leading-none">
                        {bharatpeMerchantName}
                      </div>

                      <div className="w-44 h-44 border border-gray-100 rounded-xl p-1.5 flex items-center justify-center bg-white relative shadow-sm overflow-hidden">
                        <img
                          src={displayQrImageUrl}
                          alt="BharatPe Dynamic UPI QR Code"
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                        {!viewAdminQr && (
                          <div className="absolute inset-0 m-auto w-8 h-8 bg-white rounded-full flex items-center justify-center p-[2px] shadow-md border border-gray-100">
                            <div className="w-full h-full rounded-full bg-[#35cac0] flex items-center justify-center">
                              <div className="flex flex-col gap-[1.5px] w-3.5 transform rotate-[12deg]">
                                <div className="w-full h-[1.5px] bg-[#eb5e52] rounded-full"></div>
                                <div className="w-full h-[1.5px] bg-[#003831] rounded-full"></div>
                                <div className="w-full h-[1.5px] bg-white rounded-full"></div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="w-full py-2 px-2.5 rounded-lg bg-[#F8F9FA] border border-gray-200 mt-2.5 text-center">
                        <span className="text-[9px] font-extrabold text-[#0D233A] font-mono break-all leading-tight block">
                          {bharatpeVpa}
                        </span>
                      </div>
                    </div>

                    <div className="w-full pt-3 flex flex-col items-center">
                      <div className="flex items-center gap-1.5 text-white font-black italic text-sm tracking-widest">
                        <span>BHIM</span>
                        <span className="opacity-70">❯</span>
                        <span>UPI</span>
                      </div>
                      <div className="text-[8px] text-white/95 font-semibold mt-0.5">
                        Pay Exact ₹{parsedAmount.toFixed(2)} with any UPI app
                      </div>
                    </div>
                  </div>

                  {/* Merchant VPA & Mobile Pay Button */}
                  <div className="w-full max-w-md space-y-2.5">
                    <div
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 text-xs ${
                        isDarkMode
                          ? 'bg-[#191C22] border-[#272B33]'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <span className="text-gray-400 font-semibold shrink-0">
                        BharatPe UPI ID:
                      </span>
                      <div className="flex items-center space-x-1.5 min-w-0">
                        <span className="font-mono text-emerald-400 font-bold truncate text-[11px]">
                          {bharatpeVpa}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(bharatpeVpa, 'vpa')}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 cursor-pointer shrink-0 transition-colors"
                          title="Copy BharatPe UPI ID"
                        >
                          {copiedText === 'vpa' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <a
                      href={dynamicUpiPayload}
                      className="w-full py-3 px-4 rounded-2xl text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg transition-all text-center cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-600/25"
                    >
                      <Smartphone className="w-4 h-4 shrink-0" />
                      <span>
                        Pay ₹{parsedAmount.toFixed(2)} Directly via UPI App
                      </span>
                    </a>

                    {bharatpeCustomQrUrl && (
                      <div className="text-center">
                        <button
                          type="button"
                          onClick={() => setViewAdminQr(!viewAdminQr)}
                          className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold underline cursor-pointer"
                        >
                          {viewAdminQr
                            ? 'Switch to Dynamic Amount QR'
                            : 'View Uploaded Standee QR'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="w-full py-10 px-4 rounded-2xl border-2 border-dashed border-gray-700/50 flex flex-col items-center justify-center text-center space-y-2.5">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                      isDarkMode
                        ? 'bg-white/5 text-gray-500'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    <Lock className="w-7 h-7" />
                  </div>
                  <h4
                    className={`text-sm font-bold ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}
                  >
                    BharatPe QR Locked
                  </h4>
                  <p className="text-xs text-gray-500 max-w-sm">
                    Step 1 में कम से कम <strong>₹{minDepositRequired}</strong> डालें, फिर आपका BharatPe UPI QR कोड यहाँ जनरेट हो जाएगा।
                  </p>
                </div>
              )}
            </div>

            {/* STEP 3: UTR INPUT DIRECTLY BELOW THE QR CODE */}
            <div className="pt-6 border-t border-white/10 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-black text-white">
                    3
                  </span>
                  <h2
                    className={`text-base font-black ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Enter 12-Digit UTR Number Below QR
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                  {autoCreditEnabled ? 'Instant Wallet Credit' : 'Verified Credit'}
                </span>
              </div>

              <p
                className={`text-xs ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                {bharatpeInstructions}
              </p>

              {errorMsg && (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start space-x-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="min-w-0 flex-1 font-semibold leading-relaxed">
                    {errorMsg}
                  </span>
                </div>
              )}

              {successMsg && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-bold min-w-0 flex-1 leading-relaxed">
                    {successMsg}
                  </span>
                </div>
              )}

              <form onSubmit={handleVerifyPayment} className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label
                      className={`block text-[11px] font-black uppercase tracking-wider ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}
                    >
                      12-Digit BharatPe UPI Reference Number (UTR)
                    </label>
                    <span
                      className={`text-[10px] font-mono font-bold tabular-nums ${
                        utr.length === 12 ? 'text-emerald-400' : 'text-gray-500'
                      }`}
                    >
                      {utr.length}/12 Digits
                    </span>
                  </div>

                  <input
                    type="text"
                    required
                    maxLength={12}
                    placeholder="e.g. 528491038291"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value.replace(/\D/g, ''))}
                    className={`w-full px-4 py-4 rounded-2xl font-mono font-black text-xl tracking-widest focus:outline-none transition-all box-border ${
                      isDarkMode
                        ? 'bg-[#191C22] border border-[#272B33] text-white placeholder-gray-600 focus:border-emerald-500'
                        : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:border-emerald-500'
                    }`}
                  />
                </div>

                <div
                  className={`p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs ${
                    isDarkMode
                      ? 'bg-[#191C22] border-[#272B33] text-gray-300'
                      : 'bg-gray-50 border-gray-200 text-gray-700'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    UPI पेमेंट के बाद रसीद से <strong>12-अंकों का UTR / UPI Ref No.</strong> ऊपर डालें और Verify बटन दबाएं।
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isAmountValid || utr.length !== 12}
                  className="w-full py-4 px-4 rounded-2xl font-black text-sm text-white shadow-xl disabled:opacity-50 transition-all flex items-center justify-center space-x-2 cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-600/25"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                      <span>Verifying 12-Digit BharatPe UTR...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>
                        Verify UTR &amp; Add ₹
                        {isAmountValid ? parsedAmount.toFixed(2) : '0.00'} to
                        Wallet
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Deposit History */}
      <div
        className={`${
          isDarkMode
            ? 'bg-[#15181E] border-[#272B33]'
            : 'bg-white border-gray-200'
        } rounded-3xl p-5 sm:p-7 border shadow-xs space-y-4 w-full min-w-0`}
      >
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div className="min-w-0 flex-1">
            <h3
              className={`text-base font-black ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              } truncate`}
            >
              Your BharatPe Deposit History
            </h3>
            <p
              className={`text-xs ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              } truncate`}
            >
              Verified records of your BharatPe UPI UTR deposits
            </p>
          </div>
          <button
            type="button"
            onClick={fetchPayments}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
              isDarkMode
                ? 'bg-[#191C22] border-[#272B33] text-gray-300 hover:bg-[#272B33]'
                : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
            }`}
            title="Refresh History"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto w-full max-w-full touch-scroll-x rounded-xl">
          <table className="w-full min-w-[520px] text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-[11px] font-black uppercase tracking-wider ${
                  isDarkMode
                    ? 'border-[#272B33] text-gray-400 bg-[#191C22]'
                    : 'border-gray-200 text-gray-600 bg-gray-50'
                }`}
              >
                <th className="px-4 py-3 rounded-l-xl">ID</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">12-Digit UTR</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right rounded-r-xl">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-xs font-semibold">
              {payments.length > 0 ? (
                payments.map((p) => (
                  <tr
                    key={p.id}
                    className={
                      isDarkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50'
                    }
                  >
                    <td className="px-4 py-3.5 font-mono text-gray-500 tabular-nums">
                      #{p.id}
                    </td>
                    <td
                      className={`px-4 py-3.5 font-bold ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {p.paymentMethod || p.method || 'BharatPe UPI QR'}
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
                        {p.status === 'completed' && (
                          <CheckCircle className="w-3 h-3" />
                        )}
                        {p.status === 'pending' && (
                          <Clock className="w-3 h-3" />
                        )}
                        {p.status === 'failed' && (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>
                          {p.status === 'completed' ? 'Verified' : p.status}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-gray-500 tabular-nums">
                      {new Date(p.createdAt).toLocaleDateString()}{' '}
                      {new Date(p.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-10 text-gray-500 text-xs"
                  >
                    No BharatPe deposit transactions recorded yet.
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
