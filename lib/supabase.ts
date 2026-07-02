import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          role: 'customer' | 'admin';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: 'customer' | 'admin';
        };
        Update: {
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          role?: 'customer' | 'admin';
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          parent_id: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          display_order?: number;
          is_active?: boolean;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          display_order?: number;
          is_active?: boolean;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          sku: string | null;
          description: string | null;
          short_description: string | null;
          price: number;
          sale_price: number | null;
          cost_price: number | null;
          images: Json[];
          primary_image: string | null;
          category_id: string | null;
          featured: boolean;
          best_seller: boolean;
          new_arrival: boolean;
          stock_quantity: number;
          low_stock_threshold: number;
          specifications: Json;
          dimensions: Json;
          material: string | null;
          fabric: string | null;
          foam_type: string | null;
          wood_type: string | null;
          warranty_years: number;
          delivery_days: number;
          is_active: boolean;
          is_customizable: boolean;
          avg_rating: number;
          review_count: number;
          seo_title: string | null;
          seo_description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          slug: string;
          sku?: string | null;
          description?: string | null;
          short_description?: string | null;
          price: number;
          sale_price?: number | null;
          cost_price?: number | null;
          images?: Json[];
          primary_image?: string | null;
          category_id?: string | null;
          featured?: boolean;
          best_seller?: boolean;
          new_arrival?: boolean;
          stock_quantity?: number;
          low_stock_threshold?: number;
          specifications?: Json;
          dimensions?: Json;
          material?: string | null;
          fabric?: string | null;
          foam_type?: string | null;
          wood_type?: string | null;
          warranty_years?: number;
          delivery_days?: number;
          is_active?: boolean;
          is_customizable?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Update: {
          name?: string;
          slug?: string;
          sku?: string | null;
          description?: string | null;
          short_description?: string | null;
          price?: number;
          sale_price?: number | null;
          cost_price?: number | null;
          images?: Json[];
          primary_image?: string | null;
          category_id?: string | null;
          featured?: boolean;
          best_seller?: boolean;
          new_arrival?: boolean;
          stock_quantity?: number;
          low_stock_threshold?: number;
          specifications?: Json;
          dimensions?: Json;
          material?: string | null;
          fabric?: string | null;
          foam_type?: string | null;
          wood_type?: string | null;
          warranty_years?: number;
          delivery_days?: number;
          is_active?: boolean;
          is_customizable?: boolean;
          avg_rating?: number;
          review_count?: number;
          seo_title?: string | null;
          seo_description?: string | null;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          order_number: string;
          status: string;
          payment_status: string;
          payment_method: string | null;
          stripe_payment_intent_id: string | null;
          subtotal: number;
          tax: number;
          shipping: number;
          discount: number;
          total: number;
          coupon_id: string | null;
          shipping_address: Json;
          billing_address: Json | null;
          notes: string | null;
          tracking_number: string | null;
          delivered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          order_number?: string;
          status?: string;
          payment_status?: string;
          payment_method?: string | null;
          stripe_payment_intent_id?: string | null;
          subtotal: number;
          tax?: number;
          shipping?: number;
          discount?: number;
          total: number;
          coupon_id?: string | null;
          shipping_address: Json;
          billing_address?: Json | null;
          notes?: string | null;
          tracking_number?: string | null;
        };
        Update: {
          status?: string;
          payment_status?: string;
          payment_method?: string | null;
          stripe_payment_intent_id?: string | null;
          subtotal?: number;
          tax?: number;
          shipping?: number;
          discount?: number;
          total?: number;
          coupon_id?: string | null;
          billing_address?: Json | null;
          notes?: string | null;
          tracking_number?: string | null;
          delivered_at?: string | null;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          variant_id: string | null;
          product_name: string;
          product_image: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          customization_details: Json | null;
          is_custom_order: boolean;
          created_at: string;
        };
        Insert: {
          order_id: string;
          product_id?: string | null;
          variant_id?: string | null;
          product_name: string;
          product_image?: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          customization_details?: Json | null;
          is_custom_order?: boolean;
        };
        Update: {
          quantity?: number;
          unit_price?: number;
          total_price?: number;
          customization_details?: Json | null;
        };
      };
      customization_requests: {
        Row: {
          id: string;
          user_id: string;
          product_id: string | null;
          order_id: string | null;
          sofa_type: string | null;
          dimensions: Json;
          fabric_type: string | null;
          fabric_color: string | null;
          foam_type: string | null;
          leg_type: string | null;
          stitching_style: string | null;
          cushion_style: string | null;
          extra_features: Json;
          special_instructions: string | null;
          reference_image_url: string | null;
          estimated_price: number | null;
          status: string;
          admin_notes: string | null;
          quoted_price: number | null;
          lead_time_days: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          product_id?: string | null;
          order_id?: string | null;
          sofa_type?: string | null;
          dimensions?: Json;
          fabric_type?: string | null;
          fabric_color?: string | null;
          foam_type?: string | null;
          leg_type?: string | null;
          stitching_style?: string | null;
          cushion_style?: string | null;
          extra_features?: Json;
          special_instructions?: string | null;
          reference_image_url?: string | null;
          estimated_price?: number | null;
          status?: string;
          admin_notes?: string | null;
          quoted_price?: number | null;
          lead_time_days?: number | null;
        };
        Update: {
          sofa_type?: string | null;
          dimensions?: Json;
          fabric_type?: string | null;
          fabric_color?: string | null;
          foam_type?: string | null;
          leg_type?: string | null;
          stitching_style?: string | null;
          cushion_style?: string | null;
          extra_features?: Json;
          special_instructions?: string | null;
          reference_image_url?: string | null;
          estimated_price?: number | null;
          status?: string;
          admin_notes?: string | null;
          quoted_price?: number | null;
          lead_time_days?: number | null;
        };
      };
      reviews: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          order_id: string | null;
          rating: number;
          title: string | null;
          content: string | null;
          images: Json;
          is_verified_purchase: boolean;
          is_approved: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          product_id: string;
          order_id?: string | null;
          rating: number;
          title?: string | null;
          content?: string | null;
          images?: Json;
          is_verified_purchase?: boolean;
          is_approved?: boolean;
        };
        Update: {
          rating?: number;
          title?: string | null;
          content?: string | null;
          images?: Json;
          is_approved?: boolean;
        };
      };
      wishlist: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          user_id?: string;
          product_id: string;
        };
        Update: {};
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          variant_id: string | null;
          quantity: number;
          customization_details: Json | null;
          is_custom_item: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          product_id: string;
          variant_id?: string | null;
          quantity?: number;
          customization_details?: Json | null;
          is_custom_item?: boolean;
        };
        Update: {
          quantity?: number;
          customization_details?: Json | null;
        };
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          type: 'percentage' | 'fixed';
          value: number;
          min_order_amount: number;
          max_discount: number | null;
          usage_limit: number | null;
          used_count: number;
          valid_from: string;
          valid_until: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          code: string;
          type: 'percentage' | 'fixed';
          value: number;
          min_order_amount?: number;
          max_discount?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          valid_from: string;
          valid_until: string;
          is_active?: boolean;
        };
        Update: {
          code?: string;
          type?: 'percentage' | 'fixed';
          value?: number;
          min_order_amount?: number;
          max_discount?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          valid_from?: string;
          valid_until?: string;
          is_active?: boolean;
        };
      };
      blogs: {
        Row: {
          id: string;
          title: string;
          slug: string;
          excerpt: string | null;
          content: string | null;
          featured_image: string | null;
          author_id: string | null;
          author_name: string | null;
          category: string | null;
          tags: Json;
          is_published: boolean;
          published_at: string | null;
          view_count: number;
          seo_title: string | null;
          seo_description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          title: string;
          slug: string;
          excerpt?: string | null;
          content?: string | null;
          featured_image?: string | null;
          author_id?: string | null;
          author_name?: string | null;
          category?: string | null;
          tags?: Json;
          is_published?: boolean;
          published_at?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
        };
        Update: {
          title?: string;
          slug?: string;
          excerpt?: string | null;
          content?: string | null;
          featured_image?: string | null;
          author_id?: string | null;
          author_name?: string | null;
          category?: string | null;
          tags?: Json;
          is_published?: boolean;
          published_at?: string | null;
          view_count?: number;
          seo_title?: string | null;
          seo_description?: string | null;
        };
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          is_default_shipping: boolean;
          is_default_billing: boolean;
          full_name: string;
          phone: string;
          address_line1: string;
          address_line2: string | null;
          city: string;
          state: string;
          postal_code: string;
          country: string;
          landmark: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          type?: string;
          is_default_shipping?: boolean;
          is_default_billing?: boolean;
          full_name: string;
          phone: string;
          address_line1: string;
          address_line2?: string | null;
          city: string;
          state: string;
          postal_code: string;
          country?: string;
          landmark?: string | null;
        };
        Update: {
          type?: string;
          is_default_shipping?: boolean;
          is_default_billing?: boolean;
          full_name?: string;
          phone?: string;
          address_line1?: string;
          address_line2?: string | null;
          city?: string;
          state?: string;
          postal_code?: string;
          country?: string;
          landmark?: string | null;
        };
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          subject: string | null;
          message: string;
          status: string;
          replied_at: string | null;
          created_at: string;
        };
        Insert: {
          name: string;
          email: string;
          phone?: string | null;
          subject?: string | null;
          message: string;
          status?: string;
        };
        Update: {
          status?: string;
          replied_at?: string | null;
        };
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          is_active: boolean;
          subscribed_at: string;
          unsubscribed_at: string | null;
        };
        Insert: {
          email: string;
          is_active?: boolean;
          subscribed_at?: string;
        };
        Update: {
          is_active?: boolean;
          unsubscribed_at?: string | null;
        };
      };
      payment_transactions: {
        Row: {
          id: string;
          order_id: string;
          user_id: string | null;
          payment_method: 'jazzcash' | 'easypaisa' | 'stripe' | 'bank_transfer' | 'cod';
          transaction_id: string | null;
          reference_number: string | null;
          pp_payment_id: string | null;
          amount: number;
          currency: string;
          status: 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled' | 'refunded' | 'expired';
          gateway_response: Json;
          callback_data: Json;
          callback_verified: boolean;
          verified_at: string | null;
          verified_by: string | null;
          refund_status: 'none' | 'requested' | 'processing' | 'completed' | 'rejected' | null;
          refund_amount: number | null;
          refund_reason: string | null;
          refunded_at: string | null;
          bank_name: string | null;
          account_title: string | null;
          account_number: string | null;
          transaction_date: string | null;
          payment_screenshot_url: string | null;
          customer_phone: string | null;
          customer_email: string | null;
          created_at: string;
          updated_at: string;
          expires_at: string | null;
        };
        Insert: {
          order_id: string;
          user_id?: string | null;
          payment_method: 'jazzcash' | 'easypaisa' | 'stripe' | 'bank_transfer' | 'cod';
          transaction_id?: string | null;
          reference_number?: string | null;
          pp_payment_id?: string | null;
          amount: number;
          currency?: string;
          status?: 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled' | 'refunded' | 'expired';
          gateway_response?: Json;
          callback_data?: Json;
          callback_verified?: boolean;
          customer_phone?: string | null;
          customer_email?: string | null;
          bank_name?: string | null;
          account_title?: string | null;
          account_number?: string | null;
          transaction_date?: string | null;
          payment_screenshot_url?: string | null;
          expires_at?: string | null;
        };
        Update: {
          status?: 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled' | 'refunded' | 'expired';
          callback_verified?: boolean;
          verified_at?: string | null;
          gateway_response?: Json;
          callback_data?: Json;
          refund_status?: 'none' | 'requested' | 'processing' | 'completed' | 'rejected' | null;
          refund_amount?: number | null;
          refund_reason?: string | null;
          refunded_at?: string | null;
        };
      };
      payment_gateways: {
        Row: {
          id: string;
          name: string;
          display_name: string;
          description: string | null;
          is_active: boolean;
          is_sandbox: boolean;
          api_key: string | null;
          api_secret: string | null;
          merchant_id: string | null;
          store_id: string | null;
          callback_url: string | null;
          success_url: string | null;
          failure_url: string | null;
          min_amount: number;
          max_amount: number;
          logo_url: string | null;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          name: string;
          display_name: string;
          description?: string | null;
          is_active?: boolean;
          is_sandbox?: boolean;
          display_order?: number;
        };
        Update: {
          is_active?: boolean;
          is_sandbox?: boolean;
          display_order?: number;
        };
      };
      bank_accounts: {
        Row: {
          id: string;
          bank_name: string;
          bank_code: string | null;
          account_title: string;
          iban: string;
          account_number: string;
          branch_name: string | null;
          branch_code: string | null;
          is_active: boolean;
          display_order: number;
          instructions: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          bank_name: string;
          account_title: string;
          iban: string;
          account_number: string;
          bank_code?: string | null;
          branch_name?: string | null;
          branch_code?: string | null;
          is_active?: boolean;
          display_order?: number;
          instructions?: string | null;
        };
        Update: {
          is_active?: boolean;
          display_order?: number;
          instructions?: string | null;
        };
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type OrderItem = Database['public']['Tables']['order_items']['Row'];
export type CustomizationRequest = Database['public']['Tables']['customization_requests']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type WishlistItem = Database['public']['Tables']['wishlist']['Row'];
export type CartItem = Database['public']['Tables']['cart_items']['Row'];
export type Coupon = Database['public']['Tables']['coupons']['Row'];
export type Blog = Database['public']['Tables']['blogs']['Row'];
export type Address = Database['public']['Tables']['addresses']['Row'];
export type PaymentTransaction = Database['public']['Tables']['payment_transactions']['Row'];
export type PaymentGateway = Database['public']['Tables']['payment_gateways']['Row'];
export type BankAccount = Database['public']['Tables']['bank_accounts']['Row'];
