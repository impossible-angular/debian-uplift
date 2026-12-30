import type { InstallPackageSpec, InstallPipelineDeps } from '../core/pipeline.ts'
import { runInstallPipeline } from '../core/pipeline.ts'
import { getTmpFilePath } from '../helpers/path.ts'
import { HttpDownloader } from '../core/downloader.ts'
import { CryptoVerifier } from '../core/verifier.ts'
import { AptInstaller } from '../core/installer.ts'
import { getHostArch } from '../core/arch.ts'

function createDbeaverDeps(): InstallPipelineDeps {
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

const dbeaverSpec: InstallPackageSpec = {
    name: 'dbeaver-ce',
    archFormat: { kind: 'uname' },
    getArtifactUrl: (arch) => {
        return `https://dbeaver.io/files/dbeaver-ce-latest-linux-${arch}.deb`
    },
    getArtifactTmpPath: (arch) => {
        return getTmpFilePath(`dbeaver-ce-${arch}.deb`)
    },
    getSha256Url: (arch) => {
        return `https://dbeaver.io/files/checksum/dbeaver-ce-latest-linux-${arch}.deb.sha256`
    },
    getSha256TmpPath: (arch) => {
        return getTmpFilePath(`dbeaver-ce-${arch}.deb.sha256`)
    },
}

export async function installDbeaver(): Promise<void> {
    const deps: InstallPipelineDeps = createDbeaverDeps()
    await runInstallPipeline(dbeaverSpec, deps)
}
