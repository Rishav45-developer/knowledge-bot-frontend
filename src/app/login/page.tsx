
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react";

import ParticleBackground from "../../components/ParticleBackground";
import { authApi } from "../../lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await authApi.login({
        email,
        password,
      });

      // Store JWT token temporarily for development
      sessionStorage.setItem(
        "access_token",
        response.access_token
      );

      // Navigate to dashboard
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <ParticleBackground />

      <Link href="/" className="login-logo">
        <BrainCircuit size={28} />
        <span>Knowledge Bot</span>
      </Link>

      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="login-heading">
          <h1>Welcome Back</h1>
          <p>Sign in to continue your AI journey.</p>
        </div>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>

          <div className="login-input-wrapper">
            <Mail size={18} />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input-wrapper">
            <Lock size={18} />

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}

            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="login-footer">
          Don't have an account?{" "}
          <Link href="/register">Create Account</Link>
        </p>
      </motion.div>
    </main>
  );
}
