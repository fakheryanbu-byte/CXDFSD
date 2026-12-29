import React from 'react';

/**
 * Crisp vector rendering of the Saudi Ministry of Education dot-wave mark
 * and official Arabic/English lockup matching the attached document template.
 */
export const MoeLogo: React.FC = () => {
  // Dot matrix coordinates creating the signature open-book wave emblem
  // Colors transition smoothly from deep teal on the left to bright emerald on the right
  const columns = [
    { x: 8, ys: [10, 19, 28, 37], color: '#1A7B8E' },
    { x: 18, ys: [13, 22, 31, 40], color: '#18828E' },
    { x: 28, ys: [16, 25, 34, 42], color: '#168B8C' },
    { x: 38, ys: [20, 29, 38], color: '#15938A' },
    { x: 48, ys: [24, 33, 41], color: '#149B86' },
    { x: 58, ys: [29, 38, 46], color: '#17A382' },
    { x: 68, ys: [34, 43], color: '#1AA97E' },
    // Center dip
    { x: 78, ys: [39, 47], color: '#1EAF79' },
    // Right wing rising gracefully
    { x: 88, ys: [34, 43], color: '#22B474' },
    { x: 98, ys: [29, 38, 46], color: '#26B970' },
    { x: 108, ys: [24, 33, 41], color: '#2ABF6C' },
    { x: 118, ys: [20, 29, 38], color: '#2EC369' },
    { x: 128, ys: [16, 25, 34, 42], color: '#33C766' },
    { x: 138, ys: [13, 22, 31, 40], color: '#37CA64' },
    { x: 148, ys: [10, 19, 28, 37], color: '#3CCD62' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '142px',
        direction: 'ltr',
        userSelect: 'none',
      }}
    >
      <svg
        width="132"
        height="48"
        viewBox="0 0 156 54"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="شعار وزارة التعليم"
      >
        {columns.map((col, colIdx) =>
          col.ys.map((y, rowIdx) => {
            const r = rowIdx === 0 ? 3.2 : rowIdx === 1 ? 2.75 : rowIdx === 2 ? 2.25 : 1.75;
            return (
              <circle
                key={`${colIdx}-${rowIdx}`}
                cx={col.x}
                cy={y}
                r={r}
                fill={col.color}
              />
            );
          })
        )}
      </svg>
      <div
        style={{
          marginTop: '2px',
          fontFamily: "'Sakkal Majalla'",
          fontSize: '23px',
          fontWeight: 700,
          lineHeight: 1.05,
          color: '#176E7D',
          letterSpacing: '0.01em',
          direction: 'rtl',
          textAlign: 'center',
        }}
      >
        وزارة التعليم
      </div>
      <div
        style={{
          marginTop: '0px',
          fontFamily: "'Sakkal Majalla'",
          fontSize: '13.5px',
          fontWeight: 600,
          lineHeight: 1.15,
          color: '#3B6A75',
          letterSpacing: '0.02em',
          textAlign: 'center',
        }}
      >
        Ministry of Education
      </div>
    </div>
  );
};

export const MoePageHeader: React.FC = () => {
  return (
    <div style={{ position: 'relative', paddingTop: '24px', paddingBottom: '12px' }}>
      {/* Official Logo positioned on visual top-left matching the attached template */}
      <div style={{ position: 'absolute', left: '34px', top: '22px' }}>
        <MoeLogo />
      </div>

      {/* Centered Official Document Title */}
      <div
        style={{
          paddingTop: '72px',
          textAlign: 'center',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: "'Sakkal Majalla'",
            fontSize: '29px',
            fontWeight: 700,
            color: '#182D37',
            lineHeight: 1.25,
          }}
        >
          بطاقة تنفيذ برنامج نشاط طلابي*
        </h1>
      </div>
    </div>
  );
};

export const MoePageFooter: React.FC = () => {
  return (
    <>
      {/* Official Footnote */}
      <div
        style={{
          position: 'absolute',
          bottom: '30px',
          left: '64px',
          right: '64px',
          direction: 'rtl',
          fontSize: '17px',
          lineHeight: 1.45,
          color: '#1F3038',
          fontWeight: 500,
          fontFamily: "'Sakkal Majalla'",
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <span style={{ fontWeight: 700, fontSize: '18px', lineHeight: 1.35 }}>•</span>
          <span>
            يتم تعبئة هذه البطاقة عند استكمال الحصص المخصصة للبرنامج وفق ما ورد للبرنامج من حصص
            في دليل الخطط الدراسية/الإصدار الخامس.
          </span>
        </div>
      </div>

      {/* Official Ministry Bottom Gradient Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: '64px',
          right: '64px',
          height: '20px',
          borderTopLeftRadius: '14px',
          borderTopRightRadius: '14px',
          background: 'linear-gradient(90deg, #32B87A 0%, #208F8B 50%, #3E738E 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          direction: 'ltr',
          borderTop: '2px solid #75D1A1',
        }}
      >
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span
          style={{
            color: '#FFFFFF',
            fontSize: '11.5px',
            fontWeight: 600,
            letterSpacing: '0.09em',
            fontFamily: "'Sakkal Majalla'",
          }}
        >
          WWW.MOE.GOV.SA
        </span>
      </div>
    </>
  );
};
