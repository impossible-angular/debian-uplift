// src/core/verifier.ts
import crypto from 'node:crypto'
import fs from 'node:fs'

export interface ChecksumVerifier {
    verifySha256(filePath: string, expectedHash: string): Promise<boolean>
}

export class CryptoVerifier implements ChecksumVerifier {
    async verifySha256(filePath: string, expectedHash: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            const hash = crypto.createHash('sha256')
            const stream = fs.createReadStream(filePath)
            stream.on('data', (chunk) => {
                hash.update(chunk)
            })
            stream.on('end', () => {
                const actual = hash.digest('hex').toLowerCase()
                resolve(actual === expectedHash.trim().toLowerCase())
            })
            stream.on('error', reject)
        })
    }
}
