import os from 'node:os'
import path from 'node:path'

export function getTmpFilePath(fileName: string): string {
    const tmpDir = os.tmpdir()
    return path.join(tmpDir, fileName)
}
