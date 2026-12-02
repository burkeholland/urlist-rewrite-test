// Port of LinkBundleItem.razor GetUrlWithProtocol.
export function getUrlWithProtocol(url: string): string {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return `//${url}`;
  }

  return url;
}
