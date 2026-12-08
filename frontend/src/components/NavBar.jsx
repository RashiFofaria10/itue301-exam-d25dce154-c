
import { Link, NavLink } from "react-router-dom";
import { HeartPulse, CalendarDays, ClipboardList, LogOut, Stethoscope } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, role, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to={user ? "/book" : "/"} className="brand">
        <span className="brand-icon"><HeartPulse size={22} /></span>
        <span>Medi<span>Slot</span></span>
      </Link>

      <nav className="nav-links">
        {user && (
          <>
            <NavLink to="/book"><CalendarDays size={17} /> Book Appointment</NavLink>
            <NavLink to="/my-appointments"><ClipboardList size={17} /> My Appointments</NavLink>
            {role === "doctor" && (
              <NavLink to="/doctor"><Stethoscope size={17} /> Doctor Panel</NavLink>
            )}
          </>
        )}
      </nav>

      <div className="nav-user">
        {user ? (
          <>
            <div className="avatar">{user.name?.charAt(0)?.toUpperCase()}</div>
            <span className="user-name">{user.name}</span>
            <button className="icon-button" onClick={logout} title="Logout">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <Link to="/" className="nav-login">Sign in</Link>
        )}
      </div>
    </header>
  );
}
