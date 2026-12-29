// Drops official prefixes so names fit the weather widget,
// e.g. "Special Capital Region of Jakarta" -> "Jakarta"
const PREFIX = /^(Special (Capital )?Region of|Daerah (Khusus|Istimewa)( Ibu ?[Kk]ota)?|DKI|DI)\s+/;

export function shortPlaceName(name) {
  return name.replace(PREFIX, '');
}
