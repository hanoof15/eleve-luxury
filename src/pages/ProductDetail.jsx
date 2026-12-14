import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Heart, ArrowLeft, ShoppingBag, Truck, Shield, Check } from "lucide-react";
import { getProductById, products, formatINR } from "../data/products";

export default function ProductDetail({ onAddToCart, onToggleWishlist, wishlist, markRecentlyViewed, recentlyViewed }) {
  const { id } = useParams();
  const product = getProductById(id);

  return <ProductDetailContent key={id} product={product} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} wishlist={wishlist} markRecentlyViewed={markRecentlyViewed} recentlyViewed={recentlyViewed} />;
}

function ProductDetailContent({ product, onAddToCart, onToggleWishlist, wishlist, markRecentlyViewed, recentlyViewed }) {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      markRecentlyViewed(product.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!product) {
    return (
      <div className="page-container detail-page">
        <div className="empty-state" style={{ paddingTop: "80px" }}>
          <p className="eyebrow">NOT FOUND</p>
          <h2 className="empty-state-title">This piece could not be found.</h2>
          <p className="empty-state-text">The item you’re looking for may have been moved or is unavailable.</p>
          <button className="primary-btn" onClick={() => navigate("/")}>Return to Collection</button>
        </div>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const images = product.images && product.images.length ? product.images : [product.image];
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const recentlyViewedProducts = (recentlyViewed || [])
    .filter((pid) => pid !== product.id)
    .map((pid) => products.find((p) => p.id === pid))
    .filter(Boolean)
    .slice(0, 4);

  const handleAdd = () => {
    onAddToCart(product, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="detail-page">
      <div className="page-container">
        <div className="detail-breadcrumb">
          <button className="back-link" onClick={() => navigate(-1)}>
            <ArrowLeft size={15} /> Back
          </button>
          <div className="breadcrumb-trail">
            <Link to="/" className="breadcrumb-link">Home</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-link">{product.category}</span>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{product.name}</span>
          </div>
        </div>

        <div className="detail-layout">
          <div className="detail-gallery">
            <div className="detail-main-image">
              <img src={images[selectedImage]} alt={`${product.brand} ${product.name}`} />
            </div>
            {images.length > 1 && (
              <div className="detail-thumbs">
                {images.map((img, idx) => (
                  <button
                    key={img + idx}
                    className={`detail-thumb ${selectedImage === idx ? "active" : ""}`}
                    onClick={() => setSelectedImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={img} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-info">
            <p className="eyebrow">{product.category}</p>
            <p className="detail-brand">{product.brand}</p>
            <h1 className="detail-name">{product.name}</h1>
            <p className="detail-price">{formatINR(product.price)}</p>
            <div className="detail-divider" />
            <p className="detail-description">{product.details || product.description}</p>

            <div className="detail-meta">
              <div className="detail-meta-row">
                <span className="detail-meta-label">Material</span>
                <span className="detail-meta-value">{product.material || "—"}</span>
              </div>
              <div className="detail-meta-row">
                <span className="detail-meta-label">Color / Size</span>
                <span className="detail-meta-value">{product.color || "—"}</span>
              </div>
              <div className="detail-meta-row">
                <span className="detail-meta-label">Availability</span>
                <span className="detail-meta-value detail-available">In Stock</span>
              </div>
            </div>

            <div className="detail-actions">
              <div className="qty-control qty-control-lg">
                <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}>+</button>
              </div>
              <button className="detail-add-btn" onClick={handleAdd}>
                {justAdded ? <><Check size={16} /> Added to Bag</> : <><ShoppingBag size={16} /> Add to Bag</>}
              </button>
              <button
                className={`detail-wish-btn ${isWishlisted ? "active" : ""}`}
                onClick={() => onToggleWishlist(product)}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
              </button>
            </div>

            <div className="detail-perks">
              <div className="detail-perk"><Truck size={16} strokeWidth={1.4} /><span>Complimentary shipping on orders over ₹1,00,000</span></div>
              <div className="detail-perk"><Shield size={16} strokeWidth={1.4} /><span>Authenticity guaranteed</span></div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="detail-related">
            <div className="section-heading">
              <p className="eyebrow">YOU MAY ALSO LOVE</p>
              <h2 className="section-title">More from {product.category}</h2>
            </div>
            <div className="product-grid product-grid-compact">
              {related.map((p) => (
                <article className="product-card" key={p.id}>
                  <div className="product-image-wrap">
                    <button className="product-image-link" onClick={() => navigate(`/product/${p.id}`)} aria-label={`View ${p.name}`}>
                      <img src={p.image} alt={p.name} loading="lazy" />
                    </button>
                  </div>
                  <div className="product-info">
                    <span className="product-brand">{p.brand}</span>
                    <button className="product-name-link" onClick={() => navigate(`/product/${p.id}`)}>
                      <h3 className="product-name">{p.name}</h3>
                    </button>
                    <div className="product-bottom">
                      <p className="product-price">{formatINR(p.price)}</p>
                      <button className="add-btn" onClick={() => navigate(`/product/${p.id}`)}>View</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {recentlyViewedProducts.length > 0 && (
          <section className="detail-related">
            <div className="section-heading">
              <p className="eyebrow">RECENTLY VIEWED</p>
              <h2 className="section-title">Recently Admired</h2>
            </div>
            <div className="product-grid product-grid-compact">
              {recentlyViewedProducts.map((p) => (
                <article className="product-card" key={p.id}>
                  <div className="product-image-wrap">
                    <button className="product-image-link" onClick={() => navigate(`/product/${p.id}`)} aria-label={`View ${p.name}`}>
                      <img src={p.image} alt={p.name} loading="lazy" />
                    </button>
                  </div>
                  <div className="product-info">
                    <span className="product-brand">{p.brand}</span>
                    <button className="product-name-link" onClick={() => navigate(`/product/${p.id}`)}>
                      <h3 className="product-name">{p.name}</h3>
                    </button>
                    <div className="product-bottom">
                      <p className="product-price">{formatINR(p.price)}</p>
                      <button className="add-btn" onClick={() => navigate(`/product/${p.id}`)}>View</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
