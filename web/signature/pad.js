import { App } from '@modelcontextprotocol/ext-apps/app-with-deps'
import { ArrowRight, FileText, Image, PenLine, Trash2, Undo2, X, createElement } from 'lucide'
import { setupInk } from './ink.js'
import { version } from '../package.json'

const app = new App({ name: 'esignal-bg-signature', version }, {})
const byId = id => document.getElementById(id)
const surface = byId('surface')
const file = byId('file')
const consent = byId('consent')
const apply = byId('apply')
const status = byId('status')
const icons = { ArrowRight, FileText, Image, PenLine, Trash2, Undo2, X }
for (const node of document.querySelectorAll('[data-icon]')) {
  node.setAttribute('aria-hidden', 'true')
  node.append(createElement(icons[node.dataset.icon]))
}

let bg = navigator.language.startsWith('bg')
const t = (bulgarian, english) => bg ? bulgarian : english
let closed = false
let active
let loadingPhoto = false
let timer = setTimeout(() => finish(fallback()), 15000)

function fallback(photo = false) {
  if (photo) return t('Този чат не поддържа полето за подпис. Попитайте как да приложите снимка от Notes.',
    'This chat can’t show the pad. Ask how to attach a cropped image from Notes.')
  return t('Полето за подпис не е достъпно. Поискайте PDF, за да го подпишете на своето устройство.',
    'The pad is unavailable. Ask for the PDF to sign on your device.')
}

function failed() {
  return t('Не мога да потвърдя дали чатът получи подписа. Проверете разговора, преди да опитате пак.',
    'Delivery to the chat is uncertain. Check the conversation before trying again.')
}

function setStatus(message) {
  status.textContent = message
  status.hidden = false
}

const ink = setupInk(surface, ({ drawing, busy, hasInk }) => {
  consent.checked = false
  consent.disabled = busy || !hasInk
  apply.disabled = true
  byId('error').hidden = true
  byId('hint').hidden = !drawing || hasInk || busy
  byId('pick').hidden = drawing || hasInk
  byId('clear').disabled = busy || !hasInk
  byId('undo').hidden = !drawing
  byId('undo').disabled = busy || !hasInk
  surface.parentElement.classList.toggle('photo', !drawing)
  byId('draw').setAttribute('aria-pressed', String(drawing))
  byId('photo').setAttribute('aria-pressed', String(!drawing))
  surface.setAttribute('aria-label', drawing
    ? t('Нарисувайте подписа си.', 'Draw your signature.')
    : t('Преглед на подписа', 'Signature preview'))
})

function finish(message) {
  if (closed) return
  closed = true
  clearTimeout(timer)
  ink.clear(false)
  file.value = ''
  byId('loading').hidden = byId('editor').hidden = true
  setStatus(message)
}

function cancel() {
  finish(t('Затворено. Подпис не е споделен.', 'Closed. No signature was shared.'))
}

function expired() {
  finish(t('Времето изтече. Поискайте нов PDF в чата.', 'This preview expired. Ask for a new PDF in the chat.'))
}

function error(text) {
  byId('error').textContent = text
  byId('error').hidden = false
}

function open(data) {
  if (closed) return
  // A tool argument alone cannot tell us whether this client supports photos.
  const host = app.getHostVersion()?.name.toLowerCase()
  const photo = data?.allow_photo === true && (host === 'chatgpt' || host === 'codex')
  if (active) {
    if (data?.document_code !== active.code || data.expires_at !== active.expires ||
        data.title !== active.title || data.language !== active.language ||
        photo !== active.photo) cancel()
    return
  }
  clearTimeout(timer)
  if (!data || !['bg', 'en'].includes(data.language) || typeof data.title !== 'string' ||
      !data.title.trim() || data.title.length > 70 || typeof data.expires_at !== 'string' ||
      typeof data.document_code !== 'string' || !/^[A-HJ-NP-Z]{4}(-[A-HJ-NP-Z]{4}){2}$/.test(data.document_code)) {
    finish(fallback())
    return
  }
  bg = data.language === 'bg'
  document.documentElement.lang = data.language
  const capabilities = app.getHostCapabilities()
  const message = capabilities?.message
  const extended = capabilities?.experimental?.['openai/message']
  if (!message?.text || (!message.image && !extended)) {
    finish(fallback(photo))
    return
  }
  const timeLeft = Date.parse(data.expires_at) - Date.now()
  if (!(timeLeft > 0 && timeLeft <= 900_000)) return expired()
  active = {
    code: data.document_code, expires: data.expires_at, photo,
    title: data.title, language: data.language
  }
  timer = setTimeout(expired, timeLeft)
  byId('heading').textContent = t('Добавете подпис', 'Add your signature')
  byId('topic').textContent = data.title
  byId('code').textContent = active.code
  byId('close').setAttribute('aria-label', t('Затвори', 'Close'))
  const modes = byId('draw').parentElement
  modes.hidden = !active.photo
  modes.setAttribute('aria-label', t('Начин на подписване', 'Signature method'))
  const labels = {
    draw: t('Рисуване', 'Draw'), photo: t('Снимка', 'Photo'),
    hint: t('Подпишете се тук', 'Sign here'),
    undo: t('Отмени', 'Undo'), clear: t('Изчисти', 'Clear'),
    pick: t('Изберете снимка на подписа си за този PDF', 'Choose a photo of your new mark for this PDF'),
    apply: t('Добави в PDF', 'Add to PDF')
  }
  for (const [id, label] of Object.entries(labels)) byId(id).querySelector('span').textContent = label
  byId('agree').textContent = t('Кодът съвпада с този в PDF файла. Споделям подписа си в чата само за този документ.',
    'The code matches my PDF. Share my signature in this chat and add it only to that PDF.')
  byId('privacy').textContent = t('Чатът може да запази подписа. Сигналът няма да се изпрати.',
    'The chat may keep your signature. This won’t send the report.')
  byId('loading').hidden = true
  byId('editor').hidden = false
  const ratio = Math.min(2.65, Math.max(1.75, surface.clientWidth / 148))
  surface.height = Math.round(surface.width / ratio)
  surface.style.aspectRatio = surface.width + '/' + surface.height
  ink.clear(true)
}

function switchMode(draw) {
  if (closed || !active?.photo || loadingPhoto || byId(draw ? 'draw' : 'photo').getAttribute('aria-pressed') === 'true') return
  ink.clear(draw)
}

byId('close').onclick = cancel
byId('draw').onclick = () => switchMode(true)
byId('photo').onclick = () => switchMode(false)
byId('clear').onclick = () => ink.clear()
byId('undo').onclick = ink.undo
byId('pick').onclick = () => file.click()
function setLoadingPhoto(busy) {
  loadingPhoto = busy
  for (const id of ['draw', 'photo', 'pick']) byId(id).disabled = busy
}

file.onchange = async () => {
  const selected = file.files[0]
  file.value = ''
  if (!selected || !active?.photo || closed || loadingPhoto) return
  setLoadingPhoto(true)
  const ok = await ink.photo(selected)
  setLoadingPhoto(false)
  if (!closed && !ok) error(t('Изберете ясна снимка на подписа до 4 MB и 6 мегапиксела.',
    'Choose a clear signature image up to 4 MB and 6 megapixels.'))
}
consent.onchange = () => { apply.disabled = !consent.checked || consent.disabled }

apply.onclick = async () => {
  if (closed || !active || loadingPhoto || consent.disabled || !consent.checked) return
  if (Date.now() >= Date.parse(active.expires)) return expired()
  const data = ink.png()
  if (!data) return error(t('Добавете видим подпис.', 'Add a visible signature.'))
  const text = t('Добави този мой подпис само в PDF ' + active.code + '. Не изпращай сигнала.',
    'Add my signature only to PDF ' + active.code + '. Do not send the report.')
  finish(t('Предавам подписа на чата…', 'Sharing with this chat…'))
  status.focus()
  try {
    const response = await app.sendMessage({
      role: 'user',
      content: [{ type: 'text', text }, { type: 'image', data, mimeType: 'image/png' }]
    }, { timeout: 20000 })
    setStatus(response.isError ? failed() : t('Подписът е в чата. Прегледайте готовия PDF, когато се появи.',
      'Signature shared with this chat. Review the PDF when it appears.'))
  } catch {
    setStatus(failed())
  }
}

function theme(context) {
  document.documentElement.dataset.theme = context?.theme ??
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
}

document.addEventListener('keydown', event => { if (event.key === 'Escape') cancel() })
window.addEventListener('pagehide', cancel)
app.ontoolcancelled = cancel
app.onteardown = () => { cancel(); return {} }
app.onhostcontextchanged = theme
app.ontoolresult = result => open(result.isError ? null : result.structuredContent)
if (window.parent === window) finish(fallback())
else app.connect().then(() => theme(app.getHostContext())).catch(() => finish(fallback()))
