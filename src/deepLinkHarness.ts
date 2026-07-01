import type { DeepLinkCase, DeepLinkMatch, DeepLinkRoute, DeepLinkSuiteResult } from "./types.js";

function parseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function segmentsFor(url: URL): string[] {
  const protocol = url.protocol.replace(/:$/, "");
  const host = url.host ? [url.host] : [];
  const pathSegments = url.pathname.split("/").filter(Boolean);
  return [protocol, ...host, ...pathSegments];
}

function queryFor(url: URL): Record<string, string> {
  return Object.fromEntries(url.searchParams.entries());
}

function matchPattern(pattern: string, incoming: string): DeepLinkMatch {
  const routeUrl = parseUrl(pattern);
  const incomingUrl = parseUrl(incoming);
  if (!routeUrl || !incomingUrl) {
    return {
      matched: false,
      params: {},
      query: {},
      reason: "invalid-url"
    };
  }

  const patternSegments = segmentsFor(routeUrl);
  const incomingSegments = segmentsFor(incomingUrl);
  if (patternSegments.length !== incomingSegments.length) {
    return {
      matched: false,
      params: {},
      query: queryFor(incomingUrl),
      reason: "segment-count-mismatch"
    };
  }

  const params: Record<string, string> = {};
  for (let index = 0; index < patternSegments.length; index += 1) {
    const expected = patternSegments[index];
    const actual = incomingSegments[index];
    if (expected.startsWith(":")) {
      params[expected.slice(1)] = decodeURIComponent(actual);
      continue;
    }
    if (expected !== actual) {
      return {
        matched: false,
        params: {},
        query: queryFor(incomingUrl),
        reason: `segment-mismatch:${expected}`
      };
    }
  }

  return {
    matched: true,
    params,
    query: queryFor(incomingUrl)
  };
}

export function matchDeepLink(url: string, routes: DeepLinkRoute[]): DeepLinkMatch {
  for (const route of routes) {
    const match = matchPattern(route.pattern, url);
    if (match.matched) {
      return {
        ...match,
        routeName: route.name
      };
    }
  }

  return {
    matched: false,
    params: {},
    query: parseUrl(url) ? queryFor(parseUrl(url) as URL) : {},
    reason: "no-route"
  };
}

export function validateDeepLinkSuite(routes: DeepLinkRoute[], cases: DeepLinkCase[]): DeepLinkSuiteResult {
  const results = cases.map((testCase) => {
    const match = matchDeepLink(testCase.url, routes);
    const routeOk = testCase.expectRoute ? match.routeName === testCase.expectRoute : !match.matched;
    const paramsOk = Object.entries(testCase.expectParams ?? {}).every(
      ([key, value]) => match.params[key] === value
    );
    return {
      label: testCase.label,
      passed: routeOk && paramsOk,
      match,
      expected: testCase.expectRoute
    };
  });

  const passed = results.filter((result) => result.passed).length;
  return {
    total: results.length,
    passed,
    failed: results.length - passed,
    results
  };
}
