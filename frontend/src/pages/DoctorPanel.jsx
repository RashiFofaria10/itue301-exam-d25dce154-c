
import { useEffect, useState } from "react";
import { Stethoscope, Users, CalendarDays, CheckCircle2 } from "lucide-react";
import api from "../services/api";

export default function DoctorPanel() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/doctors")
      .then((res) => setDoctors(res.data.doctors || []))
      .catch(() => setError("Unable to load doctor information."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <span className="eyebrow">MEDISLOT MANAGEMENT</span>
          <h1>Doctor panel</h1>
          <p>Doctor directory and availability overview.</p>
        </div>
        <div className="heading-icon"><Stethoscope size={30} /></div>
      </section>

      <section className="stats-grid">
        <div className="stat-card"><Users /><span>Total doctors</span><strong>{doctors.length}</strong></div>
        <div className="stat-card"><CheckCircle2 /><span>Available doctors</span><strong>{doctors.filter(d => d.isAvailable).length}</strong></div>
        <div className="stat-card"><CalendarDays /><span>Unavailable</span><strong>{doctors.filter(d => !d.isAvailable).length}</strong></div>
      </section>

      <div className="panel-card">
        <h2>Doctor directory</h2>
        {loading ? <p>Loading doctors...</p> : error ? <p className="error-message">{error}</p> : (
          <div className="doctor-directory">
            {doctors.map((doctor) => (
              <div className="directory-row" key={doctor._id}>
                <div className="doctor-avatar"><Stethoscope /></div>
                <div className="directory-info"><strong>{doctor.name}</strong><span>{doctor.specialization}</span></div>
                <span className={doctor.isAvailable ? "availability available" : "availability unavailable"}>
                  {doctor.isAvailable ? "Available" : "Unavailable"}
                </span>
                <strong>₹{doctor.consultationFee}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
