import crypto from "node:crypto";
import Tenant from "../models/Tenant.js";
import FarmApplication from "../models/FarmApplication.js";
import SubscriptionPlan from "../models/SubscriptionPlan.js";
import FarmSubscription from "../models/FarmSubscription.js";
import Payment from "../models/Payment.js";
import SaaSInvoice from "../models/SaaSInvoice.js";

const safeEqual = (left, right) => {
  const a = Buffer.from(String(left || ""));
  const b = Buffer.from(String(right || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const getTenant = async (userId) => {
  const tenant = await Tenant.findOne({
    owner: userId,
    status: { $ne: "suspended" },
  }).sort({ createdAt: 1 });
  if (!tenant) return null;
  const application = await FarmApplication.findOne({ owner: userId })
    .select("kycStatus status")
    .lean();
  if (
    application?.kycStatus !== "approved" ||
    application?.status !== "approved"
  )
    return null;
  return tenant;
};

export const createSubscriptionOrder = async (req, res) => {
  const tenant = await getTenant(req.user.id);
  if (!tenant)
    return res
      .status(403)
      .json({
        message: "Owner KYC and farm approval are required before checkout",
      });
  const { planCode, period = "monthly" } = req.body;
  if (!["monthly", "quarterly", "yearly"].includes(period))
    return res.status(400).json({ message: "Choose a valid billing period" });
  const plan = await SubscriptionPlan.findOne({
    code: String(planCode || "")
      .trim()
      .toLowerCase(),
    active: true,
  });
  if (!plan)
    return res.status(404).json({ message: "Subscription package not found" });
  const amount =
    period === "yearly"
      ? (plan.priceYearly ?? plan.priceMonthly * 12)
      : period === "quarterly"
        ? (plan.priceQuarterly ?? plan.priceMonthly * 3)
        : plan.priceMonthly;
  if (!Number.isFinite(amount) || amount <= 0)
    return res
      .status(400)
      .json({ message: "This plan does not require an online payment" });
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)
    return res
      .status(503)
      .json({
        message:
          "Online payments are not configured. Contact the platform administrator.",
      });
  const idempotencyKey = String(
    req.get("Idempotency-Key") || req.body.idempotencyKey || "",
  ).trim();
  if (!/^[A-Za-z0-9_-]{16,120}$/.test(idempotencyKey))
    return res
      .status(400)
      .json({ message: "A valid Idempotency-Key is required" });
  const previous = await Payment.findOne({
    idempotencyKey,
    tenant: tenant._id,
  }).lean();
  if (previous)
    return res.json({
      order: {
        id: previous.orderId,
        amount: previous.amount,
        currency: previous.currency,
      },
      keyId: process.env.RAZORPAY_KEY_ID,
      paymentStatus: previous.status,
    });

  const subscription = await FarmSubscription.findOneAndUpdate(
    { tenant: tenant._id },
    {
      $set: { pendingPlan: plan._id, status: "pending_payment" },
      $setOnInsert: {
        tenant: tenant._id,
        key: `tenant:${tenant._id}`,
        plan: plan._id,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  const minorAmount = Math.round(amount * 100);
  if (!Number.isSafeInteger(minorAmount))
    return res
      .status(400)
      .json({ message: "Plan price is outside the supported payment range" });
  const gatewayResponse = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: minorAmount,
      currency: plan.currency,
      receipt: idempotencyKey.slice(0, 40),
      notes: { tenantId: String(tenant._id), planCode: plan.code, period },
    }),
  });
  const order = await gatewayResponse.json().catch(() => ({}));
  if (!gatewayResponse.ok || !order.id)
    return res
      .status(502)
      .json({ message: "The payment provider could not create an order" });
  await Payment.create({
    tenant: tenant._id,
    subscription: subscription._id,
    plan: plan._id,
    provider: "razorpay",
    orderId: order.id,
    idempotencyKey,
    amount,
    currency: plan.currency,
    period,
  });
  res
    .status(201)
    .json({
      order: { id: order.id, amount: order.amount, currency: order.currency },
      keyId: process.env.RAZORPAY_KEY_ID,
      paymentStatus: "created",
    });
};

export const verifySubscriptionPayment = async (req, res) => {
  const tenant = await Tenant.findOne({
    owner: req.user.id,
    status: { $ne: "suspended" },
  }).sort({ createdAt: 1 });
  if (!tenant) return res.status(403).json({ message: "Tenant not found" });
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = req.body;
  const payment = await Payment.findOne({ tenant: tenant._id, orderId });
  if (!payment)
    return res.status(404).json({ message: "Payment order not found" });
  if (payment.status === "paid")
    return res.json({
      message: "Payment already verified",
      payment,
      idempotent: true,
    });
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  if (
    !process.env.RAZORPAY_KEY_SECRET ||
    !paymentId ||
    !safeEqual(expected, signature)
  )
    return res
      .status(400)
      .json({ message: "Payment signature verification failed" });
  const plan = await SubscriptionPlan.findById(payment.plan);
  const subscription = await FarmSubscription.findOne({
    _id: payment.subscription,
    tenant: tenant._id,
  });
  if (!plan || !subscription)
    return res
      .status(409)
      .json({ message: "Subscription record is unavailable" });

  const paidAt = new Date();
  const claimedPayment = await Payment.findOneAndUpdate(
    { _id: payment._id, status: "created" },
    { $set: { paymentId, status: "paid", paidAt } },
    { new: true },
  );
  if (!claimedPayment) {
    const current = await Payment.findById(payment._id).lean();
    if (current?.status === "paid")
      return res.json({
        message: "Payment already verified",
        payment: current,
        idempotent: true,
      });
    return res
      .status(409)
      .json({ message: "Payment is already being processed" });
  }
  subscription.plan = plan._id;
  subscription.pendingPlan = undefined;
  subscription.status = "active";
  subscription.selectedAt = paidAt;
  subscription.periodEndsAt = new Date(paidAt);
  subscription.periodEndsAt.setMonth(
    subscription.periodEndsAt.getMonth() +
      (payment.period === "yearly"
        ? 12
        : payment.period === "quarterly"
          ? 3
          : 1),
  );
  await subscription.save();
  await Tenant.findByIdAndUpdate(tenant._id, { status: "active" });
  const invoiceNumber = `SaaS-${paidAt.getFullYear()}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
  const invoice = await SaaSInvoice.findOneAndUpdate(
    { payment: payment._id },
    {
      $setOnInsert: {
        number: invoiceNumber,
        tenant: tenant._id,
        payment: payment._id,
        planName: plan.name,
        amount: payment.amount,
        currency: payment.currency,
        period: payment.period,
        issuedAt: paidAt,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  res.json({
    message: "Payment verified and subscription activated",
    subscription: await subscription.populate("plan"),
    invoice,
    payment: claimedPayment,
  });
};

export const getPaymentHistory = async (req, res) => {
  const tenant = await Tenant.findOne({ owner: req.user.id }).sort({
    createdAt: 1,
  });
  if (!tenant) return res.json({ payments: [], invoices: [] });
  const [payments, invoices] = await Promise.all([
    Payment.find({ tenant: tenant._id })
      .populate("plan", "name code")
      .sort({ createdAt: -1 })
      .select(
        "plan orderId paymentId amount currency period status paidAt createdAt",
      )
      .lean(),
    SaaSInvoice.find({ tenant: tenant._id }).sort({ issuedAt: -1 }).lean(),
  ]);
  res.json({ payments, invoices });
};
