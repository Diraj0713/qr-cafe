import Customer from "./Customer";
import Manager from "./Manager";
import ManagerLogin from "./ManagerLogin";

export default function App() {
  const path = window.location.pathname;

  // 🔐 Manager Login Page
  if (path === "/login") {
    return <ManagerLogin />;
  }

  // 🧑‍💼 Manager Dashboard (protected later)
  if (path.startsWith("/manager")) {
    return <Manager />;
  }

  // 🍽️ Customer Page (default)
  return <Customer />;
}
