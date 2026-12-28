import fs from 'node:fs/promises'
import type { ArchFormat, ArchResolver } from './arch.ts'
import type { FileDownloader } from './downloader.ts'
import type { ChecksumVerifier } from './verifier.ts'
import type { PackageInstaller } from './installer.ts'

export interface DebPackageSpec {
    name: string
    archFormat?: ArchFormat
    getArtifactUrl: (arch: string) => string
    getArtifactTmpPath: (arch: string) => string
    getSha256Url: (arch: string) => string
    getSha256TmpPath: (arch: string) => string
}

export interface PipelineDeps {
    downloader: FileDownloader
    verifier: ChecksumVerifier
    installer: PackageInstaller
    resolveArch: ArchResolver
}

function parseSha256File(content: string): string {
    const token = content.trim().split(/\s+/)[0] ?? ''
    return token.toLowerCase()
}

async function cleanupTempFiles(paths: string[]): Promise<void> {
    await Promise.all(paths.map((filePath) => fs.unlink(filePath).catch(() => {})))
}

export async function runDebInstallPipeline(
    spec: DebPackageSpec,
    deps: PipelineDeps,
): Promise<void> {
    const arch = deps.resolveArch(spec.archFormat)
    const artifactUrl = spec.getArtifactUrl(arch)
    const artifactTmpPath = spec.getArtifactTmpPath(arch)
    const sha256Url = spec.getSha256Url(arch)
    const sha256TmpPath = spec.getSha256TmpPath(arch)

    console.log(`[1/3] Downloading ${spec.name} (${arch}) and SHA-256...`)
    await Promise.all([
        deps.downloader.downloadFile(artifactUrl, artifactTmpPath),
        deps.downloader.downloadFile(sha256Url, sha256TmpPath),
    ])

    const expectedSha = parseSha256File(await fs.readFile(sha256TmpPath, 'utf8'))

    console.log(`[2/3] Verifying SHA-256 checksum...`)
    const isValid = await deps.verifier.verifySha256(artifactTmpPath, expectedSha)
    if (!isValid) {
        await cleanupTempFiles([artifactTmpPath, sha256TmpPath])
        throw new Error(`SHA-256 verification failed for ${spec.name}!`)
    }

    console.log(`[3/3] Installing ${artifactTmpPath} via apt-get...`)
    try {
        await deps.installer.installDeb(artifactTmpPath)
        console.log(`${spec.name} installed successfully.`)
    } finally {
        await cleanupTempFiles([artifactTmpPath, sha256TmpPath])
    }
}