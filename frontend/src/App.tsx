import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { Toaster } from "@/components/ui/sonner";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import Home from "@/pages/Home";

// Everything but the landing page is split out of the main bundle (admin + recharts alone
// were most of the former 1.2 MB chunk).
const Checkout = lazy(() => import("@/pages/Checkout"));
const MyOrders = lazy(() => import("@/pages/MyOrders"));
const Admin = lazy(() => import("@/pages/Admin"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const LegalPage = lazy(() => import("@/pages/LegalPage"));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ClerkAuthProvider>
        <ScrollToTop />
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/zamow/:packageId" element={<Checkout />} />
            <Route path="/moje-zamowienia" element={<MyOrders />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/sign-in/*" element={<AuthPage mode="sign-in" />} />
            <Route path="/sign-up/*" element={<AuthPage mode="sign-up" />} />
            <Route path="/regulamin" element={<LegalPage doc="regulamin" />} />
            <Route path="/polityka-prywatnosci" element={<LegalPage doc="polityka-prywatnosci" />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
        <Toaster richColors />
      </ClerkAuthProvider>
    </MotionConfig>
  );
}
