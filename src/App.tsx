import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FilePlus2,
  Loader2,
  MessageCircle,
  Printer,
} from 'lucide-react';
import { ActivityFormPanel, FormSectionTab } from './components/ActivityFormPanel';
import { EvidencePhotosPanel } from './components/EvidencePhotosPanel';
import { ActivityPageOne, ActivityPageTwo } from './components/OfficialActivityCard';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ScaledA4Preview } from './components/ScaledA4Preview';
import { WhatsAppShareModal } from './components/WhatsAppShareModal';
import {
  ActivityCardState,
  AutoDateData,
  EvidenceLayoutMode,
  PermanentData,
  VariableData,
} from './types/activity';
import { createAutoDates, toArabicDigits } from './utils/hijriDate';
import { processEvidenceImage, rotateEvidencePhoto } from './utils/imageProcessor';
import {
  buildArabicPdfFileName,
  generateActivityPdf,
  shareActivityPdfToWhatsApp,
  triggerBlobDownload,
} from './utils/pdfExporter';
import {
  clearDraftState,
  createEmptyVariableData,
  hasSavedPermanentData,
  loadInitialCardState,
  saveDraftState,
  savePermanentData,
} from './utils/storage';

type EditorPane = 'form' | 'photos';
type MobileView = 'form' | 'photos' | 'preview';
type PreviewPageFilter = 'both' | 'page1' | 'page2';

export default function App() {
  const [state, setState] = useState<ActivityCardState>(() => loadInitialCardState());
  const [hasSavedDefaults, setHasSavedDefaults] = useState<boolean>(() =>
    hasSavedPermanentData()
  );

  // Navigation & view state
  const [editorPane, setEditorPane] = useState<EditorPane>('form');
  const [formSection, setFormSection] = useState<FormSectionTab>('variable');
  const [mobileView, setMobileView] = useState<MobileView>('form');
  const [previewFilter, setPreviewFilter] = useState<PreviewPageFilter>('both');

  // Action & feedback state
  const [busyAction, setBusyAction] = useState<'pdf' | 'whatsapp' | 'photo' | null>(null);
  const [confirmNewActivity, setConfirmNewActivity] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [whatsAppModal, setWhatsAppModal] = useState<{
    isOpen: boolean;
    fileName: string;
    summaryText: string;
  }>({
    isOpen: false,
    fileName: '',
    summaryText: '',
  });

  // Hidden offscreen 1:1 A4 export refs (never distorted by viewport scaling)
  const exportPage1Ref = useRef<HTMLDivElement | null>(null);
  const exportPage2Ref = useRef<HTMLDivElement | null>(null);

  // Shared single-slot studio file picker (triggered when tapping any evidence box)
  const singlePhotoInputRef = useRef<HTMLInputElement | null>(null);
  const pendingPhotoSlotRef = useRef<number>(0);

  // Persist permanent defaults automatically whenever updated
  useEffect(() => {
    savePermanentData(state.permanent);
    const populated = Boolean(
      state.permanent.teacherName.trim() ||
        state.permanent.activityLeaderName.trim() ||
        state.permanent.grade.trim()
    );
    setHasSavedDefaults(populated);
  }, [state.permanent]);

  // Persist current draft automatically
  useEffect(() => {
    saveDraftState(state);
  }, [state]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3800);
  };

  // Field Updaters
  const handleVariableChange = <K extends keyof VariableData>(
    field: K,
    value: VariableData[K]
  ) => {
    setState((prev) => ({
      ...prev,
      variable: {
        ...prev.variable,
        [field]: value,
      },
    }));
  };

  const handlePermanentChange = <K extends keyof PermanentData>(
    field: K,
    value: PermanentData[K]
  ) => {
    setState((prev) => ({
      ...prev,
      permanent: {
        ...prev.permanent,
        [field]: value,
      },
    }));
  };

  const handleDateChange = <K extends keyof AutoDateData>(
    field: K,
    value: AutoDateData[K]
  ) => {
    setState((prev) => ({
      ...prev,
      dates: {
        ...prev.dates,
        [field]: value,
      },
    }));
  };

  const handleResetDatesToToday = () => {
    setState((prev) => ({
      ...prev,
      dates: createAutoDates(),
    }));
    showToast('success', 'تم تحديث اليوم والتاريخ الهجري لتاريخ اليوم');
  };

  const handleSyncEndDateToStart = () => {
    setState((prev) => ({
      ...prev,
      dates: {
        ...prev.dates,
        endDay: prev.dates.startDay,
        endDate: { ...prev.dates.startDate },
      },
    }));
    showToast('success', 'تمت مطابقة تاريخ نهاية التنفيذ مع البداية');
  };

  // Start a new activity: clears ONLY variable fields & photos, preserves permanent fields, refreshes today's date
  const handleNewActivity = () => {
    clearDraftState();
    setState((prev) => ({
      permanent: prev.permanent,
      dates: createAutoDates(),
      variable: createEmptyVariableData(),
    }));
    setConfirmNewActivity(false);
    setEditorPane('form');
    setFormSection('variable');
    setMobileView('form');
    showToast('success', 'تم بدء نشاط جديد مع الاحتفاظ بالبيانات الدائمة وتحديث تاريخ اليوم');
  };

  // Evidence Photo Handlers
  const openStudioForSlot = (index: number) => {
    pendingPhotoSlotRef.current = index;
    singlePhotoInputRef.current?.click();
  };

  const handleSinglePhotoSelected = async (file: File | undefined) => {
    if (!file) return;
    const slotIndex = pendingPhotoSlotRef.current;
    setBusyAction('photo');
    try {
      const existingCaption = state.variable.photos[slotIndex]?.caption ?? '';
      const processed = await processEvidenceImage(file, existingCaption);
      setState((prev) => {
        const nextPhotos = [...prev.variable.photos];
        nextPhotos[slotIndex] = processed;
        return {
          ...prev,
          variable: {
            ...prev.variable,
            photos: nextPhotos,
          },
        };
      });
    } catch {
      showToast('error', 'تعذر إدراج الصورة المحددة، يرجى اختيار صورة أخرى');
    } finally {
      setBusyAction(null);
    }
  };

  const handleBatchPhotosSelected = async (fileList: FileList) => {
    const files = Array.from(fileList).slice(0, 4);
    if (files.length === 0) return;

    setBusyAction('photo');
    try {
      const processedList = await Promise.all(
        files.map((file) => processEvidenceImage(file))
      );

      setState((prev) => {
        const nextPhotos = [...prev.variable.photos];
        let cursor = 0;

        // First fill empty slots cleanly
        for (let i = 0; i < 4 && cursor < processedList.length; i++) {
          if (!nextPhotos[i]) {
            nextPhotos[i] = processedList[cursor++];
          }
        }
        // If all slots were already occupied, replace sequentially from slot 0
        for (let i = 0; i < 4 && cursor < processedList.length; i++) {
          nextPhotos[i] = processedList[cursor++];
        }

        return {
          ...prev,
          variable: {
            ...prev.variable,
            photos: nextPhotos,
          },
        };
      });

      showToast(
        'success',
        `تم إدراج ${toArabicDigits(processedList.length)} صور شواهد بتنسيق متناسب`
      );
    } catch {
      showToast('error', 'تعذر معالجة بعض الصور المختارة');
    } finally {
      setBusyAction(null);
    }
  };

  const handleTogglePhotoFit = (index: number) => {
    setState((prev) => {
      const nextPhotos = [...prev.variable.photos];
      const current = nextPhotos[index];
      if (!current) return prev;
      nextPhotos[index] = {
        ...current,
        fitMode: current.fitMode === 'contain' ? 'cover' : 'contain',
      };
      return {
        ...prev,
        variable: {
          ...prev.variable,
          photos: nextPhotos,
        },
      };
    });
  };

  const handleRotatePhoto = async (index: number) => {
    const current = state.variable.photos[index];
    if (!current) return;
    setBusyAction('photo');
    try {
      const rotated = await rotateEvidencePhoto(current);
      setState((prev) => {
        const nextPhotos = [...prev.variable.photos];
        nextPhotos[index] = rotated;
        return {
          ...prev,
          variable: {
            ...prev.variable,
            photos: nextPhotos,
          },
        };
      });
    } catch {
      showToast('error', 'تعذر تدوير الصورة');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setState((prev) => {
      const nextPhotos = [...prev.variable.photos];
      nextPhotos[index] = null;
      return {
        ...prev,
        variable: {
          ...prev.variable,
          photos: nextPhotos,
        },
      };
    });
  };

  const handleCaptionChange = (index: number, caption: string) => {
    setState((prev) => {
      const nextPhotos = [...prev.variable.photos];
      const current = nextPhotos[index];
      if (!current) return prev;
      nextPhotos[index] = {
        ...current,
        caption,
      };
      return {
        ...prev,
        variable: {
          ...prev.variable,
          photos: nextPhotos,
        },
      };
    });
  };

  const handleLayoutModeChange = (mode: EvidenceLayoutMode) => {
    handleVariableChange('evidenceLayout', mode);
  };

  // Export PDF with Arabic activity filename
  const handleExportPdf = async () => {
    if (!exportPage1Ref.current || !exportPage2Ref.current) return;
    setBusyAction('pdf');
    try {
      const { blob, fileName } = await generateActivityPdf(
        exportPage1Ref.current,
        exportPage2Ref.current,
        state.variable.programName
      );
      triggerBlobDownload(blob, fileName);
      showToast('success', `تم تصدير الملف: ${fileName}`);
    } catch {
      showToast('error', 'حدث خطأ أثناء إنشاء ملف PDF، يمكنك المحاولة مرة أخرى أو استخدام الطباعة');
    } finally {
      setBusyAction(null);
    }
  };

  // Export & Send PDF via WhatsApp
  const handleShareWhatsApp = async () => {
    if (!exportPage1Ref.current || !exportPage2Ref.current) return;
    setBusyAction('whatsapp');
    try {
      const outcome = await shareActivityPdfToWhatsApp(
        exportPage1Ref.current,
        exportPage2Ref.current,
        state
      );
      if (outcome.mode === 'native_shared') {
        showToast('success', `تمت مشاركة الملف: ${outcome.fileName}`);
      } else {
        setWhatsAppModal({
          isOpen: true,
          fileName: outcome.fileName,
          summaryText: outcome.summaryText,
        });
      }
    } catch {
      showToast('error', 'تعذر تجهيز ملف PDF للمشاركة عبر واتساب');
    } finally {
      setBusyAction(null);
    }
  };

  // Navigation Handlers for Top Bar Links
  const navigateTo = (target: 'variable' | 'permanent' | 'photos' | 'preview') => {
    if (target === 'variable') {
      setEditorPane('form');
      setFormSection('variable');
      setMobileView('form');
    } else if (target === 'permanent') {
      setEditorPane('form');
      setFormSection('permanent');
      setMobileView('form');
    } else if (target === 'photos') {
      setEditorPane('photos');
      setMobileView('photos');
      setPreviewFilter('page2');
    } else {
      setMobileView('preview');
      setPreviewFilter('both');
    }
  };

  const arabicFileName = buildArabicPdfFileName(state.variable.programName);
  const uploadedPhotosCount = state.variable.photos.filter(Boolean).length;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F6F8FA] text-[#0F172A] flex flex-col">
      {/* Hidden Gallery Input triggered directly by any evidence box tap */}
      <input
        ref={singlePhotoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleSinglePhotoSelected(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* TOP BAR (Strict 3-zone contract: Brand — Nav Links — 1 Primary CTA) */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0">
            بطاقة نشاط طلابي
          </span>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            <button
              type="button"
              onClick={() => navigateTo('variable')}
              className={`hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                editorPane === 'form' && formSection !== 'permanent'
                  ? 'text-[#0F766E] font-semibold border-b-2 border-[#0F766E]'
                  : ''
              }`}
            >
              بيانات النشاط
            </button>
            <button
              type="button"
              onClick={() => navigateTo('permanent')}
              className={`hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                editorPane === 'form' && formSection === 'permanent'
                  ? 'text-[#0F766E] font-semibold border-b-2 border-[#0F766E]'
                  : ''
              }`}
            >
              البيانات الدائمة
            </button>
            <button
              type="button"
              onClick={() => navigateTo('photos')}
              className={`hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
                editorPane === 'photos'
                  ? 'text-[#0F766E] font-semibold border-b-2 border-[#0F766E]'
                  : ''
              }`}
            >
              شواهد الصور
            </button>
            <button
              type="button"
              onClick={() => navigateTo('preview')}
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5"
            >
              معاينة الصفحتين
            </button>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {busyAction === 'pdf' ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Download size={15} />
              )}
              <span>تصدير PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE ACTION TOOLBAR (Below header inside workspace canvas) */}
      <div className="no-print bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-center sm:justify-between gap-3">
          {/* Quiet unboxed metadata line */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-[#64748B] text-center sm:text-right">
            <span className="font-semibold text-[#334155]">اسم الملف:</span>
            <span className="text-[#0F172A] font-medium truncate max-w-[200px] sm:max-w-[300px]">
              {arabicFileName}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {hasSavedDefaults ? 'البيانات الدائمة محفوظة تلقائياً' : 'احفظ بياناتك الدائمة مرة واحدة'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {toArabicDigits(uploadedPhotosCount)} / {toArabicDigits(4)} شواهد
            </span>
          </div>

          {/* Workflow Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <PWAInstallButton />

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {busyAction === 'whatsapp' ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <MessageCircle size={14} />
              )}
              <span>إرسال PDF واتساب</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer size={14} />
              <span>طباعة</span>
            </button>

            {!confirmNewActivity ? (
              <button
                type="button"
                onClick={() => setConfirmNewActivity(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FilePlus2 size={14} />
                <span>نشاط جديد</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
                <span className="text-xs font-semibold text-[#991B1B] whitespace-nowrap">
                  مسح المتغير فقط؟
                </span>
                <button
                  type="button"
                  onClick={handleNewActivity}
                  className="px-2 py-0.5 text-xs font-bold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded cursor-pointer whitespace-nowrap"
                >
                  نعم
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmNewActivity(false)}
                  className="px-2 py-0.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile View Switcher (Visible below lg breakpoint) */}
      <div className="no-print lg:hidden bg-[#F6F8FA] w-full max-w-2xl mx-auto px-4 pt-3">
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#E2E8F0]/70 rounded-xl">
          {(
            [
              { id: 'form', label: '١. البيانات' },
              { id: 'photos', label: '٢. الشواهد' },
              { id: 'preview', label: 'معاينة البطاقة' },
            ] as { id: MobileView; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMobileView(tab.id);
                if (tab.id === 'form') setEditorPane('form');
                if (tab.id === 'photos') setEditorPane('photos');
              }}
              className={`py-2 px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                mobileView === tab.id
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-[#475569]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Toast Feedback */}
      {feedback && (
        <div className="no-print max-w-[1320px] w-full mx-auto px-4 sm:px-6 pt-3">
          <div
            className={`flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border ${
              feedback.type === 'success'
                ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            <CheckCircle2 size={15} className="shrink-0" />
            <span>{feedback.text}</span>
          </div>
        </div>
      )}

      {/* MAIN SPLIT WORKSPACE (Centered cleanly on mobile, tablet, and desktop) */}
      <main className="no-print flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] xl:grid-cols-[490px_minmax(0,1fr)] gap-6 items-start justify-items-center">
        {/* RIGHT COLUMN (RTL): Editor Workspace */}
        <section
          className={`w-full max-w-2xl lg:max-w-none mx-auto bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 ${
            mobileView === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Desktop Editor Mode Switch: Page 1 Data vs Page 2 Photos */}
          <div className="hidden lg:grid grid-cols-2 gap-1.5 p-1 bg-[#F1F5F9] rounded-xl mb-5">
            <button
              type="button"
              onClick={() => setEditorPane('form')}
              className={`py-2 px-3 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                editorPane === 'form'
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              الصفحة ١ · تعبئة البيانات
            </button>
            <button
              type="button"
              onClick={() => {
                setEditorPane('photos');
                setPreviewFilter('page2');
              }}
              className={`py-2 px-3 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                editorPane === 'photos'
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              الصفحة ٢ · شواهد الصور ({toArabicDigits(uploadedPhotosCount)}/{toArabicDigits(4)})
            </button>
          </div>

          {editorPane === 'form' ? (
            <ActivityFormPanel
              state={state}
              activeSection={formSection}
              onSectionChange={setFormSection}
              onVariableChange={handleVariableChange}
              onPermanentChange={handlePermanentChange}
              onDateChange={handleDateChange}
              onResetDatesToToday={handleResetDatesToToday}
              onSyncEndDateToStart={handleSyncEndDateToStart}
            />
          ) : (
            <EvidencePhotosPanel
              photos={state.variable.photos}
              layoutMode={state.variable.evidenceLayout}
              onLayoutModeChange={handleLayoutModeChange}
              onSelectSingleSlot={openStudioForSlot}
              onBatchFilesSelected={handleBatchPhotosSelected}
              onToggleFitMode={handleTogglePhotoFit}
              onRotatePhoto={handleRotatePhoto}
              onRemovePhoto={handleRemovePhoto}
              onCaptionChange={handleCaptionChange}
              isProcessing={busyAction === 'photo'}
            />
          )}
        </section>

        {/* LEFT COLUMN (RTL): Live Interactive 2-Page A4 Preview */}
        <section
          className={`w-full max-w-2xl lg:max-w-none mx-auto space-y-4 ${
            mobileView !== 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Preview Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 text-center sm:text-right">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">المعاينة الحية للبطاقة الرسمية</h2>
              <p className="text-xs text-[#64748B]">
                يمكنك الضغط مباشرة على مربعات الشواهد في الصفحة الثانية لفتح الاستوديو
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg">
              {(
                [
                  { id: 'both', label: 'الصفحتان' },
                  { id: 'page1', label: 'الصفحة ١' },
                  { id: 'page2', label: 'الصفحة ٢' },
                ] as { id: PreviewPageFilter; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreviewFilter(item.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    previewFilter === item.id
                      ? 'bg-white text-[#0F766E] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scaled A4 Pages */}
          <div className="space-y-8 pb-8">
            {(previewFilter === 'both' || previewFilter === 'page1') && (
              <ScaledA4Preview pageLabel="الصفحة الأولى — بيانات تنفيذ النشاط">
                <ActivityPageOne state={state} />
              </ScaledA4Preview>
            )}

            {(previewFilter === 'both' || previewFilter === 'page2') && (
              <ScaledA4Preview pageLabel="الصفحة الثانية — شواهد الصور (اضغط على أي مربع لإدراج صورة)">
                <ActivityPageTwo
                  state={state}
                  interactive={true}
                  onSelectPhotoSlot={openStudioForSlot}
                  onTogglePhotoFit={handleTogglePhotoFit}
                  onRotatePhoto={handleRotatePhoto}
                  onRemovePhoto={handleRemovePhoto}
                />
              </ScaledA4Preview>
            )}
          </div>
        </section>
      </main>

      {/* OFFSCREEN 1:1 UNSCALED EXPORT & PRINT STAGE (Guarantees razor-sharp A4 PDF & Print from any device) */}
      <div
        aria-hidden="true"
        className="print-only-container export-stage"
      >
        <ActivityPageOne state={state} sheetRef={exportPage1Ref} />
        <ActivityPageTwo state={state} sheetRef={exportPage2Ref} interactive={false} />
      </div>

      {/* WhatsApp Fallback Modal (Desktop / iframe after auto-downloading Arabic PDF) */}
      <WhatsAppShareModal
        isOpen={whatsAppModal.isOpen}
        fileName={whatsAppModal.fileName}
        summaryText={whatsAppModal.summaryText}
        phone={state.permanent.whatsappPhone}
        onPhoneChange={(val) => handlePermanentChange('whatsappPhone', val)}
        onClose={() => setWhatsAppModal((prev) => ({ ...prev, isOpen: false }))}
      />
      <OfflineIndicator />
    </div>
  );
}
