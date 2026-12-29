import React from 'react';
import { ImagePlus, Maximize2, Minimize2, RotateCw, Trash2 } from 'lucide-react';
import {
  ActivityCardState,
  EvidencePhoto,
  MADRASATI_OPTIONS,
} from '../types/activity';
import { formatHijriDateDisplay, toArabicDigits } from '../utils/hijriDate';
import { MoePageFooter, MoePageHeader } from './MoeBrandHeader';

const LABEL_BG = '#C5DCE6';
const CELL_BG = '#F8FAFB';
const BORDER_COLOR = '#E9EFF2';
const INK_COLOR = '#152A34';

interface PageOneProps {
  state: ActivityCardState;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
}

const renderSignatureContent = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('data:image/')) {
    return (
      <img
        src={trimmed}
        alt="التوقيع"
        style={{
          maxHeight: '38px',
          maxWidth: '150px',
          objectFit: 'contain',
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
      />
    );
  }

  return (
    <span
      style={{
        fontFamily: "'Sakkal Majalla'",
        fontWeight: 700,
        fontSize: '18px',
        color: '#0F4C5C',
      }}
    >
      {trimmed}
    </span>
  );
};

export const ActivityPageOne: React.FC<PageOneProps> = ({ state, sheetRef }) => {
  const { permanent, dates, variable } = state;

  const labelCellStyle: React.CSSProperties = {
    width: '196px',
    minWidth: '196px',
    backgroundColor: LABEL_BG,
    color: INK_COLOR,
    fontWeight: 700,
    fontSize: '18.5px',
    textAlign: 'center',
    padding: '4px 8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1.25,
    borderLeft: `2px solid ${BORDER_COLOR}`,
    boxSizing: 'border-box',
  };

  const valueCellStyle: React.CSSProperties = {
    flex: 1,
    backgroundColor: CELL_BG,
    color: INK_COLOR,
    fontWeight: 500,
    fontSize: '18px',
    padding: '4px 14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    lineHeight: 1.25,
    boxSizing: 'border-box',
  };

  const rowStyle = (minHeight: number): React.CSSProperties => ({
    display: 'flex',
    flexDirection: 'row',
    minHeight: `${minHeight}px`,
    borderBottom: `2px solid ${BORDER_COLOR}`,
    width: '100%',
    boxSizing: 'border-box',
  });

  const startHijriFormatted = formatHijriDateDisplay(dates.startDate);
  const endHijriFormatted = formatHijriDateDisplay(dates.endDate);

  return (
    <div ref={sheetRef} className="a4-sheet">
      <MoePageHeader />

      {/* Official Table Container */}
      <div
        style={{
          margin: '10px 64px 0 64px',
          width: '666px',
          border: `1.5px solid #DCE5EA`,
          backgroundColor: BORDER_COLOR,
          boxSizing: 'border-box',
        }}
      >
        {/* Row 1: اسم البرنامج (Full soft blue row matching PDF) */}
        <div style={rowStyle(54)}>
          <div style={{ ...labelCellStyle, fontSize: '20px' }}>اسم البرنامج</div>
          <div
            style={{
              ...valueCellStyle,
              backgroundColor: LABEL_BG,
              fontWeight: 700,
              fontSize: '22px',
              fontFamily: "'Sakkal Majalla'",
            }}
          >
            {variable.programName.trim()}
          </div>
        </div>

        {/* Row 2: المجال */}
        <div style={rowStyle(36)}>
          <div style={labelCellStyle}>المجال</div>
          <div style={valueCellStyle}>{variable.domain.trim()}</div>
        </div>

        {/* Row 3: عدد حصص البرنامج */}
        <div style={rowStyle(36)}>
          <div style={labelCellStyle}>عدد حصص البرنامج</div>
          <div style={{ ...valueCellStyle, fontVariantNumeric: 'tabular-nums' }}>
            {variable.sessionsCount.trim() ? toArabicDigits(variable.sessionsCount.trim()) : ''}
          </div>
        </div>

        {/* Row 4: الفصل الدراسي */}
        <div style={rowStyle(36)}>
          <div style={labelCellStyle}>الفصل الدراسي</div>
          <div style={valueCellStyle}>{permanent.semester.trim()}</div>
        </div>

        {/* Row 5: بداية التنفيذ */}
        <div style={rowStyle(38)}>
          <div style={labelCellStyle}>بداية التنفيذ</div>
          <div
            style={{
              ...valueCellStyle,
              justifyContent: 'space-between',
              padding: '4px 12px',
              fontSize: '16.5px',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: '108px' }}>
              <span style={{ fontWeight: 700 }}>اليوم:</span>
              <span>{dates.startDay.trim()}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: '112px' }}>
              <span style={{ fontWeight: 700 }}>الأسبوع:</span>
              <span>{variable.startWeek.trim() ? toArabicDigits(variable.startWeek.trim()) : ''}</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                minWidth: '172px',
                justifyContent: 'flex-end',
              }}
            >
              <span style={{ fontWeight: 700 }}>التاريخ:</span>
              <span style={{ direction: 'rtl', fontVariantNumeric: 'tabular-nums' }}>
                {startHijriFormatted}
              </span>
            </div>
          </div>
        </div>

        {/* Row 6: نهاية التنفيذ */}
        <div style={rowStyle(38)}>
          <div style={labelCellStyle}>نهاية التنفيذ</div>
          <div
            style={{
              ...valueCellStyle,
              justifyContent: 'space-between',
              padding: '4px 12px',
              fontSize: '16.5px',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: '108px' }}>
              <span style={{ fontWeight: 700 }}>اليوم:</span>
              <span>{dates.endDay.trim()}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: '112px' }}>
              <span style={{ fontWeight: 700 }}>الأسبوع:</span>
              <span>{variable.endWeek.trim() ? toArabicDigits(variable.endWeek.trim()) : ''}</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                minWidth: '172px',
                justifyContent: 'flex-end',
              }}
            >
              <span style={{ fontWeight: 700 }}>التاريخ:</span>
              <span style={{ direction: 'rtl', fontVariantNumeric: 'tabular-nums' }}>
                {endHijriFormatted}
              </span>
            </div>
          </div>
        </div>

        {/* Row 7: الصف */}
        <div style={rowStyle(36)}>
          <div style={labelCellStyle}>الصف</div>
          <div style={valueCellStyle}>{permanent.grade.trim()}</div>
        </div>

        {/* Row 8: المعلم/ة المنفذ/ة */}
        <div style={rowStyle(44)}>
          <div style={labelCellStyle}>المعلم/ة المنفذ/ة</div>
          <div style={{ ...valueCellStyle, fontWeight: 600 }}>
            {permanent.teacherName.trim()}
          </div>
        </div>

        {/* Row 9: عدد الطلبة المشاركين */}
        <div style={rowStyle(42)}>
          <div style={labelCellStyle}>عدد الطلبة المشاركين</div>
          <div style={{ ...valueCellStyle, fontVariantNumeric: 'tabular-nums' }}>
            {variable.studentsCount.trim() ? toArabicDigits(variable.studentsCount.trim()) : ''}
          </div>
        </div>

        {/* Row 10: عدد الطلبة المشاركين من ذوي الإعاقة */}
        <div style={rowStyle(54)}>
          <div style={labelCellStyle}>
            عدد الطلبة المشاركين
            <br />
            من ذوي الإعاقة
          </div>
          <div style={{ ...valueCellStyle, fontVariantNumeric: 'tabular-nums' }}>
            {variable.disabilitiesStudentsCount.trim()
              ? toArabicDigits(variable.disabilitiesStudentsCount.trim())
              : ''}
          </div>
        </div>

        {/* Row 11: عدد أولياء الأمور المشاركين في البرنامج + منصة مدرستي */}
        <div style={rowStyle(116)}>
          <div style={labelCellStyle}>
            عدد أولياء الأمور
            <br />
            المشاركين في البرنامج
          </div>
          <div
            style={{
              ...valueCellStyle,
              padding: 0,
              justifyContent: 'stretch',
              alignItems: 'stretch',
            }}
          >
            {/* Parent Count Slot */}
            <div
              style={{
                width: '86px',
                minWidth: '86px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderLeft: `2px solid ${BORDER_COLOR}`,
                fontWeight: 600,
                fontSize: '18.5px',
                padding: '6px',
                boxSizing: 'border-box',
              }}
            >
              {variable.parentsCount.trim() ? toArabicDigits(variable.parentsCount.trim()) : ''}
            </div>

            {/* Madrasati Prompt */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px 10px',
                fontSize: '16.5px',
                fontWeight: 600,
                lineHeight: 1.4,
                textAlign: 'center',
                boxSizing: 'border-box',
              }}
            >
              عند تنفيذ المشاركة عبر منصة
              <br />
              مدرستي ماهي أيقونة التنفيذ:
            </div>

            {/* 4 Radio Options matching PDF exact order */}
            <div
              style={{
                width: '160px',
                minWidth: '160px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '4px',
                padding: '6px 12px',
                boxSizing: 'border-box',
                textAlign: 'right',
              }}
            >
              {MADRASATI_OPTIONS.map((opt) => {
                const isSelected = variable.madrasatiIcon === opt.value;
                return (
                  <div
                    key={opt.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '16.5px',
                      lineHeight: 1.25,
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? '#0F5C6E' : INK_COLOR,
                    }}
                  >
                    <span
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '9999px',
                        border: `1.5px solid ${isSelected ? '#0F766E' : '#334155'}`,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      {isSelected && (
                        <span
                          style={{
                            width: '6.5px',
                            height: '6.5px',
                            borderRadius: '9999px',
                            backgroundColor: '#0F766E',
                            display: 'block',
                          }}
                        />
                      )}
                    </span>
                    <span>{opt.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 12: عدد الشراكات المجتمعية + أسماء الشراكات المجتمعية */}
        <div style={rowStyle(62)}>
          <div style={labelCellStyle}>
            عدد الشراكات
            <br />
            المجتمعية
          </div>
          <div
            style={{
              ...valueCellStyle,
              padding: 0,
              justifyContent: 'stretch',
              alignItems: 'stretch',
            }}
          >
            <div
              style={{
                width: '86px',
                minWidth: '86px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderLeft: `2px solid ${BORDER_COLOR}`,
                fontWeight: 600,
                fontSize: '18px',
                padding: '6px',
                boxSizing: 'border-box',
              }}
            >
              {variable.partnershipsCount.trim()
                ? toArabicDigits(variable.partnershipsCount.trim())
                : ''}
            </div>
            <div
              style={{
                width: '168px',
                minWidth: '168px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderLeft: `2px solid ${BORDER_COLOR}`,
                fontWeight: 600,
                fontSize: '16.5px',
                padding: '6px 10px',
                boxSizing: 'border-box',
              }}
            >
              أسماء الشراكات المجتمعية
            </div>
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px 12px',
                fontSize: '16.5px',
                textAlign: 'center',
                lineHeight: 1.3,
                boxSizing: 'border-box',
              }}
            >
              {variable.partnershipsNames.trim()}
            </div>
          </div>
        </div>

        {/* Row 13: ملاحظات */}
        <div style={{ ...rowStyle(56), borderBottom: 'none' }}>
          <div style={labelCellStyle}>ملاحظات</div>
          <div
            style={{
              ...valueCellStyle,
              justifyContent: 'flex-start',
              textAlign: 'right',
              fontSize: '16.5px',
              whiteSpace: 'pre-wrap',
              padding: '6px 14px',
            }}
          >
            {variable.notes.trim()}
          </div>
        </div>
      </div>

      {/* Signatures Section matching PDF layout */}
      <div
        style={{
          margin: '16px 64px 0 64px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '48px',
          direction: 'rtl',
          color: INK_COLOR,
          fontSize: '18px',
          lineHeight: 1.35,
        }}
      >
        {/* Teacher Signature Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: '19.5px',
              textAlign: 'center',
              marginBottom: '2px',
            }}
          >
            المعلم/ة المنفذ/ة
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontWeight: 700, minWidth: '58px' }}>الاسم:</span>
            <span style={{ flex: 1 }}>
              {permanent.teacherName.trim() || '................................'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontWeight: 700, minWidth: '58px' }}>التاريخ:</span>
            <span style={{ flex: 1, fontVariantNumeric: 'tabular-nums' }}>
              {dates.teacherSignDate.trim() ? toArabicDigits(dates.teacherSignDate.trim()) : ''}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '34px' }}>
            <span style={{ fontWeight: 700, minWidth: '58px' }}>التوقيع:</span>
            <div style={{ flex: 1 }}>{renderSignatureContent(permanent.teacherSignature)}</div>
          </div>
        </div>

        {/* Activity Leader Signature Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: '19.5px',
              textAlign: 'center',
              marginBottom: '2px',
            }}
          >
            رائد/ة النشاط
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontWeight: 700, minWidth: '58px' }}>الاسم:</span>
            <span style={{ flex: 1 }}>
              {permanent.activityLeaderName.trim() || '................................'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontWeight: 700, minWidth: '58px' }}>التاريخ:</span>
            <span style={{ flex: 1, fontVariantNumeric: 'tabular-nums' }}>
              {dates.leaderSignDate.trim() ? toArabicDigits(dates.leaderSignDate.trim()) : ''}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '34px' }}>
            <span style={{ fontWeight: 700, minWidth: '58px' }}>التوقيع:</span>
            <div style={{ flex: 1 }}>{renderSignatureContent(permanent.leaderSignature)}</div>
          </div>
        </div>
      </div>

      <MoePageFooter />
    </div>
  );
};

interface PageTwoProps {
  state: ActivityCardState;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  interactive?: boolean;
  onSelectPhotoSlot?: (index: number) => void;
  onTogglePhotoFit?: (index: number) => void;
  onRotatePhoto?: (index: number) => void;
  onRemovePhoto?: (index: number) => void;
}

export const ActivityPageTwo: React.FC<PageTwoProps> = ({
  state,
  sheetRef,
  interactive = false,
  onSelectPhotoSlot,
  onTogglePhotoFit,
  onRotatePhoto,
  onRemovePhoto,
}) => {
  const { variable } = state;
  const photos = variable.photos;

  const hasPortraitPhoto = photos.some((p) => p?.isPortrait);

  // Determine frame height cleanly so both portrait (vertical) and landscape photos
  // appear properly proportioned, well-framed, and never clipped on the A4 sheet.
  const effectivePortraitLayout =
    variable.evidenceLayout === 'portrait' ||
    (variable.evidenceLayout === 'auto' && hasPortraitPhoto);

  const boxHeight = effectivePortraitLayout ? 336 : 252;
  const gridGapY = effectivePortraitLayout ? 24 : 58;
  const gridPaddingTop = effectivePortraitLayout ? 28 : 74;

  const renderSlot = (photo: EvidencePhoto | null, index: number) => {
    const slotNumber = toArabicDigits(index + 1);

    if (!photo) {
      return (
        <div
          key={index}
          role={interactive ? 'button' : undefined}
          tabIndex={interactive ? 0 : undefined}
          onClick={() => interactive && onSelectPhotoSlot?.(index)}
          onKeyDown={(e) => {
            if (interactive && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onSelectPhotoSlot?.(index);
            }
          }}
          style={{
            height: `${boxHeight}px`,
            width: '100%',
            backgroundColor: '#12A160',
            border: '1.5px solid #0C6E42',
            borderRadius: '4px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            cursor: interactive ? 'pointer' : 'default',
            transition: 'transform 160ms ease, filter 160ms ease',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
          className={interactive ? 'group hover:brightness-95 focus-visible:outline-2 focus-visible:outline-[#0F766E]' : ''}
          aria-label={`إدراج صورة الشاهد ${slotNumber}`}
        >
          {/* Interactive guide overlay hidden automatically during PDF export */}
          <div
            data-export-hide="true"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '16px',
              textAlign: 'center',
              color: '#FFFFFF',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '9999px',
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ImagePlus size={22} color="#FFFFFF" />
            </div>
            <span
              style={{
                fontWeight: 700,
                fontSize: '19px',
                fontFamily: "'Sakkal Majalla'",
              }}
            >
              اضغط لإدراج الشاهد ({slotNumber})
            </span>
            <span style={{ fontSize: '15px', opacity: 0.92 }}>
              يفتح الاستوديو مباشرة · يدعم الصور الطولية والأفقية
            </span>
          </div>
        </div>
      );
    }

    return (
      <div
        key={index}
        style={{
          height: `${boxHeight}px`,
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: '1.5px solid #129157',
          borderRadius: '4px',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
        className={interactive ? 'group' : ''}
      >
        {/* Image Display Area preserving true aspect ratio */}
        <div
          role={interactive ? 'button' : undefined}
          tabIndex={interactive ? 0 : undefined}
          onClick={() => interactive && onSelectPhotoSlot?.(index)}
          onKeyDown={(e) => {
            if (interactive && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onSelectPhotoSlot?.(index);
            }
          }}
          style={{
            flex: 1,
            width: '100%',
            height: '100%',
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: photo.fitMode === 'contain' ? '#FFFFFF' : '#F1F5F9',
            padding: photo.fitMode === 'contain' ? '6px' : '0px',
            cursor: interactive ? 'pointer' : 'default',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
          title={interactive ? 'اضغط لتغيير الصورة من الاستوديو' : undefined}
        >
          <img
            src={photo.dataUrl}
            alt={photo.caption.trim() || `شاهد نشاط ${slotNumber}`}
            style={
              photo.fitMode === 'cover'
                ? {
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }
                : {
                    maxWidth: '100%',
                    maxHeight: '100%',
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    display: 'block',
                  }
            }
          />
        </div>

        {/* Optional caption bar (renders only when user enters a caption) */}
        {photo.caption.trim() && (
          <div
            style={{
              backgroundColor: '#F3F8F6',
              borderTop: '1px solid #D5E8DF',
              padding: '3px 10px',
              fontSize: '15.5px',
              fontWeight: 600,
              color: INK_COLOR,
              textAlign: 'center',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              flexShrink: 0,
            }}
          >
            {photo.caption.trim()}
          </div>
        )}

        {/* Quick Hover/Tap Controls (always excluded from PDF export) */}
        {interactive && (
          <div
            data-export-hide="true"
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: 'rgba(15, 23, 42, 0.78)',
              padding: '4px',
              borderRadius: '8px',
            }}
            className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePhotoFit?.(index);
              }}
              title={photo.fitMode === 'contain' ? 'ملء الإطار' : 'احتواء كامل بدون قص'}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {photo.fitMode === 'contain' ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRotatePhoto?.(index);
              }}
              title="تدوير الصورة 90°"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <RotateCw size={14} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemovePhoto?.(index);
              }}
              title="حذف الصورة"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'rgba(220, 38, 38, 0.85)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div ref={sheetRef} className="a4-sheet">
      <MoePageHeader />

      {/* Synced Program Name Banner matching Page 2 of attached PDF */}
      <div
        style={{
          margin: '12px 64px 0 64px',
          width: '666px',
          display: 'flex',
          flexDirection: 'row',
          minHeight: '54px',
          backgroundColor: LABEL_BG,
          border: `1.5px solid #DCE5EA`,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '196px',
            minWidth: '196px',
            backgroundColor: LABEL_BG,
            color: INK_COLOR,
            fontWeight: 700,
            fontSize: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderLeft: `2px solid ${BORDER_COLOR}`,
            padding: '4px 10px',
            boxSizing: 'border-box',
          }}
        >
          اسم البرنامج
        </div>
        <div
          style={{
            flex: 1,
            backgroundColor: LABEL_BG,
            color: INK_COLOR,
            fontWeight: 700,
            fontSize: '22px',
            fontFamily: "'Sakkal Majalla'",
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px 16px',
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
        >
          {variable.programName.trim()}
        </div>
      </div>

      {/* 2×2 Evidence Photos Grid */}
      <div
        style={{
          margin: `${gridPaddingTop}px 56px 0 56px`,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          columnGap: '28px',
          rowGap: `${gridGapY}px`,
          direction: 'rtl',
        }}
      >
        {[0, 1, 2, 3].map((idx) => renderSlot(photos[idx] ?? null, idx))}
      </div>

      <MoePageFooter />
    </div>
  );
};
