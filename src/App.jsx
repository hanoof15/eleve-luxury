import "./App.css";
import { useEffect, useMemo, useState } from "react";
import { Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import {
  ShoppingBag, Plus, Minus, Trash2, Menu, X, ArrowRight, Truck, Shield, Gem,
  Heart, Search, SlidersHorizontal, User, ChevronDown, Tag
} from "lucide-react";

import Login from "./pages/Login";
import ProductDetail from "./pages/ProductDetail";
import Wishlist from "./pages/Wishlist";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import OrderConfirmation from "./pages/OrderConfirmation";
import { products, formatINR, getBrands, PRICE_RANGES } from "./data/products";
import { STORAGE_KEYS, loadStorage, saveStorage } from "./utils/storage";
import Footer from "./components/Footer";

const FREE_SHIPPING_THRESHOLD = 100000;
const SHIPPING_FEE = 2500;

const COUPONS = {
  ELEVE10: { type: "percent", value: 10, label: "10% off" },
  LUXE5000: { type: "flat", value: 5000, label: "₹5,000 off" },
};

function getShipping(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

function calculateDiscount(subtotal, couponCode) {
  const code = couponCode?.trim().toUpperCase();
  const coupon = COUPONS[code];
  if (!coupon) return { amount: 0, code: "", label: "" };
  if (coupon.type === "percent") {
    const amount = Math.round(subtotal * (coupon.value / 100));
    return { amount, code, label: coupon.label };
  }
  const amount = Math.min(coupon.value, subtotal);
  return { amount, code, label: coupon.label };
}

function createOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `ELV-${year}-${rand}`;
}

/* ---------------- NAVBAR ---------------- */
function Navbar({ cartCount, wishlistCount, onSelectCategory, user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const goToSection = (category, sectionId) => {
    setMenuOpen(false);
    const scroll = () => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (category) onSelectCategory(category);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(scroll, 140);
    } else {
      scroll();
    }
  };

  const goHome = () => {
    setMenuOpen(false);
    onSelectCategory("All");
    if (location.pathname !== "/") navigate("/");
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <button className="nav-logo" onClick={goHome} aria-label="ÉLÉVÉ home">ÉLÉVÉ</button>

        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <button className="nav-link-btn" onClick={goHome}>Home</button>
          <button className="nav-link-btn" onClick={() => goToSection("Handbags", "products")}>Handbags</button>
          <button className="nav-link-btn" onClick={() => goToSection("Perfumes", "products")}>Perfumes</button>
          <button className="nav-link-btn" onClick={() => goToSection("Footwear", "products")}>Footwear</button>
          <button className="nav-link-btn nav-link-mobile-only" onClick={() => navTo("/wishlist")}>Wishlist</button>
          <button className="nav-link-btn nav-link-mobile-only" onClick={() => navTo("/orders")}>Orders</button>
          <button className="nav-link-btn nav-link-mobile-only" onClick={() => navTo("/profile")}>Profile</button>
        </div>

        <div className="nav-right">
          <Link to="/wishlist" className="icon-link" aria-label="Wishlist" onClick={() => setMenuOpen(false)}>
            <Heart size={20} strokeWidth={1.6} />
            {wishlistCount > 0 && <span className="cart-badge">{wishlistCount}</span>}
          </Link>

          <Link to={user ? "/profile" : "/login"} className="icon-link nav-icon-desktop" aria-label="Profile" onClick={() => setMenuOpen(false)}>
            <User size={20} strokeWidth={1.6} />
          </Link>

          <Link to="/cart" className="cart-icon-link" aria-label="Open cart" onClick={() => setMenuOpen(false)}>
            <ShoppingBag size={20} strokeWidth={1.6} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          <Link to={user ? "/profile" : "/login"} className="nav-login" onClick={() => setMenuOpen(false)}>
            {user ? "MY ACCOUNT" : "SIGN IN"}
          </Link>

          <button
            className="menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </nav>
  );
}

/* ---------------- HERO ---------------- */
function Hero() {
  const scrollToProducts = () => {
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <section className="hero">
      <div className="hero-media" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800&q=80&auto=format&fit=crop"
          alt=""
          className="hero-media-img"
        />
        <div className="hero-overlay" />
      </div>
      <div className="hero-inner">
        <p className="hero-eyebrow">THE HOUSE OF ÉLÉVÉ</p>
        <h1 className="hero-title">
          <span className="hero-title-line">The Art of</span>
          <span className="hero-title-line hero-title-italic">Luxury</span>
        </h1>
        <p className="hero-subtitle">
          Curated icons from the world’s most coveted maisons, chosen for those who appreciate timeless elegance.
        </p>
        <div className="hero-actions">
          <button className="hero-btn" onClick={scrollToProducts}>
            <span>Explore the Collection</span>
            <ArrowRight size={16} />
          </button>
          <p className="hero-note">Complimentary shipping on orders over {formatINR(FREE_SHIPPING_THRESHOLD)}</p>
        </div>
      </div>
      <div className="hero-scroll" aria-hidden="true">
        <span className="hero-scroll-line" />
        <span className="hero-scroll-text">Scroll</span>
      </div>
    </section>
  );
}

/* ---------------- CATEGORY CARD ---------------- */
function CategoryCard({ title, image, caption, onClick }) {
  return (
    <button className="category-card" onClick={onClick} aria-label={`Browse ${title}`}>
      <img src={image} alt={title} loading="lazy" />
      <div className="category-overlay">
        <p className="category-caption">{caption}</p>
        <h3>{title}</h3>
        <span className="category-cta">Explore <ArrowRight size={14} /></span>
      </div>
    </button>
  );
}

/* ---------------- PRODUCT CARD ---------------- */
function ProductCard({ product, onAddToCart, onToggleWishlist, isWishlisted }) {
  const navigate = useNavigate();

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <button className="product-image-link" onClick={() => navigate(`/product/${product.id}`)} aria-label={`View ${product.name}`}>
          <img src={product.image} alt={`${product.brand} ${product.name}`} loading="lazy" />
        </button>
        <button
          className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => onToggleWishlist(product)}
        >
          <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
        <div className="product-image-overlay">
          <button className="quick-add-btn" onClick={() => onAddToCart(product)}>Add to Bag</button>
        </div>
      </div>
      <div className="product-info">
        <span className="product-brand">{product.brand}</span>
        <button className="product-name-link" onClick={() => navigate(`/product/${product.id}`)}>
          <h3 className="product-name">{product.name}</h3>
        </button>
        <p className="product-description">{product.description}</p>
        <div className="product-bottom">
          <p className="product-price">{formatINR(product.price)}</p>
          <button className="add-btn" onClick={() => onAddToCart(product)}>Add to Bag</button>
        </div>
      </div>
    </article>
  );
}

/* ---------------- HOME PAGE ---------------- */
function Home({ onAddToCart, onToggleWishlist, wishlist, filter, setFilter, recentlyViewed }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [brandFilter, setBrandFilter] = useState("All");
  const [priceRange, setPriceRange] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const brands = useMemo(() => getBrands(filter), [filter]);
  const effectiveBrandFilter = brandFilter !== "All" && !brands.includes(brandFilter) ? "All" : brandFilter;

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (filter !== "All") list = list.filter((p) => p.category === filter);
    if (effectiveBrandFilter !== "All") list = list.filter((p) => p.brand === effectiveBrandFilter);

    const range = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];
    list = list.filter((p) => p.price >= range.min && p.price <= range.max);

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === "price-low") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") list.sort((a, b) => b.price - a.price);
    if (sortBy === "name") list.sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [filter, effectiveBrandFilter, priceRange, searchQuery, sortBy]);

  const activeFilterCount = [
    filter !== "All",
    effectiveBrandFilter !== "All",
    priceRange !== "all",
    searchQuery.trim() !== "",
    sortBy !== "featured",
  ].filter(Boolean).length;

  const clearAll = () => {
    setFilter("All");
    setBrandFilter("All");
    setPriceRange("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  const recentlyViewedProducts = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 4);

  return (
    <div className="home-page">
      <Hero />

      <section className="brand-values" aria-label="Brand values">
        <div className="brand-value">
          <Gem size={20} strokeWidth={1.4} />
          <div>
            <p className="brand-value-title">Curated Excellence</p>
            <p className="brand-value-text">Only the most iconic pieces</p>
          </div>
        </div>
        <div className="brand-value">
          <Truck size={20} strokeWidth={1.4} />
          <div>
            <p className="brand-value-title">Complimentary Shipping</p>
            <p className="brand-value-text">On orders over {formatINR(FREE_SHIPPING_THRESHOLD)}</p>
          </div>
        </div>
        <div className="brand-value">
          <Shield size={20} strokeWidth={1.4} />
          <div>
            <p className="brand-value-title">Authenticity Assured</p>
            <p className="brand-value-text">Guaranteed genuine luxury</p>
          </div>
        </div>
      </section>

      <section className="section categories-section" id="collections">
        <div className="section-heading">
          <p className="eyebrow">BY CATEGORY</p>
          <h2 className="section-title">Shop the Collections</h2>
          <p className="section-subtitle">Three worlds of refinement, thoughtfully curated for you.</p>
        </div>
        <div className="categories-grid">
          <CategoryCard title="Handbags" caption="Signature Icons" image="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80&auto=format&fit=crop" onClick={() => { setFilter("Handbags"); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} />
          <CategoryCard title="Perfumes" caption="Olfactory Art" image="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=80&auto=format&fit=crop" onClick={() => { setFilter("Perfumes"); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} />
          <CategoryCard title="Footwear" caption="The Finishing Touch" image="https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=900&q=80&auto=format&fit=crop" onClick={() => { setFilter("Footwear"); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }} />
        </div>
      </section>

      <section id="products" className="section products-section">
        <div className="section-heading section-heading-row">
          <div>
            <p className="eyebrow">THE EDIT</p>
            <h2 className="section-title">{filter === "All" ? "Featured Collection" : filter}</h2>
            <p className="section-subtitle">
              {filter === "All"
                ? "A selection of our most coveted pieces, crafted to be treasured."
                : `Discover our curated ${filter.toLowerCase()} selection.`}
            </p>
          </div>
        </div>

        <div className="shop-toolbar">
          <div className="search-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name or brand..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
            {searchQuery && (
              <button className="search-clear" onClick={() => setSearchQuery("")} aria-label="Clear search">
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-right">
            <div className="sort-wrap">
              <label className="sort-label" htmlFor="sort-select">Sort</label>
              <div className="select-shell">
                <select id="sort-select" className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name</option>
                </select>
                <ChevronDown size={15} className="select-caret" />
              </div>
            </div>

            <button className={`filter-toggle-btn ${showFilters ? "active" : ""}`} onClick={() => setShowFilters((v) => !v)}>
              <SlidersHorizontal size={16} />
              <span>Filters</span>
              {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="filters-panel">
            <div className="filter-group-block">
              <p className="filter-label">Category</p>
              <div className="filter-pills">
                {["All", "Handbags", "Perfumes", "Footwear"].map((cat) => (
                  <button key={cat} className={`filter-pill ${filter === cat ? "active" : ""}`} onClick={() => setFilter(cat)}>{cat}</button>
                ))}
              </div>
            </div>

            <div className="filter-group-block">
              <p className="filter-label">Brand</p>
              <div className="filter-pills">
                <button className={`filter-pill ${effectiveBrandFilter === "All" ? "active" : ""}`} onClick={() => setBrandFilter("All")}>All Brands</button>
                {brands.map((b) => (
                  <button key={b} className={`filter-pill ${effectiveBrandFilter === b ? "active" : ""}`} onClick={() => setBrandFilter(b)}>{b}</button>
                ))}
              </div>
            </div>

            <div className="filter-group-block">
              <p className="filter-label">Price Range</p>
              <div className="filter-pills">
                {PRICE_RANGES.map((r) => (
                  <button key={r.id} className={`filter-pill ${priceRange === r.id ? "active" : ""}`} onClick={() => setPriceRange(r.id)}>{r.label}</button>
                ))}
              </div>
            </div>

            <div className="filters-panel-footer">
              <p className="results-count">{filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}</p>
              {activeFilterCount > 0 && (
                <button className="clear-filters-btn" onClick={clearAll}>Clear all filters</button>
              )}
            </div>
          </div>
        )}

        <div className="results-bar">
          <p className="results-count">{filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"} found</p>
          {activeFilterCount > 0 && !showFilters && (
            <button className="clear-filters-btn" onClick={clearAll}>Clear all</button>
          )}
        </div>

        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={wishlist.includes(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="eyebrow">NO RESULTS</p>
            <h3 className="empty-state-title">Nothing matches your selection.</h3>
            <p className="empty-state-text">Try adjusting your search or filters to discover more pieces.</p>
            <button className="primary-btn" onClick={clearAll}>Clear Filters</button>
          </div>
        )}
      </section>

      {recentlyViewedProducts.length > 0 && (
        <section className="section recently-viewed-section">
          <div className="section-heading">
            <p className="eyebrow">RECENTLY VIEWED</p>
            <h2 className="section-title">You Recently Admired</h2>
            <p className="section-subtitle">Pieces you’ve explored — return to them whenever you’re ready.</p>
          </div>
          <div className="product-grid product-grid-compact">
            {recentlyViewedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={wishlist.includes(product.id)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="editorial-banner">
        <div className="editorial-media">
          <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=80&auto=format&fit=crop" alt="Luxury fashion editorial" loading="lazy" />
        </div>
        <div className="editorial-content">
          <p className="eyebrow">THE ÉLÉVÉ PROMISE</p>
          <h2 className="editorial-title">Elegance, without compromise.</h2>
          <p className="editorial-text">
            Every piece in our collection is hand-selected for its craftsmanship, heritage, and enduring beauty.
            We believe luxury is not just owned — it is lived.
          </p>
          <button className="editorial-btn" onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
            Discover the Edit
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}

/* ---------------- CART ITEM ---------------- */
function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  return (
    <div className="cart-item">
      <div className="cart-item-image">
        <img src={item.image} alt={item.name} />
      </div>
      <div className="cart-item-details">
        <span className="cart-item-brand">{item.brand}</span>
        <h4 className="cart-item-name">{item.name}</h4>
        <p className="cart-item-price">{formatINR(item.price)}</p>
        <div className="cart-item-actions">
          <div className="qty-control">
            <button aria-label="Decrease quantity" onClick={() => onDecrease(item.id)}><Minus size={14} /></button>
            <span>{item.quantity}</span>
            <button aria-label="Increase quantity" onClick={() => onIncrease(item.id)}><Plus size={14} /></button>
          </div>
          <button className="remove-btn" onClick={() => onRemove(item.id)}>
            <Trash2 size={15} />
            <span>Remove</span>
          </button>
        </div>
      </div>
      <div className="cart-item-subtotal">
        <span className="cart-item-subtotal-label">Subtotal</span>
        <span className="cart-item-subtotal-value">{formatINR(item.price * item.quantity)}</span>
      </div>
    </div>
  );
}

/* ---------------- CART PAGE ---------------- */
function Cart({ cart, setCart, couponCode, setCouponCode }) {
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState(couponCode || "");
  const [couponMessage, setCouponMessage] = useState("");

  const increaseQty = (id) => {
    setCart(cart.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)));
  };

  const decreaseQty = (id) => {
    setCart(
      cart.map((item) =>
        item.id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item
      )
    );
  };

  const removeItem = (id) => {
    setCart(cart.filter((i) => i.id !== id));
    toast("Removed from your bag", { icon: "✕" });
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = getShipping(subtotal);
  const discount = calculateDiscount(subtotal, couponCode);
  const total = Math.max(0, subtotal + shipping - discount.amount);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = subtotal <= 0 ? 0 : Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }
    if (!COUPONS[code]) {
      setCouponCode("");
      setCouponMessage("This coupon code is not valid.");
      toast.error("Invalid coupon code.");
      return;
    }
    setCouponCode(code);
    setCouponMessage(`Coupon applied: ${COUPONS[code].label}.`);
    toast.success(`Coupon "${code}" applied.`);
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponInput("");
    setCouponMessage("Coupon removed.");
  };

  if (cart.length === 0) {
    return (
      <div className="empty-cart-page">
        <div className="empty-cart">
          <p className="eyebrow">YOUR BAG</p>
          <h2>Your collection is waiting.</h2>
          <p className="empty-cart-text">Explore our curated pieces and discover something timeless.</p>
          <button className="primary-btn" onClick={() => navigate("/")}>Continue Shopping</button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="page-container">
        <div className="page-header">
          <p className="eyebrow">SHOPPING BAG</p>
          <h1 className="page-title">Your Cart</h1>
          <p className="page-subtitle">{itemCount} {itemCount === 1 ? "item" : "items"} in your bag</p>
        </div>

        <div className="cart-layout">
          <div className="cart-list">
            <div className="shipping-progress-card">
              <div className="shipping-progress-top">
                <div className="shipping-progress-title-wrap">
                  <Truck size={18} strokeWidth={1.5} />
                  <div>
                    <p className="shipping-progress-title">
                      {remainingForFreeShipping === 0
                        ? "You’ve unlocked complimentary shipping"
                        : `Add ${formatINR(remainingForFreeShipping)} for complimentary shipping`}
                    </p>
                    <p className="shipping-progress-sub">
                      {remainingForFreeShipping === 0
                        ? "Your order qualifies for complimentary delivery."
                        : `Complimentary shipping on orders over ${formatINR(FREE_SHIPPING_THRESHOLD)}.`}
                    </p>
                  </div>
                </div>
                <span className="shipping-progress-percent">{Math.round(shippingProgress)}%</span>
              </div>
              <div className="shipping-progress-track" aria-hidden="true">
                <div className="shipping-progress-fill" style={{ width: `${shippingProgress}%` }} />
              </div>
            </div>

            {cart.map((item) => (
              <CartItem key={item.id} item={item} onIncrease={increaseQty} onDecrease={decreaseQty} onRemove={removeItem} />
            ))}

            <button className="continue-shopping" onClick={() => navigate("/")}>
              <span aria-hidden="true">←</span> Continue Shopping
            </button>
          </div>

          <div className="cart-summary">
            <h2 className="summary-title">Order Summary</h2>

            <div className="coupon-block">
              <label className="coupon-label" htmlFor="coupon-input">Promo Code</label>
              <div className="coupon-row">
                <input
                  id="coupon-input"
                  className="coupon-input"
                  type="text"
                  placeholder="Enter code (ELEVE10)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button className="coupon-apply-btn" onClick={applyCoupon} type="button">Apply</button>
              </div>
              {couponCode ? (
                <div className="coupon-applied">
                  <span><Tag size={13} /> {couponCode} applied</span>
                  <button className="coupon-remove" onClick={removeCoupon} type="button">Remove</button>
                </div>
              ) : (
                <p className="coupon-hint">Try <button type="button" className="coupon-hint-code" onClick={() => { setCouponInput("ELEVE10"); }}>ELEVE10</button> or <button type="button" className="coupon-hint-code" onClick={() => { setCouponInput("LUXE5000"); }}>LUXE5000</button></p>
              )}
              {couponMessage && <p className={`coupon-message ${couponCode ? "success" : ""}`}>{couponMessage}</p>}
            </div>

            <div className="summary-divider" />
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className={shipping === 0 ? "summary-accent" : ""}>{shipping === 0 ? "Complimentary" : formatINR(shipping)}</span>
            </div>
            {discount.amount > 0 && (
              <div className="summary-row summary-row-discount">
                <span>Discount ({discount.code})</span>
                <span>-{formatINR(discount.amount)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Estimated Tax</span>
              <span>Calculated at checkout</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-row total-row">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
            <button className="checkout-btn" onClick={() => navigate("/checkout")}>
              Proceed to Checkout
            </button>
            <p className="summary-note">Secure checkout · Complimentary luxury packaging</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

/* ---------------- CHECKOUT PAGE ---------------- */
function Checkout({ cart, setCart, couponCode, setCouponCode, onPlaceOrder, user }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: "",
    phone: user?.phone || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("card");

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = getShipping(subtotal);
  const discount = calculateDiscount(subtotal, couponCode);
  const total = Math.max(0, subtotal + shipping - discount.amount);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const requiredFields = ["fullName", "email", "phone", "address", "city", "state", "pincode"];
    const isValid = requiredFields.every((field) => formData[field].trim() !== "");

    if (!isValid) {
      toast.error("Please complete all required fields.");
      return;
    }

    const order = {
      id: createOrderNumber(),
      date: new Date().toISOString(),
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        brand: item.brand,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      customer: { ...formData },
      paymentMethod: paymentMethod === "card" ? "Credit / Debit Card" : "Cash on Delivery",
      subtotal,
      shipping,
      discount: discount.amount,
      couponCode: discount.code || "",
      total,
      status: "Confirmed",
    };

    onPlaceOrder(order);
    setCart([]);
    setCouponCode("");
    toast.success("Order placed successfully.");
    navigate(`/order-confirmation/${order.id}`, { state: { order } });
  };

  if (cart.length === 0) {
    return (
      <div className="empty-cart-page">
        <div className="empty-cart">
          <p className="eyebrow">CHECKOUT</p>
          <h2>Your collection is waiting.</h2>
          <p className="empty-cart-text">Add something beautiful before checking out.</p>
          <button className="primary-btn" onClick={() => navigate("/")}>Continue Shopping</button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="page-container">
        <div className="page-header">
          <p className="eyebrow">SECURE CHECKOUT</p>
          <h1 className="page-title">Checkout</h1>
          <p className="page-subtitle">Complete your details to place your order.</p>
        </div>

        <form className="checkout-grid" onSubmit={handlePlaceOrder}>
          <div className="checkout-form">
            <div className="checkout-form-section">
              <p className="form-section-label">01 / CONTACT & DELIVERY</p>
              <h3>Customer Information</h3>

              <label className="field">
                <span className="field-label">Full Name</span>
                <input name="fullName" placeholder="Your full name" value={formData.fullName} onChange={handleChange} />
              </label>

              <div className="form-row">
                <label className="field">
                  <span className="field-label">Email Address</span>
                  <input name="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} />
                </label>
                <label className="field">
                  <span className="field-label">Phone Number</span>
                  <input name="phone" placeholder="+91" value={formData.phone} onChange={handleChange} />
                </label>
              </div>

              <label className="field">
                <span className="field-label">Address</span>
                <input name="address" placeholder="Street address" value={formData.address} onChange={handleChange} />
              </label>

              <div className="form-row">
                <label className="field">
                  <span className="field-label">City</span>
                  <input name="city" placeholder="City" value={formData.city} onChange={handleChange} />
                </label>
                <label className="field">
                  <span className="field-label">State</span>
                  <input name="state" placeholder="State" value={formData.state} onChange={handleChange} />
                </label>
              </div>

              <label className="field">
                <span className="field-label">Pincode</span>
                <input name="pincode" placeholder="000000" value={formData.pincode} onChange={handleChange} />
              </label>
            </div>

            <div className="checkout-form-section">
              <p className="form-section-label">02 / PAYMENT</p>
              <h3>Payment Method</h3>
              <div className="payment-options">
                <label className={`radio-option ${paymentMethod === "card" ? "selected" : ""}`}>
                  <input type="radio" name="payment" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} />
                  <span className="radio-indicator" aria-hidden="true" />
                  <span className="radio-label">
                    <span className="radio-label-main">Credit / Debit Card</span>
                    <span className="radio-label-sub">Visa, Mastercard, Amex (demo)</span>
                  </span>
                </label>
                <label className={`radio-option ${paymentMethod === "cod" ? "selected" : ""}`}>
                  <input type="radio" name="payment" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                  <span className="radio-indicator" aria-hidden="true" />
                  <span className="radio-label">
                    <span className="radio-label-main">Cash on Delivery</span>
                    <span className="radio-label-sub">Pay upon receipt (demo)</span>
                  </span>
                </label>
              </div>
              <p className="payment-demo-note">This is a demo checkout. No real payment is processed.</p>
            </div>
          </div>

          <div className="order-summary">
            <h3 className="summary-title">Order Summary</h3>
            <div className="order-items">
              {cart.map((item) => (
                <div key={item.id} className="summary-item">
                  <div className="summary-item-left">
                    <img src={item.image} alt={item.name} className="summary-item-img" />
                    <div>
                      <p className="summary-item-name">{item.name}</p>
                      <p className="summary-item-meta">{item.brand} · Qty {item.quantity}</p>
                    </div>
                  </div>
                  <span className="summary-item-price">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="summary-divider" />
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className={shipping === 0 ? "summary-accent" : ""}>{shipping === 0 ? "Complimentary" : formatINR(shipping)}</span>
            </div>
            {discount.amount > 0 && (
              <div className="summary-row summary-row-discount">
                <span>Discount ({discount.code})</span>
                <span>-{formatINR(discount.amount)}</span>
              </div>
            )}
            <div className="summary-divider" />
            <div className="summary-row total-row">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
            <button type="submit" className="place-order-btn">Place Order</button>
            <p className="summary-note">By placing your order you agree to our terms & conditions.</p>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}


/* ---------------- APP (ROOT) ---------------- */
export default function App() {
  const [cart, setCart] = useState(() => loadStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState(() => loadStorage(STORAGE_KEYS.WISHLIST, []));
  const [orders, setOrders] = useState(() => loadStorage(STORAGE_KEYS.ORDERS, []));
  const [user, setUser] = useState(() => loadStorage(STORAGE_KEYS.USER, null));
  const [recentlyViewed, setRecentlyViewed] = useState(() => loadStorage(STORAGE_KEYS.RECENTLY_VIEWED, []));
  const [filter, setFilter] = useState("All");
  const [couponCode, setCouponCode] = useState("");

  useEffect(() => { saveStorage(STORAGE_KEYS.CART, cart); }, [cart]);
  useEffect(() => { saveStorage(STORAGE_KEYS.WISHLIST, wishlist); }, [wishlist]);
  useEffect(() => { saveStorage(STORAGE_KEYS.ORDERS, orders); }, [orders]);
  useEffect(() => { saveStorage(STORAGE_KEYS.USER, user); }, [user]);
  useEffect(() => { saveStorage(STORAGE_KEYS.RECENTLY_VIEWED, recentlyViewed); }, [recentlyViewed]);

  const addToCart = (product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
    toast.success(`${product.brand} ${product.name} added to your bag`);
  };

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      if (prev.includes(product.id)) {
        toast("Removed from wishlist", { icon: "♡" });
        return prev.filter((id) => id !== product.id);
      }
      toast.success("Saved to wishlist");
      return [...prev, product.id];
    });
  };

  const markRecentlyViewed = (productId) => {
    setRecentlyViewed((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)];
      return next.slice(0, 8);
    });
  };

  const placeOrder = (order) => {
    setOrders((prev) => [order, ...prev]);
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
    toast("You have been signed out.");
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app">
      <Toaster
        position="top-center"
        containerStyle={{ top: 92, zIndex: 99999 }}
        toastOptions={{
          duration: 2600,
          style: {
            background: "#1a1a1a",
            color: "#f8f5f0",
            border: "1px solid #b18b4d",
            padding: "14px 20px",
            fontSize: "13px",
            fontWeight: "500",
            letterSpacing: "0.2px",
            borderRadius: "2px",
            boxShadow: "0 12px 30px rgba(0,0,0,0.18)",
          },
          success: { iconTheme: { primary: "#c9a86a", secondary: "#1a1a1a" } },
          error: { style: { border: "1px solid #c76b6b" } },
        }}
      />
      <Navbar cartCount={cartCount} wishlistCount={wishlist.length} onSelectCategory={setFilter} user={user} />
      <Routes>
        <Route path="/" element={<Home onAddToCart={addToCart} onToggleWishlist={toggleWishlist} wishlist={wishlist} filter={filter} setFilter={setFilter} recentlyViewed={recentlyViewed} />} />
        <Route path="/product/:id" element={<ProductDetail onAddToCart={addToCart} onToggleWishlist={toggleWishlist} wishlist={wishlist} markRecentlyViewed={markRecentlyViewed} recentlyViewed={recentlyViewed} />} />
        <Route path="/cart" element={<Cart cart={cart} setCart={setCart} couponCode={couponCode} setCouponCode={setCouponCode} />} />
        <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} couponCode={couponCode} setCouponCode={setCouponCode} onPlaceOrder={placeOrder} user={user} />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/wishlist" element={<Wishlist wishlist={wishlist} onToggleWishlist={toggleWishlist} onAddToCart={addToCart} />} />
        <Route path="/orders" element={<Orders orders={orders} user={user} />} />
        <Route path="/profile" element={<Profile user={user} orders={orders} onLogout={handleLogout} clearRecentlyViewed={clearRecentlyViewed} recentlyViewedCount={recentlyViewed.length} />} />
        <Route path="/order-confirmation/:orderId" element={<OrderConfirmation orders={orders} />} />
      </Routes>
    </div>
  );
}
