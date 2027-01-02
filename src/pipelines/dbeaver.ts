import { type InstallPackageSpec, runInstallPipeline } from '../core/pipeline.ts'
import { getTmpFilePath } from '../helpers/path.ts'

export const dbeaverSpec: InstallPackageSpec = {
    name: 'DBeaver',
    description: `
DBeaver is a free, open-source universal database tool for developers and DBAs.
It supports PostgreSQL, MariaDB, MySQL, SQLite, MS SQL Server, and more
    
It will:
- Download DBeaver CE .deb package from https://dbeaver.io
- Verify the SHA256 checksum
- Install the .deb package (and dependencies)
`,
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

export async function installDBeaver(): Promise<void> {
    await runInstallPipeline(dbeaverSpec)
}
