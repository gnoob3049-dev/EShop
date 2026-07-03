"use client";

import { useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useAuth } from "@/context/AuthContext";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

export function LoginView() {
  const { login } = useAuth();
  const { navigate } = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Email and password required");
      return;
    }
    setSubmitting(true);
    try {
      const u = await login(email.trim(), password);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
      navigate(u.role === "admin" ? "admin" : "home");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
      setSubmitting(false);
    }
  };

  return (
    <div className="px-5 sm:px-8 lg:px-12 py-20 lg:py-32">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-12">
          <SectionLabel className="block mb-6">Welcome back</SectionLabel>
          <h1 className="font-display text-4xl lg:text-5xl tracking-tight text-[var(--ink)]">
            Sign in
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <label className="block">
            <span className="block text-[12px] font-medium text-[var(--ink)] mb-2 tracking-wide">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="input-premium"
            />
          </label>
          <label className="block">
            <span className="block text-[12px] font-medium text-[var(--ink)] mb-2 tracking-wide">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="input-premium"
            />
          </label>

          <PremiumButton type="submit" variant="accent" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Signing in…" : (<>Sign in <ArrowRight className="size-4" /></>)}
          </PremiumButton>
        </form>

        <div className="mt-8 p-4 bg-[var(--bg-warm)] rounded-[var(--radius-md)] text-[12px] text-[var(--text-secondary)]">
          <p className="eyebrow-tight mb-1 text-[var(--ink)]">Demo admin</p>
          admin@shopeasy.com · admin123
        </div>

        <Divider className="my-8" />
        <p className="text-center text-[14px] text-[var(--text-secondary)]">
          New here?{" "}
          <button
            onClick={() => navigate("register")}
            className="text-[var(--ink)] underline underline-offset-4 decoration-[var(--line-strong)] hover:decoration-[var(--ink)] transition-colors"
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
}
