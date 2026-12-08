
import { CalendarDays, Clock3, Video, MapPin, IndianRupee, XCircle } from "lucide-react";

const statusColors = {
  booked: "status-booked",
  "checked-in": "status-checked",
  "in-consultation": "status-consultation",
  completed: "status-completed",
  cancelled: "status-cancelled"
};

export default function AppointmentCard({ appointment, onCancel }) {
  const doctor = appointment.doctorId;
  const date = new Date(appointment.date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });

  return (
    <article className="appointment-card">
      <div className="appointment-top">
        <div className="doctor-avatar"><span>Dr.</span></div>
        <div className="appointment-doctor">
          <h3>{doctor?.name || "Doctor"}</h3>
          <p>{doctor?.specialization || "Specialist"}</p>
        </div>
        <span className={`status-badge ${statusColors[appointment.status] || ""}`}>
          {appointment.status}
        </span>
      </div>

      <div className="appointment-details">
        <div><CalendarDays size={17} /><span>{date}</span></div>
        <div><Clock3 size={17} /><span>{appointment.timeSlot}</span></div>
        <div>
          {appointment.visitType === "video" ? <Video size={17} /> : <MapPin size={17} />}
          <span>{appointment.visitType === "video" ? "VIDEO" : "IN-PERSON"}</span>
        </div>
        <div><IndianRupee size={17} /><span>{appointment.fee}</span></div>
      </div>

      <div className="appointment-footer">
        <span className="appointment-number">{appointment.appointmentNo}</span>
        {appointment.status === "booked" && (
          <button className="cancel-button" onClick={() => onCancel(appointment._id)}>
            <XCircle size={16} /> Cancel
          </button>
        )}
      </div>
    </article>
  );
}
