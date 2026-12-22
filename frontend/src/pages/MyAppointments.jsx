import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";
import { printAppointmentReceipt } from "../utils/printReceipt";

const MyAppointments = () => {
  const { backendUrl, token, currencySymbol } = useContext(AppContext);
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState("");

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const slotDateFormat = (slotDate) => {
    const dateArray = slotDate.split("_");
    return (
      dateArray[0] + " " + months[Number(dateArray[1]) - 1] + " " + dateArray[2]
    );
  };

  const getUserAppointments = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(backendUrl + "/api/user/appointments", {
        headers: { token },
      });
      if (data.success) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/cancel-appointment",
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(data.message);
        getUserAppointments();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const initPay = (order) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "Appointment Payment",
      description: "Appointment Payment",
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        try {
          const { data } = await axios.post(
            backendUrl + "/api/user/verifyRazorpay",
            response,
            { headers: { token } }
          );
          if (data.success) {
            navigate("/my-appointments");
            getUserAppointments();
          }
        } catch (error) {
          toast.error(error.response?.data?.message || error.message);
        }
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const appointmentRazorpay = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/payment-razorpay",
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) {
        initPay(data.order);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const appointmentStripe = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/payment-stripe",
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) {
        window.location.replace(data.session_url);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    if (token) {
      getUserAppointments();
    } else {
      setLoading(false);
    }
  }, [token]);

  return (
    <div>
      <p className="pb-3 mt-12 text-lg font-medium text-gray-700 border-b">
        My appointments
      </p>

      {loading ? (
        <div className="py-10 flex flex-col gap-4 animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl" />
          ))}
        </div>
      ) : appointments.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-gray-300 rounded-2xl mt-6">
          <p className="text-gray-700 font-medium">No appointments yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Browse specialists and book your first consultation.
          </p>
          <button
            type="button"
            onClick={() => navigate("/doctors")}
            className="mt-4 bg-primary text-white text-xs px-5 py-2.5 rounded-full"
          >
            Find a Doctor
          </button>
        </div>
      ) : (
        <div>
          {appointments.map((item) => (
            <div
              key={item._id}
              className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-4 border-b"
            >
              <div>
                <img
                  className="w-36 rounded-lg bg-[#EAEFFF] object-cover"
                  src={item.docData.image}
                  alt={item.docData.name}
                />
              </div>
              <div className="flex-1 text-sm text-[#5E5E5E]">
                <p className="text-[#262626] text-base font-semibold">
                  {item.docData.name}
                </p>
                <p>{item.docData.speciality}</p>
                <p className="text-[#464646] font-medium mt-1">Address:</p>
                <p>{item.docData.address?.line1}</p>
                <p>{item.docData.address?.line2}</p>
                <p className="mt-1">
                  <span className="text-sm text-[#3C3C3C] font-medium">
                    Date &amp; Time:
                  </span>{" "}
                  {slotDateFormat(item.slotDate)} | {item.slotTime}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Fee: {currencySymbol}
                  {item.amount}
                </p>
              </div>
              <div className="flex flex-col gap-2 justify-end text-sm text-center">
                {!item.cancelled &&
                  !item.payment &&
                  !item.isCompleted &&
                  payment !== item._id && (
                    <button
                      type="button"
                      onClick={() => setPayment(item._id)}
                      className="text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300"
                    >
                      Pay Online
                    </button>
                  )}
                {!item.cancelled &&
                  !item.payment &&
                  !item.isCompleted &&
                  payment === item._id && (
                    <>
                      <button
                        type="button"
                        onClick={() => appointmentStripe(item._id)}
                        className="text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-gray-100 transition-all duration-300 flex items-center justify-center"
                        aria-label="Pay with Stripe"
                      >
                        <img
                          className="max-w-20 max-h-5"
                          src={assets.stripe_logo}
                          alt="Stripe"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => appointmentRazorpay(item._id)}
                        className="text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-gray-100 transition-all duration-300 flex items-center justify-center"
                        aria-label="Pay with Razorpay"
                      >
                        <img
                          className="max-w-20 max-h-5"
                          src={assets.razorpay_logo}
                          alt="Razorpay"
                        />
                      </button>
                    </>
                  )}
                {!item.cancelled && item.payment && !item.isCompleted && (
                  <span className="sm:min-w-48 py-2 border rounded text-indigo-700 bg-[#EAEFFF] font-medium">
                    Paid
                  </span>
                )}
                {item.isCompleted && (
                  <span className="sm:min-w-48 py-2 border border-green-500 rounded text-green-600 font-medium">
                    Completed
                  </span>
                )}
                {(item.payment || item.isCompleted) && (
                  <button
                    type="button"
                    onClick={() => printAppointmentReceipt(item, currencySymbol)}
                    className="sm:min-w-48 py-2 border border-primary/40 rounded text-primary hover:bg-indigo-50 transition-all duration-200 font-medium"
                  >
                    Receipt / PDF
                  </button>
                )}
                {!item.cancelled && !item.isCompleted && (
                  <button
                    type="button"
                    onClick={() => cancelAppointment(item._id)}
                    className="text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-red-600 hover:text-white transition-all duration-300"
                  >
                    Cancel appointment
                  </button>
                )}
                {item.cancelled && !item.isCompleted && (
                  <span className="sm:min-w-48 py-2 border border-red-400 rounded text-red-500">
                    Appointment cancelled
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
