import React, { useRef } from 'react';
import {
  ImagePlus,
  Images,
  Maximize2,
  Minimize2,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { EvidenceLayoutMode, EvidencePhoto } from '../types/activity';
import { toArabicDigits } from '../utils/hijriDate';

interface EvidencePhotosPanelProps {
  photos: (EvidencePhoto | null)[];
  layoutMode: EvidenceLayoutMode;
  onLayoutModeChange: (mode: EvidenceLayoutMode) => void;
  onSelectSingleSlot: (index: number) => void;
  onBatchFilesSelected: (files: FileList) => void;
  onToggleFitMode: (index: number) => void;
  onRotatePhoto: (index: number) => void;
  onRemovePhoto: (index: number) => void;
  onCaptionChange: (index: number, caption: string) => void;
  isProcessing?: boolean;
}

export const EvidencePhotosPanel: React.FC<EvidencePhotosPanelProps> = ({
  photos,
  layoutMode,
  onLayoutModeChange,
  onSelectSingleSlot,
  onBatchFilesSelected,
  onToggleFitMode,
  onRotatePhoto,
  onRemovePhoto,
  onCaptionChange,
  isProcessing = false,
}) => {
  const batchInputRef = useRef<HTMLInputElement | null>(null);
  const uploadedCount = photos.filter(Boolean).length;
  const portraitCount = photos.filter((p) => p?.isPortrait).length;

  return (
    <div className="space-y-6">
      {/* Header & Batch Upload Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">شواهد الصور (الصفحة الثانية)</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            اضغط على أي مربع لفتح الاستوديو مباشرة · {toArabicDigits(uploadedCount)} من {toArabicDigits(4)} صور مضافة
            {portraitCount > 0 ? ` · ${toArabicDigits(portraitCount)} طولية` : ''}
          </p>
        </div>

        <div>
          <input
            ref={batchInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onBatchFilesSelected(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => batchInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Images size={15} />
            <span>إدراج عدة صور دفعة واحدة</span>
          </button>
        </div>
      </div>

      {/* Layout Orientation Mode Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#334155]">
            تناسب مربعات الشواهد في الصفحة الثانية
          </label>
          <span className="text-xs text-[#64748B]">
            يحافظ على أبعاد الصور الطولية والأفقية بدقة
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F1F5F9] rounded-lg">
          {(
            [
              { id: 'auto', label: 'تلقائي ذكي' },
              { id: 'portrait', label: 'إطارات طولية' },
              { id: 'landscape', label: 'إطارات أفقية' },
            ] as { id: EvidenceLayoutMode; label: string }[]
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onLayoutModeChange(option.id)}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                layoutMode === option.id
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Interactive Evidence Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((index) => {
          const photo = photos[index];
          const num = toArabicDigits(index + 1);

          return (
            <div
              key={index}
              className="border border-[#E2E8F0] rounded-xl bg-white overflow-hidden flex flex-col"
            >
              {/* Photo Tap Area -> Opens Device Photo Studio Immediately */}
              {!photo ? (
                <button
                  type="button"
                  onClick={() => onSelectSingleSlot(index)}
                  className="w-full h-44 bg-[#F2FBF6] hover:bg-[#E6F7EE] border-b border-[#D1FAE5] flex flex-col items-center justify-center gap-2.5 p-4 text-center transition-colors cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-full bg-[#129A5C]/12 text-[#129A5C] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <ImagePlus size={22} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#0F172A]">
                      الشاهد ({num})
                    </div>
                    <div className="text-xs text-[#475569] mt-0.5">
                      اضغط لفتح الاستوديو وإدراج صورة
                    </div>
                  </div>
                </button>
              ) : (
                <div className="relative w-full h-48 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-center p-2">
                  <button
                    type="button"
                    onClick={() => onSelectSingleSlot(index)}
                    className="w-full h-full flex items-center justify-center overflow-hidden cursor-pointer"
                    title="اضغط لاستبدال الصورة من الاستوديو"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={photo.caption || `شاهد ${num}`}
                      className={
                        photo.fitMode === 'cover'
                          ? 'w-full h-full object-cover rounded-md'
                          : 'max-w-full max-h-full w-auto h-auto object-contain rounded-md'
                      }
                    />
                  </button>
                </div>
              )}

              {/* Slot Controls & Optional Caption */}
              <div className="p-3 space-y-2.5">
                {photo ? (
                  <>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                      <span>
                        {photo.isPortrait ? 'صورة طولية' : 'صورة أفقية'} ·{' '}
                        {photo.fitMode === 'contain' ? 'احتواء كامل' : 'ملء الإطار'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleFitMode(index)}
                          className="p-1.5 rounded-md text-[#334155] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                          title={photo.fitMode === 'contain' ? 'ملء الإطار' : 'احتواء كامل بدون قص'}
                        >
                          {photo.fitMode === 'contain' ? (
                            <Maximize2 size={14} />
                          ) : (
                            <Minimize2 size={14} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRotatePhoto(index)}
                          className="p-1.5 rounded-md text-[#334155] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                          title="تدوير 90 درجة"
                        >
                          <RotateCw size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemovePhoto(index)}
                          className="p-1.5 rounded-md text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                          title="حذف الصورة"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) => onCaptionChange(index, e.target.value)}
                      placeholder="وصف مختصر للشاهد (اختياري)"
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] focus:bg-white transition-colors"
                    />
                  </>
                ) : (
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>مربع فارغ</span>
                    <button
                      type="button"
                      onClick={() => onSelectSingleSlot(index)}
                      className="font-semibold text-[#0F766E] hover:underline cursor-pointer"
                    >
                      اختيار من الاستوديو
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
