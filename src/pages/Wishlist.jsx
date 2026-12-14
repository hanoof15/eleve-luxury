import { useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, X } from "lucide-react";
import { products, formatINR } from "../data/products";
import Footer from "../components/Footer";

export default function Wishlist({ wishlist, onToggleWishlist, onAddToCart }) {
  const navigate = useNavigate();
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="wishlist-page">
      <div className="page-container">
        <div className="page-header">
          <p className="eyebrow">YOUR SELECTION</p>
          <h1 className="page-title">Wishlist</h1>
          <p className="page-subtitle">
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? "piece" : "pieces"} saved for later.`
              : "Your favourite pieces, all in one place."}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Heart size={28} strokeWidth={1.2} /></div>
            <h3 className="empty-state-title">Your wishlist is empty.</h3>
            <p className="empty-state-text">Save the pieces you love and return to them anytime.</p>
            <button className="primary-btn" onClick={() => navigate("/")}>Discover the Collection</button>
          </div>
        ) : (
          <div className="wishlist-grid">
            {items.map((product) => (
              <article className="wishlist-card" key={product.id}>
                <button className="wishlist-card-image" onClick={() => navigate(`/product/${product.id}`)}>
                  <img src={product.image} alt={product.name} loading="lazy" />
                </button>
                <div className="wishlist-card-info">
                  <div className="wishlist-card-top">
                    <div>
                      <p className="product-brand">{product.brand}</p>
                      <button className="product-name-link" onClick={() => navigate(`/product/${product.id}`)}>
                        <h3 className="product-name">{product.name}</h3>
                      </button>
                      <p className="wishlist-card-category">{product.category}</p>
                    </div>
                    <button className="wishlist-remove" onClick={() => onToggleWishlist(product)} aria-label="Remove from wishlist">
                      <X size={18} />
                    </button>
                  </div>
                  <p className="product-price" style={{ marginTop: "10px" }}>{formatINR(product.price)}</p>
                  <div className="wishlist-card-actions">
                    <button className="detail-add-btn" onClick={() => onAddToCart(product)}>
                      <ShoppingBag size={15} /> Add to Bag
                    </button>
                    <button className="wishlist-view-link" onClick={() => navigate(`/product/${product.id}`)}>View Details</button>
                  </div>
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
