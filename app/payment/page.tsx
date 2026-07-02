'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Loader2, ArrowRight, RefreshCw, Phone, Mail, Copy, Check } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

type PaymentStatus = 'pending' | 'processing' | 'success' | 'failed' | 'expired';

interface PaymentInfo {
  orderId: string;
  transactionId: string;
  paymentMethod: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
  expiresIn?: number;
  paymentUrl?: string;
  instructions?: string;
}

const paymentMethodLogos: Record<string, string> = {
  jazzcash: 'https://upload.wikimedia.org/wikipedia/commons/e/e1/JazzCash_logo.png',
  easypaisa: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Easypaisa_logo.png',
  stripe: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg',
};

const paymentMethodNames: Record<string, string> = {
  jazzcash: 'JazzCash',
  easypaisa: 'EasyPaisa',
  stripe: 'Stripe',
  bank_transfer: 'Bank Transfer',
  cod: 'Cash on Delivery',
};

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<PaymentStatus>('pending');
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [pollingCount, setPollingCount] = useState(0);

  const orderId = searchParams.get('order');
  const method = searchParams.get('method');
  const txnId = searchParams.get('txn');

  useEffect(() => {
    if (!orderId || !method || !txnId) {
      router.push('/shop');
      return;
    }

    // Fetch payment status
    fetchPaymentStatus();

    // Poll for status updates every 5 seconds
    const pollInterval = setInterval(() => {
      setPollingCount(prev => {
        if (prev < 36) { // Poll for max 3 minutes
          fetchPaymentStatus();
          return prev + 1;
        }
        return prev;
      });
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [orderId, method, txnId, router]);

  useEffect(() => {
    if (paymentInfo?.expiresIn && status === 'pending') {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev === null || prev <= 0) {
            setStatus('expired');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [paymentInfo, status]);

  const fetchPaymentStatus = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/payments`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'get_status',
            orderId,
            transactionId: txnId,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setPaymentInfo({
          orderId: orderId!,
          transactionId: txnId!,
          paymentMethod: method!,
          amount: data.data.amount,
          currency: data.data.currency || 'PKR',
          status: data.data.status,
          createdAt: data.data.created_at,
          expiresIn: data.data.expires_in,
          paymentUrl: data.data.payment_url,
          instructions: data.data.instructions,
        });
        setStatus(data.data.status);

        if (countdown === null && data.data.expires_in) {
          setCountdown(data.data.expires_in);
        }
      } else {
        // On error, show transaction details from URL params
        setPaymentInfo({
          orderId: orderId!,
          transactionId: txnId!,
          paymentMethod: method!,
          amount: 0,
          currency: 'PKR',
          status: 'pending',
          createdAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Error fetching payment status:', error);
      // Set basic info from URL params
      setPaymentInfo({
        orderId: orderId!,
        transactionId: txnId!,
        paymentMethod: method!,
        amount: 0,
        currency: 'PKR',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    }
  };

  const copyTransactionId = () => {
    navigator.clipboard.writeText(txnId || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'success':
        return {
          icon: <CheckCircle2 className="w-20 h-20 text-green-500" />,
          title: 'Payment Successful!',
          subtitle: 'Your payment has been confirmed',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
        };
      case 'failed':
        return {
          icon: <XCircle className="w-20 h-20 text-red-500" />,
          title: 'Payment Failed',
          subtitle: 'Something went wrong with your payment',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
        };
      case 'expired':
        return {
          icon: <XCircle className="w-20 h-20 text-orange-500" />,
          title: 'Payment Expired',
          subtitle: 'The payment session has expired',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
        };
      default:
        return {
          icon: <Loader2 className="w-20 h-20 text-primary animate-spin" />,
          title: 'Processing Payment',
          subtitle: 'Please wait while we confirm your payment',
          bgColor: 'bg-primary/5',
          borderColor: 'border-primary/20',
        };
    }
  };

  const config = getStatusConfig();

  if (!paymentInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background section-padding">
      <div className="container-luxury max-w-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={status}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Status Card */}
            <div className={`card-luxury ${config.bgColor} ${config.borderColor} border-2 text-center`}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="flex justify-center mb-6"
              >
                {config.icon}
              </motion.div>

              <h1 className="heading-lg text-text mb-2">{config.title}</h1>
              <p className="text-text-light">{config.subtitle}</p>

              {/* Countdown Timer */}
              {status === 'pending' && countdown !== null && countdown > 0 && (
                <div className="mt-6 inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-soft">
                  <RefreshCw className="w-4 h-4 text-primary" />
                  <span className="font-poppins font-medium text-text">
                    Time remaining: {formatCountdown(countdown)}
                  </span>
                </div>
              )}
            </div>

            {/* Payment Details */}
            <div className="card-luxury space-y-6">
              <h2 className="heading-md text-text">Payment Details</h2>

              {/* Payment Method */}
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-text-light">Payment Method</span>
                <div className="flex items-center gap-2">
                  {paymentMethodLogos[method!] && (
                    <Image
                      src={paymentMethodLogos[method!]}
                      alt={paymentMethodNames[method!] || method!}
                      width={60}
                      height={20}
                      className="object-contain"
                    />
                  )}
                  <span className="font-poppins font-medium text-text">
                    {paymentMethodNames[method!] || method}
                  </span>
                </div>
              </div>

              {/* Order ID */}
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-text-light">Order ID</span>
                <Link
                  href={`/dashboard?tab=orders`}
                  className="font-poppins font-medium text-primary hover:text-primary-hover transition-colors"
                >
                  #{orderId}
                </Link>
              </div>

              {/* Transaction ID */}
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-text-light">Transaction ID</span>
                <button
                  onClick={copyTransactionId}
                  className="flex items-center gap-2 font-poppins font-medium text-text hover:text-primary transition-colors"
                >
                  {txnId}
                  {copied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Amount */}
              {paymentInfo.amount > 0 && (
                <div className="flex items-center justify-between py-3 border-b border-border">
                  <span className="text-text-light">Amount</span>
                  <span className="font-poppins font-semibold text-lg text-text">
                    Rs {paymentInfo.amount.toLocaleString()}
                  </span>
                </div>
              )}

              {/* Status */}
              <div className="flex items-center justify-between py-3">
                <span className="text-text-light">Status</span>
                <span className={`font-poppins font-medium capitalize ${
                  status === 'success' ? 'text-green-600' :
                  status === 'failed' ? 'text-red-600' :
                  status === 'expired' ? 'text-orange-600' :
                  'text-primary'
                }`}>
                  {status === 'pending' && (
                    <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
                  )}
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              </div>

              {/* Instructions */}
              {paymentInfo.instructions && status === 'pending' && (
                <div className="bg-accent/10 rounded-xl p-4 mt-4">
                  <p className="text-sm text-text-light">{paymentInfo.instructions}</p>
                </div>
              )}
            </div>

            {/* Retry Payment Button for Pending/Failed/Expired */}
            {(status === 'pending' || status === 'failed') && paymentInfo.paymentUrl && (
              <Link
                href={paymentInfo.paymentUrl}
                className="btn-primary w-full justify-center"
              >
                {status === 'failed' ? 'Try Again' : 'Complete Payment'}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            )}

            {/* Manual Retry Button */}
            <button
              onClick={fetchPaymentStatus}
              className="btn-secondary w-full justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Check Payment Status
            </button>

            {/* Contact Support */}
            <div className="card-luxury bg-accent/5">
              <h3 className="font-poppins font-semibold text-text mb-3">Need Help?</h3>
              <div className="space-y-3">
                <a
                  href="tel:+923001234567"
                  className="flex items-center gap-3 text-text-light hover:text-primary transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  <span>+92 300 123 4567</span>
                </a>
                <a
                  href="mailto:support@comfortcraze.pk"
                  className="flex items-center gap-3 text-text-light hover:text-primary transition-colors"
                >
                  <Mail className="w-5 h-5" />
                  <span>support@comfortcraze.pk</span>
                </a>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Link
                href="/shop"
                className="btn-secondary flex-1 justify-center"
              >
                Continue Shopping
              </Link>
              {status === 'success' && (
                <Link
                  href={`/dashboard?tab=orders`}
                  className="btn-primary flex-1 justify-center"
                >
                  View Order
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
