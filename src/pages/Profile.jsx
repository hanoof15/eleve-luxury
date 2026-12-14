import { useNavigate } from "react-router-dom";
import { User, Package, Heart, LogOut, Clock, MapPin, Shield } from "lucide-react";
import Footer from "../components/Footer";

export default function Profile({ user, orders, onLogout, clearRecentlyViewed, recentlyViewedCount }) {
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="profile-page">
        <div className="page-container">
          <div className="empty-state" style={{ paddingTop: "80px", paddingBottom: "40px" }}>
            <div className="empty-state-icon"><User size={28} strokeWidth={1.2} /></div>
            <h2 className="empty-state-title">Welcome to ÉLÉVÉ</h2>
            <p className="empty-state-text">Sign in to view your profile, orders, and saved preferences.</p>
            <button className="primary-btn" onClick={() => navigate("/login")}>Sign In</button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <div className="profile-page">
      <div className="page-container">
        <div className="page-header profile-header">
          <div>
            <p className="eyebrow">MY ACCOUNT</p>
            <h1 className="page-title">Hello, {user.name?.split(" ")[0] || "Guest"}</h1>
            <p className="page-subtitle">Manage your ÉLÉVÉ experience from your personal account.</p>
          </div>
          <button className="logout-btn" onClick={() => { onLogout(); navigate("/"); }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        <div className="profile-grid">
          <div className="profile-card profile-card-main">
            <div className="profile-avatar">
              <span>{(user.name || "E").charAt(0).toUpperCase()}</span>
            </div>
            <div className="profile-details">
              <p className="profile-label">Profile (Demo)</p>
              <h2 className="profile-name">{user.name}</h2>
              <p className="profile-info-line"><span className="profile-info-key">Mobile</span> {user.phone}</p>
              <p className="profile-info-line"><span className="profile-info-key">Member</span> ÉLÉVÉ Client</p>
              <p className="profile-demo-note">This is a demo profile stored locally on your device. No real authentication is used.</p>
            </div>
          </div>

          <div className="profile-stats">
            <button className="profile-stat-card" onClick={() => navigate("/orders")}>
              <div className="profile-stat-icon"><Package size={20} strokeWidth={1.4} /></div>
              <div>
                <p className="profile-stat-value">{orders.length}</p>
                <p className="profile-stat-label">Orders</p>
              </div>
            </button>
            <button className="profile-stat-card" onClick={() => navigate("/wishlist")}>
              <div className="profile-stat-icon"><Heart size={20} strokeWidth={1.4} /></div>
              <div>
                <p className="profile-stat-value">Wishlist</p>
                <p className="profile-stat-label">Saved pieces</p>
              </div>
            </button>
            <div className="profile-stat-card profile-stat-card-static">
              <div className="profile-stat-icon"><Shield size={20} strokeWidth={1.4} /></div>
              <div>
                <p className="profile-stat-value">{totalSpent > 0 ? `₹${totalSpent.toLocaleString("en-IN")}` : "₹0"}</p>
                <p className="profile-stat-label">Total (demo)</p>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-sections">
          <div className="profile-section-card">
            <div className="profile-section-head">
              <h3><Clock size={18} strokeWidth={1.4} /> Recently Viewed</h3>
            </div>
            <p className="profile-section-text">
              {recentlyViewedCount > 0
                ? `You have ${recentlyViewedCount} recently viewed ${recentlyViewedCount === 1 ? "piece" : "pieces"}. They appear on the home page for easy access.`
                : "Products you view will appear in your Recently Viewed section on the home page."}
            </p>
            {recentlyViewedCount > 0 && (
              <button className="profile-action-link" onClick={clearRecentlyViewed}>Clear recently viewed</button>
            )}
          </div>

          <div className="profile-section-card">
            <div className="profile-section-head">
              <h3><MapPin size={18} strokeWidth={1.4} /> Saved Address</h3>
            </div>
            <p className="profile-section-text">
              Addresses are collected during checkout for each demo order. For this demo, no separate address book is stored.
            </p>
            <button className="profile-action-link" onClick={() => navigate("/orders")}>View past orders</button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
