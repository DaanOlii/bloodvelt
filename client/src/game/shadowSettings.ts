export type ShadowQuality = 'off' | 'low' | 'medium' | 'high'
export const shadowQualityEvent = 'bloodvelt:shadow-quality'
const key = 'bloodvelt:graphics:shadow-quality:v1'
export function readShadowQuality(): ShadowQuality {
  try {
    const value = localStorage.getItem(key)
    if (value === 'off' || value === 'low' || value === 'medium' || value === 'high') return value
  } catch { /* storage can be unavailable */ }
  return 'high'
}
export function saveShadowQuality(value: ShadowQuality) {
  try { localStorage.setItem(key, value) } catch { /* session still works */ }
  window.dispatchEvent(new CustomEvent(shadowQualityEvent, { detail: value }))
}
