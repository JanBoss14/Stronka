import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Me } from "@/lib/types";

export function useMe() {
  const { isSignedIn } = useAuth();
  const q = useQuery({ queryKey: ["me"], queryFn: () => apiGet<Me>("/me"), enabled: !!isSignedIn, retry: 1 });
  return { ...q, isSignedIn: !!isSignedIn, isAdmin: q.data?.role === "admin" };
}
