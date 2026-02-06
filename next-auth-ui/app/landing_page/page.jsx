// next-auth-ui/app/landing_page/page.jsx

"use client";

import LogoutIcon from "@mui/icons-material/Logout";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LandingPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("auth");
    if (!stored) {
      router.push("/login");
    } else {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth");
    router.push("/login?loggedOut=true");
  };

  return (
    <div className="min-h-screen flex flex-col">

      {/* HEADER */}
      <header className="flex justify-end px-6 py-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-[#3f3f3f] hover:opacity-70"
          title="Logout"
        >
          <LogoutIcon fontSize="small" />
          Logout
        </button>
      </header>

      {/* CONTENT */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-semibold mb-4">
          Hello! {user?.name}
        </h1>

        <p className="text-lg text-muted mb-6">
          Shi zhali ka??
        </p>

        {/* GIF PLACEHOLDER */}
        <img
          src="/gifs/landing.gif"
          alt="Landing GIF"
          className="max-w-[320px] w-full"
        />
      </main>
    </div>
  );
}
