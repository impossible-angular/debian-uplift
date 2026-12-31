import { menuCategory } from './menu/menu-category.ts'
import { menu } from './menu/menu.ts'
import { isRunningUnderSu } from './helpers/env.ts'
import { printStyled } from './helpers/print-styled.ts'
import type { MenuCategory } from './menu/menu-types.ts'
import { runDirect } from './menu/run-direct.ts'

export interface CliIo {
    isRunningUnderSu: () => Promise<boolean>
    menuCategory: typeof menuCategory
    menu: typeof menu
    runDirect: (packageId: string, menuCategory: MenuCategory[]) => Promise<void>
    log: (message: string) => void
    error: (message: unknown) => void
    exit: (code: number) => void
}

export function createDefaultIo(): CliIo {
    return {
        isRunningUnderSu,
        menuCategory: menuCategory,
        menu: menu,
        runDirect: (packageId, menuCategory) => runDirect(packageId, menuCategory),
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

export interface CliArgs {
    runId: string | null
}

export function parseCliArgs(argv: readonly string[]): CliArgs {
    let runId: string | null = null

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i]

        if (arg.startsWith('--run=')) {
            const value = arg.slice('--run='.length).trim()
            if (!value) {
                throw new Error('Empty value for --run= (expected e.g. --run=202)')
            }
            runId = value
        }
    }

    return { runId }
}

export async function runCli(
    argv: readonly string[] = process.argv.slice(2),
    io: CliIo = createDefaultIo(),
): Promise<void> {
    const underSu = await io.isRunningUnderSu()
    if (!underSu) {
        io.log("Please run this script with 'su -' or 'sudo'.")
        io.exit(1)
        return
    }

    let args: CliArgs
    try {
        args = parseCliArgs(argv)
    } catch (err) {
        io.error(err)
        io.exit(1)
        return
    }

    const menu = io.menuCategory()

    try {
        if (args) {
            await io.runDirect(args.runId, io.menuCategory())
        } else {
            await io.menu(menu)
        }
    } catch (err) {
        io.error(err)
        io.exit(1)
    }
}
