import type { Metadata } from "next";
import "./enterprise.css";

export const metadata: Metadata = {
  title: "Cyber Camp — Human Risk Management & Security Awareness Platform",
  description:
    "Turn your employees into your strongest firewall with automated phishing simulations, 5-minute micro-learning, and real-time human risk analytics.",
};

export default function EnterpriseLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="cc-saas-root">{children}</div>;
}
