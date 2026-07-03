"use client";

import { useState } from "react";
import { useRouter } from "@/context/RouterContext";
import { useAuth } from "@/context/AuthContext";
import { SolariPanel, GrooveDivider, FlapButton, FlapText } from "@/components/solari";
import { User, Mail, Lock, ArrowRight } from "lucide-react";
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
      toast.error("Fill all fields (password min 4 chars)");
      return;
    }
    setSubmitting(true);
    try {
      const user = await register(name.trim(), email.trim(), password);
      toast.success(`Welcome aboard, ${user.name}`);
      navigate("home");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <GrooveDivider label="NEW PASSENGER" />
        <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.15em] mt-3">
          <FlapText text="REGISTER" stagger={0.06} />
        </h1>
        <p className="text-amber-dim text-xs mt-1 tracking-[0.2em]">
          ISSUE A NEW BOARDING PASS
        </p>
      </div>

      <SolariPanel deep glow>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-[10px] text-amber-dim tracking-[0.25em] flex items-center gap-1.5 mb-1.5">
              <User className="size-4" /> FULL NAME
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Traveler"
              required
              className="solari-input w-full h-10 px-3 text-sm"
            />
          </label>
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
              placeholder="min 4 characters"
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
            {submitting ? "ISSUING PASS..." : (<>BOARD NOW <ArrowRight className="size-4" /></>)}
          </FlapButton>
        </form>

        <GrooveDivider className="my-4" />
        <div className="text-center text-xs text-amber-dim">
          Already have a pass?{" "}
          <button
            onClick={() => navigate("login")}
            className="text-amber-glow hover:text-amber-bright underline underline-offset-4"
          >
            Login here
          </button>
        </div>
      </SolariPanel>
    </div>
  );
}
