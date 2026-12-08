
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, RefreshCw, Search } from "lucide-react";
import api from "../services/api";
import AppointmentCard from "../components/AppointmentCard";

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/appointments/my");
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const matchesStatus = statusFilter === "all" || appointment.status === statusFilter;
      const matchesType = typeFilter === "all" || appointment.visitType === typeFilter;
      return matchesStatus && matchesType;
    });
  }, [appointments, statusFilter, typeFilter]);

  const cancelAppointment = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;

    try {
      await api.patch(`/appointments/${id}/cancel`);
      await fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel appointment.");
    }
  };

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <span className="eyebrow">YOUR HEALTH JOURNEY</span>
          <h1>My appointments</h1>
          <p>View, filter and manage your clinic appointments.</p>
        </div>
        <div className="heading-icon"><CalendarDays size={30} /></div>
      </section>

      <section className="appointment-toolbar">
        <div className="filter-group">
          <label htmlFor="statusFilter">Appointment status</label>
          <select id="statusFilter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked-in</option>
            <option value="in-consultation">In consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="typeFilter">Visit type</label>
          <select id="typeFilter" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All visit types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </div>

        <button className="refresh-button" onClick={fetchAppointments}><RefreshCw size={16} /> Refresh</button>
        <span className="result-count">{filteredAppointments.length} appointments</span>
      </section>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading your appointments...</div>
      ) : filteredAppointments.length ? (
        <section className="appointment-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard key={appointment._id} appointment={appointment} onCancel={cancelAppointment} />
          ))}
        </section>
      ) : (
        <div className="empty-state">
          <div className="empty-icon"><Search size={28} /></div>
          <h2>No appointments found</h2>
          <p>Try changing your filters or book a new appointment.</p>
        </div>
      )}
    </main>
  );
}
