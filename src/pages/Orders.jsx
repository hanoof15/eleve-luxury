import { useNavigate } from "react-router-dom";
import { Package, ChevronRight, ShoppingBag } from "lucide-react";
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

export default function Orders({ orders }) {
  const navigate = useNavigate();

  return (
    <div className="orders-page">
      <div className="page-container">
        <div className="page-header">
          <p className="eyebrow">YOUR ORDERS</p>
          <h1 className="page-title">Order History</h1>
          <p className="page-subtitle">
            {orders.length > 0
              ? `You have placed ${orders.length} ${orders.length === 1 ? "order" : "orders"} (demo).`
              : "Your placed orders will appear here."}
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Package size={28} strokeWidth={1.2} /></div>
            <h3 className="empty-state-title">No orders yet.</h3>
            <p className="empty-state-text">When you place an order, it will be saved here for easy reference.</p>
            <button className="primary-btn" onClick={() => navigate("/")}>Start Shopping</button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card-top">
                  <div className="order-card-meta">
                    <div>
                      <p className="order-label">Order Number</p>
                      <p className="order-number">{order.id}</p>
                    </div>
                    <div>
                      <p className="order-label">Date</p>
                      <p className="order-value">{formatDate(order.date)}</p>
                    </div>
                    <div>
                      <p className="order-label">Total</p>
                      <p className="order-value">{formatINR(order.total)}</p>
                    </div>
                    <div>
                      <p className="order-label">Status</p>
                      <p className="order-status"><span className="order-status-dot" />{order.status || "Confirmed"}</p>
                    </div>
                  </div>
                  <button className="order-view-btn" onClick={() => navigate(`/order-confirmation/${order.id}`, { state: { order } })}>
                    View <ChevronRight size={15} />
                  </button>
                </div>

                <div className="order-items-preview">
                  {order.items.map((item) => (
                    <div className="order-preview-item" key={`${order.id}-${item.id}`}>
                      <img src={item.image} alt={item.name} className="order-preview-img" />
                      <div className="order-preview-info">
                        <p className="order-preview-name">{item.name}</p>
                        <p className="order-preview-meta">{item.brand} · Qty {item.quantity}</p>
                      </div>
                      <p className="order-preview-price">{formatINR(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                <div className="order-card-footer">
                  <span className="order-item-count"><ShoppingBag size={14} /> {order.items.reduce((s, i) => s + i.quantity, 0)} {order.items.reduce((s, i) => s + i.quantity, 0) === 1 ? "item" : "items"}</span>
                  <span className="order-payment">{order.paymentMethod}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
