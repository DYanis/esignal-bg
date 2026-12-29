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
  }, 6500)
}

const city = document.querySelector('[data-scenes]')
if (city && window.IntersectionObserver && city.animate) rotateScenes(city)

function showSetup(setup) {
  const button = setup.querySelector('.app-menu button')
  const links = [...setup.querySelectorAll('#app-list a')]
  const panels = [...setup.querySelectorAll('section[id]')]
  function close() {
    button.setAttribute('aria-expanded', 'false')
  }
  function selectApp(focus) {
    const match = links.find(link => link.hash === location.hash)
    if (focus && !match && location.hash) return
    const current = match || links[0]
    const id = current.hash.slice(1)
    for (const link of links) {
      if (link === current) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
    for (const panel of panels) panel.hidden = panel.id !== id
    setup.querySelector('[data-plugin]').hidden = id === 'mcp'
    setup.querySelector('[data-connector]').hidden = id !== 'mcp'
    button.firstElementChild.replaceChildren(
      current.firstElementChild.cloneNode(true), current.querySelector('strong').cloneNode(true))
    close()
    if (match) {
      // A browser may follow the fragment before the other sections collapse.
      const panel = document.getElementById(id)
      panel.scrollIntoView()
      if (focus) panel.querySelector('h2').focus({ preventScroll: true })
    }
  }
  button.hidden = false
  selectApp(false)
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') === 'true'
    button.setAttribute('aria-expanded', String(!open))
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      close()
      button.focus()
    }
  })
  for (const link of links) {
    link.addEventListener('click', event => {
      if (location.hash !== link.hash || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      selectApp(true)
    })
  }
  window.addEventListener('hashchange', () => selectApp(true))
}

const setup = document.querySelector('.setup')
if (setup) showSetup(setup)

function preview(story) {
  const button = story.querySelector('button')
  const still = story.querySelector('.still')
  const image = still.querySelector('img')
  const setupCover = image.getAttribute('src')
  const video = story.querySelector('template').content.querySelector('video')
  const films = story.dataset.films.split(' ')
  const revision = story.dataset.revision
  const chatCover = films[0] + '-next.webp' + revision
  const [mp4, webm] = video.querySelectorAll('source')
  const tabKey = 'esignal.nextStory'
  let index = nextInTab(0)
  let startAt = 0
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let pausedByUser = false
  const connection = navigator.connection
  let savingData

  function nextInTab(fallback) {
    try {
      const next = sessionStorage.getItem(tabKey)
      const saved = films.findIndex((_, position) => String(position) === next)
      if (saved >= 0) return saved
    } catch {
      // Storage can be disabled. The playlist can still rotate on this page.
    }
    return fallback
  }
  function syncCover() {
    // A partial image can paint over the previous video poster.
    story.toggleAttribute('data-loading-cover', !image.hidden && (!image.complete || !image.naturalWidth))
  }
  function showCover(src) {
    if (image.getAttribute('src') !== src) image.src = src
    image.hidden = false
    syncCover()
  }
  function prepareChatCover() {
    // Let the page finish loading before fetching a later frame.
    if (!startAt && image.hidden && !motion.matches && !connection?.saveData) image.src = chatCover
  }
  function loadFilm() {
    // Every film opens with setup. Only skip it between chats on the same visit.
    startAt = video.isConnected ? Number(story.dataset.chatStart) : 0
    const start = startAt ? '#t=' + startAt : ''
    mp4.src = films[index] + '.mp4' + revision + start
    webm.src = films[index] + '.webm' + revision + start
    showCover(startAt ? chatCover : setupCover)
    video.poster = image.src
    // Some browsers fetch media even with preload="none". Insert it only on demand.
    if (!video.isConnected) image.before(video)
    video.load()
  }
  function play() {
    if (!video.isConnected) {
      loadFilm()
    } else if (video.ended) {
      index = (index + 1) % films.length
      loadFilm()
    }
    video.play().catch(updateButton)
  }
  function sync() {
    savingData = connection?.saveData
    if (!visible || document.hidden || motion.matches || savingData) {
      if (!video.paused) video.pause()
    } else if (video.paused && !pausedByUser) {
      play()
    }
  }
  function revealFilm() {
    if (!video.isConnected || image.hidden || video.paused) return
    // WebKit can fire playing while the opening frames are still being skipped.
    if (video.currentTime < startAt) {
      video.addEventListener('timeupdate', revealFilm, { once: true })
      return
    }
    image.hidden = true
    syncCover()
    if (document.readyState === 'complete') prepareChatCover()
    try {
      sessionStorage.setItem(tabKey, String((index + 1) % films.length))
    } catch {
      // Playback also works when the tab cannot save the next story.
    }
  }
  function updateButton() {
    const playLabel = bg ? 'Пусни видеото' : 'Play video'
    const pauseLabel = bg ? 'Пауза' : 'Pause video'
    button.setAttribute('aria-label', video.paused ? playLabel : pauseLabel)
  }
  function toggle() {
    savingData = connection?.saveData
    pausedByUser = !video.paused
    if (pausedByUser) video.pause()
    else play()
  }
  function showStill() {
    // A source can fail while the video is still in the inactive template.
    if (!video.isConnected) return
    observer.disconnect()
    visible = false
    video.pause()
    video.remove()
    showCover(films[0] + '.webp' + revision)
    button.replaceWith(image)
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    // A visitor can press Play before the first visibility update.
    if (!visible || video.paused) sync()
  })
  still.replaceWith(button)
  button.append(image)
  image.addEventListener('load', syncCover)
  window.addEventListener('load', prepareChatCover, { once: true })
  syncCover()
  button.hidden = false
  observer.observe(story)
  document.addEventListener('visibilitychange', sync)
  motion.addEventListener?.('change', sync)
  connection?.addEventListener?.('change', () => {
    if (connection.saveData !== savingData) sync()
  })
  webm.addEventListener('error', showStill)
  video.addEventListener('playing', revealFilm)
  window.addEventListener('pageshow', event => {
    if (!event.persisted || !button.isConnected) return
    // Without storage, keep a story that was still loading when the visitor left.
    const next = nextInTab(image.hidden ? (index + 1) % films.length : index)
    if (video.isConnected) {
      video.pause()
      video.remove()
    }
    index = next
    showCover(setupCover)
    sync()
  })
  video.addEventListener('ended', sync)
  video.addEventListener('error', showStill)
  video.addEventListener('suspend', () => {
    // Some players advance the clock without reading the stream metadata or firing ended.
    if (video.readyState === video.HAVE_NOTHING && video.currentTime > 0) showStill()
  })
  video.addEventListener('play', updateButton)
  video.addEventListener('pause', updateButton)
  button.addEventListener('click', toggle)
}

const story = document.querySelector('.story')
if (story && window.IntersectionObserver) preview(story)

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
        status.textContent = bg ? 'Благодарим! Приехме съобщението ви за изпращане.' : 'Thank you! Your message was accepted for delivery.'
      } else if (response.status === 400) {
        status.textContent = bg ? 'Проверете попълнените полета.' : 'Check the details in the form.'
      } else if (response.status === 429) {
        status.textContent = bg ? 'Достигнат е лимитът за съобщения. Опитайте отново по-късно.' : 'The message limit was reached. Please try later.'
      } else {
        throw new Error('Unconfirmed')
      }
    } catch {
      status.textContent = bg ? 'Не получихме потвърждение. Запазете текста тук и опитайте отново по-късно.' : 'No confirmation. Keep your text here and try again later.'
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
    'Read unverified voluntary report and receipt totals only when asked separately. Never use for filing, follow-up or installs.', {}, () => '/api/statistics')
}

registerGuides()
window.addEventListener('pageshow', event => {
  if (event.persisted) registerGuides()
})
