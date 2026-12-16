import Stripe from 'stripe';
import { getStore } from '@netlify/blobs';
import settings from '../../ops/seo/billing.json' with { type: 'json' };

const id = x => typeof x === 'string' ? x : x?.id;

// This is a wake-up hint, NEVER authority to fetch a URL, write a site or send mail.
// Only opaque Stripe identifiers go in private site-scoped storage.
export function signal(event) {
  if (!event.livemode || (event.account && event.account !== settings.account) ||
      !settings.events.includes(event.type) || !/^evt_[A-Za-z0-9]+$/.test(event.id)) return;
  const o = event.data.object;
  let sub;
  if (event.type.startsWith('checkout.')) {
    if (o.mode !== 'subscription' || !settings.plans.some(p => p.link === id(o.payment_link))) return;
    sub = id(o.subscription);
  } else if (event.type.startsWith('invoice.') || event.type.startsWith('customer.subscription.')) {
    const rows = (o.lines ?? o.items)?.data ?? [];
    if (!rows.some(r => settings.plans.some(p => p.price === id(r.pricing?.price_details?.price ?? r.price)))) return;
    sub = event.type.startsWith('invoice.') ? id(o.parent?.subscription_details?.subscription ?? o.subscription) : o.id;
  } else {
    // A risk event doesn't identify a plan. Signal a reconciliation, never store charge details.
    return 'risk-' + event.id;
  }
  if (/^sub_[A-Za-z0-9]+$/.test(sub)) return sub + '-' + event.id;
}

export async function receive(request, context, secret, save) {
  const status = n => new Response(null, {status:n, headers:{'Cache-Control':'no-store'}});
  if (context.site.id !== settings.site || context.deploy.context !== 'production' ||
      !context.deploy.published || new URL(request.url).origin !== new URL(settings.endpoint).origin) return status(404);
  if (request.method !== 'POST') return status(405);
  if (!secret) return status(503);
  let event;
  try {
    event = Stripe.webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature'), secret);
  } catch { return status(400); }
  const key = signal(event);
  if (key) {
    try { await save(key, {type:event.type, created:event.created}); }
    catch { return status(503); } // Stripe retries; duplicate deliveries overwrite only this immutable event.
  }
  return status(204);
}

export default (req, ctx) => receive(req, ctx, Netlify.env.get('SEO_STRIPE_WEBHOOK_SECRET'),
  (key, data) => getStore(settings.store).setJSON(key, data));
