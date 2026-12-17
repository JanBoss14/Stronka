import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClerkProvider, useAuth } from "@clerk/react";
import { dark } from "@clerk/ui/themes";
import { beginSession, configureAuthSession } from "@/lib/session";

const appearance = {
  theme: dark,
  captcha: { theme: "dark" as const },
  variables: {
    colorPrimary: "#2563EB",
    colorPrimaryForeground: "#FFFFFF",
    colorBackground: "#0F172A",
    colorForeground: "#F8FAFC",
    colorInput: "#131C31",
    colorInputForeground: "#F8FAFC",
    fontFamily: "'Plus Jakarta Sans Variable', sans-serif",
    borderRadius: "0.5rem",
  },
};

interface ClerkConfig {
  enabled: boolean;
  publishable_key: string;
  proxy_url: string;
}

// Build-time key skips the /api/clerk/config round trip entirely.
const ENV_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;
const ENV_PROXY = import.meta.env.VITE_CLERK_PROXY_URL as string | undefined;

// Registers the token getter and wipes cached account data when the session changes.
// It no longer gates rendering: public pages show immediately, and Clerk-dependent UI
// (<Show>, <UserButton>, signed-in queries) appears once Clerk has loaded. Parent layout
// effects run before children's passive effects, so the token getter is in place before
// any signed-in query fires.
function AuthBridge({ children }: { children: React.ReactNode }) {
  const { isLoaded, sessionId, getToken, signOut } = useAuth();
  const lastSession = useRef<typeof sessionId>(undefined);
  useLayoutEffect(() => {
    configureAuthSession({ getToken, signOut: (redirectUrl) => signOut({ redirectUrl }) });
  }, [getToken, signOut]);
  useLayoutEffect(() => {
    if (!isLoaded) return;
    if (lastSession.current !== undefined && lastSession.current !== sessionId) beginSession();
    lastSession.current = sessionId;
  }, [isLoaded, sessionId]);
  return <>{children}</>;
}

export default function ClerkAuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [config, setConfig] = useState<ClerkConfig | null>(
    ENV_KEY ? { enabled: true, publishable_key: ENV_KEY, proxy_url: ENV_PROXY ?? "" } : null,
  );
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (config) return;
    let cancelled = false;
    const load = async (attempt = 0) => {
      try {
        const cfg = (await (await fetch(`/api/clerk/config`)).json()) as ClerkConfig;
        if (cfg.enabled) {
          if (!cancelled) setConfig(cfg);
          return;
        }
      } catch {
        /* retry */
      }
      if (cancelled) return;
      if (attempt >= 20) return setUnavailable(true);
      setTimeout(() => load(attempt + 1), 1500);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [config]);

  if (unavailable)
    return <p style={{ padding: 24 }}>Serwis jest chwilowo niedostępny. Odśwież stronę, aby spróbować ponownie.</p>;
  if (!config) return null;
  return (
    <ClerkProvider
      publishableKey={config.publishable_key}
      proxyUrl={config.proxy_url || undefined}
      appearance={appearance}
      routerPush={(to: string) => navigate(to)}
      routerReplace={(to: string) => navigate(to, { replace: true })}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
      afterSignOutUrl="/"
    >
      <AuthBridge>{children}</AuthBridge>
    </ClerkProvider>
  );
}
