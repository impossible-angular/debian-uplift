import fs from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { Readable } from 'node:stream'

export interface FileDownloader {
    downloadFile(url: string, destPath: string): Promise<void>
}

export class HttpDownloader implements FileDownloader {
    async downloadFile(url: string, destPath: string): Promise<void> {
        const res = await fetch(url, { redirect: 'follow' })
        if (!res.ok || !res.body) {
            throw new Error(`Failed to download ${url}: ${res.status} ${res.statusText}`)
        }
        const fileStream = fs.createWriteStream(destPath)
        await pipeline(Readable.fromWeb(res.body as never), fileStream)
    }
}
