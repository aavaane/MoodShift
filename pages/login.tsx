import React from "react";
import { Sparkles, ShieldCheck } from "lucide-react";
import { FlootLoginButton } from "../components/FlootLoginButton";
import styles from "./login.module.css";

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.mark}>m✳</div>
        <div className={styles.eyebrow}>YOUR SPACE TO GROW</div>
        <h1>Come as you are.</h1>
        <p className={styles.intro}>Sign in to keep your reflections, goals and favourite spaces together.</p>
        <FlootLoginButton className={styles.loginButton} />
        <div className={styles.privacy}><ShieldCheck size={16}/> Your account and personal space stay yours.</div>
        <div className={styles.footer}><Sparkles size={14}/> Connect. Express. Understand. Evolve.</div>
      </section>
    </main>
  );
}