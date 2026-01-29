/**
 * Simple ID3v2 parser to extract album artwork from MP3 files
 * Supports ID3v2.3 and ID3v2.4 APIC (Attached Picture) frames
 */

/**
 * Extract album artwork from an MP3 file
 * @param {File} file - The MP3 file
 * @returns {Promise<string|null>} - Data URL of the artwork or null
 */
export async function extractArtwork(file) {
  try {
    // Read first 256KB which should contain the ID3 tag
    const buffer = await readFileChunk(file, 0, Math.min(file.size, 262144));
    const view = new DataView(buffer);

    // Check for ID3v2 header
    if (!isID3v2(view)) {
      return null;
    }

    // Get ID3 tag size
    const tagSize = getID3Size(view);
    if (tagSize === 0) {
      return null;
    }

    // Parse frames to find APIC (Attached Picture)
    const artwork = parseFrames(buffer, tagSize);
    return artwork;
  } catch (error) {
    console.warn('Error extracting artwork:', error);
    return null;
  }
}

/**
 * Read a chunk of a file as ArrayBuffer
 */
function readFileChunk(file, start, end) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file.slice(start, end));
  });
}

/**
 * Check if buffer starts with ID3v2 header
 */
function isID3v2(view) {
  // "ID3" magic bytes
  return (
    view.getUint8(0) === 0x49 && // I
    view.getUint8(1) === 0x44 && // D
    view.getUint8(2) === 0x33    // 3
  );
}

/**
 * Get ID3v2 tag size (syncsafe integer)
 */
function getID3Size(view) {
  // Size is stored as syncsafe integer at bytes 6-9
  return (
    ((view.getUint8(6) & 0x7f) << 21) |
    ((view.getUint8(7) & 0x7f) << 14) |
    ((view.getUint8(8) & 0x7f) << 7) |
    (view.getUint8(9) & 0x7f)
  );
}

/**
 * Parse ID3v2 frames to find APIC
 */
function parseFrames(buffer, tagSize) {
  const view = new DataView(buffer);
  const version = view.getUint8(3); // ID3v2 version (3 or 4)
  let offset = 10; // Start after header

  // Check for extended header
  const flags = view.getUint8(5);
  if (flags & 0x40) {
    // Extended header present, skip it
    const extSize = version === 4
      ? getSyncsafeInt(view, offset)
      : view.getUint32(offset);
    offset += extSize;
  }

  const endOffset = Math.min(10 + tagSize, buffer.byteLength);

  while (offset < endOffset - 10) {
    // Read frame ID (4 bytes)
    const frameId = String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3)
    );

    // Check for padding (null bytes)
    if (frameId.charCodeAt(0) === 0) {
      break;
    }

    // Read frame size
    const frameSize = version === 4
      ? getSyncsafeInt(view, offset + 4)
      : view.getUint32(offset + 4);

    if (frameSize === 0 || frameSize > endOffset - offset) {
      break;
    }

    // Check for APIC frame
    if (frameId === 'APIC') {
      return parseAPICFrame(buffer, offset + 10, frameSize);
    }

    // Move to next frame (ID + size + flags + data)
    offset += 10 + frameSize;
  }

  return null;
}

/**
 * Get syncsafe integer (ID3v2.4)
 */
function getSyncsafeInt(view, offset) {
  return (
    ((view.getUint8(offset) & 0x7f) << 21) |
    ((view.getUint8(offset + 1) & 0x7f) << 14) |
    ((view.getUint8(offset + 2) & 0x7f) << 7) |
    (view.getUint8(offset + 3) & 0x7f)
  );
}

/**
 * Parse APIC (Attached Picture) frame
 */
function parseAPICFrame(buffer, offset, size) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let pos = offset;

  // Text encoding (1 byte)
  const encoding = view.getUint8(pos);
  pos += 1;

  // MIME type (null-terminated string)
  let mimeType = '';
  while (pos < offset + size && bytes[pos] !== 0) {
    mimeType += String.fromCharCode(bytes[pos]);
    pos += 1;
  }
  pos += 1; // Skip null terminator

  // Picture type (1 byte) - we don't need this but must skip it
  pos += 1;

  // Description (null-terminated, encoding-dependent)
  // Skip the description
  if (encoding === 0 || encoding === 3) {
    // ISO-8859-1 or UTF-8
    while (pos < offset + size && bytes[pos] !== 0) {
      pos += 1;
    }
    pos += 1;
  } else {
    // UTF-16
    while (pos < offset + size - 1 && !(bytes[pos] === 0 && bytes[pos + 1] === 0)) {
      pos += 2;
    }
    pos += 2;
  }

  // Remaining bytes are the picture data
  const pictureData = bytes.slice(pos, offset + size);

  if (pictureData.length === 0) {
    return null;
  }

  // Detect MIME type from magic bytes if not specified
  if (!mimeType || mimeType === 'image/') {
    mimeType = detectImageType(pictureData);
  }

  // Create data URL
  const base64 = arrayBufferToBase64(pictureData);
  return `data:${mimeType};base64,${base64}`;
}

/**
 * Detect image type from magic bytes
 */
function detectImageType(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    return 'image/jpeg';
  }
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return 'image/gif';
  }
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    return 'image/webp';
  }
  return 'image/jpeg'; // Default
}

/**
 * Convert Uint8Array to base64
 */
function arrayBufferToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
