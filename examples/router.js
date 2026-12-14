import Lowland from "@tiash-and-cats/lowland";
import {
  createRouter,
  createBrowserHistory,
  createHashHistory
} from "@remix-run/router";

let activeRouter = null;
let proxyInstalled = false;

export function createLowlandRouter(routes, { hash = false, hydrationData } = {}) {
  const history = hash ? createHashHistory() : createBrowserHistory();

  return createRouter({
    routes,
    history,
    hydrationData: hydrationData ?? globalThis.__staticRouterHydrationData
  }).initialize();
}

export function setRouter(router) {
  activeRouter = router;
}

export function getRouter() {
  if (!activeRouter) {
    throw new Error(
      "Lowland Router: No active router found. Call setRouter(router) before rendering."
    );
  }
  return activeRouter;
}

function renderElementOrComponent(target, props) {
  if (!target) return null;
  if (typeof target === "function") {
    return target(props);
  }
  return target;
}

export function renderMatches(matches, router = getRouter(), index = 0) {
  const match = matches[index];
  if (!match) return null;

  const { route } = match;
  const outlet = () => renderMatches(matches, router, index + 1);

  return renderElementOrComponent(route.element, {
    params: match.params,
    loaderData: router.state.loaderData[route.id],
    actionData: router.state.actionData?.[route.id],
    matches,
    outlet
  });
}

export function resolveRouteError(router = getRouter()) {
  const { matches, errors } = router.state;
  if (!errors) return null;

  for (let i = matches.length - 1; i >= 0; i--) {
    const match = matches[i];
    const error = errors[match.route.id];
    if (error !== undefined && match.route.errorElement) {
      return renderElementOrComponent(match.route.errorElement, {
        error,
        params: match.params,
        matches
      });
    }
  }

  return null;
}

export function RouterView(props, state, ctx) {
  const router = getRouter();

  ctx.once(() => {
    state.version = 0;
    const unsubscribe = router.subscribe(() => {
      state.version++;
    });
    ctx.cleanup(unsubscribe);
  });

  return resolveRouteError(router) ?? renderMatches(router.state.matches, router, 0);
}

function shouldInterceptLink(tag, attr) {
  if (tag !== "a" || !attr?.href || attr.external) return false;
  if (attr.target && attr.target !== "_self") return false;
  return attr.href.startsWith("/") || attr.href.startsWith("#");
}

function normalizePath(path) {
  if (!path) return "/";
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

export function installRouterProxy() {
  if (proxyInstalled) return;

  Lowland.e.proxies ??= [];
  proxyInstalled = true;

  Lowland.e.proxies.push(function routerProxy(tag, attr, ...children) {
    if (shouldInterceptLink(tag, attr)) {
      const to = attr.href;
      const replace = Boolean(attr.replace);
      const activeClass = attr.activeClass || "active";
      const userOnClick = attr.onclick;

      const cleanAttr = { ...attr };
      delete cleanAttr.external;
      delete cleanAttr.replace;
      delete cleanAttr.activeClass;

      try {
        const router = getRouter();
        const currentPath = normalizePath(router.state.location.pathname);
        const targetPath = normalizePath(to.split("#")[0].split("?")[0]);
        if (currentPath === targetPath) {
          cleanAttr.class = cleanAttr.class
            ? `${cleanAttr.class} ${activeClass}`
            : activeClass;
        }
      } catch {
        // Ignore active-class check if elements are created before setRouter() runs
      }

      return Lowland.e(
        "a",
        {
          ...cleanAttr,
          noproxy: true,
          onclick(e) {
            userOnClick?.(e);

            if (
              e.defaultPrevented ||
              e.button !== 0 ||
              e.metaKey ||
              e.altKey ||
              e.ctrlKey ||
              e.shiftKey
            ) {
              return;
            }

            e.preventDefault();
            getRouter().navigate(to, { replace });
          }
        },
        ...children
      );
    }

    return null;
  });
}