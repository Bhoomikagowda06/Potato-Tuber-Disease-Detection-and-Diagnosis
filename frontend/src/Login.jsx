
import { useState } from "react";
import { Sprout, ArrowRight, Leaf, ShieldCheck } from "lucide-react";
import "./Login.css";

export default function Login({ onLogin }) {
  const [name, setName] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const farmerName = name.trim();

    if (!farmerName) return;

    onLogin(farmerName);
  }

  return (
    <div className="pc-login-page">
      <div className="pc-login-card">

        <div className="pc-login-left">
          <div className="pc-login-brand">
            <span className="pc-login-logo">
              <Sprout size={28} />
            </span>
            <span>PotatoCare <b>AI</b></span>
          </div>

          <div className="pc-login-hero">
            <span className="pc-login-tag">
              <Leaf size={15} /> SMART FARMING TECHNOLOGY
            </span>

            <h1>
              Healthy potatoes.<br />
              <span>Better harvests.</span>
            </h1>

            <p>
              Your intelligent potato health assistant.
              Detect possible diseases and get useful
              farming recommendations with AI.
            </p>

            <div className="pc-potato-art">🥔</div>

            <div className="pc-login-note">
              <ShieldCheck size={17} />
              AI-assisted potato health screening
            </div>
          </div>
        </div>

        <div className="pc-login-right">
          <div className="pc-welcome-icon">
            <Sprout size={27} />
          </div>

          <span className="pc-login-small-title">
            WELCOME TO POTATOCARE AI
          </span>

          <h2>Farmer Login</h2>

          <p className="pc-login-description">
            Enter your name to access your potato health dashboard.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="farmerName">Farmer Name / Username</label>

            <input
              id="farmerName"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />

            <button type="submit" className="pc-login-button">
              Login <ArrowRight size={18} />
            </button>
          </form>

          <div className="pc-login-footer">
            <ShieldCheck size={15} />
            Simple access · No password required
          </div>
        </div>

      </div>

      <p className="pc-copyright">
        © {new Date().getFullYear()} PotatoCare AI · Smart Crop Diagnostics
      </p>
    </div>
  );
}
