import React, { useState } from 'react';
import { MoreVertical, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically suppress button once running from the home screen in standalone mode
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] hover:bg-[#CCFBF1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Smartphone size={14} />
        <span>إضافة للشاشة الرئيسية</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center">
                  <Smartphone size={19} />
                </div>
                <div>
                  <h3 id="pwa-guide-title" className="text-base font-bold text-[#0F172A]">
                    حفظ التطبيق على شاشة الجوال الرئيسية
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    افتح البطاقة مباشرة كأي تطبيق ويعمل حتى بدون إنترنت
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm text-[#334155]">
              {/* iOS Safari Steps */}
              <div
                className={`p-3.5 rounded-xl border ${
                  isIOS
                    ? 'bg-[#F0FDFA] border-[#99F6E4]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="font-bold text-[#0F172A] mb-2">
                  لأجهزة الآيفون والآيباد (متصفح Safari):
                </div>
                <ol className="space-y-2 text-xs leading-relaxed list-decimal list-inside">
                  <li className="flex items-center gap-1.5">
                    <span>١. اضغط على زر المشاركة</span>
                    <Share size={14} className="text-[#0F766E] shrink-0" />
                    <span>في أسفل المتصفح.</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span>٢. اختر</span>
                    <PlusSquare size={14} className="text-[#0F766E] shrink-0" />
                    <span className="font-bold text-[#0F172A]">«إضافة إلى الصفحة الرئيسية»</span>
                    <span>ثم اضغط «إضافة».</span>
                  </li>
                </ol>
              </div>

              {/* Android Chrome Steps */}
              <div
                className={`p-3.5 rounded-xl border ${
                  !isIOS
                    ? 'bg-[#F0FDFA] border-[#99F6E4]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0]'
                }`}
              >
                <div className="font-bold text-[#0F172A] mb-2">
                  لأجهزة الأندرويد (متصفح Chrome):
                </div>
                <ol className="space-y-2 text-xs leading-relaxed">
                  <li className="flex items-center gap-1.5">
                    <span>١. اضغط على القائمة</span>
                    <MoreVertical size={14} className="text-[#0F766E] shrink-0" />
                    <span>في أعلى المتصفح.</span>
                  </li>
                  <li>
                    ٢. اختر <span className="font-bold text-[#0F172A]">«تثبيت التطبيق»</span> أو{' '}
                    <span className="font-bold text-[#0F172A]">«إضافة إلى الشاشة الرئيسية»</span>.
                  </li>
                </ol>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-xs font-bold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors cursor-pointer"
              >
                تم
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold shadow-lg">
        <WifiOff size={14} className="text-[#F59E0B] shrink-0" />
        <span>وضع عدم الاتصال — يمكنك متابعة التعبئة والتصدير بشكل طبيعي</span>
      </div>
    </div>
  );
};
