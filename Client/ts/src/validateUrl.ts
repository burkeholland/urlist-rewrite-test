// Port of NewLink.razor ValidateUrl.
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
  const isDns = !host.startsWith('[') && !/^\d+(\.\d+){3}$/.test(host);

  return (
    host.replaceAll('www.', '').split('.').length > 1 &&
    isDns &&
    host.length > host.lastIndexOf('.') + 1
  );
}
