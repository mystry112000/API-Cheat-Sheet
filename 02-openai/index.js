const { OPENAI_API_KEY, MODEL } = process.env

// Simple chat
async function chat(prompt, system = 'You are a helpful assistant.') {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      max_tokens: 500,
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`OpenAI API error: ${err.error?.message || res.statusText}`)
  }
  const data = await res.json()
  return data.choices[0].message.content
}

// Streaming chat (prints word by word)
async function chatStream(prompt, system = 'You are a helpful assistant.', onChunk) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      stream: true,
      max_tokens: 500,
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`OpenAI API error: ${err.error?.message || res.statusText}`)
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n').filter(l => l.startsWith('data: '))
    for (const line of lines) {
      const data = line.slice(6)
      if (data === '[DONE]') return
      try {
        const json = JSON.parse(data)
        const chunk = json.choices[0]?.delta?.content || ''
        if (chunk) onChunk(chunk)
      } catch {}
    }
    buffer = buffer.slice(buffer.lastIndexOf('\n') + 1)
  }
}

// Run examples
async function main() {
  try {
    console.log('💬 Simple Chat\n')
    const answer = await chat('Explain JavaScript promises in 2 sentences.')
    console.log(answer)

    console.log('\n\n⚡ Streaming Chat\n')
    await chatStream('List 3 benefits of open source software.', undefined, chunk => process.stdout.write(chunk))
    console.log()
  } catch (err) {
    console.error('❌', err.message)
  }
}

main()
