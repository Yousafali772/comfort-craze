'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  FileText,
  Star,
  Tag,
  MessageCircle,
  ChevronRight,
  TrendingUp,
  DollarSign,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  CreditCard,
  Download,
  RefreshCw,
  AlertCircle,
  Search,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { supabase, Order, Product, CustomizationRequest, PaymentTransaction } from '@/lib/supabase';

const adminNav = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'customizations', label: 'Custom Orders', icon: Settings },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'coupons', label: 'Coupons', icon: Tag },
  { id: 'blogs', label: 'Blogs', icon: FileText },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { user, profile, isAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    pendingCustomizations: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [pendingCustoms, setPendingCustoms] = useState<CustomizationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function fetchStats() {
      if (!user) return;

      const [ordersRes, customsRes, customersRes] = await Promise.all([
        supabase.from('orders').select('id, total, status'),
        supabase.from('customization_requests').select('*').eq('status', 'pending'),
        supabase.from('profiles').select('id'),
      ]);

      const totalRevenue = ordersRes.data?.reduce((sum, o) => sum + (o.status !== 'cancelled' ? o.total : 0), 0) || 0;

      setStats({
        totalOrders: ordersRes.data?.length || 0,
        totalRevenue,
        totalCustomers: customersRes.data?.length || 0,
        pendingCustomizations: customsRes.data?.length || 0,
      });

      const { data: recent } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      if (recent) setRecentOrders(recent);

      if (customsRes.data) setPendingCustoms(customsRes.data);

      setLoading(false);
    }

    if (isAdmin) {
      fetchStats();
    }
  }, [user, isAdmin]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="heading-md text-primary mb-4">Access Denied</h1>
          <p className="text-text-light mb-6">You don&apos;t have admin privileges</p>
          <Link href="/" className="btn-primary">Go Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <aside className="w-64 min-h-screen bg-white border-r border-border sticky top-0">
          <div className="p-6">
            <Link href="/">
              <h1 className="font-playfair text-xl font-bold text-primary">
                COMFORT <span className="text-accent">CRAZE</span>
              </h1>
              <p className="text-xs text-text-muted mt-1">Admin Panel</p>
            </Link>
          </div>

          <nav className="px-3">
            {adminNav.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-colors ${
                  activeTab === item.id
                    ? 'bg-primary text-white'
                    : 'text-text-light hover:bg-background'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-8">
          {activeTab === 'dashboard' && (
            <DashboardTab
              stats={stats}
              recentOrders={recentOrders}
              pendingCustoms={pendingCustoms}
              formatPrice={formatPrice}
            />
          )}
          {activeTab === 'orders' && <OrdersAdminTab formatPrice={formatPrice} />}
          {activeTab === 'payments' && <PaymentsAdminTab formatPrice={formatPrice} />}
          {activeTab === 'products' && <ProductsAdminTab />}
          {activeTab === 'customizations' && (
            <CustomizationsAdminTab
              pendingCustoms={pendingCustoms}
              formatPrice={formatPrice}
              setPendingCustoms={setPendingCustoms}
            />
          )}
          {activeTab !== 'dashboard' && activeTab !== 'orders' && activeTab !== 'payments' && activeTab !== 'products' && activeTab !== 'customizations' && (
            <PlaceholderTab tab={activeTab} />
          )}
        </main>
      </div>
    </div>
  );
}

function DashboardTab({ stats, recentOrders, pendingCustoms, formatPrice }: { stats: { totalOrders: number; totalRevenue: number; totalCustomers: number; pendingCustomizations: number }; recentOrders: Order[]; pendingCustoms: CustomizationRequest[]; formatPrice: (price: number) => string }) {
  return (
    <div>
      <h1 className="heading-lg mb-8">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: stats.totalOrders, icon: Package, color: 'bg-blue-100 text-blue-600' },
          { label: 'Revenue', value: formatPrice(stats.totalRevenue), icon: DollarSign, color: 'bg-green-100 text-green-600' },
          { label: 'Customers', value: stats.totalCustomers, icon: Users, color: 'bg-purple-100 text-purple-600' },
          { label: 'Pending Custom', value: stats.pendingCustomizations, icon: Settings, color: 'bg-yellow-100 text-yellow-600' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl shadow-soft p-6">
            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-3xl font-bold text-primary">{stat.value}</p>
            <p className="text-sm text-text-muted mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-soft p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-semibold text-primary">Recent Orders</h2>
            <button className="text-sm text-accent">View All</button>
          </div>
          <div className="space-y-4">
            {recentOrders.length === 0 ? (
              <p className="text-center text-text-muted py-8">No orders yet</p>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-background rounded-xl">
                  <div className="flex items-center gap-3">
                    <Package className="w-10 h-10 text-text-muted" />
                    <div>
                      <p className="font-medium text-primary">{order.order_number}</p>
                      <p className="text-sm text-text-muted">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-primary">{formatPrice(order.total)}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-soft p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-semibold text-primary">Pending Customizations</h2>
            <button className="text-sm text-accent">View All</button>
          </div>
          <div className="space-y-4">
            {pendingCustoms.length === 0 ? (
              <p className="text-center text-text-muted py-8">No pending requests</p>
            ) : (
              pendingCustoms.slice(0, 5).map((custom) => (
                <div key={custom.id} className="flex items-center justify-between p-4 bg-background rounded-xl">
                  <div className="flex items-center gap-3">
                    <Settings className="w-10 h-10 text-text-muted" />
                    <div>
                      <p className="font-medium text-primary">{custom.sofa_type}</p>
                      <p className="text-sm text-text-muted">
                        {custom.fabric_type} - {custom.fabric_color}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-primary">
                      {formatPrice(custom.estimated_price || 0)}
                    </p>
                    <span className="text-xs text-yellow-600">Pending Quote</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrdersAdminTab({ formatPrice }: { formatPrice: (price: number) => string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    async function fetchOrders() {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setOrders(data);
    }
    fetchOrders();
  }, []);

  const filteredOrders = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const updateStatus = async (orderId: string, newStatus: string) => {
    await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    setOrders(orders.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="heading-lg">Orders</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-luxury"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <table className="w-full">
          <thead className="bg-background">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Order</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Date</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Status</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Payment</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-text-muted">Total</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-text-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-background/50">
                <td className="px-6 py-4">
                  <p className="font-medium text-primary">{order.order_number}</p>
                </td>
                <td className="px-6 py-4 text-text-light">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className={`text-sm px-3 py-1 rounded-full border-0 ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-sm px-3 py-1 rounded-full ${
                    order.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                    order.payment_status === 'failed' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {order.payment_status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-medium text-primary">
                  {formatPrice(order.total)}
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-accent hover:text-primary transition-colors">
                    <Eye className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductsAdminTab() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function fetchProducts() {
      const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      if (data) setProducts(data);
    }
    fetchProducts();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="heading-lg">Products</h1>
        <button className="btn-primary">Add Product</button>
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <table className="w-full">
          <thead className="bg-background">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Product</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Category</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Price</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Stock</th>
              <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Status</th>
              <th className="px-6 py-4 text-right text-sm font-medium text-text-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-background/50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.primary_image || (product.images?.[0] as string)}
                      alt={product.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <p className="font-medium text-primary">{product.name}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-text-light">{product.category_id || '-'}</td>
                <td className="px-6 py-4 text-text-light">
                  Rs {product.price.toLocaleString()}
                  {product.sale_price && (
                    <span className="ml-2 text-xs text-green-600">Sale: Rs {product.sale_price.toLocaleString()}</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`text-sm ${
                    product.stock_quantity < 5 ? 'text-red-500' : 'text-text-light'
                  }`}>
                    {product.stock_quantity}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-sm px-3 py-1 rounded-full ${
                    product.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {product.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-accent hover:text-primary transition-colors">
                    <Eye className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentsAdminTab({ formatPrice }: { formatPrice: (price: number) => string }) {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('payment_transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setTransactions(data as PaymentTransaction[]);
    }
    setLoading(false);
  };

  const filteredTransactions = transactions.filter((t) => {
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || t.payment_method === methodFilter;
    const matchesSearch = !searchQuery ||
      t.transaction_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.order_id?.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesDate = true;
    if (dateRange.start) {
      matchesDate = new Date(t.created_at) >= new Date(dateRange.start);
    }
    if (dateRange.end && matchesDate) {
      matchesDate = new Date(t.created_at) <= new Date(dateRange.end + 'T23:59:59');
    }

    return matchesStatus && matchesMethod && matchesSearch && matchesDate;
  });

  const stats = {
    total: transactions.length,
    pending: transactions.filter((t) => t.status === 'pending').length,
    paid: transactions.filter((t) => t.status === 'paid').length,
    failed: transactions.filter((t) => t.status === 'failed').length,
    totalAmount: transactions.filter((t) => t.status === 'paid').reduce((sum, t) => sum + (t.amount || 0), 0),
  };

  const exportTransactions = () => {
    const csvContent = [
      ['Transaction ID', 'Order ID', 'Payment Method', 'Amount', 'Status', 'Created At', 'Verified At'].join(','),
      ...filteredTransactions.map((t) => [
        t.transaction_id,
        t.order_id,
        t.payment_method,
        t.amount,
        t.status,
        t.created_at,
        t.verified_at || '',
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment_transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const verifyTransaction = async (id: string) => {
    const { error } = await supabase
      .from('payment_transactions')
      .update({
        status: 'paid',
        callback_verified: true,
        verified_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (!error) {
      await fetchTransactions();
    }
  };

  const markAsRefunded = async (id: string) => {
    const { error } = await supabase
      .from('payment_transactions')
      .update({
        status: 'refunded',
        refunded_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (!error) {
      await fetchTransactions();
    }
  };

  const generateInvoice = (transaction: PaymentTransaction) => {
    const invoiceContent = `
COMFORT CRAZE - INVOICE
=======================
Invoice No: INV-${transaction.transaction_id?.slice(-8) || '00000000'}
Date: ${new Date(transaction.created_at).toLocaleDateString()}

Transaction ID: ${transaction.transaction_id}
Order ID: ${transaction.order_id}
Payment Method: ${transaction.payment_method?.toUpperCase()}

Amount: Rs ${transaction.amount?.toLocaleString() || 0}
Currency: ${transaction.currency}
Status: ${transaction.status?.toUpperCase()}

Thank you for your business!
    `.trim();

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice_${transaction.transaction_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const paymentMethods: Record<string, string> = {
    jazzcash: 'JazzCash',
    easypaisa: 'EasyPaisa',
    bank_transfer: 'Bank Transfer',
    cod: 'Cash on Delivery',
    stripe: 'Stripe',
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="heading-lg">Payment Transactions</h1>
        <div className="flex gap-3">
          <button onClick={fetchTransactions} className="btn-secondary gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button onClick={exportTransactions} className="btn-primary gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-soft p-4">
          <p className="text-sm text-text-muted">Total</p>
          <p className="text-2xl font-bold text-primary">{stats.total}</p>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4">
          <p className="text-sm text-yellow-700">Pending</p>
          <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4">
          <p className="text-sm text-green-700">Paid</p>
          <p className="text-2xl font-bold text-green-700">{stats.paid}</p>
        </div>
        <div className="bg-red-50 rounded-xl p-4">
          <p className="text-sm text-red-700">Failed</p>
          <p className="text-2xl font-bold text-red-700">{stats.failed}</p>
        </div>
        <div className="bg-primary/10 rounded-xl p-4">
          <p className="text-sm text-primary">Total Revenue</p>
          <p className="text-2xl font-bold text-primary">Rs {stats.totalAmount.toLocaleString()}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-soft p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm text-text-muted mb-1">Search</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Transaction ID or Order ID"
                className="input-luxury pl-10 w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-text-muted mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-luxury"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-text-muted mb-1">Method</label>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="input-luxury"
            >
              <option value="all">All Methods</option>
              <option value="jazzcash">JazzCash</option>
              <option value="easypaisa">EasyPaisa</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cod">COD</option>
              <option value="stripe">Stripe</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-text-muted mb-1">From</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="block text-sm text-text-muted mb-1">To</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-primary" />
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-background">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Transaction</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Order</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Method</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Amount</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Status</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-text-muted">Date</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-text-muted">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-text-muted">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-background/50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-primary text-sm">{transaction.transaction_id}</p>
                      {transaction.pp_payment_id && (
                        <p className="text-xs text-text-muted">{transaction.pp_payment_id}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/dashboard?tab=orders`} className="text-accent hover:text-primary text-sm">
                        {transaction.order_id?.slice(0, 8)}...
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                        {paymentMethods[transaction.payment_method || ''] || transaction.payment_method}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium">
                      Rs {transaction.amount?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                        transaction.status === 'paid' ? 'bg-green-100 text-green-700' :
                        transaction.status === 'failed' ? 'bg-red-100 text-red-700' :
                        transaction.status === 'refunded' ? 'bg-purple-100 text-purple-700' :
                        transaction.status === 'expired' ? 'bg-orange-100 text-orange-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {transaction.status?.toUpperCase()}
                      </span>
                      {transaction.callback_verified && (
                        <CheckCircle className="w-3 h-3 text-green-500 inline ml-1" />
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-text-light">
                      {new Date(transaction.created_at).toLocaleDateString()}
                      {transaction.verified_at && (
                        <p className="text-xs text-green-600">
                          Verified: {new Date(transaction.verified_at).toLocaleDateString()}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => generateInvoice(transaction)}
                          className="p-2 hover:bg-background rounded-lg transition-colors"
                          title="Generate Invoice"
                        >
                          <FileText className="w-4 h-4 text-text-muted" />
                        </button>
                        {transaction.status === 'pending' && transaction.payment_method === 'bank_transfer' && (
                          <button
                            onClick={() => verifyTransaction(transaction.id)}
                            className="p-2 hover:bg-green-100 rounded-lg transition-colors"
                            title="Manual Verify"
                          >
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          </button>
                        )}
                        {transaction.status === 'paid' && (
                          <button
                            onClick={() => markAsRefunded(transaction.id)}
                            className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                            title="Refund"
                          >
                            <RefreshCw className="w-4 h-4 text-red-600" />
                          </button>
                        )}
                        <button
                          className="p-2 hover:bg-background rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 text-text-muted" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function CustomizationsAdminTab({
  pendingCustoms,
  formatPrice,
  setPendingCustoms,
}: {
  pendingCustoms: CustomizationRequest[];
  formatPrice: (price: number) => string;
  setPendingCustoms: (customs: CustomizationRequest[]) => void;
}) {
  const [activeFilter, setActiveFilter] = useState('pending');

  useEffect(() => {
    async function fetchCustoms() {
      const { data } = await supabase
        .from('customization_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setPendingCustoms(data);
    }
    fetchCustoms();
  }, [setPendingCustoms]);

  const filtered = activeFilter === 'all'
    ? pendingCustoms
    : pendingCustoms.filter((c) => c.status === activeFilter);

  const updateQuote = async (id: string, quotedPrice: number, leadTime: number) => {
    await supabase
      .from('customization_requests')
      .update({ quoted_price: quotedPrice, lead_time_days: leadTime, status: 'quoted' })
      .eq('id', id);
    setPendingCustoms(pendingCustoms.map((c) =>
      c.id === id ? { ...c, quoted_price: quotedPrice, lead_time_days: leadTime, status: 'quoted' } : c
    ));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="heading-lg">Customization Requests</h1>
        <select
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value)}
          className="input-luxury"
        >
          <option value="all">All Requests</option>
          <option value="pending">Pending</option>
          <option value="quoted">Quoted</option>
          <option value="confirmed">Confirmed</option>
          <option value="in_production">In Production</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((custom) => (
          <div key={custom.id} className="bg-white rounded-2xl shadow-soft p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-semibold text-primary text-lg">{custom.sofa_type} - Custom Sofa</h3>
                <p className="text-sm text-text-muted">
                  Requested: {new Date(custom.created_at).toLocaleDateString()}
                </p>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                custom.status === 'completed' ? 'bg-green-100 text-green-700' :
                custom.status === 'in_production' ? 'bg-blue-100 text-blue-700' :
                custom.status === 'quoted' ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {custom.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
              <div>
                <p className="text-text-muted">Fabric</p>
                <p className="font-medium">{custom.fabric_type}</p>
              </div>
              <div>
                <p className="text-text-muted">Color</p>
                <p className="font-medium">{custom.fabric_color}</p>
              </div>
              <div>
                <p className="text-text-muted">Foam</p>
                <p className="font-medium">{custom.foam_type}</p>
              </div>
              <div>
                <p className="text-text-muted">Legs</p>
                <p className="font-medium">{custom.leg_type}</p>
              </div>
              <div>
                <p className="text-text-muted">Est. Price</p>
                <p className="font-medium">{formatPrice(custom.estimated_price || 0)}</p>
              </div>
              <div>
                <p className="text-text-muted">Quote</p>
                <p className="font-medium">{custom.quoted_price ? formatPrice(custom.quoted_price) : '-'}</p>
              </div>
            </div>

            {custom.status === 'pending' && (
              <div className="mt-4 pt-4 border-t border-border flex gap-3">
                <input
                  type="number"
                  placeholder="Quoted Price"
                  className="input-luxury w-40"
                  id={`price-${custom.id}`}
                />
                <input
                  type="number"
                  placeholder="Lead Time (days)"
                  className="input-luxury w-40"
                  id={`lead-${custom.id}`}
                />
                <button
                  onClick={() => {
                    const price = document.getElementById(`price-${custom.id}`) as HTMLInputElement;
                    const lead = document.getElementById(`lead-${custom.id}`) as HTMLInputElement;
                    if (price?.value && lead?.value) {
                      updateQuote(custom.id, Number(price.value), Number(lead.value));
                    }
                  }}
                  className="btn-primary text-sm"
                >
                  Send Quote
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function PlaceholderTab({ tab }: { tab: string }) {
  return (
    <div>
      <h1 className="heading-lg mb-8 capitalize">{tab}</h1>
      <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
        <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Settings className="w-8 h-8 text-primary" />
        </div>
        <h2 className="font-semibold text-primary mb-2">Coming Soon</h2>
        <p className="text-text-light">This section is under development</p>
      </div>
    </div>
  );
}
