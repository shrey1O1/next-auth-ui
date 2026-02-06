"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function WishPage() {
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
          <img
            src="/icons/logout.svg"
            alt="Logout"
            className="w-5 h-5"
          />
          Logout
        </button>
      </header>

      {/* CONTENT */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-semibold mb-4">
          Happy Birthday {user?.name}! 🎉
        </h1>

        {/* BIRTHDAY GIF */}
        <img
          src="/gifs/birthday.gif"
          alt="Birthday celebration"
          className="max-w-[320px] w-full"
        />
      </main>
    </div>
  );
}
