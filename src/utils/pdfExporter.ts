import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import { ActivityCardState } from '../types/activity';
import { formatHijriDateDisplay } from './hijriDate';

export function buildArabicPdfFileName(programName: string): string {
  const cleaned = programName
    .trim()
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const baseName = cleaned || 'بطاقة تنفيذ برنامج نشاط طلابي';
  return `${baseName}.pdf`;
}

export function buildWhatsAppSummaryText(state: ActivityCardState): string {
  const name = state.variable.programName.trim() || 'برنامج نشاط طلابي';
  const teacher = state.permanent.teacherName.trim();
  const domain = state.variable.domain.trim();
  const dateStr = formatHijriDateDisplay(state.dates.startDate).trim();
  const students = state.variable.studentsCount.trim();

  const lines = [
    `السلام عليكم ورحمة الله وبركاته`,
    `مرفق لكم بطاقة تنفيذ برنامج نشاط طلابي:`,
    `• اسم البرنامج: ${name}`,
  ];

  if (domain) lines.push(`• المجال: ${domain}`);
  if (teacher) lines.push(`• المعلم/ة المنفذ/ة: ${teacher}`);
  if (dateStr) lines.push(`• تاريخ التنفيذ: ${dateStr}`);
  if (students) lines.push(`• عدد الطلبة المشاركين: ${students}`);

  return lines.join('\n');
}

export function formatSaudiWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('05') && digits.length === 10) {
    return `966${digits.slice(1)}`;
  }
  if (digits.startsWith('5') && digits.length === 9) {
    return `966${digits}`;
  }
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const normalizedPhone = formatSaudiWhatsAppNumber(phone);
  const encodedText = encodeURIComponent(text);
  if (normalizedPhone) {
    return `https://wa.me/${normalizedPhone}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

async function capturePageCanvas(element: HTMLElement): Promise<HTMLCanvasElement> {
  // Explicitly load Sakkal Majalla and wait until all font faces are ready before PDF capture
  if (document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('400 16px "Sakkal Majalla"'),
        document.fonts.load('400 24px "Sakkal Majalla"'),
        document.fonts.load('700 20px "Sakkal Majalla"'),
      ]);
    } catch {
      // Continue cleanly to document.fonts.ready
    }
    await document.fonts.ready;
  }

  return html2canvas(element, {
    scale: 2.5,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#f3f5f6',
    logging: false,
    width: 794,
    height: 1123,
    windowWidth: 794,
    windowHeight: 1123,
    onclone: (clonedDoc) => {
      clonedDoc.documentElement.style.fontFamily = "'Sakkal Majalla'";
      clonedDoc.body.style.fontFamily = "'Sakkal Majalla'";
      // Remove any editor-only interactive overlays inside the cloned export sheet
      clonedDoc.querySelectorAll('[data-export-hide="true"]').forEach((node) => {
        (node as HTMLElement).style.display = 'none';
      });
    },
  });
}

export interface GeneratedPdfResult {
  blob: Blob;
  file: File;
  fileName: string;
}

export async function generateActivityPdf(
  page1Element: HTMLElement,
  page2Element: HTMLElement,
  programName: string
): Promise<GeneratedPdfResult> {
  const fileName = buildArabicPdfFileName(programName);

  const [canvas1, canvas2] = await Promise.all([
    capturePageCanvas(page1Element),
    capturePageCanvas(page2Element),
  ]);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;

  const img1 = canvas1.toDataURL('image/jpeg', 0.94);
  pdf.addImage(img1, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');

  pdf.addPage('a4', 'portrait');
  const img2 = canvas2.toDataURL('image/jpeg', 0.94);
  pdf.addImage(img2, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');

  const blob = pdf.output('blob');
  const file = new File([blob], fileName, { type: 'application/pdf' });

  return { blob, file, fileName };
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export type WhatsAppShareOutcome =
  | { mode: 'native_shared'; fileName: string }
  | { mode: 'downloaded_fallback'; fileName: string; summaryText: string };

export async function shareActivityPdfToWhatsApp(
  page1Element: HTMLElement,
  page2Element: HTMLElement,
  state: ActivityCardState
): Promise<WhatsAppShareOutcome> {
  const { blob, file, fileName } = await generateActivityPdf(
    page1Element,
    page2Element,
    state.variable.programName
  );
  const summaryText = buildWhatsAppSummaryText(state);

  // Attempt native OS file share first (works directly with WhatsApp on iOS & Android)
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  ) {
    try {
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: state.variable.programName.trim() || 'بطاقة تنفيذ برنامج نشاط طلابي',
          text: summaryText,
        });
        return { mode: 'native_shared', fileName };
      }
    } catch (err) {
      // If user explicitly cancelled the native share sheet, still allow fallback download modal or quiet return
      if (err instanceof Error && err.name === 'AbortError') {
        triggerBlobDownload(blob, fileName);
        return { mode: 'downloaded_fallback', fileName, summaryText };
      }
    }
  }

  // Fallback for desktop / iframe environments: save PDF with Arabic name and present direct WhatsApp handoff
  triggerBlobDownload(blob, fileName);
  return { mode: 'downloaded_fallback', fileName, summaryText };
}
