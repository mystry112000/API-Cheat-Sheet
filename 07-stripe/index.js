const { STRIPE_SECRET_KEY } = process.env

const headers = {
  Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
  'Content-Type': 'application/x-www-form-urlencoded',
}

// Create a PaymentIntent (charge a customer)
async function createPaymentIntent(amount, currency = 'usd') {
  const res = await fetch('https://api.stripe.com/v1/payment_intents', {
    method: 'POST',
    headers,
    body: new URLSearchParams({
      amount: String(amount), // in cents — $10.00 = 1000
      currency,
      'automatic_payment_methods[enabled]': 'true',
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Stripe error: ${err.error?.message || res.statusText}`)
  }
  const data = await res.json()
  return {
    id: data.id,
    amount: data.amount / 100,
    currency: data.currency.toUpperCase(),
    status: data.status,
    clientSecret: data.client_secret, // send this to the frontend
  }
}

// List recent payments
async function listPayments(limit = 5) {
  const res = await fetch(`https://api.stripe.com/v1/payment_intents?limit=${limit}`, { headers })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Stripe error: ${err.error?.message || res.statusText}`)
  }
  const data = await res.json()
  return data.data.map(p => ({
    id: p.id,
    amount: p.amount / 100,
    currency: p.currency.toUpperCase(),
    status: p.status,
    created: new Date(p.created * 1000).toLocaleString(),
  }))
}

// Create a customer
async function createCustomer(email, name) {
  const res = await fetch('https://api.stripe.com/v1/customers', {
    method: 'POST',
    headers,
    body: new URLSearchParams({ email, name }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Stripe error: ${err.error?.message || res.statusText}`)
  }
  const data = await res.json()
  return { id: data.id, email: data.email, name: data.name }
}

// Simulate a webhook event (in real apps, use express + raw body)
function handleWebhook(event) {
  switch (event.type) {
    case 'payment_intent.succeeded':
      console.log(`✅ Payment succeeded: $${event.data.object.amount / 100}`)
      break
    case 'payment_intent.payment_failed':
      console.log(`❌ Payment failed: ${event.data.object.last_payment_error?.message}`)
      break
    default:
      console.log(`ℹ️ Unhandled event: ${event.type}`)
  }
}

async function main() {
  try {
    console.log('💳 Create PaymentIntent\n')
    const intent = await createPaymentIntent(2999) // $29.99
    console.log(`ID: ${intent.id}`)
    console.log(`Amount: $${intent.amount} ${intent.currency}`)
    console.log(`Status: ${intent.status}`)
    console.log(`Client Secret: ${intent.clientSecret.slice(0, 20)}...\n`)

    console.log('📋 Recent Payments\n')
    const payments = await listPayments()
    for (const p of payments) {
      console.log(`${p.id} | $${p.amount} ${p.currency} | ${p.status} | ${p.created}`)
    }

    console.log('\n👤 Create Customer\n')
    const customer = await createCustomer('user@example.com', 'John Doe')
    console.log(`Customer: ${customer.name} (${customer.email}) | ID: ${customer.id}`)

    console.log('\n🪝 Webhook Simulation\n')
    handleWebhook({ type: 'payment_intent.succeeded', data: { object: { amount: 2999 } } })
    handleWebhook({ type: 'payment_intent.payment_failed', data: { object: { last_payment_error: { message: 'Card declined' } } } })
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
