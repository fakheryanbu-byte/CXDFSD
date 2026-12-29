import React, { useRef } from 'react';
import { CalendarSync, CopyCheck, Trash2, Upload } from 'lucide-react';
import {
  ACTIVITY_DOMAINS,
  ActivityCardState,
  ARABIC_WEEKDAYS,
  AutoDateData,
  HijriDateParts,
  MADRASATI_OPTIONS,
  PermanentData,
  SEMESTER_OPTIONS,
  VariableData,
} from '../types/activity';
import { processSignatureImage } from '../utils/imageProcessor';

export type FormSectionTab = 'variable' | 'dates' | 'permanent';

interface ActivityFormPanelProps {
  state: ActivityCardState;
  activeSection: FormSectionTab;
  onSectionChange: (section: FormSectionTab) => void;
  onVariableChange: <K extends keyof VariableData>(field: K, value: VariableData[K]) => void;
  onPermanentChange: <K extends keyof PermanentData>(field: K, value: PermanentData[K]) => void;
  onDateChange: <K extends keyof AutoDateData>(field: K, value: AutoDateData[K]) => void;
  onResetDatesToToday: () => void;
  onSyncEndDateToStart: () => void;
}

const inputBaseClass =
  'w-full px-3 py-2 text-sm bg-white border border-[#CBD5E1] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-colors';

const labelBaseClass = 'block text-xs font-semibold text-[#334155] mb-1.5';

export const ActivityFormPanel: React.FC<ActivityFormPanelProps> = ({
  state,
  activeSection,
  onSectionChange,
  onVariableChange,
  onPermanentChange,
  onDateChange,
  onResetDatesToToday,
  onSyncEndDateToStart,
}) => {
  const { permanent, dates, variable } = state;
  const teacherSigInputRef = useRef<HTMLInputElement | null>(null);
  const leaderSigInputRef = useRef<HTMLInputElement | null>(null);

  const updateHijriPart = (
    target: 'startDate' | 'endDate',
    part: keyof HijriDateParts,
    val: string
  ) => {
    const cleaned = val.replace(/[^\d٠-٩]/g, '').slice(0, part === 'year' ? 4 : 2);
    onDateChange(target, {
      ...dates[target],
      [part]: cleaned,
    });
  };

  const handleSignatureUpload = async (
    file: File | undefined,
    field: 'teacherSignature' | 'leaderSignature'
  ) => {
    if (!file) return;
    try {
      const dataUrl = await processSignatureImage(file);
      onPermanentChange(field, dataUrl);
    } catch {
      // Ignore malformed file
    }
  };

  return (
    <div className="space-y-5">
      {/* Segmented Section Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1F5F9] rounded-xl">
        {(
          [
            { id: 'variable', label: 'بيانات النشاط' },
            { id: 'dates', label: 'التاريخ واليوم' },
            { id: 'permanent', label: 'البيانات الدائمة' },
          ] as { id: FormSectionTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSectionChange(tab.id)}
            className={`px-2.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSection === tab.id
                ? 'bg-white text-[#0F766E] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: Variable Activity Data (Changes per activity) */}
      {activeSection === 'variable' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">البيانات المتغيرة للنشاط</h2>
              <p className="text-xs text-[#64748B]">تتغير مع كل نشاط وتُصفّر عند الضغط على «نشاط جديد»</p>
            </div>
          </div>

          {/* Program Name */}
          <div>
            <label htmlFor="program-name" className={labelBaseClass}>
              اسم البرنامج (يُعتمد كاسم لملف PDF بالعربي)
            </label>
            <input
              id="program-name"
              type="text"
              value={variable.programName}
              onChange={(e) => onVariableChange('programName', e.target.value)}
              placeholder="مثال: اليوم الوطني السعودي أو نادي القراءة"
              className={`${inputBaseClass} font-semibold`}
            />
          </div>

          {/* Domain & Sessions Count */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="activity-domain" className={labelBaseClass}>
                المجال
              </label>
              <input
                id="activity-domain"
                list="moe-domains-list"
                type="text"
                value={variable.domain}
                onChange={(e) => onVariableChange('domain', e.target.value)}
                placeholder="اختر أو اكتب المجال"
                className={inputBaseClass}
              />
              <datalist id="moe-domains-list">
                {ACTIVITY_DOMAINS.map((domain) => (
                  <option key={domain} value={domain} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="sessions-count" className={labelBaseClass}>
                عدد الحصص
              </label>
              <input
                id="sessions-count"
                type="text"
                inputMode="numeric"
                value={variable.sessionsCount}
                onChange={(e) => onVariableChange('sessionsCount', e.target.value)}
                placeholder="مثال: 4"
                className={`${inputBaseClass} tabular-nums`}
              />
            </div>
          </div>

          {/* Weeks */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="start-week" className={labelBaseClass}>
                أسبوع بداية التنفيذ
              </label>
              <input
                id="start-week"
                type="text"
                value={variable.startWeek}
                onChange={(e) => onVariableChange('startWeek', e.target.value)}
                placeholder="مثال: الثالث"
                className={inputBaseClass}
              />
            </div>
            <div>
              <label htmlFor="end-week" className={labelBaseClass}>
                أسبوع نهاية التنفيذ
              </label>
              <input
                id="end-week"
                type="text"
                value={variable.endWeek}
                onChange={(e) => onVariableChange('endWeek', e.target.value)}
                placeholder="مثال: الرابع"
                className={inputBaseClass}
              />
            </div>
          </div>

          {/* Participants Numbers */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="students-count" className={labelBaseClass}>
                الطلبة المشاركون
              </label>
              <input
                id="students-count"
                type="text"
                inputMode="numeric"
                value={variable.studentsCount}
                onChange={(e) => onVariableChange('studentsCount', e.target.value)}
                placeholder="0"
                className={`${inputBaseClass} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="disabilities-count" className={labelBaseClass}>
                ذوو الإعاقة
              </label>
              <input
                id="disabilities-count"
                type="text"
                inputMode="numeric"
                value={variable.disabilitiesStudentsCount}
                onChange={(e) =>
                  onVariableChange('disabilitiesStudentsCount', e.target.value)
                }
                placeholder="0"
                className={`${inputBaseClass} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="parents-count" className={labelBaseClass}>
                أولياء الأمور
              </label>
              <input
                id="parents-count"
                type="text"
                inputMode="numeric"
                value={variable.parentsCount}
                onChange={(e) => onVariableChange('parentsCount', e.target.value)}
                placeholder="0"
                className={`${inputBaseClass} tabular-nums`}
              />
            </div>
          </div>

          {/* Madrasati Platform Icon Selection */}
          <div className="pt-1">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                أيقونة التنفيذ عبر منصة مدرستي (عند التنفيذ الإلكتروني)
              </label>
              {variable.madrasatiIcon && (
                <button
                  type="button"
                  onClick={() => onVariableChange('madrasatiIcon', '')}
                  className="text-[11px] font-semibold text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  إلغاء التحديد
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MADRASATI_OPTIONS.map((opt) => {
                const selected = variable.madrasatiIcon === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onVariableChange(
                        'madrasatiIcon',
                        selected ? '' : opt.value
                      )
                    }
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer text-right ${
                      selected
                        ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                        selected ? 'border-[#0F766E]' : 'border-[#94A3B8]'
                      }`}
                    >
                      {selected && (
                        <span className="w-2 h-2 rounded-full bg-[#0F766E]" />
                      )}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Community Partnerships */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="partnerships-count" className={labelBaseClass}>
                عدد الشراكات
              </label>
              <input
                id="partnerships-count"
                type="text"
                inputMode="numeric"
                value={variable.partnershipsCount}
                onChange={(e) => onVariableChange('partnershipsCount', e.target.value)}
                placeholder="0"
                className={`${inputBaseClass} tabular-nums`}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="partnerships-names" className={labelBaseClass}>
                أسماء الشراكات المجتمعية
              </label>
              <input
                id="partnerships-names"
                type="text"
                value={variable.partnershipsNames}
                onChange={(e) => onVariableChange('partnershipsNames', e.target.value)}
                placeholder="اكتب أسماء الجهات المشاركة إن وجدت"
                className={inputBaseClass}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="activity-notes" className={labelBaseClass}>
              ملاحظات
            </label>
            <textarea
              id="activity-notes"
              rows={2}
              value={variable.notes}
              onChange={(e) => onVariableChange('notes', e.target.value)}
              placeholder="أي ملاحظات إضافية حول تنفيذ البرنامج..."
              className={`${inputBaseClass} resize-none`}
            />
          </div>
        </div>
      )}

      {/* SECTION 2: Automatic Dates (Auto-filled Hijri & Weekday, Editable Anytime) */}
      {activeSection === 'dates' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">اليوم والتاريخ التلقائي</h2>
              <p className="text-xs text-[#64748B]">
                تُعبأ تلقائياً بتاريخ اليوم الهجري ويمكن تعديلها عند الحاجة
              </p>
            </div>
            <button
              type="button"
              onClick={onResetDatesToToday}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1] transition-colors cursor-pointer"
            >
              <CalendarSync size={14} />
              <span>تحديث لتاريخ اليوم</span>
            </button>
          </div>

          {/* Start Date */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-[#0F172A]">بداية التنفيذ</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="start-day" className={labelBaseClass}>
                  اليوم
                </label>
                <select
                  id="start-day"
                  value={dates.startDay}
                  onChange={(e) => onDateChange('startDay', e.target.value)}
                  className={inputBaseClass}
                >
                  {ARABIC_WEEKDAYS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelBaseClass}>التاريخ الهجري (يوم / شهر / سنة)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dates.startDate.day}
                    onChange={(e) => updateHijriPart('startDate', 'day', e.target.value)}
                    placeholder="اليوم"
                    aria-label="يوم بداية التنفيذ"
                    className={`${inputBaseClass} text-center px-1.5 tabular-nums`}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dates.startDate.month}
                    onChange={(e) => updateHijriPart('startDate', 'month', e.target.value)}
                    placeholder="الشهر"
                    aria-label="شهر بداية التنفيذ"
                    className={`${inputBaseClass} text-center px-1.5 tabular-nums`}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dates.startDate.year}
                    onChange={(e) => updateHijriPart('startDate', 'year', e.target.value)}
                    placeholder="1447"
                    aria-label="سنة بداية التنفيذ"
                    className={`${inputBaseClass} text-center px-1.5 tabular-nums`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* End Date */}
          <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-[#0F172A]">نهاية التنفيذ</div>
              <button
                type="button"
                onClick={onSyncEndDateToStart}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
              >
                <CopyCheck size={13} />
                <span>مطابقة لبداية التنفيذ</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="end-day" className={labelBaseClass}>
                  اليوم
                </label>
                <select
                  id="end-day"
                  value={dates.endDay}
                  onChange={(e) => onDateChange('endDay', e.target.value)}
                  className={inputBaseClass}
                >
                  {ARABIC_WEEKDAYS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelBaseClass}>التاريخ الهجري (يوم / شهر / سنة)</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dates.endDate.day}
                    onChange={(e) => updateHijriPart('endDate', 'day', e.target.value)}
                    placeholder="اليوم"
                    aria-label="يوم نهاية التنفيذ"
                    className={`${inputBaseClass} text-center px-1.5 tabular-nums`}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dates.endDate.month}
                    onChange={(e) => updateHijriPart('endDate', 'month', e.target.value)}
                    placeholder="الشهر"
                    aria-label="شهر نهاية التنفيذ"
                    className={`${inputBaseClass} text-center px-1.5 tabular-nums`}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dates.endDate.year}
                    onChange={(e) => updateHijriPart('endDate', 'year', e.target.value)}
                    placeholder="1447"
                    aria-label="سنة نهاية التنفيذ"
                    className={`${inputBaseClass} text-center px-1.5 tabular-nums`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Signature Dates */}
          <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
            <div className="text-xs font-bold text-[#0F172A]">تواريخ الاعتماد والتوقيع</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="teacher-sign-date" className={labelBaseClass}>
                  تاريخ توقيع المعلم/ة
                </label>
                <input
                  id="teacher-sign-date"
                  type="text"
                  value={dates.teacherSignDate}
                  onChange={(e) => onDateChange('teacherSignDate', e.target.value)}
                  placeholder="15/06/1447هـ"
                  className={`${inputBaseClass} tabular-nums`}
                />
              </div>
              <div>
                <label htmlFor="leader-sign-date" className={labelBaseClass}>
                  تاريخ توقيع رائد/ة النشاط
                </label>
                <input
                  id="leader-sign-date"
                  type="text"
                  value={dates.leaderSignDate}
                  onChange={(e) => onDateChange('leaderSignDate', e.target.value)}
                  placeholder="15/06/1447هـ"
                  className={`${inputBaseClass} tabular-nums`}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: Permanent Data (Auto-saved from first entry) */}
      {activeSection === 'permanent' && (
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">البيانات الدائمة</h2>
            <p className="text-xs text-[#64748B]">
              تُحفظ تلقائياً من المرة الأولى وتبقى محفوظة مع كل نشاط جديد دون إعادة كتابتها
            </p>
          </div>

          {/* Semester */}
          <div>
            <label className={labelBaseClass}>الفصل الدراسي</label>
            <div className="grid grid-cols-2 gap-2">
              {SEMESTER_OPTIONS.map((sem) => {
                const active = permanent.semester === sem;
                return (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => onPermanentChange('semester', sem)}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    الفصل {sem}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grade / Class */}
          <div>
            <label htmlFor="perm-grade" className={labelBaseClass}>
              الصف
            </label>
            <input
              id="perm-grade"
              type="text"
              value={permanent.grade}
              onChange={(e) => onPermanentChange('grade', e.target.value)}
              placeholder="مثال: السادس الابتدائي / جميع الصفوف"
              className={inputBaseClass}
            />
          </div>

          {/* Teacher Name */}
          <div>
            <label htmlFor="perm-teacher" className={labelBaseClass}>
              اسم المعلم/ة المنفذ/ة
            </label>
            <input
              id="perm-teacher"
              type="text"
              value={permanent.teacherName}
              onChange={(e) => onPermanentChange('teacherName', e.target.value)}
              placeholder="يظهر في الجدول وفي خانة التوقيع تلقائياً"
              className={inputBaseClass}
            />
          </div>

          {/* Activity Leader Name */}
          <div>
            <label htmlFor="perm-leader" className={labelBaseClass}>
              اسم رائد/ة النشاط
            </label>
            <input
              id="perm-leader"
              type="text"
              value={permanent.activityLeaderName}
              onChange={(e) => onPermanentChange('activityLeaderName', e.target.value)}
              placeholder="الاسم الثلاثي لرائد/ة النشاط"
              className={inputBaseClass}
            />
          </div>

          {/* Teacher Signature */}
          <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="perm-teacher-sig" className="text-xs font-semibold text-[#334155]">
                توقيع المعلم/ة (نص أو صورة توقيع)
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={teacherSigInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleSignatureUpload(e.target.files?.[0], 'teacherSignature');
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => teacherSigInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  <Upload size={13} />
                  <span>رفع صورة توقيع</span>
                </button>
                {permanent.teacherSignature && (
                  <button
                    type="button"
                    onClick={() => onPermanentChange('teacherSignature', '')}
                    className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                    title="مسح التوقيع"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
            {permanent.teacherSignature.startsWith('data:image/') ? (
              <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg flex items-center justify-center">
                <img
                  src={permanent.teacherSignature}
                  alt="توقيع المعلم"
                  className="max-h-12 object-contain"
                />
              </div>
            ) : (
              <input
                id="perm-teacher-sig"
                type="text"
                value={permanent.teacherSignature}
                onChange={(e) => onPermanentChange('teacherSignature', e.target.value)}
                placeholder="اكتب التوقيع أو ارفع صورة شفافة"
                className={inputBaseClass}
              />
            )}
          </div>

          {/* Activity Leader Signature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="perm-leader-sig" className="text-xs font-semibold text-[#334155]">
                توقيع رائد/ة النشاط (نص أو صورة توقيع)
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={leaderSigInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleSignatureUpload(e.target.files?.[0], 'leaderSignature');
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => leaderSigInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  <Upload size={13} />
                  <span>رفع صورة توقيع</span>
                </button>
                {permanent.leaderSignature && (
                  <button
                    type="button"
                    onClick={() => onPermanentChange('leaderSignature', '')}
                    className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                    title="مسح التوقيع"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
            {permanent.leaderSignature.startsWith('data:image/') ? (
              <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg flex items-center justify-center">
                <img
                  src={permanent.leaderSignature}
                  alt="توقيع رائد النشاط"
                  className="max-h-12 object-contain"
                />
              </div>
            ) : (
              <input
                id="perm-leader-sig"
                type="text"
                value={permanent.leaderSignature}
                onChange={(e) => onPermanentChange('leaderSignature', e.target.value)}
                placeholder="اكتب التوقيع أو ارفع صورة شفافة"
                className={inputBaseClass}
              />
            )}
          </div>

          {/* Saved WhatsApp Number */}
          <div className="pt-2 border-t border-[#E2E8F0]">
            <label htmlFor="perm-whatsapp" className={labelBaseClass}>
              رقم واتساب المستلم الافتراضي (اختياري)
            </label>
            <input
              id="perm-whatsapp"
              type="tel"
              dir="ltr"
              value={permanent.whatsappPhone}
              onChange={(e) => onPermanentChange('whatsappPhone', e.target.value)}
              placeholder="05XXXXXXXX"
              className={`${inputBaseClass} text-left tabular-nums`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
