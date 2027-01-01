"use client";

import { useState } from "react";
import Box from "@/components/ui/Box";
import Button from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import { EMAIL } from "@/config/profile";

const EMPTY = { name: "", email: "", message: "" };
const FIELD =
  "mt-2 block w-full rounded-md border border-border bg-canvas px-3 py-2 text-sm font-normal text-fg transition-colors focus:border-accent";

// Placeholder: /api/contact does not deliver messages yet.
export default function Contact() {
  const [formData, setFormData] = useState(EMPTY);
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
      if (!res.ok) throw new Error(`Contact request failed: ${res.status}`);
      setFormData(EMPTY);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const field = (name: keyof typeof EMPTY) => ({
    name,
    required: true,
    value: formData[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFormData({ ...formData, [name]: e.target.value }),
    className: FIELD,
  });

  return (
    <section id="contact" aria-label="Contact">
      <SectionHeading>Contact</SectionHeading>
      <p className="mb-4 text-sm text-fg-muted">
        Email me at <Link href={`mailto:${EMAIL}`}>{EMAIL}</Link>, or use the form.
      </p>
      <Box>
        <form onSubmit={handleSubmit} className="space-y-4 text-sm font-semibold text-fg">
          <label className="block">
            Name
            <input type="text" autoComplete="name" {...field("name")} />
          </label>
          <label className="block">
            Email
            <input type="email" autoComplete="email" {...field("email")} />
          </label>
          <label className="block">
            Message
            <textarea rows={4} {...field("message")} />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" variant="primary" disabled={status === "loading"}>
              {status === "loading" ? "Sending..." : "Send message"}
            </Button>
            <p role="status" className="font-normal text-fg-muted">
              {status === "success" && "Message sent."}
              {status === "error" && "The message wasn't sent. Try again, or email me instead."}
            </p>
          </div>
        </form>
      </Box>
    </section>
  );
}
