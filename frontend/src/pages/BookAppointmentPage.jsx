
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Clock3, Video, MapPin, CheckCircle2, Stethoscope } from "lucide-react";
import api from "../services/api";

const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/doctors")
      .then((res) => setDoctors(res.data.doctors.filter((d) => d.isAvailable)))
      .catch(() => setError("Unable to load doctors. Check your backend server."))
      .finally(() => setFetching(false));
  }, []);

  const selectedDoctor = doctors.find((d) => d._id === doctorId);

  const payableFee = useMemo(() => {
    if (!selectedDoctor) return 0;
    return visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;
  }, [selectedDoctor, visitType]);

  const minDate = new Date().toLocaleDateString("en-CA");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await api.post("/appointments", { doctorId, date, timeSlot, visitType });
      setMessage("Appointment booked successfully!");
      setTimeout(() => navigate("/my-appointments"), 900);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to book appointment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <span className="eyebrow">YOUR HEALTH, MADE SIMPLE</span>
          <h1>Book an appointment</h1>
          <p>Choose your doctor, preferred date and appointment type.</p>
        </div>
        <div className="heading-icon"><CalendarDays size={30} /></div>
      </section>

      <div className="booking-layout">
        <form className="booking-card" onSubmit={handleSubmit}>
          <div className="section-title"><span className="step-number">01</span><div><h2>Choose your doctor</h2><p>Select from our available specialists.</p></div></div>

          {fetching ? <p>Loading doctors...</p> : (
            <div className="doctor-grid">
              {doctors.map((doctor) => (
                <button type="button" key={doctor._id} className={`doctor-option ${doctorId === doctor._id ? "selected" : ""}`} onClick={() => setDoctorId(doctor._id)}>
                  <div className="doctor-avatar"><Stethoscope size={23} /></div>
                  <div><strong>{doctor.name}</strong><span>{doctor.specialization}</span><small>₹{doctor.consultationFee}</small></div>
                  {doctorId === doctor._id && <CheckCircle2 className="selected-check" size={19} />}
                </button>
              ))}
            </div>
          )}

          <div className="form-divider"></div>
          <div className="section-title"><span className="step-number">02</span><div><h2>Date and time</h2><p>Choose an available appointment slot.</p></div></div>

          <label className="field-label">Appointment date</label>
          <div className="input-wrap"><CalendarDays size={18} /><input type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} required /></div>

          <label className="field-label">Available time slots</label>
          <div className="slot-grid">
            {slots.map((slot) => (
              <button type="button" key={slot} className={`slot-button ${timeSlot === slot ? "selected" : ""}`} onClick={() => setTimeSlot(slot)}>
                <Clock3 size={14} /> {slot}
              </button>
            ))}
          </div>

          <div className="form-divider"></div>
          <div className="section-title"><span className="step-number">03</span><div><h2>Visit type</h2><p>Choose how you want to consult.</p></div></div>

          <div className="visit-options">
            <button type="button" className={visitType === "in-person" ? "visit-option selected" : "visit-option"} onClick={() => setVisitType("in-person")}>
              <MapPin size={21} /><strong>In-person</strong><span>Visit the clinic</span>
            </button>
            <button type="button" className={visitType === "video" ? "visit-option selected" : "visit-option"} onClick={() => setVisitType("video")}>
              <Video size={21} /><strong>Video consultation</strong><span>Consult from home</span>
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
          {message && <div className="success-message">{message}</div>}

          <button className="primary-button full-button" disabled={loading || !doctorId || !date || !timeSlot}>
            {loading ? "Booking..." : "Confirm appointment"} <CheckCircle2 size={18} />
          </button>
        </form>

        <aside className="booking-summary">
          <div className="summary-icon"><Stethoscope size={24} /></div>
          <span className="eyebrow">BOOKING SUMMARY</span>
          <h2>Your consultation</h2>
          <p className="muted">Review your appointment details before confirming.</p>
          <div className="summary-line"><span>Doctor</span><strong>{selectedDoctor?.name || "Not selected"}</strong></div>
          <div className="summary-line"><span>Specialization</span><strong>{selectedDoctor?.specialization || "—"}</strong></div>
          <div className="summary-line"><span>Date</span><strong>{date || "—"}</strong></div>
          <div className="summary-line"><span>Time</span><strong>{timeSlot || "—"}</strong></div>
          <div className="summary-line"><span>Visit type</span><strong>{visitType === "video" ? "Video" : "In-person"}</strong></div>
          <div className="summary-total"><span>Payable fee</span><strong>₹{payableFee}</strong></div>
          {visitType === "video" && <p className="discount-note">20% reduced fee applied for video consultation.</p>}
          <div className="secure-note"><CheckCircle2 size={16} /> Secure appointment booking</div>
        </aside>
      </div>
    </main>
  );
}
