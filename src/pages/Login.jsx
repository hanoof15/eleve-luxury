import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";

function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const navigate = useNavigate();

  // Default OTP for class demonstration
  const defaultOTP = "123456";

  const sendOTP = () => {
    if (name.trim() === "" || phone.trim() === "") {
      toast.error("Please enter your name and mobile number.");
      return;
    }

    if (phone.length !== 10) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }

    setOtpSent(true);
    toast.success(`Your OTP is ${defaultOTP}`);
  };

  const handleLogin = () => {
    if (otp === defaultOTP) {
      const userData = { name: name.trim(), phone: phone.trim() };
      if (onLogin) onLogin(userData);
      toast.success(`Welcome to ÉLÉVÉ, ${userData.name.split(" ")[0]}.`);
      navigate("/profile");
    } else {
      toast.error("Invalid OTP. Please enter the correct OTP.");
    }
  };

  const handleKeyDown = (e, action) => {
    if (e.key === "Enter") {
      action();
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <p className="login-logo">ÉLÉVÉ</p>

        {!otpSent ? (
          <>
            <p className="eyebrow" style={{ marginBottom: "14px" }}>MEMBER ACCESS</p>
            <h2>Sign In</h2>
            <p className="login-description">
              Enter your details to continue your ÉLÉVÉ experience.
            </p>

            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, sendOTP)}
              autoComplete="name"
            />

            <input
              type="tel"
              placeholder="Mobile number"
              value={phone}
              maxLength="10"
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => handleKeyDown(e, sendOTP)}
              autoComplete="tel"
            />

            <button className="login-submit" onClick={sendOTP}>
              Send OTP
            </button>
          </>
        ) : (
          <>
            <p className="eyebrow" style={{ marginBottom: "14px" }}>VERIFICATION</p>
            <h2>Enter OTP</h2>
            <p className="login-description">
              We’ve sent a one-time code for <strong style={{ color: "#3d3a36", fontWeight: 600 }}>{phone}</strong>.
            </p>

            <input
              className="otp-input"
              type="text"
              placeholder="••••••"
              maxLength="6"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => handleKeyDown(e, handleLogin)}
              inputMode="numeric"
              autoFocus
            />

            <button className="login-submit" onClick={handleLogin}>
              Verify & Sign In
            </button>

            <button
              type="button"
              onClick={() => { setOtpSent(false); setOtp(""); }}
              style={{
                marginTop: "18px",
                background: "none",
                border: "none",
                color: "#77716a",
                fontSize: "12px",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
                cursor: "pointer"
              }}
            >
              Change details
            </button>
          </>
        )}

        <p style={{ marginTop: "28px", fontSize: "12px", color: "#8a857f" }}>
          <Link to="/" style={{ color: "#6f6a64", textDecoration: "underline", textUnderlineOffset: "3px" }}>
            Return to the boutique
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
