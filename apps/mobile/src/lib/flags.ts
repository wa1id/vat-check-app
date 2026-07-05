/** VIES uses EL for Greece and XI for Northern Ireland; map to real flags. */
export function getFlagEmoji(countryCode: string) {
  const normalizedCode = countryCode === 'EL' ? 'GR' : countryCode === 'XI' ? 'GB' : countryCode;

  if (!/^[A-Z]{2}$/.test(normalizedCode)) {
    return '🏳️';
  }

  return String.fromCodePoint(...normalizedCode.split('').map((char) => 127397 + char.charCodeAt(0)));
}
