"use client";

import { useState } from "react";
import { TextField, Button } from "@mui/material";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();

  const loggedOut = params.get("loggedOut");
  const registered = params.get("registered");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    console.log("Login clicked");
      
    if (!email || !password){
      alert("Please enter both email and password.");
      return;
    }

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
  console.log("Login API response:", data);

  if (!res.ok) {
    console.log("Login failed");
    return;
  }

  localStorage.setItem("auth", JSON.stringify(data));

  if (data.birthdayToday === true) {
    router.push("/wish_page");
  } else {
    router.push("/landing_page");
  }

};
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-[420px] bg-surface border border-border rounded-xl px-10 py-9">

        {/* PROMPTS */}
        {loggedOut && (
          <div className="mb-6 text-sm text-center text-green-700 bg-green-50 border border-green-200 rounded-md py-2">
            You’ve been logged out successfully.
          </div>
        )}

        {registered && (
          <div className="mb-6 text-sm text-center text-blue-700 bg-blue-50 border border-blue-200 rounded-md py-2">
            Account created successfully. Please log in.
          </div>
        )}

        {/* HEADING */}
        <h1 className="text-[22px] font-semibold text-[#3f3f3f] mb-8">
          Log in to your account
        </h1>

        {/* EMAIL */}
        <div className="mb-5">
          <label className="block text-sm mb-2">Email</label>
          <TextField
            size="small"
            fullWidth
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* PASSWORD */}
        <div className="mb-6">
          <label className="block text-sm mb-2">Password</label>
          <TextField
            size="small"
            type="password"
            fullWidth
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {/* LOGIN BUTTON */}
        <Button
          fullWidth
          onClick={handleLogin}
          sx={{
            backgroundColor: "#ef5a5a",
            textTransform: "none",
            borderRadius: "10px",
            padding: "10px",
            "&:hover": { backgroundColor: "#e24f4f" }
          }}
        >
          Log In
        </Button>

        <div className="my-6 border-t border-border" />

        {/* FOOTER */}
        <p className="text-sm text-center text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-blue-500">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
