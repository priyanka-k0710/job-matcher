export const MAX_FILE_BYTES = 3 * 1024 * 1024
export const MAX_TEXT_CHARS = 30000
const MAX_PDF_PAGES = 20
const MAX_DOCX_XML = 2 * 1024 * 1024
const MAX_DOCX_TOTAL = 12 * 1024 * 1024
const ZIP_NAMES = new Set(['[Content_Types].xml', 'word/document.xml'])
const mimeTypes = {
  pdf: ['application/pdf'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip', 'application/x-zip-compressed'],
  txt: ['text/plain'],
}

function userError(message) { const error = new Error(message); error.isResumeError = true; return error }
function reject(message) { throw userError(message) }
function validateText(text) {
  const normalized = text.replace(/\r\n?/g, '\n').trim()
  if (!normalized || !/[\p{L}\p{N}]/u.test(normalized)) reject('No readable text was found. Try a text-based file or paste your resume.')
  if (normalized.length > MAX_TEXT_CHARS) reject('The extracted text exceeds 30,000 characters. Please shorten the document.')
  return normalized
}
function decodeText(bytes) {
  let charset = 'utf-8'
  if (bytes[0] === 0xff && bytes[1] === 0xfe) charset = 'utf-16le'
  else if (bytes[0] === 0xfe && bytes[1] === 0xff) charset = 'utf-16be'
  try { return new TextDecoder(charset, { fatal: true }).decode(bytes) }
  catch { reject('The document text could not be decoded. Try saving it as UTF-8 text.') }
}
function readText(bytes) {
  const text = decodeText(bytes)
  if ([...text].some(c => { const n = c.charCodeAt(0); return n < 32 && ![9, 10, 13].includes(n) })) reject('The selected TXT file contains binary data. Choose a plain-text resume.')
  return validateText(text)
}

// Inspect the bounded central directory before inflating only the two required XML files.
function inspectZip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let eocd = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50 && i + 22 + view.getUint16(i + 20, true) === bytes.length) { eocd = i; break }
  }
  if (eocd < 0) reject('The DOCX archive is incomplete or invalid.')
  const count = view.getUint16(eocd + 10, true)
  const start = view.getUint32(eocd + 16, true)
  const length = view.getUint32(eocd + 12, true)
  if (view.getUint16(eocd + 4, true) !== 0 || view.getUint16(eocd + 6, true) !== 0 ||
      view.getUint16(eocd + 8, true) !== count || count < 1 || count > 256 || start + length !== eocd) {
    reject('This DOCX uses an unsupported or oversized archive structure.')
  }
  const entries = new Map()
  let total = 0, offset = start
  for (let i = 0; i < count; i++) {
    if (offset + 46 > eocd || view.getUint32(offset, true) !== 0x02014b50) reject('The DOCX archive is corrupt.')
    const flags = view.getUint16(offset + 8, true), method = view.getUint16(offset + 10, true)
    const compressed = view.getUint32(offset + 20, true), expanded = view.getUint32(offset + 24, true)
    const nameLength = view.getUint16(offset + 28, true), extra = view.getUint16(offset + 30, true), comment = view.getUint16(offset + 32, true)
    const localOffset = view.getUint32(offset + 42, true), end = offset + 46 + nameLength + extra + comment
    if (end > eocd || flags & 1 || compressed === 0xffffffff || expanded === 0xffffffff || localOffset + 30 > start) reject('Encrypted, invalid or ZIP64 DOCX files are not supported.')
    total += expanded
    if (total > MAX_DOCX_TOTAL) reject('The DOCX expands beyond the safe 12 MB document limit.')
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength))
    if (ZIP_NAMES.has(name)) {
      if (entries.has(name) || expanded > MAX_DOCX_XML || ![0, 8].includes(method)) reject('The DOCX text structure exceeds the safe XML limit or contains duplicate entries.')
      if (view.getUint32(localOffset, true) !== 0x04034b50) reject('The DOCX archive has an invalid local entry.')
      const localNameLength = view.getUint16(localOffset + 26, true), localExtraLength = view.getUint16(localOffset + 28, true)
      const dataStart = localOffset + 30 + localNameLength + localExtraLength
      if (dataStart + compressed > start) reject('The DOCX text entry is invalid.')
      entries.set(name, expanded)
    }
    offset = end
  }
  if (offset !== eocd || !entries.has('word/document.xml') || !entries.has('[Content_Types].xml')) reject('This file is not a regular DOCX document.')
  return entries
}
function parseXml(bytes) {
  const text = decodeText(bytes)
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) reject('The DOCX contains an unsupported XML declaration.')
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length) reject('The DOCX text XML is corrupt.')
  return doc
}
async function readDocx(bytes) {
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 0x03 || bytes[3] !== 0x04) reject('The file is not a valid DOCX archive.')
  const entries = inspectZip(bytes)
  const { unzipSync } = await import('fflate')
  let data
  try { data = unzipSync(bytes, { filter: ({ name }) => entries.has(name) }) }
  catch { reject('The DOCX archive could not be decoded.') }
  for (const [name, size] of entries) if (!data[name] || data[name].length !== size) reject('The DOCX text entries are incomplete.')
  const types = parseXml(data['[Content_Types].xml'])
  const type = [...types.getElementsByTagNameNS('*', 'Override')].find(e => e.getAttribute('PartName') === '/word/document.xml')
  if (type?.getAttribute('ContentType') !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml') reject('Only regular non-macro DOCX documents are supported.')
  const doc = parseXml(data['word/document.xml'])
  const namespace = doc.documentElement.namespaceURI
  if (doc.documentElement.localName !== 'document' || !['http://schemas.openxmlformats.org/wordprocessingml/2006/main', 'http://purl.oclc.org/ooxml/wordprocessingml/main'].includes(namespace)) reject('The DOCX does not contain a supported Word document.')
  const paragraphs = [...doc.getElementsByTagNameNS(namespace, 'p')]
  const text = paragraphs.map(paragraph => [...paragraph.getElementsByTagNameNS(namespace, '*')]
    .filter(node => ['t', 'tab', 'br'].includes(node.localName))
    .map(node => node.localName === 't' ? node.textContent : node.localName === 'tab' ? '\t' : '\n').join('')).join('\n')
  return validateText(text)
}
async function readPdf(bytes) {
  if (new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') reject('The selected file is not a valid PDF.')
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const task = pdfjs.getDocument({ data: bytes, isEvalSupported: false, enableXfa: false, useSystemFonts: false, useWorkerFetch: false, stopAtErrors: true })
  const deadline = setTimeout(() => { task.destroy().catch(() => {}) }, 20000)
  try {
    const pdf = await task.promise
    if (pdf.numPages > MAX_PDF_PAGES) reject('The PDF exceeds 20 pages. Upload a shorter resume.')
    const pages = []
    let length = 0
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      const text = content.items.filter(item => typeof item.str === 'string').map(item => item.str + (item.hasEOL ? '\n' : ' ')).join('')
      length += text.length
      if (length > MAX_TEXT_CHARS) reject('The extracted text exceeds 30,000 characters. Please shorten the PDF.')
      pages.push(text)
      page.cleanup()
    }
    return validateText(pages.join('\n'))
  } catch (error) {
    if (error.isResumeError) throw error
    if (error.name === 'PasswordException') reject('Password-protected PDFs are not supported. Use an unlocked copy or paste the text.')
    reject('The PDF could not be read. Use an unlocked, text-based PDF or paste text.')
  } finally { clearTimeout(deadline); await task.destroy().catch(() => {}) }
}

// Source files stay in this browser. Only extracted text is sent to the matcher after review.
export async function extractResume(file) {
  if (!file || !file.size) reject('Choose a non-empty resume file.')
  if (file.size > MAX_FILE_BYTES) reject('Resume files must be 3 MB or smaller.')
  const extension = file.name.split('.').pop()?.toLowerCase()
  if (!Object.hasOwn(mimeTypes, extension)) reject('Choose a PDF, DOCX or TXT resume.')
  if (file.type && file.type !== 'application/octet-stream' && !mimeTypes[extension].includes(file.type)) reject('The selected file type does not match its extension.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (extension === 'txt') return readText(bytes)
  if (extension === 'docx') return readDocx(bytes)
  return readPdf(bytes)
}
