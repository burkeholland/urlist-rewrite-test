// Port of PublishEnabled in LinkBundleDetails.razor.
// Publishing is allowed only when the vanity is valid and the list has at least one link.
export function publishEnabled(valid: boolean, linkCount: number): boolean {
  return valid && linkCount > 0;
}
