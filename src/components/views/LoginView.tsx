"use client";

import { useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useAuth } from "@/context/AuthContext";
import { SolariPanel, GrooveDivider, FlapButton, FlapText } from "@/components/solari";
import { Mail, Lock, ArrowRight, Info } from "lucide-react";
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
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name}`);
      navigate(user.role === "admin" ? "admin" : "home");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <GrooveDivider label="CHECK-IN" />
        <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.15em] mt-3">
          <FlapText text="LOGIN" stagger={0.06} />
        </h1>
        <p className="text-amber-dim text-xs mt-1 tracking-[0.2em]">
          PRESENT YOUR BOARDING PASS
        </p>
      </div>

      <SolariPanel deep glow>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-[10px] text-amber-dim tracking-[0.25em] flex items-center gap-1.5 mb-1.5">
              <Mail className="size-4" /> EMAIL
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="traveler@shopeasy.com"
              required
              className="solari-input w-full h-10 px-3 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-[10px] text-amber-dim tracking-[0.25em] flex items-center gap-1.5 mb-1.5">
              <Lock className="size-4" /> PASSWORD
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="solari-input w-full h-10 px-3 text-sm"
            />
          </label>

          <FlapButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? "CHECKING IN..." : (<>CHECK IN <ArrowRight className="size-4" /></>)}
          </FlapButton>
        </form>

        <div className="solari-panel p-3 mt-4 flex items-start gap-2 text-[11px] text-amber-dim">
          <Info className="size-3.5 shrink-0 mt-0.5" />
          <div>
            <div className="text-amber-glow mb-0.5">DEMO ADMIN ACCESS</div>
            admin@shopeasy.com · admin123
          </div>
        </div>

        <GrooveDivider className="my-4" />
        <div className="text-center text-xs text-amber-dim">
          No boarding pass?{" "}
          <button
            onClick={() => navigate("register")}
            className="text-amber-glow hover:text-amber-bright underline underline-offset-4"
          >
            Register here
          </button>
        </div>
      </SolariPanel>
    </div>
  );
}
