import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

let router: ReturnType<typeof createRouter> | undefined

export function getRouter() {
  if (!router) {
    router = createRouter({
      routeTree,
      defaultPreload: 'intent',
      scrollRestoration: true,
      defaultStaleTime: 30_000,
    })
  }
  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
