// Keep strokes in memory only. Repaint on undo without exporting an image.
export function setupInk(surface, onChange) {
  const ctx = surface.getContext('2d', { willReadFrequently: true })
  const strokes = []
  let current
  let drawing = true
  let hasPhoto = false
  let revision = 0

  function state() {
    onChange({ drawing, busy: Boolean(current), hasInk: strokes.length > 0 || hasPhoto })
  }

  function clear(draw = drawing) {
    revision += 1
    current = null
    drawing = draw
    strokes.length = 0
    hasPhoto = false
    ctx.clearRect(0, 0, surface.width, surface.height)
    state()
  }

  function point(event) {
    const rect = surface.getBoundingClientRect()
    return [(event.clientX - rect.left) * surface.width / rect.width,
      (event.clientY - rect.top) * surface.height / rect.height]
  }

  function line(a, b) {
    ctx.strokeStyle = '#102f45'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...b)
    ctx.stroke()
  }

  function repaint() {
    ctx.clearRect(0, 0, surface.width, surface.height)
    for (const stroke of strokes) {
      for (let i = 1; i < stroke.length; i++) line(stroke[i - 1], stroke[i])
    }
    state()
  }

  surface.onpointerdown = event => {
    if (!drawing || !event.isPrimary || event.button !== 0 || current) return
    surface.setPointerCapture(event.pointerId)
    current = { id: event.pointerId, points: [point(event)] }
    state()
  }
  surface.onpointermove = event => {
    if (event.pointerId !== current?.id) return
    const next = point(event)
    const previous = current.points.at(-1)
    if (next[0] === previous[0] && next[1] === previous[1]) return
    line(previous, next)
    current.points.push(next)
  }
  surface.onpointerup = event => {
    if (event.pointerId !== current?.id) return
    surface.onpointermove(event)
    if (current.points.length > 1) strokes.push(current.points)
    current = null
    state()
  }
  surface.onlostpointercapture = surface.onpointercancel = event => {
    if (current?.id !== event.pointerId) return
    current = null
    repaint()
  }

  async function photo(file) {
    if (drawing) return
    clear(false)
    const start = revision
    let bitmap
    try {
      if (!file.size || file.size > 4 * 1024 * 1024) return false
      const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
      const png = [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)
      const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
      if (start !== revision || !(png || jpeg)) return false
      bitmap = await createImageBitmap(file)
      if (start !== revision || bitmap.width * bitmap.height > 6_000_000) return false
      const scale = Math.min(surface.width / bitmap.width, surface.height / bitmap.height)
      const w = bitmap.width * scale
      const h = bitmap.height * scale
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, surface.width, surface.height)
      ctx.drawImage(bitmap, (surface.width - w) / 2, (surface.height - h) / 2, w, h)
      if (!visible()) {
        clear(false)
        return false
      }
      hasPhoto = true
      state()
      return true
    } catch {
      if (start === revision) clear(false)
      return false
    } finally {
      bitmap?.close()
    }
  }

  function visible() {
    const data = ctx.getImageData(0, 0, surface.width, surface.height).data
    let dark = 255
    let light = 0
    for (let i = 0; i < data.length; i += 4) {
      const grey = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
      const value = 255 - (255 - grey) * data[i + 3] / 255
      dark = Math.min(dark, value)
      light = Math.max(light, value)
      if (light - dark > 32) return true
    }
    return false
  }

  return {
    clear,
    photo,
    undo() {
      if (!drawing || current) return
      strokes.pop()
      repaint()
    },
    png() {
      if (current || (!hasPhoto && !strokes.length) || !visible()) return null
      return surface.toDataURL('image/png').split(',')[1]
    }
  }
}
