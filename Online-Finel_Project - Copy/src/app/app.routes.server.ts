import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Only the static home page is prerendered.
  { path: '', renderMode: RenderMode.Prerender },

  // Everything else depends on the user (login state, route params, query params,
  // localStorage), so it is rendered in the browser. Dynamic routes like courses/:id
  // would also fail the build if they were prerendered without getPrerenderParams.
  { path: '**', renderMode: RenderMode.Client },
];
