// The only thing the server writes down: short names and whole numbers. No free
// text fits in here, no address and no browser string.
const name = /^[a-z0-9-]{1,16}$/
const key = /^[a-z]{1,10}$/

export function clean(text) {
  let raw
  try {
    raw = JSON.parse(text)
  } catch {
    return
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return
  if (typeof raw.visit !== 'string' || !/^[0-9a-f]{8}$/.test(raw.visit)) return
  if (typeof raw.event !== 'string' || !name.test(raw.event)) return
  const fields = Object.entries(raw)
  if (fields.length > 16) return
  for (const [k, v] of fields) {
    if (!key.test(k) || k === 'day') return
    if (typeof v === 'string' ? !name.test(v) : !Number.isInteger(v) || v < 0 || v > 99999) return
  }
  return raw
}
