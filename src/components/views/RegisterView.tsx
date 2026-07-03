"use client";

import { useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useAuth } from "@/context/AuthContext";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

export function RegisterView() {
  const { register } = useAuth();
  const { navigate } = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 4) {
      toast.error("All fields required (password min 4 chars)");
      return;
    }
    setSubmitting(true);
    try {
      const u = await register(name.trim(), email.trim(), password);
      toast.success(`Welcome aboard, ${u.name.split(" ")[0]}`);
      navigate("home");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
      setSubmitting(false);
    }
  };

  return (
    <div className="px-5 sm:px-8 lg:px-12 py-20 lg:py-32">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-12">
          <SectionLabel className="block mb-6">Get started</SectionLabel>
          <h1 className="font-display text-4xl lg:text-5xl tracking-tight text-[var(--ink)]">
            Create account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <label className="block">
            <span className="block text-[12px] font-medium text-[var(--ink)] mb-2 tracking-wide">Full name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              required
              className="input-premium"
            />
          </label>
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
              placeholder="Min. 4 characters"
              required
              className="input-premium"
            />
          </label>

          <PremiumButton type="submit" variant="accent" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Creating account…" : (<>Create account <ArrowRight className="size-4" /></>)}
          </PremiumButton>
        </form>

        <Divider className="my-8" />
        <p className="text-center text-[14px] text-[var(--text-secondary)]">
          Already have an account?{" "}
          <button
            onClick={() => navigate("login")}
            className="text-[var(--ink)] underline underline-offset-4 decoration-[var(--line-strong)] hover:decoration-[var(--ink)] transition-colors"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
