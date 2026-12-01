// Port of the character check in LinkBundleDetails.razor ValidateVanityUrl.
export const VANITY_URL_CHARACTERS_ERROR = 'Vanity URLs can only contain letters, numbers, and dashes.';

const allowedChar = /^[\p{L}\p{Nd}-]$/u;

// Returns the error text, or null when the vanity url is empty or only uses letters, digits and dashes.
// Checks UTF-16 code units one at a time, like C# char.IsLetterOrDigit.
export function validateVanityUrlCharacters(vanityUrl: string | null | undefined): string | null {
  if (vanityUrl == null || vanityUrl === '') {
    return null;
  }

  for (let i = 0; i < vanityUrl.length; i++) {
    if (!allowedChar.test(vanityUrl.charAt(i))) {
      return VANITY_URL_CHARACTERS_ERROR;
    }
  }

  return null;
}
