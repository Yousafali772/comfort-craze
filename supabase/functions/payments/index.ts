import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

interface PaymentRequest {
  action: "initiate" | "verify" | "callback" | "get_status";
  paymentMethod: "jazzcash" | "easypaisa" | "stripe" | "bank_transfer" | "cod";
  orderId?: string;
  transactionId?: string;
  amount?: number;
  customerPhone?: string;
  customerEmail?: string;
  ppPaymentId?: string;
  ppResponseCode?: string;
  ppResponseMessage?: string;
  ppRetrivalRefNo?: string;
  // Bank transfer fields
  bankName?: string;
  accountTitle?: string;
  accountNumber?: string;
  transactionDate?: string;
  paymentScreenshot?: string;
}

// Generate a unique transaction reference
function generateTransactionReference(prefix: string = "TXN"): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

// JazzCash payment initiation
async function initiateJazzCashPayment(
  orderId: string,
  amount: number,
  customerPhone: string,
  supabase: ReturnType<typeof createClient>
): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> {
  try {
    // In sandbox mode, we generate a simulated payment URL
    const isSandbox = true; // Set to false for production

    const referenceNumber = generateTransactionReference("JC");
    const ppPaymentId = `PP-LIVE-${Date.now()}`;

    // Create transaction record
    const { error: txError } = await supabase.from("payment_transactions").insert({
      order_id: orderId,
      payment_method: "jazzcash",
      transaction_id: referenceNumber,
      pp_payment_id: ppPaymentId,
      amount,
      currency: "PKR",
      status: "pending",
      callback_verified: false,
      customer_phone: customerPhone,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes expiry
    });

    if (txError) {
      console.error("Error creating JazzCash transaction:", txError);
      return { success: false, error: "Failed to create transaction" };
    }

    // Simulate JazzCash payment URL (in production, this would redirect to JazzCash gateway)
    const paymentUrl = isSandbox
      ? `${supabaseUrl}/functions/v1/payments/jazzcash-sandbox?ref=${referenceNumber}`
      : "https://payments.jazzcash.com.pk/CustomerPortal/portal.jsp";

    return {
      success: true,
      data: {
        transactionId: referenceNumber,
        ppPaymentId,
        paymentUrl,
        amount,
        currency: "PKR",
        merchantId: "JAZZCASH_MERCHANT_ID",
        expiresIn: 1800, // 30 minutes
        instructions: "You will be redirected to JazzCash to complete your payment securely.",
      },
    };
  } catch (error) {
    console.error("JazzCash initiation error:", error);
    return { success: false, error: "Payment initiation failed" };
  }
}

// EasyPaisa payment initiation
async function initiateEasyPaisaPayment(
  orderId: string,
  amount: number,
  customerPhone: string,
  supabase: ReturnType<typeof createClient>
): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> {
  try {
    const isSandbox = true;

    const referenceNumber = generateTransactionReference("EP");
    const ppPaymentId = `EP-LIVE-${Date.now()}`;

    // Create transaction record
    const { error: txError } = await supabase.from("payment_transactions").insert({
      order_id: orderId,
      payment_method: "easypaisa",
      transaction_id: referenceNumber,
      pp_payment_id: ppPaymentId,
      amount,
      currency: "PKR",
      status: "pending",
      callback_verified: false,
      customer_phone: customerPhone,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });

    if (txError) {
      console.error("Error creating EasyPaisa transaction:", txError);
      return { success: false, error: "Failed to create transaction" };
    }

    // Simulate EasyPaisa payment URL
    const paymentUrl = isSandbox
      ? `${supabaseUrl}/functions/v1/payments/easypaisa-sandbox?ref=${referenceNumber}`
      : "https://easypaisa.com.pk/easypay/Index";

    return {
      success: true,
      data: {
        transactionId: referenceNumber,
        ppPaymentId,
        paymentUrl,
        amount,
        currency: "PKR",
        storeId: "EASYPAISA_STORE_ID",
        expiresIn: 1800,
        instructions: "You will be redirected to EasyPaisa to complete your payment.",
      },
    };
  } catch (error) {
    console.error("EasyPaisa initiation error:", error);
    return { success: false, error: "Payment initiation failed" };
  }
}

// Bank Transfer payment registration
async function registerBankTransfer(
  orderId: string,
  amount: number,
  bankDetails: {
    bankName: string;
    accountTitle: string;
    accountNumber: string;
    transactionDate: string;
    paymentScreenshot?: string;
  },
  supabase: ReturnType<typeof createClient>
): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> {
  try {
    const referenceNumber = generateTransactionReference("BT");

    // Create transaction record
    const { error: txError } = await supabase.from("payment_transactions").insert({
      order_id: orderId,
      payment_method: "bank_transfer",
      transaction_id: referenceNumber,
      amount,
      currency: "PKR",
      status: "pending",
      callback_verified: false,
      bank_name: bankDetails.bankName,
      account_title: bankDetails.accountTitle,
      account_number: bankDetails.accountNumber,
      transaction_date: bankDetails.transactionDate,
      payment_screenshot_url: bankDetails.paymentScreenshot,
    });

    if (txError) {
      console.error("Error creating bank transfer transaction:", txError);
      return { success: false, error: "Failed to register payment" };
    }

    return {
      success: true,
      data: {
        transactionId: referenceNumber,
        status: "pending_verification",
        amount,
        currency: "PKR",
        estimatedVerificationTime: "24-48 hours",
        instructions: "Your payment is pending verification. Our team will verify and update the order status within 24-48 hours.",
      },
    };
  } catch (error) {
    console.error("Bank transfer registration error:", error);
    return { success: false, error: "Failed to register payment" };
  }
}

// COD payment registration
async function registerCODPayment(
  orderId: string,
  amount: number,
  supabase: ReturnType<typeof createClient>
): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> {
  try {
    const referenceNumber = generateTransactionReference("COD");

    // Create transaction record
    const { error: txError } = await supabase.from("payment_transactions").insert({
      order_id: orderId,
      payment_method: "cod",
      transaction_id: referenceNumber,
      amount,
      currency: "PKR",
      status: "pending", // Will be updated to paid upon delivery
      callback_verified: true,
    });

    if (txError) {
      console.error("Error creating COD transaction:", txError);
      return { success: false, error: "Failed to register payment" };
    }

    return {
      success: true,
      data: {
        transactionId: referenceNumber,
        status: "cod_pending",
        amount,
        currency: "PKR",
        instructions: "Pay Rs " + amount.toLocaleString() + " in cash when your order is delivered.",
      },
    };
  } catch (error) {
    console.error("COD registration error:", error);
    return { success: false, error: "Failed to register payment" };
  }
}

// Verify payment callback
async function verifyPaymentCallback(
  transactionId: string,
  ppResponseCode: string,
  ppResponseMessage: string,
  ppRetrivalRefNo: string,
  supabase: ReturnType<typeof createClient>
): Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }> {
  try {
    // Get transaction
    const { data: transaction, error: txError } = await supabase
      .from("payment_transactions")
      .select("*, orders(*)")
      .eq("transaction_id", transactionId)
      .single();

    if (txError || !transaction) {
      return { success: false, error: "Transaction not found" };
    }

    // Check if already verified
    if (transaction.callback_verified) {
      return { success: true, data: { status: "already_verified" } };
    }

    // Determine payment status based on response code
    const isSuccess = ppResponseCode === "000" || ppResponseCode === "00" || ppResponseCode === "121";
    const newStatus = isSuccess ? "paid" : "failed";

    // Update transaction
    const { error: updateError } = await supabase
      .from("payment_transactions")
      .update({
        status: newStatus,
        callback_verified: true,
        verified_at: new Date().toISOString(),
        callback_data: {
          ppResponseCode,
          ppResponseMessage,
          ppRetrivalRefNo,
          verifiedAt: new Date().toISOString(),
        },
      })
      .eq("transaction_id", transactionId);

    if (updateError) {
      console.error("Error updating transaction:", updateError);
      return { success: false, error: "Failed to verify payment" };
    }

    // Update order payment status
    if (isSuccess) {
      await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          status: "confirmed",
        })
        .eq("id", transaction.order_id);
    }

    return {
      success: true,
      data: {
        transactionId,
        status: newStatus,
        orderId: transaction.order_id,
        amount: transaction.amount,
      },
    };
  } catch (error) {
    console.error("Payment verification error:", error);
    return { success: false, error: "Verification failed" };
  }
}

// Main handler
Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    const body: PaymentRequest = await req.json();
    const { action, paymentMethod, orderId, amount, customerPhone, customerEmail } = body;

    let result;

    switch (action) {
      case "initiate":
        if (!orderId || !amount) {
          return new Response(
            JSON.stringify({ error: "Order ID and amount required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        switch (paymentMethod) {
          case "jazzcash":
            if (!customerPhone) {
              return new Response(
                JSON.stringify({ error: "Phone number required for JazzCash" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
              );
            }
            result = await initiateJazzCashPayment(orderId, amount, customerPhone, supabase);
            break;

          case "easypaisa":
            if (!customerPhone) {
              return new Response(
                JSON.stringify({ error: "Phone number required for EasyPaisa" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
              );
            }
            result = await initiateEasyPaisaPayment(orderId, amount, customerPhone, supabase);
            break;

          case "bank_transfer":
            result = await registerBankTransfer(
              orderId,
              amount,
              {
                bankName: body.bankName || "",
                accountTitle: body.accountTitle || "",
                accountNumber: body.accountNumber || "",
                transactionDate: body.transactionDate || new Date().toISOString(),
                paymentScreenshot: body.paymentScreenshot,
              },
              supabase
            );
            break;

          case "cod":
            result = await registerCODPayment(orderId, amount, supabase);
            break;

          default:
            return new Response(
              JSON.stringify({ error: "Unsupported payment method" }),
              { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }
        break;

      case "verify":
        if (!body.transactionId || !body.ppResponseCode) {
          return new Response(
            JSON.stringify({ error: "Transaction ID and response code required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        result = await verifyPaymentCallback(
          body.transactionId,
          body.ppResponseCode,
          body.ppResponseMessage || "",
          body.ppRetrivalRefNo || "",
          supabase
        );
        break;

      case "callback":
        // Handle webhook callback from payment gateway
        result = await verifyPaymentCallback(
          body.transactionId || "",
          body.ppResponseCode || "",
          body.ppResponseMessage || "",
          body.ppRetrivalRefNo || "",
          supabase
        );
        break;

      case "get_status":
        // Get payment status
        if (!body.transactionId && !body.orderId) {
          return new Response(
            JSON.stringify({ error: "Transaction ID or Order ID required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Query transaction by ID or order ID
        let query = supabase
          .from("payment_transactions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(1);

        if (body.transactionId) {
          query = query.eq("transaction_id", body.transactionId);
        } else if (body.orderId) {
          query = query.eq("order_id", body.orderId);
        }

        const { data: transactionData, error: txError } = await query.maybeSingle();

        if (txError) {
          console.error("Error fetching transaction:", txError);
          return new Response(
            JSON.stringify({ error: "Failed to fetch transaction" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (!transactionData) {
          return new Response(
            JSON.stringify({ error: "Transaction not found" }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        // Calculate expires_in for pending transactions
        let expiresIn: number | undefined;
        if (transactionData.expires_at) {
          const expiresAt = new Date(transactionData.expires_at).getTime();
          const now = Date.now();
          expiresIn = Math.max(0, Math.floor((expiresAt - now) / 1000));
        }

        result = {
          success: true,
          data: {
            transactionId: transactionData.transaction_id,
            orderId: transactionData.order_id,
            amount: transactionData.amount,
            currency: transactionData.currency,
            status: transactionData.status,
            paymentMethod: transactionData.payment_method,
            created_at: transactionData.created_at,
            expires_in: expiresIn,
            payment_url: transactionData.payment_method === "jazzcash"
              ? `${supabaseUrl}/functions/v1/payments/jazzcash-sandbox?ref=${transactionData.transaction_id}`
              : transactionData.payment_method === "easypaisa"
              ? `${supabaseUrl}/functions/v1/payments/easypaisa-sandbox?ref=${transactionData.transaction_id}`
              : undefined,
            instructions: transactionData.payment_method === "jazzcash"
              ? "Complete your payment via JazzCash mobile app or by visiting a JazzCash retailer."
              : transactionData.payment_method === "easypaisa"
              ? "Complete your payment via EasyPaisa mobile app or by visiting an EasyPaisa retailer."
              : undefined,
          },
        };
        break;

      default:
        return new Response(
          JSON.stringify({ error: "Invalid action" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    return new Response(
      JSON.stringify(result),
      { status: result.success ? 200 : 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Payment error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
