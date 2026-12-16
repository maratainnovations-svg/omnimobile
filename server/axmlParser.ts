export interface ParsedManifest {
  packageName?: string;
  versionName?: string;
  versionCode?: number;
  minSdkVersion?: string;
  targetSdkVersion?: string;
  appLabel?: string;
  permissions: string[];
  activities: string[];
  parsedBinary: boolean;
}

const RES_XML_TYPE = 0x0003;
const RES_STRING_POOL_TYPE = 0x0001;
const RES_XML_START_ELEMENT_TYPE = 0x0102;
const UTF8_FLAG = 1 << 8;

function readUtf8String(buf: Buffer, offset: number): string {
  if (offset >= buf.length) return '';
  let pos = offset;
  // Skip UTF-16 character length varint
  const c0 = buf[pos++];
  if (c0 & 0x80) pos++;
  if (pos >= buf.length) return '';
  // Read UTF-8 byte length varint
  let byteLen = buf[pos++];
  if (byteLen & 0x80) {
    if (pos >= buf.length) return '';
    byteLen = ((byteLen & 0x7f) << 8) | buf[pos++];
  }
  const end = Math.min(pos + byteLen, buf.length);
  return buf.slice(pos, end).toString('utf8');
}

function readUtf16String(buf: Buffer, offset: number): string {
  if (offset + 2 > buf.length) return '';
  let pos = offset;
  let charLen = buf.readUInt16LE(pos);
  pos += 2;
  if (charLen & 0x8000) {
    if (pos + 2 > buf.length) return '';
    charLen = ((charLen & 0x7fff) << 16) | buf.readUInt16LE(pos);
    pos += 2;
  }
  const end = Math.min(pos + charLen * 2, buf.length);
  return buf.slice(pos, end).toString('utf16le');
}

function parsePlainXmlManifest(xmlText: string): ParsedManifest {
  const pkgMatch = xmlText.match(/package\s*=\s*"([^"]+)"/);
  const verNameMatch = xmlText.match(/android:versionName\s*=\s*"([^"]+)"/);
  const verCodeMatch = xmlText.match(/android:versionCode\s*=\s*"(\d+)"/);
  const minSdkMatch = xmlText.match(/android:minSdkVersion\s*=\s*"([^"]+)"/);
  const targetSdkMatch = xmlText.match(/android:targetSdkVersion\s*=\s*"([^"]+)"/);
  const labelMatch = xmlText.match(/<application[^>]*android:label\s*=\s*"([^"@][^"]*)"/);

  const permissions: string[] = [];
  const permRegex = /<uses-permission[^>]*android:name\s*=\s*"([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = permRegex.exec(xmlText)) !== null) {
    if (!permissions.includes(m[1])) permissions.push(m[1]);
  }

  const activities: string[] = [];
  const actRegex = /<activity[^>]*android:name\s*=\s*"([^"]+)"/g;
  while ((m = actRegex.exec(xmlText)) !== null) {
    if (!activities.includes(m[1])) activities.push(m[1]);
  }

  return {
    packageName: pkgMatch?.[1],
    versionName: verNameMatch?.[1],
    versionCode: verCodeMatch ? Number(verCodeMatch[1]) : undefined,
    minSdkVersion: minSdkMatch?.[1],
    targetSdkVersion: targetSdkMatch?.[1],
    appLabel: labelMatch?.[1],
    permissions,
    activities,
    parsedBinary: false,
  };
}

export function parseAndroidManifest(buffer: Buffer): ParsedManifest {
  const result: ParsedManifest = {
    permissions: [],
    activities: [],
    parsedBinary: false,
  };

  if (buffer.length < 8) return result;

  // Fallback for plain XML manifests
  const magic = buffer.readUInt16LE(0);
  if (magic !== RES_XML_TYPE) {
    const head = buffer.slice(0, 64).toString('utf8').trimStart();
    if (head.startsWith('<?xml') || head.startsWith('<manifest')) {
      return parsePlainXmlManifest(buffer.toString('utf8'));
    }
    return result;
  }

  result.parsedBinary = true;
  const totalSize = Math.min(buffer.readUInt32LE(4), buffer.length);
  const headerSize = buffer.readUInt16LE(2);
  let offset = headerSize;
  const strings: string[] = [];

  while (offset + 8 <= totalSize) {
    const chunkType = buffer.readUInt16LE(offset);
    const chunkHeaderSize = buffer.readUInt16LE(offset + 2);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    if (chunkSize < 8 || offset + chunkSize > totalSize) break;

    if (chunkType === RES_STRING_POOL_TYPE && chunkSize >= 28) {
      const stringCount = buffer.readUInt32LE(offset + 8);
      const flags = buffer.readUInt32LE(offset + 16);
      const stringsStart = buffer.readUInt32LE(offset + 20);
      const isUtf8 = (flags & UTF8_FLAG) !== 0;
      const poolBase = offset + stringsStart;
      const offsetsBase = offset + chunkHeaderSize;

      for (let i = 0; i < stringCount; i++) {
        if (offsetsBase + i * 4 + 4 > offset + chunkSize) break;
        const strRelOffset = buffer.readUInt32LE(offsetsBase + i * 4);
        const absOffset = poolBase + strRelOffset;
        if (absOffset >= offset + chunkSize) {
          strings.push('');
          continue;
        }
        strings.push(isUtf8 ? readUtf8String(buffer, absOffset) : readUtf16String(buffer, absOffset));
      }
    } else if (chunkType === RES_XML_START_ELEMENT_TYPE && chunkSize >= 36) {
      const extOffset = offset + chunkHeaderSize;
      if (extOffset + 20 <= offset + chunkSize) {
        const nameIdx = buffer.readInt32LE(extOffset + 4);
        const attrStart = buffer.readUInt16LE(extOffset + 8);
        const attrSize = buffer.readUInt16LE(extOffset + 10);
        const attrCount = buffer.readUInt16LE(extOffset + 12);
        const tagName = nameIdx >= 0 && nameIdx < strings.length ? strings[nameIdx] : '';

        const attrs: Record<string, string | number> = {};
        const attrBase = extOffset + attrStart;

        for (let i = 0; i < attrCount; i++) {
          const aOff = attrBase + i * attrSize;
          if (aOff + 20 > offset + chunkSize) break;
          const attrNameIdx = buffer.readInt32LE(aOff + 4);
          const rawValueIdx = buffer.readInt32LE(aOff + 8);
          const dataType = buffer.readUInt8(aOff + 15);
          const data = buffer.readInt32LE(aOff + 16);

          const attrName = attrNameIdx >= 0 && attrNameIdx < strings.length ? strings[attrNameIdx] : '';
          if (!attrName) continue;

          if (rawValueIdx >= 0 && rawValueIdx < strings.length) {
            attrs[attrName] = strings[rawValueIdx];
          } else if (dataType === 0x03 && data >= 0 && data < strings.length) {
            attrs[attrName] = strings[data];
          } else if (dataType === 0x10 || dataType === 0x11) {
            attrs[attrName] = data;
          } else if (dataType === 0x12) {
            attrs[attrName] = data !== 0 ? 'true' : 'false';
          }
        }

        if (tagName === 'manifest') {
          if (typeof attrs['package'] === 'string') result.packageName = attrs['package'];
          if (typeof attrs['versionName'] === 'string') result.versionName = attrs['versionName'];
          if (typeof attrs['versionCode'] === 'number') result.versionCode = attrs['versionCode'];
          else if (typeof attrs['versionCode'] === 'string' && !Number.isNaN(Number(attrs['versionCode']))) {
            result.versionCode = Number(attrs['versionCode']);
          }
        } else if (tagName === 'uses-sdk') {
          if (attrs['minSdkVersion'] !== undefined) result.minSdkVersion = String(attrs['minSdkVersion']);
          if (attrs['targetSdkVersion'] !== undefined) result.targetSdkVersion = String(attrs['targetSdkVersion']);
        } else if (tagName === 'uses-permission' || tagName === 'uses-permission-sdk-23') {
          const perm = attrs['name'];
          if (typeof perm === 'string' && !result.permissions.includes(perm)) {
            result.permissions.push(perm);
          }
        } else if (tagName === 'application') {
          if (typeof attrs['label'] === 'string' && !attrs['label'].startsWith('@')) {
            result.appLabel = attrs['label'];
          }
        } else if (tagName === 'activity' || tagName === 'activity-alias') {
          const act = attrs['name'];
          if (typeof act === 'string' && !result.activities.includes(act)) {
            result.activities.push(act);
          }
        }
      }
    }

    offset += chunkSize;
  }

  return result;
}
