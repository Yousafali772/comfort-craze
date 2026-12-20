"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Send,
  ArrowRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const footerLinks = {
  quickLinks: [
    { name: "Home", href: "/" },
    { name: "Shop All Sofas", href: "/shop" },
    { name: "Customize Your Sofa", href: "/customize" },
    { name: "About Us", href: "/about" },
    { name: "Our Craftsmanship", href: "/about#process" },
    { name: "Gallery", href: "/gallery" },
  ],
  categories: [
    { name: "Luxury Sofas", href: "/shop?category=luxury-sofas" },
    { name: "L Shape Sofas", href: "/shop?category=l-shape-sofas" },
    { name: "Corner Sofas", href: "/shop?category=corner-sofas" },
    { name: "Chesterfield", href: "/shop?category=chesterfield" },
    { name: "Sectional Sofas", href: "/shop?category=sectional-sofas" },
    { name: "Custom Sofas", href: "/customize" },
  ],
  customerService: [
    { name: "Track Order", href: "/track-order" },
    { name: "Shipping Policy", href: "/shipping" },
    { name: "Returns & Exchanges", href: "/returns" },
    { name: "Warranty", href: "/warranty" },
    { name: "FAQ", href: "/faq" },
    { name: "Contact Us", href: "/contact" },
  ],
  policies: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
    { name: "Cookie Policy", href: "/cookies" },
    { name: "Payment Methods", href: "/payment" },
  ],
};

const socialLinks = [
  { name: "Facebook", icon: Facebook, href: "https://facebook.com" },
  { name: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { name: "Twitter", icon: Twitter, href: "https://twitter.com" },
  { name: "YouTube", icon: Youtube, href: "https://youtube.com" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value || subscribing) return;
    setSubscribing(true);
    setSubscribeError("");
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: value });
    setSubscribing(false);
    if (error) {
      // 23505 = already subscribed (unique email); treat as success.
      if (error.code === "23505") {
        setSubscribed(true);
        setEmail("");
      } else {
        setSubscribeError("Could not subscribe right now. Please try again.");
      }
      return;
    }
    setSubscribed(true);
    setEmail("");
  };


  return (
    <footer className="bg-primary text-white">
      <div className="bg-accent py-12">
        <div className="container-luxury">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-playfair text-2xl md:text-3xl text-primary mb-2">
                Join Our Exclusive Newsletter
              </h3>
              <p className="text-text">
                Be the first to know about new collections, exclusive offers,
                and design inspiration.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="w-full lg:w-auto">
              <div className="flex gap-3 max-w-md mx-auto lg:mx-0">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-4 rounded-xl bg-white text-text outline-none border-2 border-transparent focus:border-primary"
                  required
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="px-8 py-4 bg-primary text-white rounded-xl font-medium hover:bg-primary-hover transition-colors flex items-center gap-2 group disabled:opacity-60"
                >
                  {subscribed ? "Subscribed!" : subscribing ? "Subscribing…" : "Subscribe"}
                  {!subscribed && !subscribing && (
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  )}
                </button>
              </div>
              {subscribeError && (
                <p className="text-sm text-red-800 mt-2">{subscribeError}</p>
              )}
            </form>
          </div>
        </div>
      </div>

      <div className="container-luxury section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="lg:col-span-2">
            <Link href="/">
             <img src="/assets/logo.png" alt="Description" width={250} />
            </Link>
            <p className="mt-4 text-white/70 leading-relaxed max-w-sm">
              Crafting luxury sofas since 2020. Every piece tells a story of
              exceptional craftsmanship, premium materials, and timeless design.
              Experience comfort redefined.
            </p>
            <div className="mt-6 space-y-3">
              <a
                href="tel:+923369011164"
                className="flex items-center gap-3 text-white/80 hover:text-accent transition-colors"
              >
                <Phone className="w-5 h-5" />
                <span>+92 336 901 1164</span>
              </a>
              <a
                href="mailto:hello@comfortcraze.pk"
                className="flex items-center gap-3 text-white/80 hover:text-accent transition-colors"
              >
                <Mail className="w-5 h-5" />
                <span>info@comfortcraze.online</span>
              </a>
              <div className="flex items-start gap-3 text-white/80">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>
                  Comfort Craze Showroom
                  <br />
                  123 Design District
                  <br />
                  DHA Phase 6, Lahore 54000
                </span>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-accent hover:text-primary transition-all"
                  aria-label={social.name}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-3">
              {footerLinks.quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-accent transition-colors inline-flex items-center gap-1 group"
                  >
                    <span className="w-1.5 h-1.5 bg-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Categories</h4>
            <ul className="space-y-3">
              {footerLinks.categories.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-accent transition-colors inline-flex items-center gap-1 group"
                  >
                    <span className="w-1.5 h-1.5 bg-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Customer Service</h4>
            <ul className="space-y-3">
              {footerLinks.customerService.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-accent transition-colors inline-flex items-center gap-1 group"
                  >
                    <span className="w-1.5 h-1.5 bg-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>

            <h4 className="font-semibold text-lg mt-6 mb-4">Policies</h4>
            <ul className="space-y-3">
              {footerLinks.policies.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-accent transition-colors inline-flex items-center gap-1 group"
                  >
                    <span className="w-1.5 h-1.5 bg-accent rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/50 text-sm text-center md:text-left">
              © {new Date().getFullYear()} Comfort Craze. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/100px-Visa_Inc._logo.svg.png"
                alt="Visa"
                className="h-6 opacity-70 hover:opacity-100 transition-opacity"
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/MasterCard_Logo.svg/100px-MasterCard_Logo.svg.png"
                alt="MasterCard"
                className="h-6 opacity-70 hover:opacity-100 transition-opacity"
              />
              <span className="text-white/70 text-xs font-semibold">
                JazzCash
              </span>
              <span className="text-white/70 text-xs font-semibold">
                EasyPaisa
              </span>
              <span className="text-white/50 text-sm ml-4 border-l border-white/20 pl-4">
                Secure Checkout
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
