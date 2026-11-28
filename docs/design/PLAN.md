# Design plan

Use Inter because it is already bundled, legible in compact tables, and avoids a font download. Body is 14px/1.5. The scale is 12, 13, 14, 16, 20 and 24px with weights 400, 500 and 600. Technical values use tabular numerals.

Set the Tailwind palette through CSS variables. Use cool neutrals for canvas, subdued background, border and navigation hover. Paper is white. Text uses primary, secondary and muted cool tones. Brand dark remains #1F2430. Orange #F26A21 is reserved for primary actions, the active navigation state, and focus. Success, warning, danger and info have semantic meanings. Use dark text on orange for primary buttons.

Use a 4px spacing grid, 24–32px desktop gutters, 16px mobile gutters, and 16/24px between regions. Use 6px controls and 10px floating surfaces. Use flat panels and divider rows on main pages. Build hierarchy with typography and spacing. Right align numeric columns.

Make the shell quieter using a compact rail, breadcrumb, neutral workspace tabs and a 36px tab strip. Use text and dots for routine statuses. Keep attention states prominent. Turn dashboard figures into an unboxed band. Let task and client tables provide detail. Give client detail a narrow property panel beside a wide tabbed working area. Use marketplace steppers and keep checklist dependencies in the existing task records. Treat client preview as a read-only report.

Keep motion on responsive controls short and respect reduced motion. Test keyboard focus, desktop and 390px layouts, and preserve existing routes, persisted state and mock workflows.

## Review against the audit

The initial plan used separate rounded statistic blocks, colored marketplace stages, and a decorative step tracker. Revised the plan to use one unboxed figure row, neutral marketplace stages, and a sentence-case step label with a thin progress bar. Removed the proposed dashboard hero and kept the date or current work visible through existing content.

