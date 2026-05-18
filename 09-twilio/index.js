const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM, TO_NUMBER } = process.env

const BASE = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}`

// Twilio uses HTTP Basic Auth: accountSid + authToken
const auth = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64')
const headers = {
  Authorization: `Basic ${auth}`,
  'Content-Type': 'application/x-www-form-urlencoded',
}

// Send an SMS
async function sendSMS(to = TO_NUMBER, body) {
  const res = await fetch(`${BASE}/Messages.json`, {
    method: 'POST',
    headers,
    body: new URLSearchParams({ From: TWILIO_FROM, To: to, Body: body }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Twilio error: ${err.message || res.statusText}`)
  }
  const data = await res.json()
  return {
    sid: data.sid,
    status: data.status,
    from: data.from,
    to: data.to,
    body: data.body,
    price: data.price || 'pending',
  }
}

// List recent messages
async function listMessages(limit = 5) {
  const res = await fetch(`${BASE}/Messages.json?PageSize=${limit}`, { headers })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Twilio error: ${err.message || res.statusText}`)
  }
  const data = await res.json()
  return data.messages.map(m => ({
    sid: m.sid,
    from: m.from,
    to: m.to,
    body: m.body,
    status: m.status,
    direction: m.direction,
    sent: new Date(m.date_sent).toLocaleString(),
  }))
}

// Check message status by SID
async function getMessageStatus(sid) {
  const res = await fetch(`${BASE}/Messages/${sid}.json`, { headers })
  if (!res.ok) throw new Error(`Twilio error: ${res.status}`)
  const data = await res.json()
  return { sid: data.sid, status: data.status, errorCode: data.error_code }
}

async function main() {
  try {
    console.log('📱 Send SMS\n')
    const msg = await sendSMS(TO_NUMBER, 'Hello from the API Cheat Sheet! 👋')
    console.log(`SID: ${msg.sid}`)
    console.log(`From: ${msg.from} → To: ${msg.to}`)
    console.log(`Status: ${msg.status}`)
    console.log(`Body: ${msg.body}\n`)

    console.log('📋 Recent Messages\n')
    const messages = await listMessages()
    for (const m of messages) {
      console.log(`${m.direction === 'outbound-api' ? '📤' : '📥'} ${m.from} → ${m.to}`)
      console.log(`   "${m.body.slice(0, 50)}"`)
      console.log(`   Status: ${m.status} | ${m.sent}\n`)
    }

    console.log('🔍 Check Message Status\n')
    const status = await getMessageStatus(msg.sid)
    console.log(`SID: ${status.sid} | Status: ${status.status}`)
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
