const CACHE_NAME = 'ai-flashcard-studio-v1'
const OFFLINE_URL = '/offline.html'

// Resources to cache for offline functionality
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/offline.html',
  '/manifest.json'
]

// Install event - cache essential resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache')
        return cache.addAll(urlsToCache)
      })
      .catch(error => {
        console.log('Cache failed:', error)
      })
  )
  self.skipWaiting()
})

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
  self.clients.claim()
})

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
  // Only handle GET requests
  if (event.request.method !== 'GET') {
    return
  }

  // Handle API requests - try network first, then show offline message
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // If API call succeeds, return response
          if (response.ok) {
            return response
          }
          throw new Error('API request failed')
        })
        .catch(() => {
          // Return offline response for API calls
          return new Response(
            JSON.stringify({ 
              error: 'offline', 
              message: 'This feature requires internet connection' 
            }),
            { 
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            }
          )
        })
    )
    return
  }

  // Handle navigation requests
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            return response
          }
          throw new Error('Navigation failed')
        })
        .catch(() => {
          return caches.match('/')
        })
    )
    return
  }

  // Handle all other requests - cache first, then network
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version if available
        if (response) {
          return response
        }

        // Otherwise, try to fetch from network
        return fetch(event.request)
          .then(response => {
            // Only cache successful responses
            if (response.status === 200) {
              const responseClone = response.clone()
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, responseClone)
                })
            }
            return response
          })
      })
  )
})

// Background sync for when connection returns
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // Could implement background sync for flashcards here
      console.log('Background sync triggered')
    )
  }
})

// Push notification support (for future features)
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'New study reminder!',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: 'study-reminder'
  }

  event.waitUntil(
    self.registration.showNotification('AI Flashcard Studio', options)
  )
})