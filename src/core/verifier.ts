import crypto from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readUtf8File } from '../helpers/files.ts'
import { parseSha256File } from '../helpers/parser.ts'

export interface ChecksumVerifier {
    verifySha256(filePath: string, sha256Path: string): Promise<boolean>
}

export class CryptoVerifier implements ChecksumVerifier {
    async verifySha256(filePath: string, sha256Path: string): Promise<boolean> {
        const sha256Content = await this.readChecksumFile(sha256Path)
        const normalizedExpected = this.parseChecksum(sha256Content, sha256Path)
        const actualHash = await this.hashArtifact(filePath)
        const normalizedActual = actualHash.toLowerCase()
        return normalizedActual === normalizedExpected
    }

    private async readChecksumFile(sha256Path: string): Promise<string> {
        try {
            return await readUtf8File(sha256Path)
        } catch (err) {
            throw new Error(`Failed to read SHA-256 file at ${sha256Path}`, { cause: err })
        }
    }

    private parseChecksum(content: string, sha256Path: string): string {
        try {
            return parseSha256File(content)
        } catch (err) {
            throw new Error(`Invalid SHA-256 format in ${sha256Path}`, { cause: err })
        }
    }

    private async hashArtifact(filePath: string): Promise<string> {
        try {
            return await computeSha256Hex(filePath)
        } catch (err) {
            throw new Error(`Failed to compute SHA-256 for ${filePath}`, { cause: err })
        }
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
