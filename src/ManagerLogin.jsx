import { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "./firebase/firebase";

export default function ManagerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hoverEffect, setHoverEffect] = useState({ x: 0, y: 0 });
  const [particles, setParticles] = useState([]);

  // Check if user is already logged in
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setIsLoggedIn(!!user);
    });
    return () => unsubscribe();
  }, []);

  // Create floating particles
  useEffect(() => {
    const particlesArray = [];
    for (let i = 0; i < 50; i++) {
      particlesArray.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 1,
        speed: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        delay: Math.random() * 2,
      });
    }
    setParticles(particlesArray);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Login successful, user will be redirected via auth state change
    } catch  {
      setError("⚠️ Access Denied: Invalid credentials");
      // Create shake effect
      document.querySelector('[style*="card"]').style.animation = "shake 0.5s";
      setTimeout(() => {
        document.querySelector('[style*="card"]').style.animation = "";
      }, 500);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverEffect({ x, y });
  };

  const handleMouseLeave = () => {
    setHoverEffect({ x: 50, y: 50 });
  };

  if (isLoggedIn) {
    return (
      <div style={styles.page}>
        {/* Animated Background */}
        <div style={styles.background}>
          {particles.map((particle, i) => (
            <div
              key={i}
              style={{
                ...styles.particle,
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: particle.size,
                height: particle.size,
                opacity: particle.opacity,
                animationDelay: `${particle.delay}s`,
              }}
            />
          ))}
        </div>

        <div style={styles.welcomeCard}>
          <div style={styles.glowEffect}></div>
          
          <div style={styles.welcomeHeader}>
            <div style={styles.logo}>TAPADDA</div>
            <div style={styles.badge}>PROTECTED ACCESS</div>
          </div>

          <div style={styles.welcomeContent}>
            <div style={styles.successIcon}>
              <div style={styles.successCircle}></div>
              <div style={styles.successCheck}>✓</div>
            </div>
            
            <h1 style={styles.welcomeTitle}>
              <span style={styles.gradientText}>ACCESS GRANTED</span>
            </h1>
            
            <p style={styles.welcomeText}>
              Welcome back, Manager. Dashboard is now accessible.
            </p>
            
            <div style={styles.stats}>
              <div style={styles.statItem}>
                <div style={styles.statIcon}>🔐</div>
                <div style={styles.statValue}>Secure Session</div>
              </div>
              <div style={styles.statItem}>
                <div style={styles.statIcon}>🚀</div>
                <div style={styles.statValue}>Ready</div>
              </div>
            </div>
            
            <div style={styles.actionButtons}>
              <a 
                href="/manager" 
                style={styles.dashboardButton}
                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
              >
                <span style={styles.buttonText}>ENTER DASHBOARD</span>
                <span style={styles.buttonArrow}>→</span>
              </a>
              
              <button 
                onClick={handleLogout}
                style={styles.logoutButton}
                onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
              >
                <span style={styles.buttonText}>TERMINATE SESSION</span>
                <span style={styles.buttonIcon}>⏻</span>
              </button>
            </div>
            
            <div style={styles.securityNote}>
              <span style={styles.lockIcon}>🔒</span>
              Session secured with end-to-end encryption
            </div>
          </div>
          
          <div style={styles.footer}>
            <div style={styles.sessionTimer}>
              <div style={styles.timerBar}>
                <div style={styles.timerFill}></div>
              </div>
              <span>Active Session</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Animated Background */}
      <div style={styles.background}>
        {particles.map((particle, i) => (
          <div
            key={i}
            style={{
              ...styles.particle,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
              animationDelay: `${particle.delay}s`,
            }}
          />
        ))}
        
        {/* Animated Grid */}
        <div style={styles.gridOverlay}></div>
        
        {/* Floating Shapes */}
        <div style={styles.floatingShape1}></div>
        <div style={styles.floatingShape2}></div>
        <div style={styles.floatingShape3}></div>
      </div>

      {/* Main Login Card */}
      <div 
        style={styles.card}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Glow Effect */}
        <div 
          style={{
            ...styles.cardGlow,
            background: `radial-gradient(circle at ${hoverEffect.x}% ${hoverEffect.y}%, rgba(255, 65, 108, 0.3), transparent 50%)`,
          }}
        />
        
        {/* Card Border Animation */}
        <div style={styles.cardBorder}>
          <div style={styles.borderAnimation}></div>
        </div>

        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}>TAPADDA</div>
          <div style={styles.badge}>MANAGER PORTAL</div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={styles.errorContainer}>
            <div style={styles.errorIcon}>⚠️</div>
            <div style={styles.errorMessage}>{error}</div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin}>
          <div style={styles.inputGroup}>
            <div style={styles.inputContainer}>
              <input
                type="email"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={styles.input}
                onFocus={(e) => e.target.parentElement.style.borderColor = "#ff416c"}
                onBlur={(e) => e.target.parentElement.style.borderColor = "#333"}
              />
              <label style={styles.inputLabel}>
                <span style={styles.labelIcon}>📧</span>
                MANAGER EMAIL
              </label>
              <div style={styles.inputUnderline}></div>
            </div>

            <div style={styles.inputContainer}>
              <input
                type="password"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={styles.input}
                onFocus={(e) => e.target.parentElement.style.borderColor = "#ff416c"}
                onBlur={(e) => e.target.parentElement.style.borderColor = "#333"}
              />
              <label style={styles.inputLabel}>
                <span style={styles.labelIcon}>🔒</span>
                ACCESS CODE
              </label>
              <div style={styles.inputUnderline}></div>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading}
            style={loading ? styles.buttonLoading : styles.button}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.transform = "translateY(-5px) scale(1.02)")}
            onMouseLeave={(e) => !loading && (e.currentTarget.style.transform = "translateY(0) scale(1)")}
          >
            <span style={styles.buttonContent}>
              {loading ? (
                <>
                  <span style={styles.spinner}></span>
                  <span style={styles.buttonText}>AUTHENTICATING...</span>
                </>
              ) : (
                <>
                  <span style={styles.buttonText}>REQUEST ACCESS</span>
                  <span style={styles.buttonArrow}>→</span>
                </>
              )}
            </span>
            <div style={styles.buttonGlow}></div>
          </button>
        </form>

        {/* Security Features */}
        <div style={styles.securityFeatures}>
          <div style={styles.securityItem}>
            <span style={styles.securityIcon}>🔐</span>
            <span>256-bit Encryption</span>
          </div>
          <div style={styles.securityItem}>
            <span style={styles.securityIcon}>🛡️</span>
            <span>Protected Access</span>
          </div>
          <div style={styles.securityItem}>
            <span style={styles.securityIcon}>📊</span>
            <span>Live Monitoring</span>
          </div>
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.accessLevel}>
            <div style={styles.levelIndicator}>
              <div style={styles.levelBar}>
                <div style={styles.levelFill}></div>
              </div>
              <span>Admin Access Required</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scan Line Effect */}
      <div style={styles.scanLine}></div>
    </div>
  );
}

/* ================= INSANE STYLES ================= */

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0a0a0f 0%, #151522 50%, #0a0a0f 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    overflow: "hidden",
    position: "relative",
  },
  
  // Animated Background
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    overflow: "hidden",
    zIndex: 0,
  },
  
  particle: {
    position: "absolute",
    background: "linear-gradient(45deg, #ff416c, #ff4b2b)",
    borderRadius: "50%",
    animation: "float 20s infinite ease-in-out",
  },
  
  gridOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundImage: `linear-gradient(rgba(255, 65, 108, 0.1) 1px, transparent 1px),
                     linear-gradient(90deg, rgba(255, 65, 108, 0.1) 1px, transparent 1px)`,
    backgroundSize: "50px 50px",
    animation: "gridMove 20s linear infinite",
  },
  
  floatingShape1: {
    position: "absolute",
    top: "20%",
    left: "10%",
    width: "200px",
    height: "200px",
    background: "radial-gradient(circle, rgba(255, 65, 108, 0.1) 0%, transparent 70%)",
    borderRadius: "50%",
    filter: "blur(40px)",
    animation: "pulse 8s ease-in-out infinite",
  },
  
  floatingShape2: {
    position: "absolute",
    bottom: "20%",
    right: "10%",
    width: "300px",
    height: "300px",
    background: "radial-gradient(circle, rgba(255, 75, 43, 0.1) 0%, transparent 70%)",
    borderRadius: "50%",
    filter: "blur(60px)",
    animation: "pulse 12s ease-in-out infinite reverse",
  },
  
  floatingShape3: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "500px",
    height: "500px",
    background: "radial-gradient(circle, rgba(106, 17, 203, 0.05) 0%, transparent 70%)",
    borderRadius: "50%",
    filter: "blur(80px)",
    animation: "pulse 20s ease-in-out infinite",
  },
  
  // Main Card
  card: {
    position: "relative",
    background: "rgba(20, 20, 30, 0.85)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 65, 108, 0.3)",
    borderRadius: "24px",
    padding: "40px",
    width: "100%",
    maxWidth: "480px",
    boxShadow: `
      0 20px 60px rgba(0, 0, 0, 0.8),
      0 0 0 1px rgba(255, 65, 108, 0.1),
      inset 0 0 0 1px rgba(255, 255, 255, 0.05)
    `,
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    zIndex: 10,
    overflow: "hidden",
  },
  
  cardGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: 1,
    transition: "background 0.3s ease",
  },
  
  cardBorder: {
    position: "absolute",
    top: "-2px",
    left: "-2px",
    right: "-2px",
    bottom: "-2px",
    background: "linear-gradient(45deg, #ff416c, #ff4b2b, #6a11cb, #2575fc)",
    borderRadius: "26px",
    zIndex: -1,
    padding: "2px",
    animation: "borderRotate 4s linear infinite",
  },
  
  borderAnimation: {
    width: "100%",
    height: "100%",
    background: "rgba(20, 20, 30, 0.95)",
    borderRadius: "24px",
  },
  
  // Header
  header: {
    textAlign: "center",
    marginBottom: "10px",
    zIndex: 2,
  },
  
  logo: {
    fontSize: "42px",
    fontWeight: "900",
    background: "linear-gradient(45deg, #ff416c, #ff4b2b)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "2px",
    textTransform: "uppercase",
    marginBottom: "8px",
  },
  
  badge: {
    fontSize: "12px",
    fontWeight: "600",
    background: "rgba(255, 65, 108, 0.2)",
    color: "#ff416c",
    padding: "6px 16px",
    borderRadius: "20px",
    display: "inline-block",
    letterSpacing: "1px",
    border: "1px solid rgba(255, 65, 108, 0.3)",
  },
  
  // Error Container
  errorContainer: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "rgba(255, 65, 108, 0.1)",
    border: "1px solid rgba(255, 65, 108, 0.3)",
    padding: "16px",
    borderRadius: "12px",
    animation: "pulse 2s infinite",
    zIndex: 2,
  },
  
  errorIcon: {
    fontSize: "20px",
  },
  
  errorMessage: {
    color: "#ff416c",
    fontWeight: "600",
    fontSize: "14px",
  },
  
  // Input Group
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    zIndex: 2,
  },
  
  inputContainer: {
    position: "relative",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "12px",
    border: "1px solid #333",
    transition: "all 0.3s ease",
  },
  
  input: {
    width: "100%",
    padding: "20px 20px 8px 20px",
    background: "transparent",
    border: "none",
    color: "#fff",
    fontSize: "16px",
    outline: "none",
    fontFamily: "'Inter', sans-serif",
  },
  
  inputLabel: {
    position: "absolute",
    top: "12px",
    left: "20px",
    color: "#888",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "1px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.3s ease",
    pointerEvents: "none",
  },
  
  labelIcon: {
    fontSize: "14px",
  },
  
  inputUnderline: {
    position: "absolute",
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "0%",
    height: "2px",
    background: "linear-gradient(90deg, #ff416c, #ff4b2b)",
    transition: "width 0.3s ease",
  },
  
  "inputContainer:focus-within inputUnderline": {
    width: "100%",
  },
  
  // Button
  button: {
    position: "relative",
    width: "100%",
    padding: "20px",
    background: "linear-gradient(45deg, #ff416c, #ff4b2b)",
    border: "none",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.3s ease",
    overflow: "hidden",
    zIndex: 2,
    marginTop: "10px",
  },
  
  buttonLoading: {
    position: "relative",
    width: "100%",
    padding: "20px",
    background: "rgba(255, 65, 108, 0.3)",
    border: "1px solid rgba(255, 65, 108, 0.5)",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "not-allowed",
    overflow: "hidden",
    zIndex: 2,
    marginTop: "10px",
  },
  
  buttonContent: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    position: "relative",
    zIndex: 3,
  },
  
  buttonText: {
    fontSize: "14px",
    fontWeight: "700",
    letterSpacing: "1px",
    textTransform: "uppercase",
  },
  
  buttonArrow: {
    fontSize: "20px",
    transition: "transform 0.3s ease",
  },
  
  buttonGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.2), transparent)",
    transform: "translateX(-100%)",
    transition: "transform 0.6s ease",
  },
  
  "button:hover buttonGlow": {
    transform: "translateX(100%)",
  },
  
  spinner: {
    width: "20px",
    height: "20px",
    border: "3px solid rgba(255, 255, 255, 0.3)",
    borderTop: "3px solid #fff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  
  // Security Features
  securityFeatures: {
    display: "flex",
    justifyContent: "space-between",
    padding: "20px",
    background: "rgba(0, 0, 0, 0.2)",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    zIndex: 2,
  },
  
  securityItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    color: "#888",
  },
  
  securityIcon: {
    fontSize: "20px",
  },
  
  // Footer
  footer: {
    zIndex: 2,
  },
  
  accessLevel: {
    textAlign: "center",
  },
  
  levelIndicator: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  
  levelBar: {
    width: "100%",
    height: "4px",
    background: "rgba(255, 255, 255, 0.1)",
    borderRadius: "2px",
    overflow: "hidden",
  },
  
  levelFill: {
    width: "60%",
    height: "100%",
    background: "linear-gradient(90deg, #ff416c, #ff4b2b)",
    borderRadius: "2px",
    animation: "pulseWidth 2s infinite",
  },
  
  // Scan Line
  scanLine: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "2px",
    background: "linear-gradient(90deg, transparent, #ff416c, transparent)",
    boxShadow: "0 0 20px #ff416c",
    animation: "scan 3s linear infinite",
    zIndex: 5,
  },
  
  // Welcome Screen Styles
  welcomeCard: {
    position: "relative",
    background: "rgba(20, 20, 30, 0.9)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(46, 204, 113, 0.3)",
    borderRadius: "24px",
    padding: "40px",
    width: "100%",
    maxWidth: "500px",
    boxShadow: `
      0 20px 60px rgba(0, 0, 0, 0.8),
      0 0 0 1px rgba(46, 204, 113, 0.1),
      0 0 50px rgba(46, 204, 113, 0.2),
      inset 0 0 0 1px rgba(255, 255, 255, 0.05)
    `,
    display: "flex",
    flexDirection: "column",
    gap: "30px",
    zIndex: 10,
    overflow: "hidden",
  },
  
  glowEffect: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "150%",
    height: "150%",
    background: "radial-gradient(circle, rgba(46, 204, 113, 0.1) 0%, transparent 70%)",
    filter: "blur(40px)",
    animation: "pulse 3s ease-in-out infinite",
  },
  
  welcomeHeader: {
    textAlign: "center",
    zIndex: 2,
  },
  
  welcomeContent: {
    textAlign: "center",
    zIndex: 2,
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  
  successIcon: {
    position: "relative",
    width: "80px",
    height: "80px",
    margin: "0 auto 20px",
  },
  
  successCircle: {
    width: "100%",
    height: "100%",
    background: "linear-gradient(45deg, rgba(46, 204, 113, 0.2), rgba(46, 204, 113, 0.1))",
    borderRadius: "50%",
    border: "2px solid rgba(46, 204, 113, 0.3)",
    animation: "pulse 2s infinite",
  },
  
  successCheck: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    fontSize: "40px",
    color: "#2ecc71",
    fontWeight: "bold",
  },
  
  welcomeTitle: {
    fontSize: "32px",
    fontWeight: "800",
    marginBottom: "10px",
  },
  
  gradientText: {
    background: "linear-gradient(45deg, #2ecc71, #27ae60)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  
  welcomeText: {
    color: "#aaa",
    fontSize: "16px",
    marginBottom: "20px",
  },
  
  stats: {
    display: "flex",
    justifyContent: "center",
    gap: "30px",
    margin: "20px 0",
  },
  
  statItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  
  statIcon: {
    fontSize: "24px",
  },
  
  statValue: {
    fontSize: "12px",
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  
  actionButtons: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    margin: "20px 0",
  },
  
  dashboardButton: {
    position: "relative",
    padding: "20px",
    background: "linear-gradient(45deg, #2ecc71, #27ae60)",
    border: "none",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "16px",
    fontWeight: "700",
    textDecoration: "none",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.3s ease",
    overflow: "hidden",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  
  logoutButton: {
    position: "relative",
    padding: "20px",
    background: "rgba(255, 65, 108, 0.1)",
    border: "1px solid rgba(255, 65, 108, 0.3)",
    borderRadius: "12px",
    color: "#ff416c",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.3s ease",
    overflow: "hidden",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  
  buttonIcon: {
    fontSize: "20px",
  },
  
  securityNote: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    fontSize: "12px",
    color: "#888",
    marginTop: "20px",
  },
  
  lockIcon: {
    fontSize: "14px",
  },
  
  sessionTimer: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    alignItems: "center",
  },
  
  timerBar: {
    width: "100%",
    height: "4px",
    background: "rgba(255, 255, 255, 0.1)",
    borderRadius: "2px",
    overflow: "hidden",
  },
  
  timerFill: {
    width: "100%",
    height: "100%",
    background: "linear-gradient(90deg, #2ecc71, #27ae60)",
    borderRadius: "2px",
    animation: "timerProgress 60s linear infinite",
  },
  
  // Animations
  "@keyframes float": {
    "0%, 100%": {
      transform: "translateY(0) rotate(0deg)",
    },
    "50%": {
      transform: "translateY(-20px) rotate(180deg)",
    },
  },
  
  "@keyframes gridMove": {
    "0%": {
      transform: "translate(0, 0)",
    },
    "100%": {
      transform: "translate(50px, 50px)",
    },
  },
  
  "@keyframes pulse": {
    "0%, 100%": {
      opacity: 0.5,
    },
    "50%": {
      opacity: 1,
    },
  },
  
  "@keyframes pulseWidth": {
    "0%, 100%": {
      width: "60%",
    },
    "50%": {
      width: "80%",
    },
  },
  
  "@keyframes borderRotate": {
    "0%": {
      transform: "rotate(0deg)",
    },
    "100%": {
      transform: "rotate(360deg)",
    },
  },
  
  "@keyframes scan": {
    "0%": {
      transform: "translateY(-100%)",
    },
    "100%": {
      transform: "translateY(100vh)",
    },
  },
  
  "@keyframes spin": {
    "0%": {
      transform: "rotate(0deg)",
    },
    "100%": {
      transform: "rotate(360deg)",
    },
  },
  
  "@keyframes shake": {
    "0%, 100%": {
      transform: "translateX(0)",
    },
    "10%, 30%, 50%, 70%, 90%": {
      transform: "translateX(-10px)",
    },
    "20%, 40%, 60%, 80%": {
      transform: "translateX(10px)",
    },
  },
  
  "@keyframes timerProgress": {
    "0%": {
      width: "100%",
    },
    "100%": {
      width: "0%",
    },
  },
};