import crypto from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readUtf8File } from '../helpers/files.ts'
import { parseSha256File } from '../helpers/parser.ts'

export interface ChecksumVerifier {
    verifySha256(filePath: string, sha256Path: string): Promise<boolean>
}

export class CryptoVerifier implements ChecksumVerifier {
    async verifySha256(filePath: string, sha256Path: string): Promise<boolean> {
        const sha256Content = await readUtf8File(sha256Path)
        const normalizedExpected = parseSha256File(sha256Content)

        const actualHash = await computeSha256Hex(filePath)
        return actualHash.toLowerCase() === normalizedExpected
    }
}

function computeSha256Hex(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const hash = crypto.createHash('sha256')
        const stream = createReadStream(filePath)

        stream.on('data', (chunk) => {
            hash.update(chunk)
        })
        stream.on('end', () => {
            const digest = hash.digest('hex')
            resolve(digest)
        })
        stream.on('error', (error) => {
            reject(error)
        })
    })
}
