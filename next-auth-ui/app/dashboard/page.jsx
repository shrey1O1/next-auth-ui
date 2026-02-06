"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem("auth")) {
      router.push("/login");
    }
  }, []);

  return (
    <div className="h-screen flex items-center justify-center text-xl">
      Logged in ✔
    </div>
  );
}
