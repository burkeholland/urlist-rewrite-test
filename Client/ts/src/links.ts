// Port of GetUrlWithProtocol in LinkBundleItem.razor.
export function urlWithProtocol(url: string): string {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return '//' + url;
  }

  return url;
}
