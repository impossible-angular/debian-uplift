import fs from 'node:fs'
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

        const total = Number(res.headers.get('content-length') ?? 0)
        const isTty = Boolean(process.stdout.isTTY)
        let received = 0
        let lastLog = 0

        const printProgress = (force = false) => {
            const now = Date.now()
            if (!force && now - lastLog < 500) {
                return
            }
            lastLog = now

            const mb = (received / 1024 / 1024).toFixed(1)
            const line =
                total > 0
                    ? `[download] ${destPath}: ${mb} MB / ${(total / 1024 / 1024).toFixed(1)} MB (${((received / total) * 100).toFixed(0)}%)`
                    : `[download] ${destPath}: ${mb} MB`

            if (isTty) {
                process.stdout.write(`\r${line}`)
            } else {
                console.log(line)
            }
        }

        console.log(`[download] starting: ${url} -> ${destPath}`)
        const fileStream = fs.createWriteStream(destPath)

        try {
            for await (const chunk of Readable.fromWeb(res.body as never)) {
                const buf = chunk as Buffer
                received += buf.length
                if (!fileStream.write(buf)) {
                    await new Promise<void>((resolve) => fileStream.once('drain', resolve))
                }
                printProgress()
            }
            fileStream.end()
            await new Promise<void>((resolve, reject) => {
                fileStream.on('finish', resolve)
                fileStream.on('error', reject)
            })
            printProgress(true)
            if (isTty) {
                process.stdout.write('\n')
            }
        } catch (error) {
            fileStream.destroy()
            if (isTty) {
                process.stdout.write('\n')
            }
            throw error
        }
    }
}
