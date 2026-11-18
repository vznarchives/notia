import { inflateRawSync, inflateSync } from "node:zlib";
export const MAX_UPLOAD = 3500000; // Fits Vercel's request limit with multipart overhead.
export const MAX_EXPANDED = 16000000;
export interface Material {
    name: string;
    data: Buffer;
    text: string;
    warning?: string;
}
const safeName = (name: string) => {
    const n = name.replace(/\\/g, "/").normalize("NFC");
    if (/(^|\/)(?:\.env(?:\.|$)|\.git(?:\/|$)|node_modules(?:\/|$)|credentials\.json$|service-account[^/]*\.json$)|\.(?:pem|key|p12|pfx)$/i.test(n))
        throw new Error("Remove environment files and credentials from the course pack");
    if (!n || n.length > 240 || n.startsWith("/") || /(^|\/)\.\.(\/|$)|^[A-Za-z]:|[\x00-\x1f]/.test(n))
        throw new Error("Unsafe filename in upload");
    return n;
};
/** Only stored/deflated ZIP entries; no filesystem extraction, symlinks, encryption, ZIP64 or nested archives. */
function crc32(data: Buffer) {
    let crc = 0xffffffff;
    for (const byte of data) {
        crc ^= byte;
        for (let k = 0; k < 8; k++)
            crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
}
export function unzip(data: Buffer): {
    name: string;
    data: Buffer;
}[] {
    const eocd = data.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    if (eocd < 0 || eocd + 22 > data.length || eocd + 22 + data.readUInt16LE(eocd + 20) !== data.length)
        throw new Error("Invalid ZIP archive");
    const count = data.readUInt16LE(eocd + 10), start = data.readUInt32LE(eocd + 16);
    if (count > 200 || data.readUInt16LE(eocd + 4) || data.readUInt16LE(eocd + 6))
        throw new Error("ZIP has too many entries or unsupported volumes");
    let pos = start, total = 0;
    const entries: {
        name: string;
        data: Buffer;
    }[] = [], seen = new Set<string>();
    for (let i = 0; i < count; i++) {
        if (pos + 46 > data.length || data.readUInt32LE(pos) !== 0x02014b50)
            throw new Error("Invalid ZIP directory");
        const checksum = data.readUInt32LE(pos + 16);
        const flags = data.readUInt16LE(pos + 8), method = data.readUInt16LE(pos + 10), packed = data.readUInt32LE(pos + 20), size = data.readUInt32LE(pos + 24);
        const n = data.readUInt16LE(pos + 28), extra = data.readUInt16LE(pos + 30), comment = data.readUInt16LE(pos + 32), offset = data.readUInt32LE(pos + 42);
        if (pos + 46 + n + extra + comment > data.length)
            throw new Error("Truncated ZIP directory");
        const name = safeName(data.subarray(pos + 46, pos + 46 + n).toString("utf8"));
        const mode = data.readUInt32LE(pos + 38) >>> 16;
        pos += 46 + n + extra + comment;
        if (name.endsWith("/") || name.startsWith("__MACOSX/") || /(^|\/)\./.test(name))
            continue;
        if (seen.has(name))
            throw new Error("Duplicate filename in ZIP");
        seen.add(name);
        if ((mode & 0xf000) === 0xa000 || flags & 1 || ![0, 8].includes(method))
            throw new Error("Unsupported or encrypted ZIP entry");
        total += size;
        if (total > MAX_EXPANDED || size > MAX_EXPANDED || size === 0xffffffff || offset + 30 > data.length)
            throw new Error("ZIP expands beyond the upload limit");
        if (data.readUInt32LE(offset) !== 0x04034b50)
            throw new Error("Invalid ZIP entry");
        const begin = offset + 30 + data.readUInt16LE(offset + 26) + data.readUInt16LE(offset + 28);
        if (begin + packed > data.length)
            throw new Error("Truncated ZIP entry");
        const bytes = data.subarray(begin, begin + packed);
        const result = method === 8 ? inflateRawSync(bytes, { maxOutputLength: Math.max(size, 1) }) : bytes;
        if (result.length !== size || crc32(result) !== checksum)
            throw new Error("Corrupt ZIP entry");
        entries.push({ name, data: result });
    }
    return entries;
}
const xmlText = (s: string) => s.replace(/<w:(?:br|tab)[^>]*\/>/g, " ").replace(/<\/w:p>/g, "\n").replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
/** Conservative PDF preview. Unsupported fonts/scans are explicitly flagged; originals are preserved. */
function pdfText(data: Buffer): string {
    const source = data.toString("latin1");
    if (/\/Encrypt\b/.test(source))
        return "";
    const streams = [...source.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].slice(0, 300);
    let text = "", expanded = 0;
    for (const m of streams) {
        try {
            const header = source.slice(Math.max(0, m.index! - 250), m.index);
            const bytes = Buffer.from(m[1], "latin1");
            const s = /\/FlateDecode/.test(header) ? inflateSync(bytes, { maxOutputLength: 2000000 }).toString("latin1") : m[1];
            expanded += s.length;
            if (expanded > MAX_EXPANDED)
                break;
            for (const bt of s.matchAll(/BT\b([\s\S]*?)\bET/g)) {
                const strings = [...bt[1].matchAll(/\(((?:\\[\s\S]|[^\\)])*)\)/g)].map(x => x[1].replace(/\\([0-7]{1,3}|[nrtbf()\\])/g, (_, c: string) => /^[0-7]/.test(c) ? String.fromCharCode(parseInt(c, 8)) : ({ n: "\n", r: "\r", t: "\t", b: "", f: "" }[c] ?? c)));
                text += strings.join(" ") + "\n";
            }
        }
        catch {
            expanded += 2000000;
            if (expanded > MAX_EXPANDED)
                break; /* Unsupported content is left for manual review. */
        }
    }
    return text.replace(/[^\x09\x0a\x0d\x20-\xff]/g, "").slice(0, 150000);
}
export function extract(name: string, data: Buffer): Material {
    safeName(name);
    if (data.length > MAX_EXPANDED)
        throw new Error("File is too large");
    const ext = name.split(".").pop()?.toLowerCase();
    if (["txt", "md", "csv", "json"].includes(ext ?? ""))
        return { name, data, text: data.toString("utf8").slice(0, 150000) };
    if (ext === "docx") {
        const doc = unzip(data).find(x => x.name === "word/document.xml");
        return { name, data, text: doc ? xmlText(doc.data.toString("utf8")) : "", warning: doc ? undefined : "No document text found." };
    }
    if (ext === "pdf")
        return { name, data, text: pdfText(data), warning: "PDF extraction is a partial preview. Verify against the original; scanned pages, equations and some fonts need transcription/OCR." };
    return { name, data, text: "", warning: "Original retained. Text extraction is not supported for this format." };
}
export function expandUploads(files: {
    name: string;
    data: Buffer;
}[]): Material[] {
    if (!files.length || files.reduce((n, f) => n + f.data.length, 0) > MAX_UPLOAD)
        throw new Error("Choose files totalling at most 3.5 MB. Upload a smaller course pack if needed.");
    const entries = files.flatMap(f => f.name.toLowerCase().endsWith(".zip") ? unzip(f.data) : [{ ...f, name: safeName(f.name) }]);
    if (entries.length > 50 || entries.reduce((n, f) => n + f.data.length, 0) > MAX_EXPANDED)
        throw new Error("Choose at most 50 files, expanding to at most 16 MB.");
    if (new Set(entries.map(e => e.name)).size !== entries.length)
        throw new Error("Duplicate filenames; rename them before uploading.");
    return entries.map(e => extract(e.name, e.data));
}
