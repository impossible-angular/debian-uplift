import os from 'node:os'
import path from 'node:path'
import { runDebInstallPipeline } from '../core/pipeline.ts'
import type { DebPackageSpec, PipelineDeps } from '../core/pipeline.ts'

export const dbeaverSpec: DebPackageSpec = {
    name: 'dbeaver-ce',
    archFormat: { kind: 'deb' },
    getArtifactUrl: (arch) => {
        return `https://dbeaver.io/files/dbeaver-ce-latest-linux-${arch}.deb`
    },
    getArtifactTmpPath: (arch) => path.join(os.tmpdir(), `dbeaver-ce-${arch}.deb`),
    getSha256Url: (arch) => {
        return `https://dbeaver.io/files/dbeaver-ce_latest_${arch}.deb.sha256`
    },
    getSha256TmpPath: (arch) => path.join(os.tmpdir(), `dbeaver-ce-${arch}.deb.sha256`),
}

export async function installDbeaver(deps: PipelineDeps): Promise<void> {
    await runDebInstallPipeline(dbeaverSpec, deps)
}
