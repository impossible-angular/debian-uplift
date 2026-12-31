import readline from 'node:readline'
import { stdin as input, stdout as output } from 'node:process'
import type { MenuCategory, MenuItem } from './menu-types.ts'
import { AC, printStyled } from '../helpers/print-styled.ts'

const DEFAULT_PROMPT = 'Select an option or find a menu:'
const MIN_SEARCH_CHARS = 3

interface SearchMatch {
    categoryLabel: string
    item: MenuItem
}

interface MenuViewState {
    buffer: string
    inSearch: boolean
    searchResults: SearchMatch[]
    promptLabel: string
}

function flattenItems(categories: readonly MenuCategory[]): MenuItem[] {
    const items: MenuItem[] = []
    for (const cat of categories) {
        for (const item of cat.items) {
            items.push(item)
        }
    }
    return items
}

function findSearchMatches(categories: readonly MenuCategory[], query: string): SearchMatch[] {
    const needle = query.trim().toLowerCase()
    const matches: SearchMatch[] = []

    for (const cat of categories) {
        for (const item of cat.items) {
            const hay = `${item.id} ${item.label} ${cat.label}`.toLowerCase()
            if (hay.includes(needle)) {
                matches.push({ categoryLabel: cat.label, item })
            }
        }
    }

    return matches
}

function renderMenu(categories: readonly MenuCategory[], state: MenuViewState): void {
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

    if (state.inSearch) {
        printStyled([AC.cyan, `Search matches (${state.searchResults.length}):`])
        for (const match of state.searchResults) {
            printStyled(`    ${match.item.id}) ${match.item.label}`, [AC.gray, ` (${match.categoryLabel})`])
        }
    }

    output.write(`\n${state.promptLabel} ${state.buffer}`)
}

function readLineRaw(
    categories: readonly MenuCategory[],
    state: MenuViewState,
): Promise<{ line: string; keyName?: string }> {
    return new Promise((resolve) => {
        // setup listener
        const wasRaw = Boolean(input.isRaw)
        readline.emitKeypressEvents(input)
        // immediate single-key reads for interactive terminal isTTY=true
        if (input.isTTY) {
            input.setRawMode(true)
        }
        // events won't arrive until resume() runs
        input.resume()

        let buffer = state.buffer
        let inSearch = state.inSearch
        let searchResults = state.searchResults
        let promptLabel = state.promptLabel

        const redraw = () => {
            if (output.isTTY) {
                output.write('\x1b[2J\x1b[H')
            }
            renderMenu(categories, { buffer, inSearch, searchResults, promptLabel })
        }

        // Remove the keypress listener and restore the TTY to its original raw-mode state.
        const cleanup = () => {
            input.off('keypress', onKeypress)
            if (input.isTTY) {
                input.setRawMode(wasRaw)
            }
        }

        const onKeypress = (str: string, key: readline.Key) => {
            if (key.ctrl && key.name === 'c') {
                cleanup()
                output.write('\n')
                resolve({ line: '0', keyName: 'c' })
                return
            }

            if (key.name === 'return') {
                cleanup()
                output.write('\n')
                state.buffer = buffer
                state.inSearch = inSearch
                state.searchResults = searchResults
                state.promptLabel = promptLabel
                resolve({ line: buffer.trim(), keyName: 'return' })
                return
            }

            if (key.name === 'backspace') {
                buffer = buffer.slice(0, -1)
                if (buffer.trim().length >= MIN_SEARCH_CHARS) {
                    inSearch = true
                    searchResults = findSearchMatches(categories, buffer)
                    promptLabel =
                        searchResults.length === 1
                            ? `Press Enter to run [${searchResults[0].item.id}]`
                            : 'Press Enter to exit from search: '
                } else {
                    inSearch = false
                    searchResults = []
                    promptLabel = DEFAULT_PROMPT
                }
                redraw()
                return
            }

            if (str && !key.ctrl && !key.meta) {
                buffer = `${buffer}${str}`
                if (buffer.trim().length >= MIN_SEARCH_CHARS) {
                    inSearch = true
                    searchResults = findSearchMatches(categories, buffer)
                    promptLabel =
                        searchResults.length === 1
                            ? `Press Enter to chose [${searchResults[0].item.id}]`
                            : 'Press Enter to exit from search'
                }
                redraw()
            }
        }

        redraw()
        // attach listener
        input.on('keypress', onKeypress)
    })
}

export async function menu(categories: MenuCategory[]): Promise<void> {
    const allItems = flattenItems(categories)
    const state: MenuViewState = {
        buffer: '',
        inSearch: false,
        searchResults: [],
        promptLabel: DEFAULT_PROMPT,
    }

    try {
        while (true) {
            const { line } = await readLineRaw(categories, state)

            if (state.inSearch) {
                state.promptLabel = DEFAULT_PROMPT
                state.buffer = ''
                continue
            }

            state.buffer = ''

            if (line === '0') {
                break
            }

            const action = allItems.find((item) => item.id === line)
            if (!action) {
                printStyled([AC.red, 'Unknown option: '], [AC.green, line])
                continue
            }

            try {
                await action.run()
            } catch (err) {
                printStyled([AC.red, `Error running ${action.label}:`], err)
            }
        }
    } finally {
        input.pause()
    }
}
