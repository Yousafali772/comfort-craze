'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, Package, ArrowRight, Home, Download } from 'lucide-react';

export default function OrderConfirmationPage() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order');
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center section-padding">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.5, delay: 0.2 }}
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-12 h-12 text-green-600" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="heading-xl mb-4"
        >
          Order Confirmed!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-text-light mb-6"
        >
          Thank you for your purchase. Your order has been placed successfully.
        </motion.p>

        {orderNumber && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-soft mb-6"
          >
            <p className="text-sm text-text-muted mb-2">Order Number</p>
            <p className="text-2xl font-bold text-primary font-mono">{orderNumber}</p>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-accent/10 rounded-2xl p-6 mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <Package className="w-8 h-8 text-primary" />
            <div className="text-left">
              <p className="font-semibold text-primary">What&apos;s Next?</p>
              <p className="text-sm text-text-light">We&apos;re preparing your order</p>
            </div>
          </div>
          <div className="space-y-3 text-left text-sm">
            <p className="flex items-center gap-2 text-text-light">
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
              You&apos;ll receive an email confirmation shortly
            </p>
            <p className="flex items-center gap-2 text-text-light">
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
              Our team will contact you to confirm delivery details
            </p>
            <p className="flex items-center gap-2 text-text-light">
              <span className="w-1.5 h-1.5 bg-accent rounded-full" />
              Track your order status in your dashboard
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link href="/dashboard" className="btn-primary">
            View Order Details
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
          <Link href="/" className="btn-secondary">
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
