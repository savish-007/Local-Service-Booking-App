"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, Sparkles, UserCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "";
  const { setUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      setUser(data.user);
      if (nextUrl) {
        router.push(nextUrl);
      } else if (data.user.role === "PROVIDER") {
        router.push("/dashboard");
      } else {
        router.push("/services");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-zinc-200 bg-white p-7 sm:p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-zinc-900">
            Sign in to LocalSeva
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Book services or manage your provider listings
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-orange-400 focus:bg-white focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-orange-400 focus:bg-white focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {/* Quick Demo Accounts */}
        <div className="mt-6 border-t border-zinc-100 pt-5">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-zinc-500">
            1-Click Demo Accounts
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => performLogin("customer@localseva.in", "demo1234")}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-semibold text-zinc-800 hover:border-orange-300 hover:bg-orange-50 cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-orange-600" />
              Demo Customer
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => performLogin("provider@localseva.in", "demo1234")}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-semibold text-zinc-800 hover:border-orange-300 hover:bg-orange-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-orange-600" />
              Demo Provider
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-zinc-400">
            Also try djvj@localseva.in, catering@localseva.in, trades@localseva.in (pw: demo1234)
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-zinc-600">
          New to LocalSeva?{" "}
          <Link href="/register" className="font-semibold text-orange-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-zinc-500">Loading...</div>}>
      <LoginInner />
    </Suspense>
  );
}
