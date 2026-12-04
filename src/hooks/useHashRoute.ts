import { useEffect, useState } from 'react';

export type Route =
  | { name: 'dashboard' }
  | { name: 'new' }
  | { name: 'list' }
  | { name: 'detail'; id: string }
  | { name: 'edit'; id: string }
  | { name: 'backup' }
  | { name: 'notFound' };

export const paths = {
  dashboard: '/',
  new: '/nueva',
  list: '/entrevistas',
  detail: (id: string) => `/entrevista/${id}`,
  edit: (id: string) => `/entrevista/${id}/editar`,
  backup: '/respaldo',
};

function parse(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  if (path === '/') return { name: 'dashboard' };
  if (path === paths.new) return { name: 'new' };
  if (path === paths.list) return { name: 'list' };
  if (path === paths.backup) return { name: 'backup' };
  const m = /^\/entrevista\/([\w-]+)(\/editar)?$/.exec(path);
  if (m?.[1]) return m[2] ? { name: 'edit', id: m[1] } : { name: 'detail', id: m[1] };
  return { name: 'notFound' };
}

/** Enrutador mínimo basado en el hash: funciona offline y en cualquier hosting estático. */
export function useHashRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(path: string, { replace = false } = {}): void {
  if (replace) {
    history.replaceState(null, '', `#${path}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = path;
  }
}
