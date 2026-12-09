export interface ParsedManifestMetadata {
  packageName: string | null;
  permissions: string[];
  stringsCount: number;
}

const KNOWN_DANGEROUS_SHORT_MAP = new Map<string, string>([
  ["android.permission.BIND_ACCESSIBILITY_SERVICE", "BIND_ACCESSIBILITY_SERVICE"],
  ["android.permission.READ_SMS", "READ_SMS"],
  ["android.permission.RECEIVE_SMS", "RECEIVE_SMS"],
  ["android.permission.SYSTEM_ALERT_WINDOW", "SYSTEM_ALERT_WINDOW"],
  ["android.permission.REQUEST_INSTALL_PACKAGES", "REQUEST_INSTALL_PACKAGES"],
  [
    "android.permission.BIND_NOTIFICATION_LISTENER_SERVICE",
    "BIND_NOTIFICATION_LISTENER_SERVICE",
  ],
  ["android.permission.READ_CONTACTS", "READ_CONTACTS"],
  ["android.permission.RECORD_AUDIO", "RECORD_AUDIO"],
  ["android.permission.CAMERA", "CAMERA"],
  ["android.permission.ACCESS_FINE_LOCATION", "ACCESS_FINE_LOCATION"],
]);

function readUtf8Length(view: DataView, offset: number): { len: number; bytesRead: number } {
  const first = view.getUint8(offset);
  if ((first & 0x80) !== 0) {
    const second = view.getUint8(offset + 1);
    return { len: ((first & 0x7f) << 8) | second, bytesRead: 2 };
  }
  return { len: first, bytesRead: 1 };
}

function readUtf16Length(view: DataView, offset: number): { len: number; bytesRead: number } {
  const first = view.getUint16(offset, true);
  if ((first & 0x8000) !== 0) {
    const second = view.getUint16(offset + 2, true);
    return { len: ((first & 0x7fff) << 16) | second, bytesRead: 4 };
  }
  return { len: first, bytesRead: 2 };
}

/**
 * Extracts strings from an Android Binary XML (AXML) ResStringPool chunk
 * safely in pure TypeScript without executing or unpacking code on the server.
 */
export function extractStringsFromAxml(buffer: ArrayBuffer): string[] {
  if (buffer.byteLength < 36) return [];
  const view = new DataView(buffer);

  // AXML root header type = 0x0003 (RES_XML_TYPE), string pool starts at offset 8
  const rootType = view.getUint16(0, true);
  const poolOffset = rootType === 0x0003 ? 8 : 0;

  if (poolOffset + 28 > buffer.byteLength) return [];
  const poolType = view.getUint16(poolOffset, true);
  if (poolType !== 0x0001) {
    return fallbackAsciiStrings(buffer);
  }

  const headerSize = view.getUint16(poolOffset + 2, true);
  const stringCount = view.getUint32(poolOffset + 8, true);
  const flags = view.getUint32(poolOffset + 16, true);
  const stringsStart = view.getUint32(poolOffset + 20, true);
  const isUtf8 = (flags & (1 << 8)) !== 0;

  const offsetsStart = poolOffset + headerSize;
  const dataStart = poolOffset + stringsStart;
  const results: string[] = [];
  const safeCount = Math.min(stringCount, 5000);

  for (let i = 0; i < safeCount; i++) {
    const offsetEntryPos = offsetsStart + i * 4;
    if (offsetEntryPos + 4 > buffer.byteLength) break;

    const relOffset = view.getUint32(offsetEntryPos, true);
    const strPos = dataStart + relOffset;
    if (strPos >= buffer.byteLength) continue;

    try {
      if (isUtf8) {
        const charLen = readUtf8Length(view, strPos);
        const byteLen = readUtf8Length(view, strPos + charLen.bytesRead);
        const start = strPos + charLen.bytesRead + byteLen.bytesRead;
        const end = Math.min(buffer.byteLength, start + byteLen.len);
        const bytes = new Uint8Array(buffer, start, Math.max(0, end - start));
        const decoded = new TextDecoder("utf-8").decode(bytes);
        if (decoded) results.push(decoded);
      } else {
        const charLen = readUtf16Length(view, strPos);
        const start = strPos + charLen.bytesRead;
        const byteCount = charLen.len * 2;
        const end = Math.min(buffer.byteLength, start + byteCount);
        const bytes = new Uint8Array(buffer, start, Math.max(0, end - start));
        const decoded = new TextDecoder("utf-16le").decode(bytes);
        if (decoded) results.push(decoded);
      }
    } catch {
      // Skip malformed string pool entries safely
    }
  }

  return results;
}

function fallbackAsciiStrings(buffer: ArrayBuffer): string[] {
  const text = new TextDecoder("latin1").decode(new Uint8Array(buffer));
  return text.match(/[a-zA-Z0-9._-]{4,120}/g) ?? [];
}

/**
 * Parses package identifier and Android permissions from an AXML buffer.
 */
export function parseAndroidManifestBuffer(
  buffer: ArrayBuffer
): ParsedManifestMetadata {
  const strings = extractStringsFromAxml(buffer);
  const permissionsSet = new Set<string>();
  let packageName: string | null = null;

  for (const s of strings) {
    const trimmed = s.trim();
    const mapped = KNOWN_DANGEROUS_SHORT_MAP.get(trimmed);
    if (mapped) {
      permissionsSet.add(mapped);
      continue;
    }

    if (trimmed.startsWith("android.permission.")) {
      permissionsSet.add(trimmed.replace("android.permission.", ""));
      continue;
    }

    if (
      !packageName &&
      /^(com|org|net|in|io|edu)\.[a-z0-9_]+(\.[a-z0-9_]+)+$/i.test(trimmed) &&
      !trimmed.startsWith("com.android.") &&
      !trimmed.startsWith("android.")
    ) {
      packageName = trimmed;
    }
  }

  return {
    packageName,
    permissions: Array.from(permissionsSet),
    stringsCount: strings.length,
  };
}
