'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  CreditCard,
  Truck,
  MapPin,
  User,
  Phone,
  Mail,
  Lock,
  Check,
  Smartphone,
  Building2,
  Banknote,
  Upload,
  ChevronDown,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { useAuth } from '@/hooks/use-auth';
import { supabase, BankAccount, PaymentGateway } from '@/lib/supabase';
import { toast } from 'sonner';

const PAYMENT_METHODS = [
  {
    id: 'jazzcash',
    name: 'JazzCash',
    description: 'Pay using JazzCash mobile wallet or account',
    icon: Smartphone,
    color: 'bg-red-500',
    lightColor: 'bg-red-50',
    textColor: 'text-red-600',
  },
  {
    id: 'easypaisa',
    name: 'EasyPaisa',
    description: 'Pay using your EasyPaisa mobile wallet',
    icon: Smartphone,
    color: 'bg-green-500',
    lightColor: 'bg-green-50',
    textColor: 'text-green-600',
  },
  {
    id: 'stripe',
    name: 'Credit/Debit Card',
    description: 'Pay securely with Visa, Mastercard via Stripe',
    icon: CreditCard,
    color: 'bg-purple-500',
    lightColor: 'bg-purple-50',
    textColor: 'text-purple-600',
  },
  {
    id: 'bank_transfer',
    name: 'Bank Transfer',
    description: 'Transfer payment directly to our bank account',
    icon: Building2,
    color: 'bg-blue-500',
    lightColor: 'bg-blue-50',
    textColor: 'text-blue-600',
  },
  {
    id: 'cod',
    name: 'Cash on Delivery',
    description: 'Pay when your order arrives at your doorstep',
    icon: Banknote,
    color: 'bg-amber-500',
    lightColor: 'bg-amber-50',
    textColor: 'text-amber-600',
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shipping, tax, total, clearCart } = useCart();
  const { user, profile } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [paymentGateways, setPaymentGateways] = useState<PaymentGateway[]>([]);

  const [formData, setFormData] = useState({
    email: user?.email || '',
    firstName: profile?.full_name?.split(' ')[0] || '',
    lastName: profile?.full_name?.split(' ').slice(1).join(' ') || '',
    phone: profile?.phone || '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Pakistan',
    paymentMethod: 'cod' as 'jazzcash' | 'easypaisa' | 'stripe' | 'bank_transfer' | 'cod',
    notes: '',
  });

  const [paymentDetails, setPaymentDetails] = useState({
    // JazzCash/EasyPaisa
    walletPhone: '',
    otp: '',
    // Bank Transfer
    selectedBank: '',
    transactionReference: '',
    transactionDate: new Date().toISOString().split('T')[0],
    accountTitle: '',
    transferAmount: total,
    proofFile: null as File | null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        email: user.email || prev.email,
        firstName: profile?.full_name?.split(' ')[0] || prev.firstName,
        lastName: profile?.full_name?.split(' ').slice(1).join(' ') || prev.lastName,
        phone: profile?.phone || prev.phone,
      }));
    }
  }, [user, profile]);

  useEffect(() => {
    if (items.length === 0) {
      router.push('/cart');
    }
  }, [items, router]);

  useEffect(() => {
    async function fetchPaymentData() {
      const [banksRes, gatewaysRes] = await Promise.all([
        supabase.from('bank_accounts').select('*').eq('is_active', true).order('display_order'),
        supabase.from('payment_gateways').select('*').eq('is_active', true).order('display_order'),
      ]);
      if (banksRes.data) setBankAccounts(banksRes.data);
      if (gatewaysRes.data) setPaymentGateways(gatewaysRes.data);
    }
    fetchPaymentData();
  }, []);

  const selectedGateways = paymentGateways.length > 0
    ? PAYMENT_METHODS.filter((pm) => paymentGateways.some((g) => g.name === pm.id))
    : PAYMENT_METHODS;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!formData.email) newErrors.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email';
      if (!formData.firstName) newErrors.firstName = 'First name is required';
      if (!formData.lastName) newErrors.lastName = 'Last name is required';
      if (!formData.phone) newErrors.phone = 'Phone is required';
      else if (!/^\d{10,11}$/.test(formData.phone.replace(/\D/g, ''))) newErrors.phone = 'Invalid phone number';
    }

    if (stepNumber === 2) {
      if (!formData.address) newErrors.address = 'Address is required';
      if (!formData.city) newErrors.city = 'City is required';
      if (!formData.state) newErrors.state = 'Province is required';
      if (!formData.postalCode) newErrors.postalCode = 'Postal code is required';
    }

    if (stepNumber === 3) {
      if (!formData.paymentMethod) {
        newErrors.paymentMethod = 'Please select a payment method';
      }
      if ((formData.paymentMethod === 'jazzcash' || formData.paymentMethod === 'easypaisa') && !paymentDetails.walletPhone) {
        newErrors.walletPhone = 'Wallet phone number is required';
      }
      if (formData.paymentMethod === 'bank_transfer') {
        if (!paymentDetails.selectedBank) newErrors.selectedBank = 'Please select a bank';
        if (!paymentDetails.transactionReference) newErrors.transactionReference = 'Transaction reference is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const initiatePayment = async (orderId: string): Promise<{ success: boolean; transactionId?: string; redirectUrl?: string; error?: string }> => {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';

      const response = await fetch(`${supabaseUrl}/functions/v1/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'initiate',
          paymentMethod: formData.paymentMethod,
          orderId,
          amount: total,
          customerPhone: formData.phone,
          customerEmail: formData.email,
          bankName: formData.paymentMethod === 'bank_transfer' ? paymentDetails.selectedBank : undefined,
          accountTitle: formData.paymentMethod === 'bank_transfer' ? paymentDetails.accountTitle : undefined,
          transactionDate: formData.paymentMethod === 'bank_transfer' ? paymentDetails.transactionDate : undefined,
          paymentScreenshot: paymentDetails.proofFile ? URL.createObjectURL(paymentDetails.proofFile) : undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        return { success: true, transactionId: data.data?.transactionId, redirectUrl: data.data?.paymentUrl };
      }
      return { success: false, error: data.error || 'Payment initiation failed' };
    } catch (error) {
      return { success: false, error: 'Payment service unavailable' };
    }
  };

  const handlePlaceOrder = async () => {
    if (!validateStep(3)) return;

    setLoading(true);

    try {
      const orderNumber = `CC-${Date.now().toString().slice(-10)}`;

      const shippingAddress = {
        full_name: `${formData.firstName} ${formData.lastName}`,
        phone: formData.phone,
        address_line1: formData.address,
        address_line2: formData.apartment,
        city: formData.city,
        state: formData.state,
        postal_code: formData.postalCode,
        country: formData.country,
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || undefined,
          order_number: orderNumber,
          status: formData.paymentMethod === 'cod' ? 'confirmed' : 'pending',
          payment_status: 'pending',
          payment_method: formData.paymentMethod,
          subtotal,
          tax,
          shipping,
          total,
          shipping_address: shippingAddress,
          notes: formData.notes,
        })
        .select()
        .single();

      if (orderError || !order) {
        throw new Error('Failed to create order');
      }

      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        product_image: item.product.primary_image,
        quantity: item.quantity,
        unit_price: item.product.sale_price || item.product.price,
        total_price: (item.product.sale_price || item.product.price) * item.quantity,
        customization_details: item.customizationDetails,
        is_custom_order: item.isCustomItem,
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

      if (itemsError) {
        throw new Error('Failed to create order items');
      }

      const paymentResult = await initiatePayment(order.id);

      if (!paymentResult.success) {
        toast.error(paymentResult.error || 'Payment initiation failed');
        setLoading(false);
        return;
      }

      if (paymentResult.transactionId) {
        await supabase
          .from('orders')
          .update({ payment_transaction_id: paymentResult.transactionId })
          .eq('id', order.id);
      }

      await clearCart();

      if (paymentResult.redirectUrl && formData.paymentMethod !== 'cod' && formData.paymentMethod !== 'bank_transfer') {
        router.push(`/payment?order=${orderNumber}&method=${formData.paymentMethod}&txn=${paymentResult.transactionId}`);
      } else {
        router.push(`/order-confirmation?order=${orderNumber}`);
      }
    } catch (error) {
      console.error('Order error:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: 1, title: 'Contact', icon: User },
    { id: 2, title: 'Shipping', icon: Truck },
    { id: 3, title: 'Payment', icon: CreditCard },
  ];

  const pakistaniStates = [
    'Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan',
    'Gilgit-Baltistan', 'Azad Kashmir', 'Islamabad Capital Territory'
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container-luxury py-8">
        <nav className="flex items-center gap-2 text-sm mb-8">
          <Link href="/" className="text-text-muted hover:text-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 text-text-muted" />
          <Link href="/cart" className="text-text-muted hover:text-primary transition-colors">
            Cart
          </Link>
          <ChevronRight className="w-4 h-4 text-text-muted" />
          <span className="text-primary font-medium">Checkout</span>
        </nav>

        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-4">
            {steps.map((s, index) => (
              <div key={s.id} className="flex items-center gap-4">
                <div
                  className={`flex items-center gap-2 ${
                    step >= s.id ? 'text-primary' : 'text-text-muted'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      step > s.id
                        ? 'bg-primary text-white'
                        : step === s.id
                        ? 'bg-accent/20 text-primary'
                        : 'bg-border'
                    }`}
                  >
                    {step > s.id ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <s.icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className="font-medium hidden sm:block">{s.title}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 ${step > s.id ? 'bg-primary' : 'bg-border'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-2xl p-6 md:p-8 shadow-soft"
            >
              {step === 1 && (
                <ContactStep
                  formData={formData}
                  setFormData={setFormData}
                  errors={errors}
                />
              )}
              {step === 2 && (
                <ShippingStep
                  formData={formData}
                  setFormData={setFormData}
                  errors={errors}
                  states={pakistaniStates}
                />
              )}
              {step === 3 && (
                <PaymentStep
                  formData={formData}
                  setFormData={setFormData}
                  paymentDetails={paymentDetails}
                  setPaymentDetails={setPaymentDetails}
                  bankAccounts={bankAccounts}
                  paymentGateways={selectedGateways}
                  errors={errors}
                  total={total}
                  formatPrice={formatPrice}
                />
              )}

              <div className="flex justify-between mt-8 pt-6 border-t border-border">
                {step > 1 && (
                  <button onClick={() => setStep(step - 1)} className="btn-secondary">
                    Back
                  </button>
                )}
                {step < 3 ? (
                  <button onClick={handleNextStep} className="btn-primary ml-auto">
                    Continue
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </button>
                ) : (
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="btn-primary ml-auto disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                        Processing...
                      </>
                    ) : (
                      `Place Order - ${formatPrice(total)}`
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-soft sticky top-24">
              <h2 className="font-semibold text-primary mb-4">Order Summary</h2>

              <div className="max-h-64 overflow-y-auto space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-background flex-shrink-0">
                      <img
                        src={item.product.primary_image || (item.product.images?.[0] as string)}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-primary line-clamp-1">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-text-muted">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-primary">
                      {formatPrice((item.product.sale_price || item.product.price) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600' : ''}>
                    {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Tax (GST)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 mt-4">
                <div className="flex justify-between">
                  <span className="font-semibold text-primary">Total</span>
                  <span className="font-bold text-primary text-lg">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-accent/10 rounded-lg flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" />
                <p className="text-xs text-text-light">
                  Your payment information is secure and encrypted
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactStep({
  formData,
  setFormData,
  errors,
}: {
  formData: any;
  setFormData: any;
  errors: Record<string, string>;
}) {
  return (
    <div>
      <h2 className="heading-md mb-6 flex items-center gap-3">
        <User className="w-6 h-6 text-accent" />
        Contact Information
      </h2>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text mb-2">First Name *</label>
          <input
            type="text"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            className={`input-luxury ${errors.firstName ? 'border-red-500' : ''}`}
            placeholder="Ahmed"
          />
          {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-2">Last Name *</label>
          <input
            type="text"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            className={`input-luxury ${errors.lastName ? 'border-red-500' : ''}`}
            placeholder="Khan"
          />
          {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-2">Email *</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={`input-luxury ${errors.email ? 'border-red-500' : ''}`}
            placeholder="ahmed@example.com"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-2">Phone Number *</label>
          <div className="flex">
            <span className="flex items-center px-3 bg-background rounded-l-xl border border-r-0 border-border text-text-muted">
              +92
            </span>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 11) })}
              className={`input-luxury rounded-l-none ${errors.phone ? 'border-red-500' : ''}`}
              placeholder="3001234567"
            />
          </div>
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>
      </div>
    </div>
  );
}

function ShippingStep({
  formData,
  setFormData,
  errors,
  states,
}: {
  formData: any;
  setFormData: any;
  errors: Record<string, string>;
  states: string[];
}) {
  return (
    <div>
      <h2 className="heading-md mb-6 flex items-center gap-3">
        <Truck className="w-6 h-6 text-accent" />
        Shipping Address
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text mb-2">Street Address *</label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className={`input-luxury ${errors.address ? 'border-red-500' : ''}`}
            placeholder="House 123, Street 4, Sector F-7"
          />
          {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-2">Apartment, suite, etc. (Optional)</label>
          <input
            type="text"
            value={formData.apartment}
            onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
            className="input-luxury"
            placeholder="Apartment 5B"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-text mb-2">City *</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className={`input-luxury ${errors.city ? 'border-red-500' : ''}`}
              placeholder="Rawalpindi"
            />
            {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-2">Province *</label>
            <select
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className={`input-luxury ${errors.state ? 'border-red-500' : ''}`}
            >
              <option value="">Select Province</option>
              {states.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
            {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-2">Postal Code *</label>
            <input
              type="text"
              value={formData.postalCode}
              onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
              className={`input-luxury ${errors.postalCode ? 'border-red-500' : ''}`}
              placeholder="54000"
              maxLength={6}
            />
            {errors.postalCode && <p className="text-red-500 text-xs mt-1">{errors.postalCode}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text mb-2">Order Notes (Optional)</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="input-luxury resize-none h-20"
            placeholder="Special instructions for delivery..."
          />
        </div>
      </div>
    </div>
  );
}

function PaymentStep({
  formData,
  setFormData,
  paymentDetails,
  setPaymentDetails,
  bankAccounts,
  paymentGateways,
  errors,
  total,
  formatPrice,
}: {
  formData: any;
  setFormData: any;
  paymentDetails: any;
  setPaymentDetails: any;
  bankAccounts: BankAccount[];
  paymentGateways: typeof PAYMENT_METHODS;
  errors: Record<string, string>;
  total: number;
  formatPrice: (price: number) => string;
}) {
  const selectedMethod = paymentGateways.find((m) => m.id === formData.paymentMethod);

  return (
    <div>
      <h2 className="heading-md mb-6 flex items-center gap-3">
        <CreditCard className="w-6 h-6 text-accent" />
        Payment Method
      </h2>

      <div className="space-y-4 mb-6">
        {paymentGateways.map((method) => (
          <button
            type="button"
            key={method.id}
            onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
            className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-4 ${
              formData.paymentMethod === method.id
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            }`}
          >
            <div className={`w-12 h-12 rounded-xl ${method.lightColor} flex items-center justify-center`}>
              <method.icon className={`w-6 h-6 ${method.textColor}`} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{method.name}</h3>
              <p className="text-sm text-text-muted">{method.description}</p>
            </div>
            {formData.paymentMethod === method.id && (
              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>

      {formData.paymentMethod === 'jazzcash' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 rounded-xl p-4 mb-4"
        >
          <h4 className="font-semibold text-red-800 mb-3">JazzCash Payment Details</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-text mb-2">JazzCash Account Number *</label>
              <div className="flex">
                <span className="flex items-center px-3 bg-white rounded-l-xl border border-r-0 border-border text-text-muted">
                  +92
                </span>
                <input
                  type="tel"
                  value={paymentDetails.walletPhone}
                  onChange={(e) => setPaymentDetails({ ...paymentDetails, walletPhone: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                  className={`input-luxury rounded-l-none ${errors.walletPhone ? 'border-red-500' : ''}`}
                  placeholder="3001234567"
                />
              </div>
              {errors.walletPhone && <p className="text-red-500 text-xs mt-1">{errors.walletPhone}</p>}
            </div>
            <p className="text-sm text-text-light">
              You will be redirected to JazzCash to complete the payment of {formatPrice(total)}
            </p>
          </div>
        </motion.div>
      )}

      {formData.paymentMethod === 'easypaisa' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 rounded-xl p-4 mb-4"
        >
          <h4 className="font-semibold text-green-800 mb-3">EasyPaisa Payment Details</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-text mb-2">EasyPaisa Account Number *</label>
              <div className="flex">
                <span className="flex items-center px-3 bg-white rounded-l-xl border border-r-0 border-border text-text-muted">
                  +92
                </span>
                <input
                  type="tel"
                  value={paymentDetails.walletPhone}
                  onChange={(e) => setPaymentDetails({ ...paymentDetails, walletPhone: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                  className={`input-luxury rounded-l-none ${errors.walletPhone ? 'border-red-500' : ''}`}
                  placeholder="3001234567"
                />
              </div>
              {errors.walletPhone && <p className="text-red-500 text-xs mt-1">{errors.walletPhone}</p>}
            </div>
            <p className="text-sm text-text-light">
              You will be redirected to EasyPaisa to complete the payment of {formatPrice(total)}
            </p>
          </div>
        </motion.div>
      )}

      {formData.paymentMethod === 'stripe' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-purple-50 rounded-xl p-4 mb-4"
        >
          <h4 className="font-semibold text-purple-800 mb-3">Card Details</h4>
          <p className="text-sm text-text-light">
            You will be redirected to a secure payment page to enter your card details.
          </p>
          <div className="flex items-center gap-2 mt-3 opacity-70">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/40px-Visa_Inc._logo.svg.png" alt="Visa" className="h-6" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/MasterCard_Logo.svg/40px-MasterCard_Logo.svg.png" alt="MasterCard" className="h-6" />
          </div>
        </motion.div>
      )}

      {formData.paymentMethod === 'bank_transfer' && bankAccounts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 rounded-xl p-4 mb-4"
        >
          <h4 className="font-semibold text-blue-800 mb-3">Bank Transfer Details</h4>

          <div className="space-y-4">
            <div className="bg-white rounded-lg p-4 space-y-3">
              {bankAccounts.map((bank) => (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => {
                    setPaymentDetails({ ...paymentDetails, selectedBank: bank.bank_name });
                  }}
                  className={`w-full flex justify-between items-center p-3 rounded-lg border-2 transition-colors ${
                    paymentDetails.selectedBank === bank.bank_name
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-primary">{bank.bank_name}</p>
                    <p className="text-xs text-text-muted">{bank.account_title}</p>
                    <p className="text-sm text-text-light font-mono mt-1">IBAN: {bank.iban}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-primary">{formatPrice(total)}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">Account Title</label>
                <input
                  type="text"
                  value={paymentDetails.accountTitle}
                  onChange={(e) => setPaymentDetails({ ...paymentDetails, accountTitle: e.target.value })}
                  className="input-luxury"
                  placeholder="Your account title at bank"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Transaction Reference *</label>
                  <input
                    type="text"
                    value={paymentDetails.transactionReference}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, transactionReference: e.target.value })}
                    className={`input-luxury ${errors.transactionReference ? 'border-red-500' : ''}`}
                    placeholder="Bank reference number"
                  />
                  {errors.transactionReference && <p className="text-red-500 text-xs mt-1">{errors.transactionReference}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Transfer Date</label>
                  <input
                    type="date"
                    value={paymentDetails.transactionDate}
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, transactionDate: e.target.value })}
                    className="input-luxury"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Payment Proof (Optional)</label>
                <div className="border-2 border-dashed border-border rounded-xl p-4 text-center">
                  <Upload className="w-8 h-8 text-text-muted mx-auto mb-2" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPaymentDetails({ ...paymentDetails, proofFile: e.target.files?.[0] || null })}
                    className="hidden"
                    id="proof-upload"
                  />
                  <label htmlFor="proof-upload" className="cursor-pointer">
                    <span className="text-accent font-medium">Upload screenshot</span>
                    <span className="text-sm text-text-muted block mt-1">
                      {paymentDetails.proofFile ? paymentDetails.proofFile.name : 'PNG, JPG up to 5MB'}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-blue-100 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-800">
                Your order will be processed after payment verification (24-48 hours).
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {formData.paymentMethod === 'cod' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 rounded-xl p-4 mb-4"
        >
          <h4 className="font-semibold text-amber-800 mb-3">Cash on Delivery</h4>
          <p className="text-sm text-text-light">
            Pay {formatPrice(total)} in cash when your order is delivered to your doorstep.
          </p>
          <div className="bg-white rounded-lg p-3 mt-4 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-text-light">
              <p>Please keep the exact amount ready for a smooth delivery experience.</p>
              <p className="mt-1">Additional PKR 50 may be charged for large orders.</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
