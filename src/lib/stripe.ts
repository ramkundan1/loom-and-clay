import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("[stripe] STRIPE_SECRET_KEY is not set. Stripe calls will fail at runtime.");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_missing");
