const DB_NAME = 'tradeframe_media_v1'
const STORE_NAME = 'blobs'
const memoryFallback = new Map<string, string>()

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function saveUploadedDataUrl(key: string, dataUrl: string): Promise<string> {
  memoryFallback.set(key, dataUrl)
  const db = await openDb()
  if (!db) return `idb:${key}`
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(dataUrl, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
  return `idb:${key}`
}

export async function loadUploadedDataUrl(ref: string): Promise<string | null> {
  if (!ref.startsWith('idb:')) return ref || null
  const key = ref.slice(4)
  const cached = memoryFallback.get(key)
  if (cached) return cached
  const db = await openDb()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(key)
      req.onsuccess = () => {
        const val = typeof req.result === 'string' ? req.result : null
        if (val) memoryFallback.set(key, val)
        resolve(val)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function compressImageFile(file: File, maxEdge = 1280): Promise<string> {
  const preserveAlpha = file.type === 'image/png' || file.type === 'image/svg+xml'
  if (file.type === 'image/svg+xml') {
    return fileToDataUrl(file)
  }
  const rawUrl = await fileToDataUrl(file)
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxEdge / Math.max(img.width, img.height))
      const w = Math.max(1, Math.round(img.width * scale))
      const h = Math.max(1, Math.round(img.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(rawUrl)
        return
      }
      ctx.drawImage(img, 0, 0, w, h)
      if (preserveAlpha) {
        resolve(canvas.toDataURL('image/png'))
        return
      }
      const webp = canvas.toDataURL('image/webp', 0.8)
      if (webp.startsWith('data:image/webp')) {
        resolve(webp)
      } else {
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
    }
    img.onerror = () => resolve(rawUrl)
    img.src = rawUrl
  })
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function isLocalUploadRef(ref: string): boolean {
  return ref.startsWith('idb:') || ref.startsWith('data:')
}
