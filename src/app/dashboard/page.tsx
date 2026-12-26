
"use client";



import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BrainCircuit,
  LayoutDashboard,
  FileText,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  User,
  ShieldCheck,
  Clock3,
} from "lucide-react";

import styles from "./dashboard.module.css";
console.log("DASHBOARD CSS MODULE:", styles);

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type UserData = {
  username?: string;
  email?: string;
};

export default function DashboardPage() {
  const router = useRouter();
  console.log("DASHBOARD CSS:", styles);
  console.log("DASHBOARD CLASS:", styles.dashboard);

  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    async function verifyUser() {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("access_token");
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your account.");
        }

        const data = await response.json();
        setUser(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    verifyUser();
  }, [router]);

  function handleLogout() {
    sessionStorage.removeItem("access_token");
    router.replace("/login");
  }

  if (loading) {
    return (
      <main className={styles.loadingScreen}>
        Verifying your account...
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.loadingScreen}>
        <div>
          <p className={styles.errorText}>{error}</p>
          <button
            className={styles.logoutButton}
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Return to Login
          </button>
        </div>
      </main>
    );
  }

  const displayName =
    user?.username || user?.email || "User";

  return (
    <main className={styles.dashboard}>
      {/* Sidebar */}
      {menuOpen && (
        <button
          className={styles.mobileOverlay}
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`${styles.sidebar} ${
          menuOpen ? styles.sidebarOpen : ""
        }`}
      >
        <Link href="/" className={styles.brand}>
          <span className={styles.brandIcon}>
            <BrainCircuit size={24} />
          </span>
          <span>Knowledge Bot</span>
        </Link>

        <p className={styles.navLabel}>WORKSPACE</p>

        <nav className={styles.nav}>
          <div className={`${styles.navItem} ${styles.navActive}`}>
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </div>

          <Link
            href="/dashboard/documents"
            className={styles.navItem}
          >
            <FileText size={20} />
            <span>Documents</span>
          </Link>

          <Link
            href="/dashboard/chat"
            className={styles.navItem}
          >
            <MessageSquare size={20} />
            <span>AI Chat</span>
          </Link>

          <Link href="/dashboard/settings" className={styles.navItem}>
            <Settings size={20} />
            <span>Settings</span>
          </Link>
        </nav>

        <div className={styles.sidebarBottom}>
          <button
            className={styles.logoutButton}
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main dashboard */}
      <section className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              className={styles.mobileMenuButton}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div>
              <p className={styles.pageEyebrow}>Workspace</p>
              <h1 className={styles.pageTitle}>Dashboard</h1>
            </div>
          </div>

          <div className={styles.profile}>
            <div className={styles.avatar}>
              <User size={20} />
            </div>

            <div>
              <p className={styles.profileName}>{displayName}</p>
              <p className={styles.profileCaption}>My Account</p>
            </div>
          </div>
        </header>

        <div className={styles.content}>
          {/* Welcome banner */}
          <section className={styles.welcome}>
            <div className={styles.welcomeText}>
              <p className={styles.welcomeTag}>
                YOUR AI WORKSPACE
              </p>

              <h2 className={styles.welcomeTitle}>
                Welcome back, {displayName}!
              </h2>

              <p className={styles.welcomeDescription}>
                Your personal knowledge workspace is ready.
                Organize your documents, explore your information,
                and get answers with your AI assistant.
              </p>
            </div>

            <div className={styles.welcomeDecoration}>
              <BrainCircuit size={76} strokeWidth={1.2} />
            </div>
          </section>

          {/* Workspace cards */}
          <section className={styles.section}>
            <h2 className={styles.sectionHeading}>
              Your Workspace
            </h2>

            <div className={styles.cards}>
              <article className={styles.card}>
                <div className={`${styles.cardIcon} ${styles.blueIcon}`}>
                  <FileText size={23} />
                </div>

                <h3 className={styles.cardTitle}>Documents</h3>

                <p className={styles.cardDescription}>
                  Upload, organize, and search your PDF and text documents.
                </p>

                <div className={styles.cardStatus}>
                  <span className={styles.statusDot} />
                  Document integration coming next
                </div>
              </article>

              <article className={styles.card}>
                <div className={`${styles.cardIcon} ${styles.purpleIcon}`}>
                  <MessageSquare size={23} />
                </div>

                <h3 className={styles.cardTitle}>AI Chat</h3>

                <p className={styles.cardDescription}>
                  Ask questions and get intelligent answers from your AI assistant.
                </p>

                <div className={styles.cardStatus}>
                  <span className={styles.statusDot} />
                  Chat integration coming next
                </div>
              </article>

              <article className={styles.card}>
                <div className={`${styles.cardIcon} ${styles.greenIcon}`}>
                  <User size={23} />
                </div>

                <h3 className={styles.cardTitle}>Your Account</h3>

                <p className={styles.cardDescription}>
                  {user?.email || displayName}
                </p>

                <div className={styles.cardStatus}>
                  <span className={`${styles.statusDot} ${styles.statusReady}`} />
                  Authentication successful
                </div>
              </article>
            </div>
          </section>

          {/* Bottom panels */}
          <section className={styles.bottomGrid}>
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Recent Activity</h3>

              <div className={styles.emptyState}>
                <Clock3 size={25} />
                <p>
                  Your recent documents and conversations
                  will appear here.
                </p>
              </div>
            </div>

            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Account Security</h3>

              <div className={styles.securityRow}>
                <div className={styles.securityIcon}>
                  <ShieldCheck size={21} />
                </div>

                <p>
                  Your account is authenticated.
                  Your dashboard is protected by JWT authentication.
                </p>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
