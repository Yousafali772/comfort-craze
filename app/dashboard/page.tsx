'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  User,
  Package,
  Heart,
  MapPin,
  Settings,
  LogOut,
  ChevronRight,
  Clock,
  CheckCircle,
  Truck,
  Calendar,
  Eye,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { supabase, Order, Address, CustomizationRequest } from '@/lib/supabase';
import { toast } from 'sonner';

const sidebarItems = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'customizations', label: 'Custom Orders', icon: Settings },
];

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [customizations, setCustomizations] = useState<CustomizationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    async function fetchUserData() {
      if (!user) return;
      setLoading(true);
      try {
        const [ordersRes, addressesRes, customsRes] = await Promise.all([
          supabase.from('orders').select('*, items:order_items(*)').eq('user_id', user.id).order('created_at', { ascending: false }),
          supabase.from('addresses').select('*').eq('user_id', user.id),
          supabase.from('customization_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        ]);

        if (ordersRes.data) setOrders(ordersRes.data);
        if (addressesRes.data) setAddresses(addressesRes.data);
        if (customsRes.data) setCustomizations(customsRes.data);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, [user, router]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'shipped': return <Truck className="w-5 h-5 text-blue-500" />;
      case 'processing': return <Clock className="w-5 h-5 text-yellow-500" />;
      default: return <Package className="w-5 h-5 text-text-muted" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'shipped': return 'bg-blue-100 text-blue-700';
      case 'processing': return 'bg-yellow-100 text-yellow-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="container-luxury section-padding">
        <div className="animate-pulse flex gap-8">
          <div className="w-64 h-96 bg-border rounded-2xl" />
          <div className="flex-1 h-96 bg-border rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container-luxury py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-24">
              <div className="text-center mb-6 pb-6 border-b border-border">
                <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <h2 className="font-semibold text-primary">{profile?.full_name || 'User'}</h2>
                <p className="text-sm text-text-muted">{user?.email}</p>
              </div>

              <nav className="space-y-1">
                {sidebarItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                      activeTab === item.id
                        ? 'bg-primary text-white'
                        : 'text-text-light hover:bg-background'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Sign Out</span>
                </button>
              </nav>
            </div>
          </aside>

          <main className="flex-1">
            {activeTab === 'overview' && (
              <OverviewTab
                orders={orders}
                addresses={addresses}
                customizations={customizations}
                formatPrice={formatPrice}
                getStatusColor={getStatusColor}
              />
            )}
            {activeTab === 'orders' && (
              <OrdersTab
                orders={orders}
                formatPrice={formatPrice}
                getStatusColor={getStatusColor}
                getStatusIcon={getStatusIcon}
              />
            )}
            {activeTab === 'wishlist' && <WishlistTab />}
            {activeTab === 'addresses' && (
              <AddressesTab
                addresses={addresses}
                setAddresses={setAddresses}
              />
            )}
            {activeTab === 'customizations' && (
              <CustomizationsTab
                customizations={customizations}
                formatPrice={formatPrice}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function OverviewTab({ orders, addresses, customizations, formatPrice, getStatusColor }: any) {
  const totalSpent = orders.reduce((sum: number, order: Order) => sum + order.total, 0);
  const recentOrders = orders.slice(0, 3);

  return (
    <div className="space-y-6">
      <h1 className="heading-md">Welcome Back!</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-soft p-6">
          <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center mb-4">
            <Package className="w-6 h-6 text-primary" />
          </div>
          <p className="text-3xl font-bold text-primary">{orders.length}</p>
          <p className="text-sm text-text-muted">Total Orders</p>
        </div>
        <div className="bg-white rounded-2xl shadow-soft p-6">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-primary">{orders.filter((o: Order) => o.status === 'delivered').length}</p>
          <p className="text-sm text-text-muted">Delivered</p>
        </div>
        <div className="bg-white rounded-2xl shadow-soft p-6">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
            <Settings className="w-6 h-6 text-primary" />
          </div>
          <p className="text-3xl font-bold text-primary">{customizations.length}</p>
          <p className="text-sm text-text-muted">Custom Orders</p>
        </div>
        <div className="bg-white rounded-2xl shadow-soft p-6">
          <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center mb-4">
            <MapPin className="w-6 h-6 text-primary" />
          </div>
          <p className="text-3xl font-bold text-primary">{addresses.length}</p>
          <p className="text-sm text-text-muted">Saved Addresses</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h2 className="font-semibold text-primary mb-4">Recent Orders</h2>
        {recentOrders.length === 0 ? (
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <p className="text-text-light">No orders yet</p>
            <Link href="/shop" className="btn-primary mt-4 inline-block">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order: Order) => (
              <div key={order.id} className="flex items-center justify-between p-4 bg-background rounded-xl">
                <div className="flex items-center gap-4">
                  <Package className="w-10 h-10 text-text-muted" />
                  <div>
                    <p className="font-medium text-primary">{order.order_number}</p>
                    <p className="text-sm text-text-muted">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                  <p className="font-medium text-primary mt-1">{formatPrice(order.total)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function OrdersTab({ orders, formatPrice, getStatusColor, getStatusIcon }: any) {
  return (
    <div className="space-y-6">
      <h1 className="heading-md">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-soft p-8 text-center">
          <Package className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="font-semibold text-primary text-lg mb-2">No orders yet</h3>
          <p className="text-text-light mb-6">Start shopping to see your orders here</p>
          <Link href="/shop" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: Order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-soft p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-4">
                  {getStatusIcon(order.status)}
                  <div>
                    <p className="font-semibold text-primary">{order.order_number}</p>
                    <p className="text-sm text-text-muted">
                      Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                  <button className="p-2 hover:bg-background rounded-lg transition-colors">
                    <Eye className="w-5 h-5 text-text-muted" />
                  </button>
                </div>
              </div>

              <div className="border-t border-border pt-4 flex justify-between items-center">
                <p className="text-sm text-text-muted">{(order as any).items?.length || 0} items</p>
                <p className="font-bold text-primary text-lg">{formatPrice(order.total)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function WishlistTab() {
  return (
    <div className="space-y-6">
      <h1 className="heading-md">My Wishlist</h1>
      <div className="bg-white rounded-2xl shadow-soft p-8 text-center">
        <Heart className="w-16 h-16 text-text-muted mx-auto mb-4" />
        <h3 className="font-semibold text-primary text-lg mb-2">Your wishlist is empty</h3>
        <p className="text-text-light mb-6">Save items you love by clicking the heart icon</p>
        <Link href="/shop" className="btn-primary">Browse Products</Link>
      </div>
    </div>
  );
}

function AddressesTab({ addresses, setAddresses }: { addresses: Address[]; setAddresses: (addresses: Address[]) => void }) {
  const [showForm, setShowForm] = useState(false);
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    type: 'home',
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    is_default_shipping: false,
  });
  const [saving, setSaving] = useState(false);

  const handleSaveAddress = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('addresses')
        .insert({ ...formData, user_id: user.id })
        .select();

      if (error) throw error;
      if (data) {
        setAddresses([...addresses, ...data]);
        setShowForm(false);
        setFormData({
          type: 'home',
          full_name: '',
          phone: '',
          address_line1: '',
          address_line2: '',
          city: '',
          state: '',
          postal_code: '',
          is_default_shipping: false,
        });
      }
    } catch (error) {
      console.error('Error saving address:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await supabase.from('addresses').delete().eq('id', id);
    setAddresses(addresses.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="heading-md">My Addresses</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          Add New Address
        </button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-soft p-6"
        >
          <h2 className="font-semibold text-primary mb-4">New Address</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="Full Name"
              className="input-luxury"
            />
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Phone Number"
              className="input-luxury"
              maxLength={10}
            />
            <input
              type="text"
              value={formData.address_line1}
              onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
              placeholder="Street Address"
              className="input-luxury md:col-span-2"
            />
            <input
              type="text"
              value={formData.address_line2}
              onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
              placeholder="Apartment, Suite (Optional)"
              className="input-luxury md:col-span-2"
            />
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="City"
              className="input-luxury"
            />
            <input
              type="text"
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              placeholder="State"
              className="input-luxury"
            />
            <input
              type="text"
              value={formData.postal_code}
              onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
              placeholder="Postal Code"
              className="input-luxury"
              maxLength={6}
            />
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="input-luxury"
            >
              <option value="home">Home</option>
              <option value="work">Work</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="flex gap-4 mt-6">
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSaveAddress} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </motion.div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {addresses.map((address) => (
          <div key={address.id} className="bg-white rounded-2xl shadow-soft p-6">
            <div className="flex justify-between items-start mb-3">
              <span className="px-3 py-1 bg-accent/20 text-primary text-sm font-medium rounded-full capitalize">
                {address.type}
              </span>
              <button
                onClick={() => handleDeleteAddress(address.id)}
                className="text-red-500 text-sm hover:underline"
              >
                Delete
              </button>
            </div>
            <p className="font-semibold text-primary">{address.full_name}</p>
            <p className="text-text-light text-sm mt-1">{address.phone}</p>
            <p className="text-text-light text-sm mt-2">
              {address.address_line1}
              {address.address_line2 && <>, {address.address_line2}</>}
              <br />
              {address.city}, {address.state} {address.postal_code}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomizationsTab({ customizations, formatPrice }: { customizations: CustomizationRequest[]; formatPrice: (price: number) => string }) {
  return (
    <div className="space-y-6">
      <h1 className="heading-md">Custom Orders</h1>

      {customizations.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-soft p-8 text-center">
          <Settings className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="font-semibold text-primary text-lg mb-2">No custom orders yet</h3>
          <p className="text-text-light mb-6">Design your dream sofa with our customization options</p>
          <Link href="/customize" className="btn-primary">Start Customizing</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {customizations.map((custom) => (
            <div key={custom.id} className="bg-white rounded-2xl shadow-soft p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-semibold text-primary">{custom.sofa_type} - Custom Sofa</p>
                  <p className="text-sm text-text-muted">
                    {new Date(custom.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                  custom.status === 'completed' ? 'bg-green-100 text-green-700' :
                  custom.status === 'in_production' ? 'bg-blue-100 text-blue-700' :
                  custom.status === 'quoted' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {custom.status.replace('_', ' ')}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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
                  <p className="text-text-muted">Price</p>
                  <p className="font-medium text-primary">{formatPrice(custom.quoted_price || custom.estimated_price || 0)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
