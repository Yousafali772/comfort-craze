'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  Search,
  ShoppingBag,
  Heart,
  User,
  ChevronDown,
  Phone,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/hooks/use-cart';

const categories = [
  { name: 'Luxury Sofas', href: '/shop?category=luxury-sofas' },
  { name: 'L Shape Sofas', href: '/shop?category=l-shape-sofas' },
  { name: 'Corner Sofas', href: '/shop?category=corner-sofas' },
  { name: 'Chesterfield', href: '/shop?category=chesterfield' },
  { name: 'Sectional Sofas', href: '/shop?category=sectional-sofas' },
  { name: 'Recliner Sofas', href: '/shop?category=recliner-sofas' },
  { name: 'Office Sofas', href: '/shop?category=office-sofas' },
  { name: 'Wooden Sofas', href: '/shop?category=wooden-sofas' },
  { name: 'Custom Sofas', href: '/customize' },
];

const mainNav = [
  { name: 'Home', href: '/' },
  { name: 'Shop', href: '/shop' },
  { name: 'Customize', href: '/customize' },
  { name: 'About', href: '/about' },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = searchTerm.trim();
    setIsSearchOpen(false);
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop');
  };
  const { user, profile, signOut } = useAuth();
  const { totalItems } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsCategoryOpen(false);
  }, [pathname]);

  return (
    <>
      <div className="hidden lg:block bg-primary text-white py-2">
        <div className="container-luxury flex justify-between items-center text-sm">
          <div className="flex items-center gap-6">
            <a
              href="tel:+923369011164"
              className="flex items-center gap-2 hover:text-accent transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>+92 336 90111 64</span>
            </a>
            <span className="text-text-muted">|</span>
            <span>Free shipping on orders above Rs 50,000</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/faq" className="hover:text-accent transition-colors">
              FAQ
            </Link>
            <Link
              href="/gallery"
              className="hover:text-accent transition-colors"
            >
              Gallery
            </Link>
            <Link
              href="/reviews"
              className="hover:text-accent transition-colors"
            >
              Reviews
            </Link>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-soft"
            : "bg-background"
        }`}
      >
        <div className="container-luxury">
          <div className="flex items-center justify-between py-4 lg:py-6">
            <button
              className="lg:hidden p-2"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 text-primary" />
            </button>

            <Link href="/" className="flex-shrink-0">
              <img src="/assets/hlogob.png" alt="Comfort Craze" width={300} className="w-[170px] sm:w-[240px] lg:w-[300px] h-auto" />
              {/* <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="font-playfair text-2xl md:text-3xl font-bold text-primary tracking-tight">
                  COMFORT <span className="text-accent">CRAZE</span>
                </h1>
                <p className="text-xs text-text-muted tracking-widest uppercase hidden sm:block">
                  Luxury Sofas Crafted for Modern Living
                </p>
              </motion.div> */}
            </Link>

            <nav className="hidden lg:flex items-center gap-8">
              {mainNav.map((item) => (
                <div
                  key={item.name}
                  className="relative"
                  onMouseEnter={() =>
                    item.name === "Shop" && setIsCategoryOpen(true)
                  }
                  onMouseLeave={() =>
                    item.name === "Shop" && setIsCategoryOpen(false)
                  }
                >
                  <Link
                    href={item.href}
                    className={`flex items-center gap-1 font-medium transition-colors duration-300 ${
                      pathname === item.href
                        ? "text-accent"
                        : "text-text hover:text-primary"
                    }`}
                  >
                    {item.name}
                    {item.name === "Shop" && (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Link>

                  <AnimatePresence>
                    {item.name === "Shop" && isCategoryOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl shadow-large border border-border/50 overflow-hidden"
                      >
                        <div className="py-4">
                          {categories.map((category, idx) => (
                            <Link
                              key={category.name}
                              href={category.href}
                              className="flex items-center px-6 py-3 text-text hover:bg-accent/10 hover:text-primary transition-colors"
                            >
                              <span className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-primary mr-3">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              {category.name}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </nav>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-text hover:text-accent transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link
                href="/wishlist"
                className="hidden sm:block p-2 text-text hover:text-accent transition-colors relative"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>

              <Link
                href="/cart"
                className="p-2 text-text hover:text-accent transition-colors relative"
                aria-label="Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-primary text-xs font-bold rounded-full flex items-center justify-center"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </Link>

              <Link
                href={user ? "/dashboard" : "/auth/login"}
                className="hidden sm:block p-2 text-text hover:text-accent transition-colors"
                aria-label="Account"
              >
                <User className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-80 bg-white z-50 lg:hidden overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="font-playfair text-xl font-bold text-primary">
                    Menu
                  </h2>
                  <button onClick={() => setIsMobileMenuOpen(false)}>
                    <X className="w-6 h-6 text-text" />
                  </button>
                </div>

                <nav className="space-y-2">
                  {mainNav.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`block px-4 py-3 rounded-xl font-medium transition-colors ${
                        pathname === item.href
                          ? "bg-primary text-white"
                          : "text-text hover:bg-accent/10"
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </nav>

                <div className="mt-8 pt-6 border-t border-border">
                  <h3 className="font-semibold text-primary mb-4 px-4">
                    Categories
                  </h3>
                  <div className="space-y-1">
                    {categories.map((category) => (
                      <Link
                        key={category.name}
                        href={category.href}
                        className="block px-4 py-2 text-text-light hover:text-primary transition-colors"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-border px-4">
                  {user ? (
                    <div className="space-y-3">
                      <p className="font-medium text-primary">
                        Hello, {profile?.full_name || "User"}
                      </p>
                      <Link
                        href="/dashboard"
                        className="block text-text-light hover:text-primary"
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={signOut}
                        className="text-accent font-medium"
                      >
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Link
                        href="/auth/login"
                        className="btn-primary w-full text-center"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/auth/register"
                        className="btn-secondary w-full text-center"
                      >
                        Create Account
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSearchOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setIsSearchOpen(false)}
            />
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="fixed top-0 left-0 right-0 bg-white z-50 shadow-large"
            >
              <div className="container-luxury py-6">
                <form onSubmit={submitSearch} className="flex items-center gap-4">
                  <Search className="w-6 h-6 text-text-muted" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search for luxury sofas..."
                    className="flex-1 text-lg border-none outline-none bg-transparent"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    aria-label="Close search"
                  >
                    <X className="w-6 h-6 text-text" />
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
