import { menuCategory } from './menu/menu-category.ts'
import { menu } from './menu/menu.ts'
import { isRunningUnderSu } from './helpers/env.ts'
import { printStyled } from './helpers/print-styled.ts'
import { runDirect } from './menu/run-direct.ts'

interface CliIo {
    isRunningUnderSu: () => Promise<boolean>
    menuCategory: typeof menuCategory
    menu: typeof menu
    runDirect: (packageId: string) => Promise<void>
    log: (message: string) => void
    error: (message: unknown) => void
    exit: (code: number) => void
}

function createDefaultIo(): CliIo {
    return {
        isRunningUnderSu,
        menuCategory,
        menu,
        runDirect: (menuId) => runDirect(menuId, menuCategory),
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

interface CliArgs {
    menuId: string | null
}

function parseCliArgs(argv: readonly string[]): CliArgs {
    let runId: string | null = null

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i]

        if (arg.startsWith('--run=')) {
            const value = arg.slice('--run='.length).trim()
            if (!value) {
                throw new Error('Empty value for --run= ( expected e.g. --run=202 )')
            }
            runId = value
        }
    }

    return { menuId: runId }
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

    try {
        const args: CliArgs = parseCliArgs(argv)
        if (args.menuId) {
            await io.runDirect(args.menuId)
        } else {
            const menu = io.menuCategory()
            await io.menu(menu)
        }
    } catch (err) {
        io.error(err)
        io.exit(1)
    }
}
