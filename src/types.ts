export interface DeepLinkRoute {
  name: string;
  pattern: string;
}

export interface DeepLinkMatch {
  matched: boolean;
  routeName?: string;
  params: Record<string, string>;
  query: Record<string, string>;
  reason?: string;
}

export interface DeepLinkCase {
  label: string;
  url: string;
  expectRoute?: string;
  expectParams?: Record<string, string>;
}

export interface DeepLinkSuiteResult {
  total: number;
  passed: number;
  failed: number;
  results: Array<{
    label: string;
    passed: boolean;
    match: DeepLinkMatch;
    expected?: string;
  }>;
}
