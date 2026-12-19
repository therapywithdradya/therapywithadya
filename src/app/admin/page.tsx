"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminConsole } from "@/components/admin/admin-console";
import { LoginPanel } from "@/components/admin/login-panel";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((res) => res.json())
      .then((data) => setIsAuthenticated(Boolean(data.authenticated)))
      .catch(() => setIsAuthenticated(false));
  }, []);

  const handleLoggedOut = useCallback(() => setIsAuthenticated(false), []);

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F6F1E7]" role="status">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" aria-hidden="true" />
        <span className="sr-only">Loading the editor…</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPanel onSuccess={() => setIsAuthenticated(true)} />;
  }

  return <AdminConsole onLoggedOut={handleLoggedOut} />;
}
