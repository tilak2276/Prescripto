export const printAppointmentReceipt = (appointment, currencySymbol = "$") => {
  if (!appointment) return;

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const formatDate = (slotDate = "") => {
    const [d, m, y] = slotDate.split("_");
    return `${d} ${months[Number(m) - 1] || m} ${y}`;
  };

  const statusText = appointment.cancelled
    ? "Cancelled"
    : appointment.isCompleted
    ? "Completed"
    : appointment.payment
    ? "Confirmed & Paid"
    : "Booked (Payment Pending)";

  const escapeHtml = (val = "") =>
    String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const win = window.open("", "_blank", "width=760,height=640");
  if (!win) {
    alert("Please allow pop-ups to print or download your receipt.");
    return;
  }

  const doc = appointment.docData || {};
  const user = appointment.userData || {};
  const addr = [doc.address?.line1, doc.address?.line2]
    .filter(Boolean)
    .join(", ");

  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Prescripto Receipt - ${escapeHtml(appointment._id)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1f2937; padding: 36px; max-width: 680px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #5f6fff; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 700; color: #5f6fff; }
    .meta { text-align: right; font-size: 12px; color: #6b7280; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #eef2ff; color: #4338ca; margin-top: 6px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px 16px; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 6px; }
    .val { font-size: 14px; font-weight: 600; color: #111827; }
    .sub { font-size: 13px; color: #4b5563; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid #e5e7eb; font-size: 14px; }
    th { font-size: 12px; text-transform: uppercase; color: #6b7280; }
    .total td { font-weight: 700; font-size: 16px; border-top: 2px solid #111827; border-bottom: none; }
    .footer { margin-top: 32px; font-size: 12px; color: #6b7280; text-align: center; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Prescripto</div>
      <div class="sub">Appointment Receipt</div>
    </div>
    <div class="meta">
      <div>Receipt ID: <strong>${escapeHtml(appointment._id)}</strong></div>
      <div>Issued: ${new Date().toLocaleDateString()}</div>
      <span class="badge">${escapeHtml(statusText)}</span>
    </div>
  </div>
  <div class="grid">
    <div class="box">
      <div class="label">Doctor</div>
      <div class="val">${escapeHtml(doc.name)}</div>
      <div class="sub">${escapeHtml(doc.speciality)}</div>
      <div class="sub">${escapeHtml(addr)}</div>
    </div>
    <div class="box">
      <div class="label">Patient & Schedule</div>
      <div class="val">${escapeHtml(user.name || "Patient")}</div>
      <div class="sub">${escapeHtml(user.email || "")}</div>
      <div class="sub">${escapeHtml(formatDate(appointment.slotDate))} at ${escapeHtml(appointment.slotTime)}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr><th>Description</th><th style="text-align:right">Amount</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>Consultation — ${escapeHtml(doc.name)} (${escapeHtml(doc.speciality)})</td>
        <td style="text-align:right">${escapeHtml(currencySymbol)}${escapeHtml(appointment.amount)}</td>
      </tr>
      <tr class="total">
        <td>Total ${appointment.payment ? "Paid" : "Due"}</td>
        <td style="text-align:right">${escapeHtml(currencySymbol)}${escapeHtml(appointment.amount)}</td>
      </tr>
    </tbody>
  </table>
  <div class="footer">
    Thank you for booking with Prescripto. Use your browser’s Print dialog to save this receipt as PDF.
  </div>
  <div class="no-print" style="text-align:center;margin-top:20px;">
    <button onclick="window.print()" style="background:#5f6fff;color:#fff;border:none;padding:10px 22px;border-radius:8px;cursor:pointer;font-weight:600;">Print / Save as PDF</button>
  </div>
</body>
</html>`);
  win.document.close();
};
