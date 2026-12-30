import { type ArchFormat, type ArchResolver, getHostArch } from './arch.ts'
import { type FileDownloader, HttpDownloader } from './downloader.ts'
import { type ChecksumVerifier, CryptoVerifier } from './verifier.ts'
import { AptInstaller, type PackageInstaller } from './installer.ts'
import { cleanupTempFiles } from '../helpers/files.ts'

export interface InstallPackageSpec {
    name: string
    archFormat: ArchFormat
    getArtifactUrl: (arch: string) => string
    getArtifactTmpPath: (arch: string) => string
    getSha256Url: (arch: string) => string
    getSha256TmpPath: (arch: string) => string
}

export interface InstallPipelineDeps {
    downloader: FileDownloader
    verifier: ChecksumVerifier
    installer: PackageInstaller
    resolveArch: ArchResolver
}

function createInstallPipelineDeps(): InstallPipelineDeps {
    const downloader = new HttpDownloader()
    const verifier = new CryptoVerifier()
    const installer = new AptInstaller()

    return {
        downloader,
        verifier,
        installer,
        resolveArch: getHostArch,
    }
}

export async function runInstallPipeline(spec: InstallPackageSpec): Promise<void> {
    const deps: InstallPipelineDeps = createInstallPipelineDeps()
    const arch = deps.resolveArch(spec.archFormat)
    const artifactUrl = spec.getArtifactUrl(arch)
    const artifactTmpPath = spec.getArtifactTmpPath(arch)
    const sha256Url = spec.getSha256Url(arch)
    const sha256TmpPath = spec.getSha256TmpPath(arch)

    const tempFiles = [artifactTmpPath, sha256TmpPath]
    try {
        console.log(`[1/3] Downloading Artifact and SHA-256...`)
        await deps.downloader.downloadFile(artifactUrl, artifactTmpPath)
        await deps.downloader.downloadFile(sha256Url, sha256TmpPath)

        console.log(`[2/3] Verifying SHA-256 checksum...`)
        const isValid = await deps.verifier.verifySha256(artifactTmpPath, sha256TmpPath)
        if (!isValid) {
            throw new Error(`SHA-256 verification failed for ${spec.name}!`)
        }

        console.log(`[3/3] Installing ${artifactTmpPath} via apt-get...`)
        await deps.installer.installDeb(artifactTmpPath)
        console.log(`${spec.name} installed successfully.`)
    } finally {
        await cleanupTempFiles(tempFiles)
    }
}
