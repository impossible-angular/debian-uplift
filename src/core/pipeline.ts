import type { ArchFormat, ArchResolver } from './arch.ts'
import type { FileDownloader } from './downloader.ts'
import type { ChecksumVerifier } from './verifier.ts'
import type { PackageInstaller } from './installer.ts'
import { cleanupTempFiles, readUtf8File } from '../helpers/files.ts'

export interface PackageSpec {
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

export async function runInstallPipeline(spec: PackageSpec, deps: PipelineDeps): Promise<void> {
    const arch = deps.resolveArch(spec.archFormat)
    const artifactUrl = spec.getArtifactUrl(arch)
    const artifactTmpPath = spec.getArtifactTmpPath(arch)
    const sha256Url = spec.getSha256Url(arch)
    const sha256TmpPath = spec.getSha256TmpPath(arch)

    console.log(`[1/3] Downloading Artifact and SHA-256...`)
    await deps.downloader.downloadFile(artifactUrl, artifactTmpPath)
    await deps.downloader.downloadFile(sha256Url, sha256TmpPath)

    const sha256Content = await readUtf8File(sha256TmpPath)
    const expectedSha = parseSha256File(sha256Content)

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
