/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core'
import { cleanupOutdatedCaches, createHandlerBoundToURL, matchPrecache, precacheAndRoute } from 'workbox-precaching'
import { createPartialResponse } from 'workbox-range-requests'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Parameters<typeof precacheAndRoute>[0]
}

void self.skipWaiting()
clientsClaim()
cleanupOutdatedCaches()

// Safari requests byte ranges for media, even when the complete file is cached.
const audioBase = new URL('audio/', self.registration.scope)
registerRoute(
  ({ request, url }) => request.headers.has('range')
    && url.origin === audioBase.origin
    && url.pathname.startsWith(audioBase.pathname),
  async ({ request, url }) => {
    const cached = await matchPrecache(url.href)
    return cached ? createPartialResponse(request, cached) : fetch(request)
  },
)

precacheAndRoute(self.__WB_MANIFEST)
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))
