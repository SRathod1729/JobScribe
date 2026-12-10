const fileFormats = {
  pdf: { mimeType: 'application/pdf', allowedMimeTypes: ['application/pdf'] },
  doc: { mimeType: 'application/msword', allowedMimeTypes: ['application/msword'] },
  docx: {
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    allowedMimeTypes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  },
  txt: { mimeType: 'text/plain', allowedMimeTypes: ['text/plain'] },
  rtf: { mimeType: 'application/rtf', allowedMimeTypes: ['application/rtf', 'text/rtf'] },
  png: { mimeType: 'image/png', allowedMimeTypes: ['image/png'] },
  jpg: { mimeType: 'image/jpeg', allowedMimeTypes: ['image/jpeg'] },
  jpeg: { mimeType: 'image/jpeg', allowedMimeTypes: ['image/jpeg'] },
  webp: { mimeType: 'image/webp', allowedMimeTypes: ['image/webp'] },
}

function startsWithBytes(bytes, signature) {
  return signature.every((byte, index) => bytes[index] === byte)
}

function containsText(bytes, text) {
  return new TextDecoder('latin1').decode(bytes).includes(text)
}

function hasValidSignature(extension, bytes) {
  switch (extension) {
    case 'pdf':
      return new TextDecoder('latin1').decode(bytes.slice(0, 1024)).includes('%PDF-')
    case 'doc':
      return startsWithBytes(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]) && containsText(bytes, 'WordDocument')
    case 'docx': {
      const hasZipHeader = startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04])
      const archiveEntries = new TextDecoder('latin1').decode(bytes)
      const hasWordParts = archiveEntries.includes('[Content_Types].xml') && archiveEntries.includes('word/document.xml')
      const hasMacroProject = archiveEntries.toLowerCase().includes('vbaproject.bin')
      return hasZipHeader && hasWordParts && !hasMacroProject
    }
    case 'txt': {
      if (bytes.includes(0)) return false
      try {
        new TextDecoder('utf-8', { fatal: true }).decode(bytes)
        return true
      } catch {
        return false
      }
    }
    case 'rtf': {
      const content = new TextDecoder('latin1').decode(bytes.slice(0, 512))
      if (!/^\s*\{\\rtf\d?/i.test(content)) return false
      const fullContent = new TextDecoder('latin1').decode(bytes)
      return !/\\(?:object|objdata)\b/i.test(fullContent)
    }
    case 'png':
      return startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) &&
        bytes.length >= 24 && containsText(bytes.slice(12, 16), 'IHDR') &&
        new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(16) > 0 &&
        new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(20) > 0
    case 'jpg':
    case 'jpeg':
      return startsWithBytes(bytes, [0xff, 0xd8, 0xff])
    case 'webp':
      return startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) && containsText(bytes.slice(8, 12), 'WEBP')
    default:
      return false
  }
}

export async function validateUploadedFile(file, allowedExtensions) {
  if (!file || typeof file.name !== 'string' || typeof file.arrayBuffer !== 'function') {
    return { valid: false, error: 'The selected file could not be read. Choose it again and retry.' }
  }

  const extension = file.name.split('.').pop()?.toLowerCase()
  const format = fileFormats[extension]
  if (!format || !allowedExtensions.includes(extension)) {
    return { valid: false, error: 'This file type is not supported. Choose one of the listed file formats.' }
  }

  const declaredMimeType = String(file.type ?? '').split(';')[0].trim().toLowerCase()
  if (declaredMimeType && declaredMimeType !== 'application/octet-stream' && !format.allowedMimeTypes.includes(declaredMimeType)) {
    return { valid: false, error: `The file type reported by the browser does not match the .${extension} extension.` }
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (!hasValidSignature(extension, bytes)) {
      return { valid: false, error: `The file contents do not match a supported .${extension} file.` }
    }
  } catch {
    return { valid: false, error: 'The selected file could not be checked. Choose it again and retry.' }
  }

  return { valid: true, extension, mimeType: format.mimeType }
}
