import { Navigate } from "react-router-dom";
import { Show } from "@clerk/react";
import { BarChart3, Inbox, Layers, ShoppingBag, Users } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMe } from "@/hooks/useMe";
import StatsTab from "@/components/admin/StatsTab";
import OrdersTab from "@/components/admin/OrdersTab";
import InquiriesTab from "@/components/admin/InquiriesTab";
import PackagesTab from "@/components/admin/PackagesTab";
import UsersTab from "@/components/admin/UsersTab";

const TABS = [
  { id: "stats", label: "Statystyki", icon: BarChart3, el: <StatsTab /> },
  { id: "orders", label: "Zamówienia", icon: ShoppingBag, el: <OrdersTab /> },
  { id: "inquiries", label: "Zapytania", icon: Inbox, el: <InquiriesTab /> },
  { id: "packages", label: "Pakiety", icon: Layers, el: <PackagesTab /> },
  { id: "users", label: "Użytkownicy", icon: Users, el: <UsersTab /> },
];

function AdminContent() {
  const { data, isLoading, isAdmin } = useMe();
  if (isLoading) return <div className="h-64 animate-pulse rounded-xl bg-card" />;
  if (!data || !isAdmin)
    return (
      <div className="rounded-xl border border-slate-800 bg-card p-8" data-testid="admin-forbidden">
        <p className="text-lg">Brak dostępu. Ten panel jest dostępny tylko dla administratorów.</p>
      </div>
    );
  return (
    <Tabs defaultValue="stats" className="gap-6">
      <TabsList className="h-auto flex-wrap" data-testid="admin-tabs">
        {TABS.map((t) => (
          <TabsTrigger key={t.id} value={t.id} data-testid={`admin-tab-${t.id}`} className="gap-2 px-3 py-1.5">
            <t.icon className="size-4" /> {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map((t) => (
        <TabsContent key={t.id} value={t.id}>{t.el}</TabsContent>
      ))}
    </Tabs>
  );
}

export default function Admin() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-sky-400">Command center</p>
        <h1 className="mb-8 mt-2 text-4xl font-bold">Panel admina</h1>
        <Show when="signed-in"><AdminContent /></Show>
        <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
      </div>
    </div>
  );
}
