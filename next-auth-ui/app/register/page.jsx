"use client";

import { useState } from "react";
import { TextField, Button } from "@mui/material";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    dob: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password || !form.dob) return;

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      router.push("/login?registered=true");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-[420px] bg-surface border border-border rounded-xl px-10 py-9">

        <h1 className="text-[22px] font-semibold text-[#3f3f3f] mb-8">
          Create an account
        </h1>

        <div className="mb-5">
          <label className="block text-sm mb-2">Name</label>
          <TextField
            name="name"
            size="small"
            fullWidth
            onChange={handleChange}
          />
        </div>

        <div className="mb-5">
          <label className="block text-sm mb-2">Email</label>
          <TextField
            name="email"
            size="small"
            fullWidth
            onChange={handleChange}
          />
        </div>

        <div className="mb-5">
          <label className="block text-sm mb-2">Password</label>
          <TextField
            name="password"
            type="password"
            size="small"
            fullWidth
            onChange={handleChange}
          />
        </div>

        <div className="mb-7">
          <label className="block text-sm mb-2">Date of Birth</label>
          <TextField
            name="dob"
            type="date"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
            onChange={handleChange}
          />
        </div>

        <Button
          fullWidth
          onClick={handleSubmit}
          sx={{
            backgroundColor: "#ef5a5a",
            textTransform: "none",
            borderRadius: "10px",
            padding: "10px",
            "&:hover": { backgroundColor: "#e24f4f" }
          }}
        >
          Sign up
        </Button>

        <p className="text-sm text-center text-muted mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-500">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
