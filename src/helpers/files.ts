import fs from 'node:fs/promises'

export async function cleanupTempFiles(paths: string[]): Promise<void> {
    const unlinkTasks = paths.map((filePath) => {
        const unlinkPromise = fs.unlink(filePath)
        return unlinkPromise.catch(() => {})
    })
    await Promise.all(unlinkTasks)
}

export async function readUtf8File(filePath: string): Promise<string> {
    return fs.readFile(filePath, 'utf8')
}
