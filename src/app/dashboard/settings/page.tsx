
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Mail,
  ShieldCheck,
  Save,
  LogOut,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import styles from "./settings.module.css";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type Profile = {
  id?: number | string;
  user_id?: number | string;
  username?: string;
  email?: string;
  role?: string;
};

export default function SettingsPage() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [profile, setProfile] = useState<Profile>({});
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const accessToken = sessionStorage.getItem("access_token");

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    setToken(accessToken);

    async function loadProfile() {
      try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        });

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("access_token");
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your profile.");
        }

        const data = await response.json();
        const user = data.user ?? data.profile ?? data;

        setProfile(user);
        setUsername(user.username ?? "");
        setEmail(user.email ?? "");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!username.trim() || !email.trim()) {
      setError("Username and email are required.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_BASE_URL}/users/me`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("access_token");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to update your profile."
        );
      }

      const updatedUser = data.user ?? data.profile ?? data;

      setProfile((previous) => ({
        ...previous,
        ...updatedUser,
        username: updatedUser.username ?? username.trim(),
        email: updatedUser.email ?? email.trim(),
      }));

      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("access_token");
    router.replace("/login");
  }

  if (loading) {
    return (
      <div className={styles.loading}>
        <Loader2 className={styles.spinner} size={30} />
        <p>Loading settings...</p>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <Link href="/dashboard" className={styles.backLink}>
              <ArrowLeft size={17} />
              Back to Dashboard
            </Link>
            <h1>Settings</h1>
            <p>Manage your account and security preferences.</p>
          </div>
        </header>

        {error && (
          <div className={styles.error}>
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className={styles.success}>
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        <section className={styles.card}>
          <div className={styles.sectionHeader}>
            <div className={styles.iconBox}>
              <User size={21} />
            </div>
            <div>
              <h2>Personal Information</h2>
              <p>Update your account details.</p>
            </div>
          </div>

          <form onSubmit={handleSave} className={styles.form}>
            <label htmlFor="username">Username</label>
            <div className={styles.inputWrapper}>
              <User size={18} />
              <input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>

            <label htmlFor="email">Email Address</label>
            <div className={styles.inputWrapper}>
              <Mail size={18} />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
                required
              />
            </div>

            <button
              type="submit"
              className={styles.saveButton}
              disabled={saving}
            >
              {saving ? (
                <Loader2 size={18} className={styles.spinner} />
              ) : (
                <Save size={18} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        <section className={styles.card}>
          <div className={styles.sectionHeader}>
            <div className={styles.iconBox}>
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2>Account Security</h2>
              <p>Your account authentication information.</p>
            </div>
          </div>

          <div className={styles.infoRow}>
            <span>Account ID</span>
            <strong>
              {profile.id ?? profile.user_id ?? "Not available"}
            </strong>
          </div>

          <div className={styles.infoRow}>
            <span>Account Role</span>
            <strong>{profile.role ?? "USER"}</strong>
          </div>

          <div className={styles.infoRow}>
            <span>Authentication</span>
            <strong className={styles.verified}>
              <CheckCircle size={16} />
              JWT Secured
            </strong>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.sectionHeader}>
            <div className={styles.iconBox}>
              <LogOut size={21} />
            </div>
            <div>
              <h2>Session</h2>
              <p>Sign out of your Knowledge Bot account.</p>
            </div>
          </div>

          <button
            type="button"
            className={styles.logoutButton}
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </section>

        <footer className={styles.footer}>
          Knowledge Bot · Account Settings
        </footer>
      </div>
    </main>
  );
}
