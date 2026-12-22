const escapeCsv = (value = "") => {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportAppointmentsCsv = (appointments = [], filename = "appointments.csv") => {
  const headers = ["ID", "Patient", "Doctor", "Speciality", "Date", "Time", "Amount", "Payment", "Status"];
  const rows = appointments.map((a) => {
    const status = a.cancelled ? "Cancelled" : a.isCompleted ? "Completed" : "Upcoming";
    return [
      a._id,
      a.userData?.name || "",
      a.docData?.name || "",
      a.docData?.speciality || "",
      a.slotDate || "",
      a.slotTime || "",
      a.amount ?? "",
      a.payment ? "Paid" : "Pending",
      status,
    ]
      .map(escapeCsv)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
