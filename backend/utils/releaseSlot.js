import doctorModel from "../models/doctorModel.js";

// Safely releases a booked slot using atomic $pull without throwing on missing keys
export const releaseDoctorSlot = async (docId, slotDate, slotTime) => {
  if (!docId || !slotDate || !slotTime) return;
  await doctorModel.findByIdAndUpdate(docId, {
    $pull: { [`slots_booked.${slotDate}`]: slotTime },
  });
};
