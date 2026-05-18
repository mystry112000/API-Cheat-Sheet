const { ANTHROPIC_API_KEY } = process.env

const headers = {
  'Content-Type': 'application/json',
  'x-api-key': ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01',
}

// Simple message
async function chat(prompt, system = 'You are a helpful assistant.') {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Anthropic error: ${err.error?.message || res.statusText}`)
  }
  const data = await res.json()
  return {
    text: data.content[0].text,
    inputTokens: data.usage.input_tokens,
    outputTokens: data.usage.output_tokens,
    model: data.model,
  }
}

// Multi-turn conversation (pass full history each time)
async function multiTurn(history) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: history,
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Anthropic error: ${err.error?.message || res.statusText}`)
  }
  const data = await res.json()
  return data.content[0].text
}

// Streaming response (prints word by word)
async function chatStream(prompt, onChunk) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { ...headers, 'anthropic-beta': 'messages-2023-12-15' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      stream: true,
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Anthropic error: ${err.error?.message || res.statusText}`)
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const json = JSON.parse(line.slice(6))
          if (json.type === 'content_block_delta') {
            onChunk(json.delta?.text || '')
          }
        } catch {}
      }
    }
    buffer = lines[lines.length - 1]
  }
}

async function main() {
  try {
    console.log('🤖 Simple Chat\n')
    const reply = await chat('Explain APIs in one sentence.')
    console.log(reply.text)
    console.log(`\nTokens: ${reply.inputTokens} in / ${reply.outputTokens} out\n`)

    console.log('💬 Multi-turn Conversation\n')
    const history = [
      { role: 'user', content: 'My name is Alex.' },
      { role: 'assistant', content: 'Nice to meet you, Alex!' },
      { role: 'user', content: 'What is my name?' },
    ]
    const answer = await multiTurn(history)
    console.log(answer, '\n')

    console.log('⚡ Streaming Chat\n')
    await chatStream('List 3 tips for clean code.', chunk => process.stdout.write(chunk))
    console.log()
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
