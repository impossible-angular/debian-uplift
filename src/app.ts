import { buildMenu } from './menu/registry.ts'
import { startMenu } from './menu/cli.ts'
import { isRunningUnderSu } from './helpers/env.ts'

export interface CliIo {
    isRunningUnderSu: () => Promise<boolean>
    buildMenu: typeof buildMenu
    startMenu: typeof startMenu
    log: (message: string) => void
    error: (message: unknown) => void
    exit: (code: number) => void
}

export function createDefaultIo(): CliIo {
    return {
        isRunningUnderSu,
        buildMenu,
        startMenu,
        log: (message) => {
            console.log(message)
        },
        error: (message) => {
            console.error(message)
        },
        exit: (code) => {
            process.exit(code)
        },
    }
}

export async function runCli(io: CliIo = createDefaultIo()): Promise<void> {
    const underSu = await io.isRunningUnderSu()
    if (!underSu) {
        io.log("Please run this script with 'su -' or 'sudo'.")
        io.exit(1)
        return
    }

    const menu = io.buildMenu()

    try {
        await io.startMenu(menu)
    } catch (err) {
        io.error(err)
        io.exit(1)
    }
}
