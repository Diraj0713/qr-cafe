import { useEffect, useRef, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
  where,
  Timestamp,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase/firebase";

export default function Manager() {
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [activeTab, setActiveTab] = useState("orders");
  const [categories, setCategories] = useState([]);
  const prevOrderCount = useRef(0);

  const [newItem, setNewItem] = useState({
    name: "",
    price: "",
    category: "",
    subcategory: "",
    available: true,
  });

  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
  });

  const [newSubcategory, setNewSubcategory] = useState({
    name: "",
    categoryId: "",
  });

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  /* ================= 🔔 ORDER SOUND ================= */
  const playSound = () => {
    const audio = new Audio("/order.mp3");
    audio.play().catch(() => {});
  };

  /* ================= FETCH CATEGORIES ================= */
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "categories"), (snap) => {
      const categoriesData = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setCategories(categoriesData);
    });
    return () => unsub();
  }, []);

  /* ================= LIVE ORDERS (TODAY ONLY) ================= */
  

      /* ================= LIVE ORDERS (TODAY ONLY) ================= */
useEffect(() => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const q = query(
    collection(db, "orders"),
    where("timestamp", ">=", Timestamp.fromDate(today)),
    where("timestamp", "<", Timestamp.fromDate(tomorrow)),
    orderBy("timestamp", "desc")
  );

  const unsub = onSnapshot(q, (snap) => {
    const newOrders = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      // Map the fields to match your expected structure
      totalAmount: d.data().total || d.data().totalAmount || 0,
      createdAt: d.data().timestamp || d.data().createdAt,
      // Normalize status from "NEW" to "PENDING"
      status: d.data().status === "NEW" ? "PENDING" : d.data().status
    }));

    // 🔔 Play sound ONLY if new order arrives
    if (
      prevOrderCount.current > 0 &&
      newOrders.length > prevOrderCount.current
    ) {
      playSound();
    }

    prevOrderCount.current = newOrders.length;
    setOrders(newOrders);
  });

  return () => unsub();
}, []);

  /* ================= FETCH ORDERS BY DATE ================= */
const fetchOrdersByDate = async (dateString) => {
  const date = new Date(dateString);
  date.setHours(0, 0, 0, 0);
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);

  const q = query(
    collection(db, "orders"),
    where("timestamp", ">=", Timestamp.fromDate(date)),
    where("timestamp", "<", Timestamp.fromDate(nextDay)),
    orderBy("timestamp", "desc")
  );

  const snap = await getDocs(q);
  const ordersData = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    totalAmount: d.data().total || d.data().totalAmount || 0,
    createdAt: d.data().timestamp || d.data().createdAt,
    status: d.data().status === "NEW" ? "PENDING" : d.data().status
  }));
  setOrders(ordersData);
  setSelectedDate(dateString);
};

  /* ================= CLEAR OLD ORDERS ================= */
  const clearOldOrders = async () => {
    const ok = confirm("⚠️ This will delete ALL orders from previous days. This action cannot be undone!");
    if (!ok) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, "orders"),
      where("timestamp", "<", Timestamp.fromDate(today))
    );

    const snap = await getDocs(q);
    const batch = writeBatch(db);

    snap.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });

    await batch.commit();
    alert(`✅ Deleted ${snap.docs.length} old orders`);
  };

  /* ================= MENU ITEMS ================= */
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "menu"), (snap) => {
      setMenu(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  /* ================= ADD CATEGORY ================= */
  const addCategory = async () => {
    if (!newCategory.name.trim()) {
      alert("Please enter category name");
      return;
    }

    await addDoc(collection(db, "categories"), {
      name: newCategory.name,
      description: newCategory.description || "",
      createdAt: new Date(),
    });

    setNewCategory({ name: "", description: "" });
  };

  /* ================= DELETE CATEGORY ================= */
  const deleteCategory = async (id) => {
    // Check if any menu items use this category
    const menuItemsInCategory = menu.filter(item => item.category === id);
    if (menuItemsInCategory.length > 0) {
      alert(`Cannot delete category. ${menuItemsInCategory.length} menu items are using it.`);
      return;
    }

    const ok = confirm("Delete this category?");
    if (!ok) return;

    await deleteDoc(doc(db, "categories", id));
  };

  /* ================= ADD SUBCATEGORY ================= */
  /* ================= ADD SUBCATEGORY ================= */
const addSubcategory = async () => {
  if (!newSubcategory.name.trim() || !newSubcategory.categoryId) {
    alert("Please enter subcategory name and select category");
    return;
  }

  const categoryRef = doc(db, "categories", newSubcategory.categoryId);
  
  // Get the current category to check existing subcategories
  const category = categories.find(c => c.id === newSubcategory.categoryId);
  const existingSubcategories = category?.subcategories || [];
  
  // Check if subcategory already exists
  if (existingSubcategories.some(sub => sub.name === newSubcategory.name)) {
    alert("Subcategory with this name already exists!");
    return;
  }

  // Create new subcategory
  const newSubcategoryData = {
    id: Date.now().toString(),
    name: newSubcategory.name,
    createdAt: new Date(),
  };

  // Update with all subcategories including new one
  await updateDoc(categoryRef, {
    subcategories: [...existingSubcategories, newSubcategoryData]
  });

  setNewSubcategory({ name: "", categoryId: "" });
  alert("Subcategory added successfully!");
};
  /* ================= ADD ITEM ================= */
  const addMenuItem = async () => {
    if (!newItem.name || !newItem.price || !newItem.category) {
      alert("Please fill all required fields");
      return;
    }

    await addDoc(collection(db, "menu"), {
      name: newItem.name,
      price: Number(newItem.price),
      category: newItem.category,
      subcategory: newItem.subcategory || "",
      available: true,
      createdAt: new Date(),
    });

    setNewItem({ 
      name: "", 
      price: "", 
      category: "", 
      subcategory: "", 
      available: true 
    });
  };

  /* ================= UPDATE ITEM ================= */
  const updateItem = async (id, data) => {
    await updateDoc(doc(db, "menu", id), data);
  };

  /* ================= DELETE ITEM ================= */
  const deleteItem = async (id) => {
    const ok = confirm("⚠️ Delete this item permanently?");
    if (!ok) return;

    await deleteDoc(doc(db, "menu", id));
  };

  /* ================= ORDER STATUS ================= */
  const updateOrderStatus = async (id, status) => {
    await updateDoc(doc(db, "orders", id), { status });
  };

  /* ================= FORMAT DATE/TIME ================= */
  const formatDateTime = (timestamp) => {
    if (!timestamp) return "N/A";
    const date = timestamp.toDate();
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Calculate stats
 const pendingOrders = orders.filter(o => o.status === "PENDING" || o.status === "NEW").length;
  const preparingOrders = orders.filter(o => o.status === "PREPARING").length;
  const servedOrders = orders.filter(o => o.status === "SERVED").length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  // Group menu items by category
  const menuByCategory = menu.reduce((acc, item) => {
    const category = item.category || "Uncategorized";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {});

  // Get subcategories for a category
  const getSubcategoriesForCategory = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.subcategories || [];
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logoContainer}>
            <div style={styles.logo}>TAPADDA</div>
            <div style={styles.badge}>MANAGER PORTAL</div>
          </div>
          <div style={styles.stats}>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{orders.length}</div>
              <div style={styles.statLabel}>Today's Orders</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>₹{totalRevenue}</div>
              <div style={styles.statLabel}>Revenue</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{menu.length}</div>
              <div style={styles.statLabel}>Menu Items</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{categories.length}</div>
              <div style={styles.statLabel}>Categories</div>
            </div>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div style={styles.tabContainer}>
          <button 
            style={activeTab === "orders" ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab("orders")}
          >
            📦 Live Orders ({orders.length})
          </button>
          <button 
            style={activeTab === "menu" ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab("menu")}
          >
            🍽️ Menu Control ({menu.length})
          </button>
          <button 
            style={activeTab === "categories" ? styles.activeTab : styles.tab}
            onClick={() => setActiveTab("categories")}
          >
            📂 Categories ({categories.length})
          </button>
        </div>
      </header>

      <main style={styles.main}>
        {/* ============ LIVE ORDERS SECTION ============ */}
        {activeTab === "orders" && (
          <section style={styles.section}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>
                  <span style={styles.icon}>📦</span> Live Orders
                  {pendingOrders > 0 && (
                    <span style={styles.badgePending}>{pendingOrders} Pending</span>
                  )}
                </h2>
                <div style={styles.dateSelector}>
                  <label style={styles.dateLabel}>Select Date: </label>
                  <input
                    type="date"
                    style={styles.dateInput}
                    value={selectedDate}
                    onChange={(e) => fetchOrdersByDate(e.target.value)}
                  />
                  <button
                    style={styles.clearOrdersBtn}
                    onClick={clearOldOrders}
                  >
                    🗑️ Clear Old Orders
                  </button>
                  <button
                    style={styles.todayBtn}
                    onClick={() => fetchOrdersByDate(new Date().toISOString().split('T')[0])}
                  >
                    📅 Today
                  </button>
                </div>
              </div>
              <div style={styles.statusFilters}>
                <span style={styles.statusFilter}>
                  <span style={styles.statusDotPending}></span> Pending ({pendingOrders})
                </span>
                <span style={styles.statusFilter}>
                  <span style={styles.statusDotPreparing}></span> Preparing ({preparingOrders})
                </span>
                <span style={styles.statusFilter}>
                  <span style={styles.statusDotServed}></span> Served ({servedOrders})
                </span>
              </div>
            </div>

            {orders.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>📭</div>
                <p style={styles.emptyText}>No orders for selected date</p>
                <p style={styles.emptySubtext}>Orders will appear here when placed</p>
              </div>
            ) : (
            <div style={styles.ordersGrid}>
  {orders.map((order) => {
    const displayStatus = order.status === "NEW" ? "PENDING" : order.status;
    return (
    <div key={order.id} style={styles.orderCard}>
      <div style={styles.orderHeader}>
        <div style={styles.orderInfo}>
          <div style={styles.orderTable}>
            <span style={styles.tableIcon}>🪑</span>
            Table #{order.table || order.tableNumber}
          </div>
          <div style={styles.orderTime}>
            <span style={styles.timeIcon}>🕒</span>
            {formatDateTime(order.createdAt)}
          </div>
          {order.orderNumber && (
            <div style={styles.orderNumber}>
              <span style={styles.orderNumberIcon}>#</span>
              Order #{order.orderNumber}
            </div>
          )}
        </div>
        <div style={{
          ...styles.orderStatus,
          background: displayStatus === "PENDING" ? "#ff475733" : 
                     displayStatus === "PREPARING" ? "#3498db33" : 
                     "#2ecc7133",
          color: displayStatus === "PENDING" ? "#ff4757" : 
                 displayStatus === "PREPARING" ? "#3498db" : 
                 "#2ecc71",
        }}>
          {displayStatus}
        </div>
      </div>

      <div style={styles.orderItems}>
        <h4 style={styles.orderItemsTitle}>Items:</h4>
        <ul style={styles.orderItemsList}>
          {order.items && order.items.map((i, idx) => (
            <li key={idx} style={styles.orderItem}>
              <span style={styles.orderItemName}>{i.name}</span>
              <span style={styles.orderItemQty}>× {i.qty}</span>
            </li>
          ))}
        </ul>
      </div>

      <div style={styles.orderFooter}>
        <div style={styles.orderTotal}>
          <span style={styles.totalLabel}>Total:</span>
          <span style={styles.totalAmount}>₹{order.totalAmount || order.total || 0}</span>
        </div>
        
        <div style={styles.orderActions}>
          {(displayStatus === "PENDING" || order.status === "NEW") && (
            <button
              style={styles.actionBtnPreparing}
              onClick={() => updateOrderStatus(order.id, "PREPARING")}
            >
              Start Preparing
            </button>
          )}
          {displayStatus === "PREPARING" && (
            <button
              style={styles.actionBtnServed}
              onClick={() => updateOrderStatus(order.id, "SERVED")}
            >
              Mark as Served
            </button>
          )}
          {displayStatus === "SERVED" && (
            <span style={styles.servedBadge}>✅ Served</span>
          )}
        </div>
      </div>
    </div>
    );
  })}
</div>
            )}
          </section>
        )}

        {/* ============ CATEGORIES MANAGEMENT ============ */}
        {activeTab === "categories" && (
          <section style={styles.section}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>
                <span style={styles.icon}>📂</span> Categories Management
              </h2>
            </div>

            {/* Add New Category */}
            <div style={styles.addItemCard}>
              <h3 style={styles.addItemTitle}>
                <span style={styles.icon}>➕</span> Add New Category
              </h3>
              <div style={styles.addItemForm}>
                <div style={styles.formRow}>
                  <input
                    style={styles.input}
                    placeholder="Category name (e.g., North Indian)"
                    value={newCategory.name}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, name: e.target.value })
                    }
                  />
                  <input
                    style={styles.input}
                    placeholder="Description (optional)"
                    value={newCategory.description}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, description: e.target.value })
                    }
                  />
                  <button style={styles.addBtn} onClick={addCategory}>
                    Add Category
                  </button>
                </div>
              </div>
            </div>

            {/* Add Subcategory */}
            <div style={styles.addItemCard}>
              <h3 style={styles.addItemTitle}>
                <span style={styles.icon}>➕</span> Add Subcategory
              </h3>
              <div style={styles.addItemForm}>
                <div style={styles.formRow}>
                  <select
                    style={styles.select}
                    value={newSubcategory.categoryId}
                    onChange={(e) =>
                      setNewSubcategory({ ...newSubcategory, categoryId: e.target.value })
                    }
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <input
                    style={styles.input}
                    placeholder="Subcategory name (e.g., Paneer Dishes)"
                    value={newSubcategory.name}
                    onChange={(e) =>
                      setNewSubcategory({ ...newSubcategory, name: e.target.value })
                    }
                  />
                  <button style={styles.addBtn} onClick={addSubcategory}>
                    Add Subcategory
                  </button>
                </div>
              </div>
            </div>

            {/* Categories List */}
            <div style={styles.categoriesGrid}>
              {categories.map((category) => (
                <div key={category.id} style={styles.categoryCard}>
                  <div style={styles.categoryCardHeader}>
                    <h3 style={styles.categoryCardTitle}>{category.name}</h3>
                    <button
                      style={styles.deleteCategoryBtn}
                      onClick={() => deleteCategory(category.id)}
                    >
                      🗑️
                    </button>
                  </div>
                  {category.description && (
                    <p style={styles.categoryDescription}>{category.description}</p>
                  )}
                  <div style={styles.subcategoriesList}>
                    {getSubcategoriesForCategory(category.id).map((sub, idx) => (
                      <span key={idx} style={styles.subcategoryTag}>
                        {sub.name}
                      </span>
                    ))}
                  </div>
                  <div style={styles.categoryStats}>
                    <span style={styles.categoryStat}>
                      Items: {menu.filter(item => item.category === category.id).length}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ============ MENU CONTROL SECTION ============ */}
        {activeTab === "menu" && (
          <section style={styles.section}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>
                <span style={styles.icon}>🍽️</span> Menu Control
              </h2>
              <div style={styles.menuStats}>
                <span>Total Categories: {categories.length}</span>
                <span>Active Items: {menu.filter(m => m.available).length}</span>
                <span>Disabled: {menu.filter(m => !m.available).length}</span>
              </div>
            </div>

            {/* Add New Item Form */}
            <div style={styles.addItemCard}>
              <h3 style={styles.addItemTitle}>
                <span style={styles.icon}>➕</span> Add New Item
              </h3>
              <div style={styles.addItemForm}>
                <div style={styles.formRow}>
                  <input
                    style={styles.input}
                    placeholder="Item name (e.g., Dal Makhani)"
                    value={newItem.name}
                    onChange={(e) =>
                      setNewItem({ ...newItem, name: e.target.value })
                    }
                  />
                  <div style={styles.priceInputContainer}>
                    <span style={styles.currencySymbol}>₹</span>
                    <input
                      style={styles.priceInput}
                      type="number"
                      placeholder="Price"
                      value={newItem.price}
                      onChange={(e) =>
                        setNewItem({ ...newItem, price: e.target.value })
                      }
                    />
                  </div>
                </div>
                
                <div style={styles.formRow}>
                  <select
                    style={styles.select}
                    value={newItem.category}
                    onChange={(e) => {
                      setNewItem({ 
                        ...newItem, 
                        category: e.target.value,
                        subcategory: "" 
                      });
                    }}
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  
                  {newItem.category && getSubcategoriesForCategory(newItem.category).length > 0 && (
                    <select
                      style={styles.select}
                      value={newItem.subcategory}
                      onChange={(e) =>
                        setNewItem({ ...newItem, subcategory: e.target.value })
                      }
                    >
                      <option value="">Select Subcategory (Optional)</option>
                      {getSubcategoriesForCategory(newItem.category).map((sub, idx) => (
                        <option key={idx} value={sub.name}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  )}
                  
                  <button style={styles.addBtn} onClick={addMenuItem}>
                    Add to Menu
                  </button>
                </div>
              </div>
            </div>

            {/* Menu Items by Category */}
            {categories.map((category) => {
              const categoryItems = menuByCategory[category.id] || [];
              if (categoryItems.length === 0) return null;

              return (
                <div key={category.id} style={styles.categorySection}>
                  <div style={styles.categoryHeader}>
                    <h3 style={styles.categoryTitle}>
                      <span style={styles.categoryIcon}>📋</span>
                      {category.name}
                      <span style={styles.categoryBadge}>
                        {categoryItems.length} items
                      </span>
                    </h3>
                    <div style={styles.categoryStats}>
                      <span style={styles.categoryStat}>
                        Active: {categoryItems.filter(i => i.available).length}
                      </span>
                      <span style={styles.categoryStat}>
                        Subcategories: {new Set(categoryItems.map(i => i.subcategory).filter(Boolean)).size}
                      </span>
                    </div>
                  </div>

                  {/* Group by subcategory if exists */}
                  {(() => {
                    const groupedBySubcategory = categoryItems.reduce((acc, item) => {
                      const subcat = item.subcategory || "General";
                      if (!acc[subcat]) acc[subcat] = [];
                      acc[subcat].push(item);
                      return acc;
                    }, {});

                    return Object.entries(groupedBySubcategory).map(([subcatName, subcatItems]) => (
                      <div key={subcatName} style={styles.subcategorySection}>
                        {subcatName !== "General" && (
                          <h4 style={styles.subcategoryTitle}>
                            <span style={styles.subcategoryIcon}>•</span>
                            {subcatName}
                          </h4>
                        )}
                        <div style={styles.menuItemsGrid}>
                          {subcatItems.map((item) => (
                            <div key={item.id} style={styles.menuItemCard}>
                              <div style={styles.menuItemHeader}>
                                <div>
                                  <h4 style={styles.menuItemName}>{item.name}</h4>
                                  {item.subcategory && (
                                    <span style={styles.subcategoryTag}>
                                      {item.subcategory}
                                    </span>
                                  )}
                                </div>
                                <div style={item.available ? styles.statusAvailable : styles.statusDisabled}>
                                  {item.available ? "🟢 Available" : "🔴 Disabled"}
                                </div>
                              </div>
                              
                              <div style={styles.menuItemPriceSection}>
                                <label style={styles.priceLabel}>Price:</label>
                                <div style={styles.priceInputWrapper}>
                                  <span style={styles.currencySymbol}>₹</span>
                                  <input
                                    style={styles.menuPriceInput}
                                    type="number"
                                    value={item.price}
                                    onChange={(e) =>
                                      updateItem(item.id, { price: Number(e.target.value) })
                                    }
                                  />
                                </div>
                              </div>
                              
                              <div style={styles.menuItemActions}>
                                <button
                                  style={item.available ? styles.disableBtn : styles.enableBtn}
                                  onClick={() =>
                                    updateItem(item.id, { available: !item.available })
                                  }
                                >
                                  {item.available ? "Disable Item" : "Enable Item"}
                                </button>
                                
                                <button
                                  style={styles.deleteBtn}
                                  onClick={() => deleteItem(item.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              );
            })}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            🔔 Sound notifications are {orders.length > 0 ? "active" : "ready"}
          </p>
          <p style={styles.footerSubtext}>
            Tapadda Manager Portal • {new Date().toLocaleDateString()}
          </p>
        </div>
      </footer>
    </div>
  );
}

/* ================= MODERN STYLES ================= */

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)",
    color: "#fff",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  
  // Header
  header: {
    background: "rgba(255, 255, 255, 0.03)",
    backdropFilter: "blur(10px)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "0 24px",
  },
  
  headerContent: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 0",
    maxWidth: "1400px",
    margin: "0 auto",
  },
  
  logoContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  
  logo: {
    fontSize: "32px",
    fontWeight: "800",
    background: "linear-gradient(90deg, #6C63FF, #FF6B9D)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "-0.5px",
  },
  
  badge: {
    fontSize: "12px",
    fontWeight: "600",
    background: "rgba(108, 99, 255, 0.2)",
    color: "#6C63FF",
    padding: "4px 10px",
    borderRadius: "20px",
    display: "inline-block",
    letterSpacing: "0.5px",
  },
  
  stats: {
    display: "flex",
    gap: "15px",
  },
  
  statCard: {
    background: "rgba(255, 255, 255, 0.05)",
    padding: "12px 16px",
    borderRadius: "12px",
    textAlign: "center",
    minWidth: "90px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    transition: "transform 0.2s ease",
    cursor: "default",
  },
  
  statCardHover: {
    transform: "translateY(-2px)",
  },
  
  statValue: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "4px",
    background: "linear-gradient(90deg, #6C63FF, #FF6B9D)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  
  statLabel: {
    fontSize: "11px",
    color: "#aaa",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  
  // Tabs
  tabContainer: {
    display: "flex",
    gap: "8px",
    maxWidth: "1400px",
    margin: "0 auto",
    paddingBottom: "8px",
  },
  
  tab: {
    background: "transparent",
    border: "none",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#aaa",
    cursor: "pointer",
    borderRadius: "10px 10px 0 0",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  
  activeTab: {
    background: "rgba(108, 99, 255, 0.15)",
    border: "none",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#6C63FF",
    cursor: "pointer",
    borderRadius: "10px 10px 0 0",
    borderBottom: "2px solid #6C63FF",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  
  // Main Content
  main: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "30px 24px",
  },
  
  // Section Styles
  section: {
    animation: "fadeIn 0.3s ease",
  },
  
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "30px",
    flexWrap: "wrap",
    gap: "16px",
  },
  
  sectionTitle: {
    fontSize: "28px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "10px",
  },
  
  icon: {
    fontSize: "24px",
  },
  
  badgePending: {
    background: "#ff475733",
    color: "#ff4757",
    fontSize: "14px",
    fontWeight: "600",
    padding: "6px 12px",
    borderRadius: "20px",
    marginLeft: "12px",
  },
  
  dateSelector: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  
  dateLabel: {
    fontSize: "14px",
    color: "#aaa",
  },
  
  dateInput: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    padding: "8px 12px",
    color: "white",
    fontSize: "14px",
    outline: "none",
  },
  
  clearOrdersBtn: {
    background: "rgba(255, 71, 87, 0.15)",
    color: "#ff4757",
    border: "1px solid rgba(255, 71, 87, 0.3)",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s ease",
  },
  
  todayBtn: {
    background: "rgba(108, 99, 255, 0.15)",
    color: "#6C63FF",
    border: "1px solid rgba(108, 99, 255, 0.3)",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s ease",
  },
  
  // Status Filters
  statusFilters: {
    display: "flex",
    gap: "20px",
    background: "rgba(255, 255, 255, 0.03)",
    padding: "10px 20px",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  
  statusFilter: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    color: "#aaa",
  },
  
  statusDotPending: {
    width: "10px",
    height: "10px",
    background: "#ff4757",
    borderRadius: "50%",
    display: "inline-block",
  },
  
  statusDotPreparing: {
    width: "10px",
    height: "10px",
    background: "#3498db",
    borderRadius: "50%",
    display: "inline-block",
  },
  
  statusDotServed: {
    width: "10px",
    height: "10px",
    background: "#2ecc71",
    borderRadius: "50%",
    display: "inline-block",
  },
  
  // Menu Stats
  menuStats: {
    display: "flex",
    gap: "20px",
    fontSize: "14px",
    color: "#aaa",
    background: "rgba(255, 255, 255, 0.03)",
    padding: "10px 20px",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  
  // Add Item Card
  addItemCard: {
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "40px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  
  addItemTitle: {
    fontSize: "20px",
    fontWeight: "600",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  
  addItemForm: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  
  formRow: {
    display: "flex",
    gap: "16px",
    alignItems: "flex-end",
    flexWrap: "wrap",
  },
  
  input: {
    flex: "2",
    minWidth: "250px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "14px 16px",
    color: "white",
    fontSize: "15px",
    outline: "none",
    transition: "all 0.2s ease",
  },
  
  priceInputContainer: {
    position: "relative",
    minWidth: "150px",
    flex: "1",
  },
  
  currencySymbol: {
    position: "absolute",
    left: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#aaa",
    fontSize: "16px",
  },
  
  priceInput: {
    width: "100%",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "14px 16px 14px 36px",
    color: "white",
    fontSize: "15px",
    outline: "none",
  },
  
  select: {
    flex: "1",
    minWidth: "200px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "14px 16px",
    color: "white",
    fontSize: "15px",
    outline: "none",
    cursor: "pointer",
  },
  
  addBtn: {
    background: "linear-gradient(90deg, #6C63FF, #FF6B9D)",
    color: "white",
    border: "none",
    padding: "14px 24px",
    borderRadius: "10px",
    fontWeight: "600",
    fontSize: "15px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    whiteSpace: "nowrap",
  },
  
  // Categories Grid
  categoriesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "20px",
  },
  
  categoryCard: {
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "12px",
    padding: "20px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  
  categoryCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  
  categoryCardTitle: {
    fontSize: "18px",
    fontWeight: "600",
  },
  
  deleteCategoryBtn: {
    background: "rgba(255, 71, 87, 0.1)",
    color: "#ff4757",
    border: "1px solid rgba(255, 71, 87, 0.2)",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
  },
  
  categoryDescription: {
    fontSize: "14px",
    color: "#aaa",
    marginBottom: "15px",
  },
  
  subcategoriesList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "15px",
  },
  
  subcategoryTag: {
    fontSize: "12px",
    background: "rgba(108, 99, 255, 0.1)",
    color: "#6C63FF",
    padding: "4px 10px",
    borderRadius: "12px",
  },
  
  categoryStats: {
    fontSize: "13px",
    color: "#888",
  },
  
  categoryStat: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    marginRight: "15px",
  },
  
  // Category Sections
  categorySection: {
    marginBottom: "40px",
    background: "rgba(255, 255, 255, 0.02)",
    borderRadius: "16px",
    padding: "20px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  },
  
  categoryHeader: {
    marginBottom: "20px",
    paddingBottom: "15px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
  },
  
  categoryTitle: {
    fontSize: "22px",
    fontWeight: "700",
    marginBottom: "10px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "#ddd",
  },
  
  categoryIcon: {
    fontSize: "20px",
    color: "#6C63FF",
  },
  
  categoryBadge: {
    background: "rgba(108, 99, 255, 0.2)",
    color: "#6C63FF",
    fontSize: "12px",
    fontWeight: "600",
    padding: "4px 12px",
    borderRadius: "20px",
    marginLeft: "12px",
  },
  
  // Subcategory Sections
  subcategorySection: {
    marginBottom: "30px",
  },
  
  subcategoryTitle: {
    fontSize: "18px",
    fontWeight: "600",
    marginBottom: "15px",
    color: "#aaa",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  
  subcategoryIcon: {
    color: "#FF6B9D",
  },
  
  // Menu Items Grid
  menuItemsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "15px",
  },
  
  menuItemCard: {
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "12px",
    padding: "18px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    transition: "all 0.3s ease",
  },
  
  menuItemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "15px",
  },
  
  menuItemName: {
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "5px",
  },
  
  statusAvailable: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#2ecc71",
    background: "rgba(46, 204, 113, 0.15)",
    padding: "5px 10px",
    borderRadius: "20px",
    whiteSpace: "nowrap",
  },
  
  statusDisabled: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#ff4757",
    background: "rgba(255, 71, 87, 0.15)",
    padding: "5px 10px",
    borderRadius: "20px",
    whiteSpace: "nowrap",
  },
  
  menuItemPriceSection: {
    marginBottom: "15px",
  },
  
  priceLabel: {
    fontSize: "13px",
    color: "#aaa",
    marginBottom: "6px",
    display: "block",
    fontWeight: "500",
  },
  
  priceInputWrapper: {
    position: "relative",
  },
  
  menuPriceInput: {
    width: "100%",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    padding: "10px 14px 10px 32px",
    color: "white",
    fontSize: "15px",
    fontWeight: "600",
    outline: "none",
  },
  
  menuItemActions: {
    display: "flex",
    gap: "10px",
  },
  
  disableBtn: {
    flex: "1",
    background: "rgba(255, 71, 87, 0.15)",
    color: "#ff4757",
    border: "1px solid rgba(255, 71, 87, 0.3)",
    padding: "8px 12px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  
  enableBtn: {
    flex: "1",
    background: "rgba(46, 204, 113, 0.15)",
    color: "#2ecc71",
    border: "1px solid rgba(46, 204, 113, 0.3)",
    padding: "8px 12px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  
  deleteBtn: {
    flex: "1",
    background: "rgba(255, 71, 87, 0.1)",
    color: "#ff4757",
    border: "1px solid rgba(255, 71, 87, 0.2)",
    padding: "8px 12px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  
  // Empty State
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    background: "rgba(255, 255, 255, 0.02)",
    borderRadius: "16px",
    border: "1px dashed rgba(255, 255, 255, 0.1)",
  },
  
  emptyIcon: {
    fontSize: "60px",
    marginBottom: "20px",
    opacity: "0.5",
  },
  
  emptyText: {
    fontSize: "20px",
    fontWeight: "600",
    marginBottom: "8px",
    color: "#ddd",
  },
  
  emptySubtext: {
    fontSize: "14px",
    color: "#888",
    maxWidth: "300px",
    margin: "0 auto",
  },
  
  // Orders Grid
  ordersGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
    gap: "20px",
  },
  
  orderCard: {
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "16px",
    padding: "20px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    transition: "all 0.3s ease",
    animation: "slideUp 0.4s ease",
  },
  orderNumber: {
  fontSize: "12px",
  color: "#6C63FF",
  marginTop: "5px",
  display: "flex",
  alignItems: "center",
  gap: "4px",
},

orderNumberIcon: {
  fontSize: "10px",
  fontWeight: "bold",
},
  
  orderHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
  },
  
  orderInfo: {
    flex: 1,
  },
  
  orderTable: {
    fontSize: "18px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "5px",
  },
  
  tableIcon: {
    fontSize: "16px",
  },
  
  orderTime: {
    fontSize: "13px",
    color: "#aaa",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  
  timeIcon: {
    fontSize: "12px",
  },
  
  orderStatus: {
    fontSize: "12px",
    fontWeight: "600",
    padding: "6px 12px",
    borderRadius: "20px",
    letterSpacing: "0.5px",
    whiteSpace: "nowrap",
  },
  
  orderItems: {
    marginBottom: "20px",
  },
  
  orderItemsTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#aaa",
    marginBottom: "10px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  
  orderItemsList: {
    listStyle: "none",
    padding: "0",
    margin: "0",
  },
  
  orderItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  },
  
  orderItemName: {
    fontSize: "15px",
  },
  
  orderItemQty: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#6C63FF",
  },
  
  orderFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  
  orderTotal: {
    display: "flex",
    flexDirection: "column",
  },
  
  totalLabel: {
    fontSize: "12px",
    color: "#aaa",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  
  totalAmount: {
    fontSize: "24px",
    fontWeight: "700",
    background: "linear-gradient(90deg, #6C63FF, #FF6B9D)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  
  orderActions: {
    display: "flex",
    gap: "10px",
  },
  
  actionBtnPreparing: {
    background: "linear-gradient(90deg, #3498db, #2980b9)",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "13px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  
  actionBtnServed: {
    background: "linear-gradient(90deg, #2ecc71, #27ae60)",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "13px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  
  servedBadge: {
    background: "rgba(46, 204, 113, 0.15)",
    color: "#2ecc71",
    padding: "10px 16px",
    borderRadius: "8px",
    fontWeight: "600",
    fontSize: "13px",
  },
  
  // Footer
  footer: {
    marginTop: "40px",
    padding: "20px 24px",
    borderTop: "1px solid rgba(255, 255, 255, 0.1)",
    background: "rgba(255, 255, 255, 0.02)",
  },
  
  footerContent: {
    maxWidth: "1400px",
    margin: "0 auto",
    textAlign: "center",
  },
  
  footerText: {
    fontSize: "14px",
    color: "#aaa",
    marginBottom: "4px",
  },
  
  footerSubtext: {
    fontSize: "12px",
    color: "#666",
  },
  
  // Animations
  "@keyframes fadeIn": {
    from: {
      opacity: 0,
      transform: "translateY(10px)",
    },
    to: {
      opacity: 1,
      transform: "translateY(0)",
    },
  },
  
  "@keyframes slideUp": {
    from: {
      opacity: 0,
      transform: "translateY(20px)",
    },
    to: {
      opacity: 1,
      transform: "translateY(0)",
    },
  },
};