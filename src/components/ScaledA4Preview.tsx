import React, { useEffect, useRef, useState } from 'react';

const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

interface ScaledA4PreviewProps {
  children: React.ReactNode;
  pageLabel: string;
}

/**
 * Scales the exact 794×1123px A4 sheet smoothly to fit any viewport width
 * (mobile 360px up to desktop 1440px) with zero horizontal overflow or clipping.
 */
export const ScaledA4Preview: React.FC<ScaledA4PreviewProps> = ({
  children,
  pageLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.75);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth;
      if (availableWidth > 0) {
        const nextScale = Math.min(1, availableWidth / A4_WIDTH);
        setScale(nextScale);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scaledHeight = Math.round(A4_HEIGHT * scale);
  const scaledWidth = Math.round(A4_WIDTH * scale);

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center justify-center mx-auto">
      <div
        className="w-full flex items-center justify-between mb-2 text-xs text-[#64748B] mx-auto"
        style={{ maxWidth: `${scaledWidth}px` }}
      >
        <span className="font-semibold text-[#334155]">{pageLabel}</span>
        <span className="tabular-nums">مقاس A4 قياسي</span>
      </div>
      <div
        dir="ltr"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
          position: 'relative',
        }}
        className="mx-auto rounded-md overflow-hidden shadow-[0_8px_28px_rgba(15,23,42,0.08)] border border-[#DCE4EC] bg-[#f3f5f6]"
      >
        <div
          style={{
            width: `${A4_WIDTH}px`,
            height: `${A4_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
