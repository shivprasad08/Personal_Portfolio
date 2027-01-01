"use client";

import { useState } from "react";
import { Mail, Briefcase, GitBranch, ArrowRight } from "lucide-react";
import { GITHUB_USERNAME } from "@/config/github";

export default function Footer() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", message: "" });
        setTimeout(() => setStatus("idle"), 5000);
      } else {
        setStatus("error");
      }
    } catch (error) {
      setStatus("error");
    }
  };

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="pt-16 mt-24 border-t border-border-muted scroll-mt-16"
    >
      <div className="container mx-auto px-4 lg:px-20 z-10 grid lg:grid-cols-2 gap-16 items-center w-full relative pb-16">

        {/* Left Column (50%) */}
        <div
          className="space-y-6"
        >
          <h2 className="text-xl font-semibold text-fg">Get In Touch</h2>

          {/* Subtitle */}
          <div>
            <p className="text-sm text-fg-muted max-w-[380px] font-normal select-none">
              Whether you have a question, a project idea, or just want to say hi — my inbox is always open.
            </p>
          </div>

          {/* Mapped Contact Cards */}
          <div className="space-y-4 max-w-xl pt-2 select-none">
            {/* Email Contact Card */}
            <a
              href="mailto:shivprasad.mahind@gmail.com"
              className="flex items-center justify-between p-[18px_24px] bg-transparent border border-border-muted rounded-md hover:bg-surface transition-colors group"
            >
              <div className="flex items-center gap-4">
                <Mail size={20} className="text-fg-muted" />
                <div>
                  <div className="text-sm font-semibold text-fg">Email Me</div>
                  <div className="text-xs text-fg-muted font-mono mt-0.5">shivprasad.mahind@gmail.com</div>
                </div>
              </div>
              <ArrowRight size={18} className="text-fg-subtle group-hover:text-fg transition-colors" />
            </a>

            {/* LinkedIn Contact Card */}
            <a
              href="https://www.linkedin.com/in/shivprasad-mahind08/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-[18px_24px] bg-transparent border border-border-muted rounded-md hover:bg-surface transition-colors group"
            >
              <div className="flex items-center gap-4">
                <Briefcase size={20} className="text-fg-muted" />
                <div>
                  <div className="text-sm font-semibold text-fg">Connect on LinkedIn</div>
                  <div className="text-xs text-fg-muted font-mono mt-0.5">linkedin.com/in/shivprasad-mahind08/</div>
                </div>
              </div>
              <ArrowRight size={18} className="text-fg-subtle group-hover:text-fg transition-colors" />
            </a>
          </div>

          {/* Social Icons Row */}
          <div className="flex gap-3.5 pt-2 select-none">
            <a
              href={`https://github.com/${GITHUB_USERNAME}`}
              target="_blank"
              rel="noreferrer"
              title="GitHub"
              className="w-9 h-9 border border-border rounded-md flex items-center justify-center text-fg-muted hover:text-fg hover:bg-surface-hover transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-[16px] h-[16px] fill-current" stroke="none">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
              </svg>
            </a>

            <a
              href="https://www.linkedin.com/in/shivprasad-mahind08/"
              target="_blank"
              rel="noreferrer"
              title="LinkedIn"
              className="w-9 h-9 border border-border rounded-md flex items-center justify-center text-fg-muted hover:text-fg hover:bg-surface-hover transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-[16px] h-[16px] fill-current" stroke="none">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"/>
              </svg>
            </a>

            <a
              href="https://x.com/Shivprasad_08"
              target="_blank"
              rel="noreferrer"
              title="Twitter / X"
              className="w-9 h-9 border border-border rounded-md flex items-center justify-center text-fg-muted hover:text-fg hover:bg-surface-hover transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-[16px] h-[16px] fill-current" stroke="none">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>

            <a
              href="mailto:shivprasad.mahind@gmail.com"
              title="Email"
              className="w-9 h-9 border border-border rounded-md flex items-center justify-center text-fg-muted hover:text-fg hover:bg-surface-hover transition-colors cursor-pointer"
            >
              <Mail size={18} />
            </a>
          </div>
        </div>

        {/* Right Column - Terminal Contact Form (50%) */}
        <div
          className="bg-surface border border-border rounded-md overflow-hidden transition-colors select-none perspective-[1000px]"
        >
          {/* Title Bar chrome */}
          <div className="bg-surface border-bottom border-border p-[10px_14px] flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-pill bg-danger" />
              <span className="w-2.5 h-2.5 rounded-pill bg-attention" />
              <span className="w-2.5 h-2.5 rounded-pill bg-success" />
            </div>
            <span className="text-xs text-fg-muted font-mono flex-grow text-center pr-[40px]">contact.sh</span>
          </div>

          {/* Form Body - Shell prompt */}
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4.5">
            {/* Name Prompt */}
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs text-fg-muted select-none">$</span>
              <span className="font-mono text-xs text-accent min-w-[80px] select-none">
                name<span className="text-fg">:</span>
              </span>
              <input
                type="text"
                required
                placeholder="Shivprasad"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="flex-1 bg-canvas border border-border rounded-md px-3.5 py-2.5 font-mono text-xs text-fg outline-none placeholder:text-fg-muted focus:border-accent transition-colors"
                suppressHydrationWarning
              />
            </div>

            {/* Email Prompt */}
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs text-fg-muted select-none">$</span>
              <span className="font-mono text-xs text-accent min-w-[80px] select-none">
                email<span className="text-fg">:</span>
              </span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="flex-1 bg-canvas border border-border rounded-md px-3.5 py-2.5 font-mono text-xs text-fg outline-none placeholder:text-fg-muted focus:border-accent transition-colors"
                suppressHydrationWarning
              />
            </div>

            {/* Message Prompt */}
            <div className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-fg-muted pt-1.5 select-none">$</span>
              <span className="font-mono text-xs text-accent min-w-[80px] pt-1.5 select-none">
                message<span className="text-fg">:</span>
              </span>
              <textarea
                required
                placeholder="Hey Shivprasad, let's talk..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="flex-1 bg-canvas border border-border rounded-md px-3.5 py-2.5 font-mono text-xs text-fg outline-none placeholder:text-fg-muted focus:border-accent transition-colors resize-none min-h-[110px]"
                rows={4}
                suppressHydrationWarning
              />
            </div>

            {/* Submit Row - Node Execution */}
            <div className="flex items-center gap-2.5 mt-1 pt-3 border-t border-border-muted">
              <span className="font-mono text-xs text-fg-muted select-none">$</span>

              <button
                type="submit"
                disabled={status === "loading"}
                className="flex items-center gap-2 bg-success-emphasis hover:bg-success-emphasis/90 rounded-md px-5 py-2.5 cursor-pointer transition-colors disabled:opacity-75"
                suppressHydrationWarning
              >
                <span className="font-mono text-xs text-white">
                  {status === "loading" ? "node executing.js" : "node send.js"}
                </span>
                <span className="text-white text-xs select-none">▶</span>
              </button>
            </div>

            {/* Form alerts */}
            {status === "success" && (
              <div className="font-mono text-xs text-success mt-1 select-none">
                ✓ message sent successfully!
              </div>
            )}
            {status === "error" && (
              <div className="font-mono text-xs text-danger mt-1 select-none">
                ✗ failed to execute send.js. try again later.
              </div>
            )}
          </form>

          {/* Visual VS Code Status Bar */}
          <div className="border-t border-border p-[3px_14px] flex justify-between font-mono text-xs text-fg-muted">
            <div className="flex gap-4">
              <span>contact.sh</span>
              <span>UTF-8</span>
            </div>
            <span>
              {status === "idle" && "● Ready"}
              {status === "loading" && "● Sending..."}
              {status === "success" && "● Sent ✓"}
              {status === "error" && "● Error ✗"}
            </span>
          </div>
        </div>

      </div>

      {/* Bottom Status Bar - Page Wide Footer */}
      <footer className="w-full border-t border-border-muted p-[6px_20px] flex items-center justify-between text-xs text-fg-muted mt-20 relative z-10 select-none">

        {/* Left Cluster */}
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <GitBranch size={12} />
            main
          </span>
          <span>
            © {new Date().getFullYear()} Shivprasad
          </span>
        </div>

        {/* Center Banner */}
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
          Built with Next.js & ❤️
        </div>

        {/* Right Cluster */}
        <div className="flex items-center gap-4">
          <a href="#top" className="hover:text-accent transition-colors">
            ↑ Back to top
          </a>
          <span className="hidden sm:inline">
            TypeScript
          </span>
          <span className="text-success">
            ● Live
          </span>
        </div>

      </footer>
    </section>
  );
}
