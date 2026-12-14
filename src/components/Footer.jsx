import { useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <p className="footer-logo">ÉLÉVÉ</p>
          <p className="footer-tagline">The Art of Luxury</p>
        </div>
        <div className="footer-columns">
          <div className="footer-col">
            <p className="footer-heading">Collections</p>
            <button className="footer-link" onClick={() => navigate("/")}>Handbags</button>
            <button className="footer-link" onClick={() => navigate("/")}>Perfumes</button>
            <button className="footer-link" onClick={() => navigate("/")}>Footwear</button>
          </div>
          <div className="footer-col">
            <p className="footer-heading">The House</p>
            <button className="footer-link" onClick={() => navigate("/profile")}>My Account</button>
            <button className="footer-link" onClick={() => navigate("/orders")}>Order History</button>
            <button className="footer-link" onClick={() => navigate("/wishlist")}>Wishlist</button>
          </div>
          <div className="footer-col">
            <p className="footer-heading">Client Services</p>
            <span>Contact (Demo)</span>
            <span>Shipping & Returns</span>
            <span>FAQ</span>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} ÉLÉVÉ. All rights reserved.</p>
        <p className="footer-note">Crafted with care.</p>
      </div>
    </footer>
  );
}
