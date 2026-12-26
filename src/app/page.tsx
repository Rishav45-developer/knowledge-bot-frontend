
"use client";


import Link from "next/link";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  FileText,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  Zap,
  Database,
} from "lucide-react";

import ParticleBackground from "../components/ParticleBackground";

const features = [
  {
    icon: FileText,
    title: "Document Intelligence",
    description:
      "Upload your PDF documents and let AI understand their content.",
  },
  {
    icon: MessageSquare,
    title: "Chat With Your Data",
    description:
      "Ask questions and receive relevant answers from your own documents.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Knowledge",
    description:
      "Your documents and conversations stay protected through authentication.",
  },
];

export default function Home() {
  return (
    <main className="landing-page">
      <ParticleBackground />

      <div className="page-content">
        <nav className="navbar">
          <Link href="/" className="brand">
            <BrainCircuit size={27} strokeWidth={1.7} />
            <span>AI Knowledge Bot</span>
          </Link>

          <div className="nav-links">
            <Link href="#home">Home</Link>
            <Link href="#features">Features</Link>
            <Link href="#about">About</Link>
          </div>

          <div className="nav-actions">
            <Link href="/login" className="login-button">
              Login
            </Link>
            <Link href="/register" className="nav-cta">
              Get Started
            </Link>
          </div>
        </nav>

        <section className="hero" id="home">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="hero-label">
              <span className="status-dot" />
              Your Documents. Powered by AI.
            </div>

            <h1>
              Ask Questions.
              <br />
              <span>Get Real Answers.</span>
            </h1>

            <p className="hero-description">
              Upload your documents, ask questions, and get instant,
              accurate answers powered by AI. Your knowledge,
              always within reach.
            </p>

            <div className="hero-actions">
              <Link href="/register" className="primary-button">
                Get Started <ArrowRight size={17} />
              </Link>

              <Link href="#features" className="secondary-button">
                Learn More
              </Link>
            </div>

            <div className="hero-note">
              <Zap size={14} />
              Intelligent document conversations, made simple.
            </div>
          </motion.div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span>WHAT MAKES US DIFFERENT</span>
            <h2>Your knowledge, one conversation away.</h2>
            <p>
              Everything you need to interact with your documents
              intelligently.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  className="feature-card"
                  key={feature.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                >
                  <div className="feature-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-icon">
            <Database size={26} />
          </div>

          <h2>Turn documents into knowledge.</h2>

          <p>
            A smarter way to search, understand, and interact with
            your information using artificial intelligence.
          </p>

          <Link href="/register" className="primary-button">
            Start Exploring <ArrowRight size={17} />
          </Link>
        </section>

        <footer className="footer">
          <div className="brand footer-brand">
            <BrainCircuit size={21} />
            <span>AI Knowledge Bot</span>
          </div>

          <p>Built with intelligence. Designed for knowledge.</p>

          <span>© {new Date().getFullYear()} AI Knowledge Bot</span>
        </footer>
      </div>
    </main>
  );
}
