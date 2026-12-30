import { menuCategory }     from './menu/menu-category.ts'
import { menu }             from './menu/menu.ts'
import { isRunningUnderSu } from './helpers/env.ts'
import { printStyled } from './helpers/print-styled.ts'

export interface CliIo {
    isRunningUnderSu: () => Promise<boolean>
    buildMenu: typeof menuCategory
    startMenu: typeof menu
    log: (message: string) => void
    error: (message: unknown) => void
    exit: (code: number) => void
}

export function createDefaultIo(): CliIo {
    return {
        isRunningUnderSu,
        buildMenu: menuCategory,
        startMenu: menu,
        log: (message) => {
            printStyled(message)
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
