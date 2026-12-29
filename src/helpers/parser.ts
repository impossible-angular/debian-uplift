export function parseSha256File(content: string): string {
    const token = content.trim().split(/\s+/)[0] ?? ''
    return token.toLowerCase()
}
