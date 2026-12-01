const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

// Mirrors NewLink.razor ValidateUrl: http(s) only, DNS host with a dot and a non-empty last label.
export function validateUrl(url: string | null | undefined): boolean {
  if (url == null || url.trim() === '') {
    return false;
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'http://' + url;
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false;
  }

  const host = parsed.hostname;
  if (host.startsWith('[') || IPV4.test(host)) {
    return false;
  }

  return host.replace('www.', '').split('.').length > 1 && host.length > host.lastIndexOf('.') + 1;
}
