
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeartPulse, Mail, Lock, User, Phone, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const update = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await register(form);
        await login(form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
      navigate("/book");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="visual-logo"><HeartPulse size={28} /> MediSlot</div>
        <div className="visual-content">
          <span className="eyebrow">CARE THAT FITS YOUR SCHEDULE</span>
          <h1>Your health.<br />Your time.<br /><span>Your choice.</span></h1>
          <p>Book appointments with trusted doctors in just a few clicks. Simple, secure and convenient healthcare.</p>
          <div className="visual-stat-row">
            <div><strong>Easy</strong><span>Online booking</span></div>
            <div><strong>Secure</strong><span>Patient access</span></div>
            <div><strong>Quick</strong><span>Appointment tracking</span></div>
          </div>
        </div>
        <div className="visual-orb orb-one"></div>
        <div className="visual-orb orb-two"></div>
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <div className="auth-mobile-logo"><HeartPulse /> MediSlot</div>
          <span className="eyebrow">WELCOME TO MEDISLOT</span>
          <h2>{isRegister ? "Create your account" : "Welcome back!"}</h2>
          <p className="muted">{isRegister ? "Register as a patient to get started." : "Sign in to manage your healthcare appointments."}</p>

          <div className="auth-switch">
            <button className={!isRegister ? "active" : ""} onClick={() => setIsRegister(false)}>Sign in</button>
            <button className={isRegister ? "active" : ""} onClick={() => setIsRegister(true)}>Create account</button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <>
                <label>Full name</label>
                <div className="input-wrap"><User size={18} /><input name="name" placeholder="Your full name" value={form.name} onChange={update} required /></div>
                <label>Phone number</label>
                <div className="input-wrap"><Phone size={18} /><input name="phone" placeholder="10-digit phone number" value={form.phone} onChange={update} pattern="[0-9]{10}" required /></div>
              </>
            )}

            <label>Email address</label>
            <div className="input-wrap"><Mail size={18} /><input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={update} required /></div>

            <label>Password</label>
            <div className="input-wrap"><Lock size={18} /><input type="password" name="password" placeholder="Enter your password" value={form.password} onChange={update} required minLength={6} /></div>

            {error && <div className="error-message">{error}</div>}

            <button className="primary-button auth-submit" disabled={loading}>
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="auth-note">By continuing, you agree to use MediSlot for appointment management.</p>
        </div>
      </section>
    </main>
  );
}
