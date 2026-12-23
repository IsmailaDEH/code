export async function boot(update: (s: string) => void) {
  if (location.protocol === 'file:') {
    update('Disponible hors ligne')
    return
  }
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) {
    update('Version en ligne')
    return
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    const check = registration.installing
    if (check)
      check.addEventListener('statechange', () => {
        if (check.state === 'redundant') update('Cache indisponible')
      })
    await navigator.serviceWorker.ready
    update('Disponible hors ligne')
  } catch {
    update('Cache indisponible')
  }
}
