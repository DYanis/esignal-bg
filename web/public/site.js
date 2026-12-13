const bg = document.documentElement.lang === 'bg'

for (const link of document.querySelectorAll('[data-language]')) {
  link.addEventListener('click', () => {
    const security = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = 'esignal_lang=' + link.dataset.language + '; Path=/; Max-Age=15552000; SameSite=Lax' + security
    link.hash = location.hash
  })
}

function rotateScenes(city) {
  const sources = city.dataset.scenes.split(' ')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let current = city.querySelector('.scene')
  let index = 0
  let visible = false
  let busy = false

  const canPlay = () => visible && !document.hidden && !motion.matches && !navigator.connection?.saveData
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
  })
  observer.observe(city)

  setInterval(async () => {
    if (busy || !canPlay()) return
    busy = true
    index = (index + 1) % sources.length
    const next = new Image()
    next.className = 'scene'
    next.alt = ''
    next.src = sources[index]
    try {
      await next.decode()
      if (!canPlay()) return
      current.after(next)
      await next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1100, easing: 'ease-in-out' }).finished
      current.remove()
      current = next
    } catch {
      // Keep the last complete scene if loading or the transition fails.
      next.remove()
    } finally {
      busy = false
    }
  }, 12000)
}

const city = document.querySelector('[data-scenes]')
if (city && window.IntersectionObserver && city.animate) rotateScenes(city)

const menu = document.querySelector('.mobile')
document.addEventListener('click', event => {
  if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})

for (const button of document.querySelectorAll('.copy')) {
  const label = button.querySelector('span')
  const original = label.textContent
  let timer
  button.hidden = false
  button.addEventListener('click', async () => {
    const code = button.parentElement.querySelector('code')
    try {
      await navigator.clipboard.writeText(code.textContent)
      label.textContent = bg ? 'Копирано' : 'Copied'
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(code)
      label.textContent = bg ? 'Копирайте текста ръчно' : 'Copy the selected text'
    }
    clearTimeout(timer)
    timer = setTimeout(() => { label.textContent = original }, 3500)
  })
}

const form = document.getElementById('feedback')
if (form && crypto.randomUUID) {
  const button = form.querySelector('button')
  const status = form.querySelector('[role=status]')
  button.disabled = false
  let request
  let sending = false
  form.addEventListener('input', () => {
    request = null
    status.textContent = ''
  })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (sending || !form.reportValidity()) return
    const values = new FormData(form)
    if (!values.get('message').trim()) {
      status.textContent = bg ? 'Въведете съобщение.' : 'Enter a message.'
      form.elements.message.focus()
      return
    }
    request ??= crypto.randomUUID()
    const fields = form.querySelectorAll('input, textarea, button')
    sending = true
    fields.forEach(field => { field.disabled = true })
    status.textContent = bg ? 'Изпращане…' : 'Sending…'
    try {
      const response = await fetch('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request, reply: values.get('reply').trim(), message: values.get('message'),
          website: values.get('website'), consent: values.get('consent') === 'on'
        }),
        signal: AbortSignal.timeout(15000)
      })
      if (response.status === 202) {
        form.reset()
        request = null
        status.textContent = bg ? 'Благодарим! Съобщението е прието за доставка.' : 'Thank you! Your message was accepted for delivery.'
      } else if (response.status === 400) {
        status.textContent = bg ? 'Проверете данните във формата.' : 'Check the details in the form.'
      } else if (response.status === 429) {
        status.textContent = bg ? 'Достигнат е лимитът за съобщения. Опитайте по-късно.' : 'The message limit was reached. Please try later.'
      } else {
        throw new Error('Unconfirmed')
      }
    } catch {
      status.textContent = bg ? 'Липсва потвърждение. Запазете текста тук и опитайте по-късно.' : 'No confirmation. Keep your text here and try again later.'
    } finally {
      sending = false
      fields.forEach(field => { field.disabled = false })
    }
  })
}

// WebMCP is optional. Only public, read-only tools are available within the page.
function registerGuides() {
  const context = document.modelContext
  if (!context?.registerTool) return
  const lifecycle = new AbortController()
  window.addEventListener('pagehide', () => lifecycle.abort(), { once: true })
  const topics = ['parking', 'driving', 'consumer', 'tax', 'competition', 'health', 'food', 'unsure']
  const languages = ['bg', 'en']

  function register(name, title, description, properties, path) {
    const required = Object.keys(properties)
    const tool = {
      name, title, description,
      inputSchema: { type: 'object', properties, required, additionalProperties: false },
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      async execute(input = {}) {
        if (!input || typeof input !== 'object' || Array.isArray(input) ||
            Object.keys(input).length !== required.length ||
            !required.every(key => Object.hasOwn(input, key) && properties[key].enum.includes(input[key]))) {
          return { error: 'Use only the public options listed for this tool.' }
        }
        try {
          const result = await fetch(path(input), { signal: lifecycle.signal, credentials: 'omit' })
          if (result.ok) return await result.json()
        } catch {
          // A cancelled or failed read has no effect on the page.
        }
        return { error: 'Public information is unavailable.' }
      }
    }
    try {
      Promise.resolve(context.registerTool(tool, { signal: lifecycle.signal })).catch(() => {})
    } catch {
      // Navigation and public pages work without the browser integration.
    }
  }
  register('get_reporting_guide', 'Find a Bulgarian authority',
    'Read the official links and checklist for one topic. Use unsure if needed. No personal data.',
    { topic: { type: 'string', enum: topics }, language: { type: 'string', enum: languages } },
    ({ language, topic }) => '/api/guides/' + language + '/' + topic)
  register('get_report_statistics', 'Read community totals',
    'Read voluntary totals of reports and receipts. These are unverified.', {}, () => '/api/statistics')
}

registerGuides()
window.addEventListener('pageshow', event => {
  if (event.persisted) registerGuides()
})
