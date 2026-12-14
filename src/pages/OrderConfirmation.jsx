import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { formatINR } from "../data/products";
import Footer from "../components/Footer";

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function OrderConfirmation({ orders }) {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const order = location.state?.order || orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="confirmation-page">
        <div className="page-container">
          <div className="empty-state" style={{ paddingTop: "80px" }}>
            <p className="eyebrow">ORDER</p>
            <h2 className="empty-state-title">Order not found.</h2>
            <p className="empty-state-text">We couldn’t find this order in your demo order history.</p>
            <button className="primary-btn" onClick={() => navigate("/orders")}>View Orders</button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="confirmation-page">
      <div className="page-container">
        <div className="confirmation-hero">
          <div className="confirmation-icon">
            <CheckCircle2 size={30} strokeWidth={1.4} />
          </div>
          <p className="eyebrow">ORDER CONFIRMED</p>
          <h1 className="confirmation-title">Thank you for your order.</h1>
          <p className="confirmation-subtitle">
            Your ÉLÉVÉ order has been placed successfully. A confirmation summary is shown below (demo).
          </p>
          <div className="confirmation-order-meta">
            <div className="confirmation-meta-item">
              <span className="confirmation-meta-label">Order Number</span>
              <span className="confirmation-meta-value order-number">{order.id}</span>
            </div>
            <div className="confirmation-meta-item">
              <span className="confirmation-meta-label">Date</span>
              <span className="confirmation-meta-value">{formatDate(order.date)}</span>
            </div>
            <div className="confirmation-meta-item">
              <span className="confirmation-meta-label">Payment</span>
              <span className="confirmation-meta-value">{order.paymentMethod}</span>
            </div>
          </div>
        </div>

        <div className="confirmation-grid">
          <div className="confirmation-card">
            <h2 className="confirmation-card-title"><Package size={18} strokeWidth={1.5} /> Order Details</h2>
            <div className="confirmation-items">
              {order.items.map((item) => (
                <div className="confirmation-item" key={item.id}>
                  <img src={item.image} alt={item.name} className="confirmation-item-img" />
                  <div className="confirmation-item-info">
                    <p className="confirmation-item-brand">{item.brand}</p>
                    <p className="confirmation-item-name">{item.name}</p>
                    <p className="confirmation-item-meta">Qty {item.quantity}</p>
                  </div>
                  <p className="confirmation-item-price">{formatINR(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="confirmation-totals">
              <div className="summary-row"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
              <div className="summary-row"><span>Shipping</span><span className={order.shipping === 0 ? "summary-accent" : ""}>{order.shipping === 0 ? "Complimentary" : formatINR(order.shipping)}</span></div>
              {order.discount > 0 && (
                <div className="summary-row summary-row-discount"><span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span><span>-{formatINR(order.discount)}</span></div>
              )}
              <div className="summary-divider" />
              <div className="summary-row total-row"><span>Total</span><span>{formatINR(order.total)}</span></div>
            </div>
          </div>

          <div className="confirmation-card">
            <h2 className="confirmation-card-title">Delivery Information</h2>
            <div className="confirmation-address">
              <p className="confirmation-address-name">{order.customer.fullName}</p>
              <p>{order.customer.email}</p>
              <p>{order.customer.phone}</p>
              <div className="confirmation-address-divider" />
              <p>{order.customer.address}</p>
              <p>{order.customer.city}, {order.customer.state} {order.customer.pincode}</p>
            </div>

            <div className="confirmation-note-box">
              <p className="confirmation-note-title">A note from ÉLÉVÉ</p>
              <p className="confirmation-note-text">
                This is a demo order confirmation. No real payment was processed and no delivery is scheduled.
                Your order has been saved to your local order history on this device.
              </p>
            </div>

            <div className="confirmation-actions">
              <button className="primary-btn" onClick={() => navigate("/orders")}>
                View Order History <ArrowRight size={15} />
              </button>
              <Link to="/" className="confirmation-secondary-link">Continue Shopping</Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
