import type { PackageSpec, PipelineDeps } from '../core/pipeline.ts'
import { runInstallPipeline } from '../core/pipeline.ts'
import { getTmpFilePath } from '../helpers/path.ts'

const dbeaverSpec: PackageSpec = {
    name: 'dbeaver-ce',
    archFormat: { kind: 'uname' },
    getArtifactUrl: (arch) => {
        return `https://dbeaver.io/files/dbeaver-ce-latest-linux-${arch}.deb`
    },
    getArtifactTmpPath: (arch) => getTmpFilePath(`dbeaver-ce-${arch}.deb`),
    getSha256Url: (arch) => {
        return `https://dbeaver.io/files/checksum/dbeaver-ce-latest-linux-${arch}.deb.sha256`
    },
    getSha256TmpPath: (arch) => getTmpFilePath(`dbeaver-ce-${arch}.deb.sha256`),
}

export async function installDbeaver(deps: PipelineDeps): Promise<void> {
    await runInstallPipeline(dbeaverSpec, deps)
}
