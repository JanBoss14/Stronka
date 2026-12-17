import { Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import Home from "@/pages/Home";
import Checkout from "@/pages/Checkout";
import MyOrders from "@/pages/MyOrders";
import Admin from "@/pages/Admin";
import AuthPage from "@/pages/AuthPage";

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <ClerkAuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/zamow/:packageId" element={<Checkout />} />
        <Route path="/moje-zamowienia" element={<MyOrders />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/sign-in/*" element={<AuthPage mode="sign-in" />} />
        <Route path="/sign-up/*" element={<AuthPage mode="sign-up" />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Toaster richColors />
    </ClerkAuthProvider>
  );
}
