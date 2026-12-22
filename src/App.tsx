import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Outlet, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import "./App.css";
import { Footer } from "./components/ulb/Footer";
import { Nav } from "./components/ulb/Nav";
import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { Work } from "./pages/Work";

const Admin = lazy(() => import("./pages/Admin"));

function ScrollManager() {
  const { hash, key, state } = useLocation();
  const navigation = useNavigationType();
  const keepScroll = navigation === "POP" || Boolean((state as { keepScroll?: boolean } | null)?.keepScroll);
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth" });
    // Sections above fill in once their content loads and push the target down:
    // stay on it until the layout settles or the visitor takes over.
    let first = true;
    const observer = new ResizeObserver(() => {
      if (!first) target.scrollIntoView();
      first = false;
    });
    observer.observe(document.body);
    const stop = () => observer.disconnect();
    const timer = setTimeout(stop, 8000);
    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => {
      stop();
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [hash, key]);
  useEffect(() => {
    if (!hash && !keepScroll) window.scrollTo(0, 0);
  }, [hash, key, keepScroll]);
  return null;
}

function Site() {
  return (
    <main className="dark min-h-screen bg-background text-foreground antialiased overflow-x-hidden">
      <Nav />
      <Outlet />
      <Footer />
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route element={<Site />}>
          <Route path="/work" element={<Work />} />
          <Route path="/products" element={<Products />} />
          <Route path="*" element={<Home />} />
        </Route>
        <Route
          path="/admin"
          element={
            <Suspense fallback={null}>
              <Admin />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
