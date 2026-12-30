import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import type { MenuCategory }                from './menu-types.ts'
import { AC, printStyled }                  from '../helpers/print-styled.ts'

export async function menu(categories: MenuCategory[]): Promise<void> {
    const rl = readline.createInterface({ input, output })

    try {
        while (true) {
            printStyled('============================================================')
            printStyled('                  Debian Uplift: Setup Scripts')
            printStyled('============================================================')
            for (const cat of categories) {
                printStyled(`${cat.id}) ${cat.label}`)
                for (const item of cat.items) {
                    printStyled(`    ${item.id}) ${item.label}`)
                }
            }
            printStyled('0) Exit')
            printStyled('------------------------------------------------------------')

            const choice = (await rl.question('\nSelect an option: ')).trim()
            if (choice === '0') {
                break
            }

            const action = categories.flatMap((c) => c.items).find((item) => item.id === choice)

            if (!action) {
                printStyled([AC.red, 'Unknown option: '], ['green', choice])
                continue
            }

            try {
                await action.run()
            } catch (err) {
                printStyled([AC.red, `Error running ${action.label}:`], err)
            }
        }
    } finally {
        rl.close()
    }
}
