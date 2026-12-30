import { HttpDownloader } from './core/downloader.ts'
import { CryptoVerifier } from './core/verifier.ts'
import { AptInstaller } from './core/installer.ts'
import { buildMenu } from './menu/registry.ts'
import { startMenu } from './menu/cli.ts'
import { getHostArch } from './core/arch.ts'
import { isRunningUnderSu } from './helpers/env.ts'

const deps = {
    downloader: new HttpDownloader(),
    verifier: new CryptoVerifier(),
    installer: new AptInstaller(),
    resolveArch: getHostArch,
}

const underSu = await isRunningUnderSu()
if (!underSu) {
    console.log("Please run this script with 'su -' or 'sudo'.")
    process.exit(1)
}

const menu = buildMenu(deps)
startMenu(menu).catch((err) => {
    console.error(err)
    process.exit(1)
})
