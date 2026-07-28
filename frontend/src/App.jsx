import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";

export default function App() {
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col font-body">
      <Navbar darkMode={darkMode} onToggleDarkMode={() => setDarkMode((d) => !d)} />
      <Home />
      <Footer />
    </div>
  );
}
