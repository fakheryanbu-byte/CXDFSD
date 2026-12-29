import React, { useState } from 'react';
import { Check, Copy, ExternalLink, FileCheck2, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/pdfExporter';

interface WhatsAppShareModalProps {
  isOpen: boolean;
  fileName: string;
  summaryText: string;
  phone: string;
  onPhoneChange: (phone: string) => void;
  onClose: () => void;
}

export const WhatsAppShareModal: React.FC<WhatsAppShareModalProps> = ({
  isOpen,
  fileName,
  summaryText,
  phone,
  onPhoneChange,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const waUrl = buildWhatsAppUrl(phone, summaryText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div
        className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#16A34A]/10 text-[#15803D] flex items-center justify-center">
              <MessageCircle size={19} />
            </div>
            <div>
              <h3 id="wa-modal-title" className="text-base font-bold text-[#0F172A]">
                إرسال البطاقة عبر واتساب
              </h3>
              <p className="text-xs text-[#64748B]">تم حفظ ملف PDF باسم النشاط بالعربي</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
            <FileCheck2 size={18} className="text-[#15803D] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[#14532D]">
              <div className="font-bold">تم تنزيل الملف بنجاح:</div>
              <div className="mt-0.5 break-all font-medium">{fileName}</div>
              <div className="mt-1 text-[#166534]">
                افتح واتساب من الزر بالأسفل ثم أرفق الملف المحفوظ من جهازك مباشرة.
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#334155]">
              رقم واتساب المستلم (اختياري — يُحفظ للاستخدام القادم)
            </label>
            <input
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="05XXXXXXXX"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-left text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#15803D] focus:bg-white transition-colors tabular-nums"
            />
            <p className="text-[11px] text-[#64748B]">
              اتركه فارغاً لاختيار أي محادثة أو مجموعة من داخل واتساب.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#334155]">نص الرسالة المرافقة</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#334155] whitespace-pre-wrap font-sans leading-relaxed max-h-36 overflow-y-auto">
              {summaryText}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#475569] hover:text-[#0F172A] rounded-lg transition-colors cursor-pointer"
          >
            إغلاق
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors whitespace-nowrap"
          >
            <MessageCircle size={15} />
            <span>فتح واتساب وإرسال الرسالة</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </div>
  );
};
