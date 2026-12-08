// The paid full report, sold to the public or not. Off for the launch (Dec 2026): the free scan
// shows its findings only, no report button, locked rows, offer, prices or report emails. Report
// links still open (UGC creators get one), and CXO studio can still create reports without paying
// (app/api/report/test). Turn it back on with NEXT_PUBLIC_PAID_REPORT=on in Vercel.
export const PAID_REPORT_PUBLIC = process.env.NEXT_PUBLIC_PAID_REPORT === 'on'
