import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase/firebase";

export default function Customer() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // 🔹 GET TABLE NUMBER FROM URL (QR FLOW)
  const tableNumber = new URLSearchParams(window.location.search).get("table") || "1";

  // 🔹 FETCH MENU FROM FIREBASE
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        console.log("📋 Fetching menu from Firebase...");
        const menuRef = collection(db, "menu");
        const snap = await getDocs(menuRef);
        const menuData = snap.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        }));
        console.log(`✅ Menu loaded: ${menuData.length} items`);
        setMenu(menuData);
      } catch (error) {
        console.error("❌ Error fetching menu:", error);
        setErrorMessage("Failed to load menu. Please refresh the page.");
      }
    };
    fetchMenu();
  }, []);

  // 🔹 CART LOGIC
  const increase = (id, name) => {
    setActiveItem({ id, name, action: 'add' });
    setCart(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
    
    setTimeout(() => setActiveItem(null), 500);
  };

  const decrease = (id, name) => {
    setActiveItem({ id, name, action: 'remove' });
    setCart(prev => {
      const next = { ...prev };
      if (!next[id]) return prev;
      if (next[id] === 1) {
        delete next[id];
      } else {
        next[id] -= 1;
      }
      return next;
    });
    
    setTimeout(() => setActiveItem(null), 500);
  };

  const total = menu.reduce(
    (sum, item) => sum + (cart[item.id] || 0) * item.price,
    0
  );

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  // 🔹 PLACE ORDER → FIREBASE (FIXED FOR MANAGER PORTAL)
  const placeOrder = async () => {
    console.log("🎯 Place Order button clicked!");
    console.log("🛒 Cart items:", cart);
    console.log("📊 Cart count:", cartCount);
    console.log("🪑 Table number:", tableNumber);
    
    if (cartCount === 0) {
      alert("Please add items to your cart before placing an order!");
      return;
    }

    if (!tableNumber || tableNumber === "null") {
      alert("Table number not found! Please scan the QR code again.");
      return;
    }

    try {
      setIsPlacingOrder(true);
      setErrorMessage("");
      console.log("🚀 Starting order placement process...");

      // 🔹 DEBUG: Test Firebase connection
      try {
        console.log("🔗 Testing Firebase connection...");
        const testQuery = await getDocs(collection(db, "menu"));
        console.log(`✅ Firebase connection successful. ${testQuery.docs.length} menu items found.`);
      } catch (firebaseError) {
        console.error("❌ Firebase connection failed:", firebaseError);
        throw new Error(`Firebase connection error: ${firebaseError.message}`);
      }

      // Prepare order items in MANAGER PORTAL FORMAT
      const orderItems = [];
      menu.forEach(item => {
        const quantity = cart[item.id];
        if (quantity && quantity > 0) {
          orderItems.push({
            name: item.name,
            price: Number(item.price),
            qty: Number(quantity), // ✅ "qty" not "quantity"
          });
        }
      });

      console.log("📦 Order items prepared:", orderItems);

      // ✅ Generate order number
      const orderNumber = Math.floor(1000 + Math.random() * 9000);

      // Create order object - MANAGER PORTAL FORMAT
      const orderData = {
        tableNumber: String(tableNumber), // ✅ "tableNumber" for manager portal
        items: orderItems,
        totalAmount: Number(total), // ✅ "totalAmount" for manager portal
        status: "NEW", // ✅ "NEW" for manager portal
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString(),
        customerNote: "",
        estimatedTime: 20,
        orderNumber: orderNumber,
        // Keep these for compatibility
        table: String(tableNumber),
        total: Number(total),
        itemCount: cartCount
      };

      console.log("📝 Order data to save:", orderData);
      console.log("📤 Sending to Firebase collection 'orders'...");

      // Add order to Firebase
      const ordersRef = collection(db, "orders");
      const orderRef = await addDoc(ordersRef, orderData);
      
      console.log("✅ Order placed successfully!");
      console.log("🆔 Order ID:", orderRef.id);
      console.log("🔢 Order Number:", orderNumber);
      console.log("🪑 Table Number:", tableNumber);
      console.log("📊 Items in order:", orderItems.length);

      // Show success
      setOrderPlaced(true);
      createCrazyFireworks();
      
      // Clear cart
      setCart({});
      
      // Reset after 5 seconds
      setTimeout(() => {
        setOrderPlaced(false);
        setIsPlacingOrder(false);
      }, 5000);

    } catch (error) {
      console.error("❌ FULL ERROR DETAILS:", error);
      console.error("Error code:", error?.code);
      console.error("Error message:", error?.message);
      console.error("Error stack:", error?.stack);
      
      let userMessage = "Failed to place order. ";
      if (error.code === 'permission-denied') {
        userMessage += "Firebase permission denied. Check Firestore rules.";
      } else if (error.code === 'unavailable') {
        userMessage += "Network error. Check your internet connection.";
      } else {
        userMessage += error.message;
      }
      
      setErrorMessage(userMessage);
      alert(userMessage + "\n\nCheck browser console for details.");
      setIsPlacingOrder(false);
    }
  };

  // CRAZY FIREWORKS ANIMATION
  const createCrazyFireworks = () => {
    const fireworksContainer = document.createElement('div');
    fireworksContainer.style.position = 'fixed';
    fireworksContainer.style.top = '0';
    fireworksContainer.style.left = '0';
    fireworksContainer.style.width = '100%';
    fireworksContainer.style.height = '100%';
    fireworksContainer.style.pointerEvents = 'none';
    fireworksContainer.style.zIndex = '9999';
    
    // Create multiple firework bursts
    for (let burst = 0; burst < 5; burst++) {
      setTimeout(() => {
        const centerX = Math.random() * window.innerWidth;
        const centerY = Math.random() * window.innerHeight;
        
        for (let i = 0; i < 30; i++) {
          const particle = document.createElement('div');
          particle.style.position = 'absolute';
          particle.style.width = '8px';
          particle.style.height = '8px';
          particle.style.background = `hsl(${Math.random() * 360}, 100%, 60%)`;
          particle.style.borderRadius = '50%';
          particle.style.left = `${centerX}px`;
          particle.style.top = `${centerY}px`;
          particle.style.opacity = '0.9';
          particle.style.pointerEvents = 'none';
          
          const angle = Math.random() * Math.PI * 2;
          const velocity = 1 + Math.random() * 3;
          const x = Math.cos(angle) * velocity * 100;
          const y = Math.sin(angle) * velocity * 100;
          
          particle.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${x}px, ${y}px) scale(0)`, opacity: 0 }
          ], {
            duration: 1000 + Math.random() * 1000,
            easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
          });
          
          fireworksContainer.appendChild(particle);
          setTimeout(() => particle.remove(), 2000);
        }
      }, burst * 300);
    }
    
    // Add celebration text
    const celebrationText = document.createElement('div');
    celebrationText.style.position = 'fixed';
    celebrationText.style.top = '50%';
    celebrationText.style.left = '50%';
    celebrationText.style.transform = 'translate(-50%, -50%)';
    celebrationText.style.fontSize = 'clamp(40px, 8vw, 80px)';
    celebrationText.style.fontWeight = '900';
    celebrationText.style.color = '#FF6B35';
    celebrationText.style.textShadow = '0 0 20px #FFE082';
    celebrationText.style.zIndex = '10000';
    celebrationText.style.animation = 'crazyText 2s infinite';
    celebrationText.style.textAlign = 'center';
    celebrationText.style.padding = '20px';
    celebrationText.style.pointerEvents = 'none';
    celebrationText.textContent = '🎉 ORDER PLACED! 🎉';
    
    document.body.appendChild(fireworksContainer);
    document.body.appendChild(celebrationText);
    
    setTimeout(() => {
      fireworksContainer.remove();
      celebrationText.remove();
    }, 5000);
  };

  // Get food category emoji
  const getCategoryEmoji = (category) => {
    const categoryLower = category?.toLowerCase() || '';
    if (categoryLower.includes('continental')) return '🌍';
    if (categoryLower.includes('meetha')) return '🍯';
    if (categoryLower.includes('veggi') || categoryLower.includes('combo')) return '🥗';
    if (categoryLower.includes('rice')) return '🍚';
    if (categoryLower.includes('bread') || categoryLower.includes('roti') || categoryLower.includes('naan')) return '🫓';
    if (categoryLower.includes('snack')) return '🍘';
    if (categoryLower.includes('papad') || categoryLower.includes('raita')) return '🥣';
    if (categoryLower.includes('carte')) return '🍽️';
    if (categoryLower.includes('thali')) return '🥘';
    if (categoryLower.includes('tandoor')) return '🔥';
    if (categoryLower.includes('chandni')) return '🌙';
    if (categoryLower.includes('beverage') || categoryLower.includes('drink')) return '🥤';
    if (categoryLower.includes('hot') || categoryLower.includes('cold')) return '☕';
    return '🍽️';
  };

  // Group menu items by category
  const groupMenuByCategory = () => {
    const grouped = {};
    menu.forEach(item => {
      const category = item.category || 'Other Items';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(item);
    });
    return grouped;
  };

  const menuByCategory = groupMenuByCategory();
  const categories = Object.keys(menuByCategory);

  return (
    <div style={styles.container}>
      {/* Floating Animation Overlay */}
      <div style={styles.floatBackground}>
        {[...Array(20)].map((_, i) => (
          <div key={i} style={styles.floatItem}></div>
        ))}
      </div>
      
      {/* Animated Background Elements */}
      <div style={styles.bgElements}>
        <div style={styles.bgCircle1}></div>
        <div style={styles.bgCircle2}></div>
      </div>

      {/* Success Confirmation */}
      {orderPlaced && (
        <div style={styles.successOverlay}>
          <div style={styles.successCard}>
            <div style={styles.successIcon}>✨</div>
            <div style={styles.successCheck}>✓</div>
            <h3 style={styles.successTitle}>ORDER CONFIRMED! 🎉</h3>
            <p style={styles.successText}>
              Your order has been sent to the kitchen!<br />
              Table #{tableNumber} • ₹{total}
            </p>
            <div style={styles.successDetails}>
              <span style={styles.successDetail}>🪑 Table #{tableNumber}</span>
              <span style={styles.successDetail}>⏱️ 15-20 mins</span>
              <span style={styles.successDetail}>💰 ₹{total}</span>
            </div>
            <div style={styles.crazyText}>🎊</div>
          </div>
        </div>
      )}

      {/* Active Item Animation */}
      {activeItem && (
        <div style={styles.itemAnimation}>
          <span style={styles.animationText}>
            {activeItem.action === 'add' ? 'Added' : 'Removed'} {activeItem.name}
          </span>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div style={styles.errorBanner}>
          <span style={styles.errorIcon}>⚠️</span>
          <span style={styles.errorText}>{errorMessage}</span>
        </div>
      )}

      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.headerGlow}></div>
        
        <div style={styles.brandSection}>
          <h1 style={styles.brandTitle}>
            <span style={styles.brandName}>TAPADDA</span>
            <span style={styles.brandSub}> AGARTALA</span>
          </h1>
          <div style={styles.locationBadge}>
            <span style={styles.locationIcon}>📍 AGARTALA, TRIPURA</span>
            <span style={styles.locationText}>Royal Rajasthani Dining Experience</span>
          </div>
        </div>
        
        <div style={styles.restaurantInfo}>
          <h2 style={styles.restaurantTitle}>
            <span style={styles.restaurantMain}>BIKANER VEG</span>
            <span style={styles.restaurantSub}>Authentic Rajasthani Cuisine</span>
          </h2>
          
          {tableNumber && (
            <div style={styles.tableBadge}>
              <div style={styles.tableIcon}>🪑</div>
              <div style={styles.tableDetails}>
                <div style={styles.tableLabel}>You're at Table</div>
                <div style={styles.tableNumber}>#{tableNumber}</div>
              </div>
              <div style={styles.tablePulse}></div>
            </div>
          )}
        </div>
      </header>

      {/* 🛒 FLOATING CART */}
      <div style={styles.cartContainer}>
        <div 
          style={{
            ...styles.cartMain,
            transform: cartCount > 0 ? 'translateY(0)' : 'translateY(-20px)',
            opacity: cartCount > 0 ? 1 : 0.8,
          }}
        >
          <div style={styles.cartIconWrapper}>
            <div style={styles.cartIcon}>🛒</div>
            {cartCount > 0 && (
              <div style={styles.cartCountBadge}>
                <span style={styles.cartCountNumber}>{cartCount}</span>
              </div>
            )}
          </div>
          
          <div style={styles.cartInfo}>
            <div style={styles.cartSummary}>
              <div style={styles.cartLabel}>Your Order</div>
              <div style={styles.cartTotal}>₹{total}</div>
              {cartCount > 0 && (
                <div style={styles.orderButtonContainer}>
                  <button
                    onClick={placeOrder}
                    disabled={isPlacingOrder}
                    style={{
                      ...styles.orderButton,
                      opacity: isPlacingOrder ? 0.7 : 1,
                      cursor: isPlacingOrder ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <span style={styles.orderIcon}>📤</span>
                    <span style={styles.orderText}>
                      {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                    </span>
                  </button>
                </div>
              )}
            </div>
            
            {cartCount === 0 && (
              <div style={styles.emptyCart}>
                <span style={styles.emptyIcon}>🛒</span>
                <span style={styles.emptyText}>Add items to order</span>
              </div>
            )}
          </div>
          
          <div style={styles.cartPulse}></div>
        </div>
      </div>

      {/* 🍽️ MENU SECTION WITH CATEGORIES */}
      <main style={styles.menuSection}>
        <div style={styles.menuHeader}>
          <h2 style={styles.menuTitle}>
            <span style={styles.menuIcon}>👑</span>
            Royal Rajasthani Menu
            <span style={styles.menuIcon}>🔥</span>
          </h2>
          <p style={styles.menuSubtitle}>Authentic flavors from the land of kings</p>
        </div>

        {/* Category Navigation */}
        <div style={styles.categoryNav}>
          {categories.map(category => (
            <a 
              key={category} 
              href={`#${category.replace(/\s+/g, '-')}`}
              style={styles.categoryNavItem}
            >
              <span style={styles.categoryNavEmoji}>{getCategoryEmoji(category)}</span>
              <span style={styles.categoryNavText}>{category}</span>
            </a>
          ))}
        </div>

        {/* Menu by Categories */}
        {categories.map(category => {
          const categoryItems = menuByCategory[category];
          const categoryEmoji = getCategoryEmoji(category);
          
          return (
            <div key={category} id={category.replace(/\s+/g, '-')} style={styles.categorySection}>
              <div style={styles.categoryHeader}>
                <div style={styles.categoryIcon}>{categoryEmoji}</div>
                <div>
                  <h3 style={styles.categoryTitle}>{category}</h3>
                  <p style={styles.categorySubtitle}>
                    {categoryItems.length} delicious items • {categoryEmoji} Handcrafted with love
                  </p>
                </div>
              </div>
              
              <div style={styles.menuGrid}>
                {categoryItems.map((item) => {
                  const quantity = cart[item.id] || 0;
                  const isAvailable = item.available !== false;
                  const emoji = getCategoryEmoji(item.category);
                  const isActive = activeItem?.id === item.id && activeItem?.action === 'add';

                  return (
                    <div
                      key={item.id}
                      style={{
                        ...styles.menuCard,
                        transform: quantity > 0 ? 'translateY(-5px)' : 'none',
                        boxShadow: quantity > 0 
                          ? '0 15px 30px rgba(255, 107, 53, 0.3), 0 0 0 2px #FF6B35'
                          : '0 10px 25px rgba(0,0,0,0.1)',
                        animation: isActive ? 'pulseAdd 0.5s ease' : 'none',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = quantity > 0 ? 'translateY(-5px)' : 'translateY(-2px)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = quantity > 0 ? 'translateY(-5px)' : 'none'}
                    >
                      <div style={styles.cardGlow}></div>
                      
                      <div style={styles.emojiContainer}>
                        <span style={styles.emoji}>{emoji}</span>
                      </div>
                      
                      <div style={styles.cardContent}>
                        <div style={styles.itemHeader}>
                          <h3 style={styles.itemName}>{item.name}</h3>
                          {!isAvailable && (
                            <span style={styles.soldOutBadge}>SOLD OUT</span>
                          )}
                        </div>
                        
                        {item.description && (
                          <p style={styles.itemDescription}>{item.description}</p>
                        )}
                        
                        <div style={styles.priceDisplay}>
                          <span style={styles.priceCurrency}>₹</span>
                          <span style={styles.priceValue}>{item.price}</span>
                          <span style={styles.priceUnit}>/-</span>
                        </div>
                        
                        {isAvailable ? (
                          <div style={styles.availableStatus}>
                            <div style={styles.availableDot}></div>
                            <span style={styles.availableText}>Available Now</span>
                          </div>
                        ) : (
                          <div style={styles.unavailableStatus}>
                            <span style={styles.unavailableText}>⏳ Coming Soon</span>
                          </div>
                        )}
                        
                        <div style={styles.controlsWrapper}>
                          <button
                            onClick={() => decrease(item.id, item.name)}
                            disabled={!quantity}
                            style={{
                              ...styles.controlBtn,
                              ...styles.minusBtn,
                              opacity: quantity ? 1 : 0.3,
                            }}
                          >
                            <span style={styles.controlIcon}>−</span>
                          </button>
                          
                          <div style={styles.quantityDisplay}>
                            <div style={styles.quantityNumber}>{quantity}</div>
                            <div style={styles.quantityLabel}>
                              {quantity === 1 ? 'item' : 'items'}
                            </div>
                          </div>
                          
                          <button
                            onClick={() => increase(item.id, item.name)}
                            disabled={!isAvailable}
                            style={{
                              ...styles.controlBtn,
                              ...styles.plusBtn,
                              opacity: isAvailable ? 1 : 0.3,
                              cursor: isAvailable ? 'pointer' : 'not-allowed',
                            }}
                          >
                            <span style={styles.controlIcon}>+</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </main>

      {/* Back to Top Button */}
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={styles.backToTop}
      >
        🔝 Back to Top
      </button>
    </div>
  );
}

/* 🎨 STYLES */
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FFFBEF 0%, #FFF5E6 50%, #FFEED6 100%)',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    position: 'relative',
    overflowX: 'hidden',
    width: '100%',
    maxWidth: '100%',
  },

  floatBackground: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 1,
  },

  floatItem: {
    position: 'absolute',
    width: '100px',
    height: '100px',
    background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
    borderRadius: '50%',
    animation: 'float 20s infinite linear',
    opacity: 0.3,
    pointerEvents: 'none',
  },

  bgElements: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 1,
  },

  bgCircle1: {
    position: 'absolute',
    top: '10%',
    left: '5%',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(255, 214, 0, 0.1) 0%, transparent 70%)',
    borderRadius: '50%',
    filter: 'blur(40px)',
    animation: 'pulse 8s infinite',
    pointerEvents: 'none',
  },

  bgCircle2: {
    position: 'absolute',
    bottom: '20%',
    right: '10%',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
    borderRadius: '50%',
    filter: 'blur(50px)',
    animation: 'pulse 12s infinite reverse',
    pointerEvents: 'none',
  },

  errorBanner: {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#FF4444',
    color: 'white',
    padding: '12px 24px',
    borderRadius: '12px',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    boxShadow: '0 4px 20px rgba(255, 68, 68, 0.3)',
    maxWidth: '90%',
    width: 'auto',
    animation: 'slideDown 0.3s ease',
  },

  errorIcon: {
    fontSize: '20px',
  },

  errorText: {
    fontSize: '14px',
    fontWeight: '600',
  },

  successOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: '20px',
    animation: 'fadeIn 0.3s ease',
  },
  
  successCard: {
    backgroundColor: 'white',
    borderRadius: '30px',
    padding: '40px 30px',
    textAlign: 'center',
    maxWidth: '500px',
    width: '100%',
    boxShadow: '0 40px 80px rgba(255, 107, 53, 0.3)',
    animation: 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    position: 'relative',
    overflow: 'hidden',
    margin: '0 20px',
  },
  
  successIcon: {
    fontSize: '80px',
    position: 'absolute',
    top: '20px',
    right: '20px',
    opacity: 0.1,
    animation: 'rotate 20s linear infinite',
    pointerEvents: 'none',
  },
  
  successCheck: {
    fontSize: '60px',
    color: '#4CAF50',
    marginBottom: '15px',
    animation: 'checkmark 0.5s ease',
  },
  
  successTitle: {
    fontSize: 'clamp(24px, 5vw, 36px)',
    fontWeight: '800',
    color: '#FF6B35',
    marginBottom: '15px',
    background: 'linear-gradient(45deg, #FF6B35, #FF8E53)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  
  successText: {
    fontSize: 'clamp(14px, 3vw, 18px)',
    color: '#666',
    marginBottom: '25px',
    lineHeight: 1.6,
  },
  
  successDetails: {
    display: 'flex',
    justifyContent: 'center',
    gap: '15px',
    flexWrap: 'wrap',
  },
  
  successDetail: {
    backgroundColor: '#FFF5F0',
    color: '#FF6B35',
    padding: '10px 20px',
    borderRadius: '50px',
    fontWeight: '600',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },

  crazyText: {
    fontSize: 'clamp(30px, 6vw, 40px)',
    fontWeight: '900',
    color: '#FF6B35',
    marginTop: '20px',
    animation: 'crazyText 1s infinite',
  },

  itemAnimation: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: 'rgba(255, 107, 53, 0.9)',
    color: 'white',
    padding: '12px 24px',
    borderRadius: '50px',
    fontWeight: '700',
    fontSize: '16px',
    zIndex: 1500,
    animation: 'slideUp 0.5s ease',
    pointerEvents: 'none',
    maxWidth: '90%',
    textAlign: 'center',
  },
  
  animationText: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },

  header: {
    position: 'relative',
    padding: '20px 15px',
    background: 'linear-gradient(135deg, #FF6B35 0%, #FF8E53 100%)',
    borderBottomLeftRadius: '25px',
    borderBottomRightRadius: '25px',
    overflow: 'hidden',
    marginBottom: '20px',
    zIndex: 2,
    width: '100%',
  },
  
  headerGlow: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, transparent 70%)',
    filter: 'blur(60px)',
    pointerEvents: 'none',
  },
  
  brandSection: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  
  brandTitle: {
    marginBottom: '10px',
  },
  
  brandName: {
    fontSize: 'clamp(2rem, 7vw, 3.5rem)',
    fontWeight: '900',
    color: 'white',
    letterSpacing: '-1px',
    textShadow: '0 5px 20px rgba(0, 0, 0, 0.2)',
    display: 'block',
  },
  
  brandSub: {
    fontSize: 'clamp(1rem, 3vw, 1.5rem)',
    fontWeight: '300',
    color: '#FFE082',
    display: 'block',
    marginTop: '5px',
  },
  
  locationBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(10px)',
    padding: '8px 16px',
    borderRadius: '50px',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    flexDirection: 'column',
    maxWidth: '90%',
    margin: '0 auto',
  },
  
  locationIcon: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#FFE082',
    textAlign: 'center',
  },
  
  locationText: {
    fontSize: '12px',
    fontWeight: '600',
    color: 'white',
    letterSpacing: '0.5px',
    textAlign: 'center',
  },
  
  restaurantInfo: {
    textAlign: 'center',
  },
  
  restaurantTitle: {
    marginBottom: '15px',
  },
  
  restaurantMain: {
    fontSize: 'clamp(1.5rem, 5vw, 2.2rem)',
    fontWeight: '800',
    color: 'white',
    display: 'block',
    textShadow: '0 3px 15px rgba(0, 0, 0, 0.2)',
  },
  
  restaurantSub: {
    fontSize: 'clamp(0.8rem, 2.5vw, 1rem)',
    color: '#FFE082',
    fontWeight: '500',
    display: 'block',
    marginTop: '5px',
  },
  
  tableBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(15px)',
    padding: '12px 20px',
    borderRadius: '20px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    position: 'relative',
    overflow: 'hidden',
    maxWidth: '90%',
    margin: '0 auto',
  },
  
  tableIcon: {
    fontSize: '20px',
  },
  
  tableDetails: {
    textAlign: 'left',
  },
  
  tableLabel: {
    fontSize: '10px',
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
    letterSpacing: '0.5px',
  },
  
  tableNumber: {
    fontSize: '20px',
    fontWeight: '800',
    color: 'white',
    textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
  },
  
  tablePulse: {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    border: '2px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '20px',
    animation: 'pulseBorder 2s infinite',
    pointerEvents: 'none',
  },

  cartContainer: {
    position: 'sticky',
    top: '10px',
    width: 'calc(100% - 30px)',
    maxWidth: '600px',
    margin: '0 auto 20px',
    padding: '0 15px',
    zIndex: 100,
  },
  
  cartMain: {
    backgroundColor: 'white',
    borderRadius: '18px',
    padding: '15px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    border: '2px solid #FFE082',
    transition: 'all 0.3s ease',
    animation: 'slideDown 0.5s ease',
    width: '100%',
    boxSizing: 'border-box',
    position: 'relative',
  },
  
  cartIconWrapper: {
    position: 'relative',
    flexShrink: 0,
  },
  
  cartIcon: {
    fontSize: '24px',
  },
  
  cartCountBadge: {
    position: 'absolute',
    top: '-6px',
    right: '-6px',
    backgroundColor: '#FF6B35',
    color: 'white',
    fontSize: '11px',
    fontWeight: '800',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(255, 107, 53, 0.4)',
    animation: 'bounce 2s infinite',
  },
  
  cartCountNumber: {
    fontSize: '12px',
  },
  
  cartInfo: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    minWidth: 0,
  },
  
  cartSummary: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
    minWidth: 0,
  },
  
  cartLabel: {
    fontSize: '12px',
    color: '#666',
    fontWeight: '600',
  },
  
  cartTotal: {
    fontSize: 'clamp(22px, 5vw, 28px)',
    fontWeight: '800',
    color: '#FF6B35',
  },
  
  orderButtonContainer: {
    marginTop: '5px',
  },
  
  orderButton: {
    backgroundColor: '#FF6B35',
    background: 'linear-gradient(45deg, #FF6B35, #FF8E53)',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(255, 107, 53, 0.3)',
    letterSpacing: '0.5px',
    width: '100%',
    position: 'relative',
    zIndex: 10,
  },
  
  orderIcon: {
    fontSize: '16px',
  },
  
  orderText: {
    fontSize: '13px',
    fontWeight: '600',
  },
  
  emptyCart: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#999',
    fontSize: '12px',
    flexShrink: 0,
  },
  
  emptyIcon: {
    fontSize: '16px',
  },
  
  cartPulse: {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    borderRadius: '18px',
    border: '2px solid rgba(255, 107, 53, 0.2)',
    animation: 'pulse 2s infinite',
    pointerEvents: 'none',
  },

  menuSection: {
    padding: '0 15px 80px',
    maxWidth: '1200px',
    margin: '0 auto',
    position: 'relative',
    zIndex: 2,
    width: '100%',
    boxSizing: 'border-box',
  },
  
  menuHeader: {
    textAlign: 'center',
    marginBottom: '30px',
    padding: '0 10px',
  },
  
  menuTitle: {
    fontSize: 'clamp(1.5rem, 5vw, 2.5rem)',
    fontWeight: '800',
    color: '#333',
    marginBottom: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },
  
  menuIcon: {
    fontSize: 'clamp(1.5rem, 4vw, 2rem)',
    animation: 'spin 4s linear infinite',
  },
  
  menuSubtitle: {
    fontSize: 'clamp(0.9rem, 2.5vw, 1.1rem)',
    color: '#666',
    maxWidth: '500px',
    margin: '0 auto',
    lineHeight: 1.5,
  },

  // Category Navigation
  categoryNav: {
    display: 'flex',
    overflowX: 'auto',
    gap: '10px',
    padding: '15px 0',
    marginBottom: '30px',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  },
  
  categoryNavItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '10px 15px',
    backgroundColor: 'white',
    borderRadius: '12px',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    minWidth: '80px',
    transition: 'all 0.3s ease',
  },
  
  categoryNavEmoji: {
    fontSize: '24px',
    marginBottom: '5px',
  },
  
  categoryNavText: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },

  // Category Sections
  categorySection: {
    marginBottom: '40px',
    scrollMarginTop: '100px',
  },
  
  categoryHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '25px',
    padding: '15px',
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    borderRadius: '15px',
    borderLeft: '4px solid #FF6B35',
  },
  
  categoryIcon: {
    fontSize: '40px',
    backgroundColor: 'white',
    width: '70px',
    height: '70px',
    borderRadius: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
  },
  
  categoryTitle: {
    fontSize: 'clamp(1.3rem, 4vw, 1.8rem)',
    fontWeight: '800',
    color: '#333',
    margin: '0 0 5px 0',
  },
  
  categorySubtitle: {
    fontSize: '13px',
    color: '#666',
    margin: 0,
  },
  
  menuGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
    gap: '20px',
    width: '100%',
  },

  menuCard: {
    position: 'relative',
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '20px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
    border: '2px solid #e0e0e0',
    transition: 'all 0.3s ease',
    overflow: 'hidden',
    width: '100%',
    maxWidth: '380px',
    boxSizing: 'border-box',
  },
  
  cardGlow: {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    background: 'radial-gradient(circle at center, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
    opacity: 0,
    transition: 'opacity 0.3s ease',
    pointerEvents: 'none',
  },
  
  emojiContainer: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    backgroundColor: '#FFF5F0',
    width: '50px',
    height: '50px',
    borderRadius: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #FFE082',
  },
  
  emoji: {
    fontSize: '24px',
  },
  
  cardContent: {
    position: 'relative',
    zIndex: 2,
  },
  
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '10px',
    gap: '10px',
  },
  
  itemName: {
    fontSize: 'clamp(16px, 3vw, 18px)',
    fontWeight: '700',
    color: '#333',
    margin: 0,
    lineHeight: 1.3,
    flex: 1,
  },
  
  itemDescription: {
    fontSize: '13px',
    color: '#666',
    margin: '0 0 15px 0',
    lineHeight: 1.4,
  },
  
  soldOutBadge: {
    backgroundColor: '#FFEBEE',
    color: '#FF4444',
    fontSize: '10px',
    fontWeight: '800',
    padding: '5px 10px',
    borderRadius: '10px',
    letterSpacing: '0.5px',
    flexShrink: 0,
  },
  
  priceDisplay: {
    display: 'inline-flex',
    alignItems: 'baseline',
    backgroundColor: '#FFF5F0',
    padding: '10px 20px',
    borderRadius: '15px',
    marginBottom: '15px',
    border: '2px solid #FFE082',
  },
  
  priceCurrency: {
    fontSize: '16px',
    color: '#FF6B35',
    fontWeight: '600',
  },
  
  priceValue: {
    fontSize: 'clamp(22px, 4vw, 26px)',
    fontWeight: '800',
    color: '#FF6B35',
    margin: '0 4px',
  },
  
  priceUnit: {
    fontSize: '14px',
    color: '#999',
  },
  
  availableStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '20px',
  },
  
  availableDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#4CAF50',
    borderRadius: '50%',
    boxShadow: '0 0 10px #4CAF50',
    animation: 'pulse 2s infinite',
  },
  
  availableText: {
    fontSize: '12px',
    color: '#4CAF50',
    fontWeight: '600',
  },
  
  unavailableStatus: {
    marginBottom: '20px',
  },
  
  unavailableText: {
    fontSize: '12px',
    color: '#FF4444',
    fontWeight: '600',
    backgroundColor: '#FFEBEE',
    padding: '6px 12px',
    borderRadius: '10px',
    display: 'inline-block',
  },
  
  controlsWrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    borderRadius: '15px',
    padding: '10px',
  },
  
  controlBtn: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: 'none',
    fontSize: '18px',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
    position: 'relative',
    overflow: 'hidden',
  },
  
  minusBtn: {
    backgroundColor: '#FFEBEE',
    color: '#FF4444',
    boxShadow: '0 4px 10px rgba(255, 68, 68, 0.2)',
  },
  
  plusBtn: {
    backgroundColor: '#E8F5E9',
    color: '#2E7D32',
    boxShadow: '0 4px 10px rgba(46, 125, 50, 0.2)',
  },
  
  controlIcon: {
    fontSize: '20px',
  },
  
  quantityDisplay: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  
  quantityNumber: {
    fontSize: 'clamp(24px, 4vw, 28px)',
    fontWeight: '800',
    color: '#333',
    lineHeight: 1,
  },
  
  quantityLabel: {
    fontSize: '10px',
    color: '#666',
    fontWeight: '500',
  },

  // Back to Top Button
  backToTop: {
    position: 'fixed',
    bottom: '30px',
    right: '20px',
    backgroundColor: '#FF6B35',
    color: 'white',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '25px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 5px 20px rgba(255, 107, 53, 0.4)',
    zIndex: 100,
    transition: 'all 0.3s ease',
  },
};

// Add animations
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes float {
      0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(-100px) rotate(360deg); opacity: 0; }
    }
    
    @keyframes pulse {
      0%, 100% { opacity: 0.5; }
      50% { opacity: 1; }
    }
    
    @keyframes pulseBorder {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.05); opacity: 0.7; }
    }
    
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }
    
    @keyframes slideDown {
      0% { transform: translateY(-100px); opacity: 0; }
      100% { transform: translateY(0); opacity: 1; }
    }
    
    @keyframes slideUp {
      0% { transform: translate(-50%, -30px); opacity: 0; }
      100% { transform: translate(-50%, -50px); opacity: 1; }
    }
    
    @keyframes popIn {
      0% { transform: scale(0.8); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }
    
    @keyframes fadeIn {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }
    
    @keyframes rotate {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    @keyframes checkmark {
      0% { transform: scale(0); }
      70% { transform: scale(1.2); }
      100% { transform: scale(1); }
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    @keyframes pulseAdd {
      0% { box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1); }
      50% { box-shadow: 0 15px 30px rgba(255, 107, 53, 0.4), 0 0 0 3px #FF6B35; }
      100% { box-shadow: 0 15px 30px rgba(255, 107, 53, 0.3), 0 0 0 2px #FF6B35; }
    }
    
    @keyframes crazyText {
      0% { transform: scale(1) rotate(0deg); }
      25% { transform: scale(1.1) rotate(3deg); }
      50% { transform: scale(1) rotate(0deg); }
      75% { transform: scale(1.1) rotate(-3deg); }
      100% { transform: scale(1) rotate(0deg); }
    }
    
    /* Hide scrollbar for category nav */
    .category-nav::-webkit-scrollbar {
      display: none;
    }
    
    /* Hover effects */
    .category-nav-item:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 20px rgba(255, 107, 53, 0.2);
      background: linear-gradient(45deg, #FFF5F0, white);
    }
    
    .menu-card:hover .card-glow {
      opacity: 1;
    }
    
    .back-to-top:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(255, 107, 53, 0.5);
    }
  `;
  document.head.appendChild(style);
}