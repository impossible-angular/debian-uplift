import readline from 'node:readline'
import { stdin as input, stdout as output } from 'node:process'
import type { MenuCategory, MenuSearchResult } from './menu-types.ts'
import { AC, printStyled } from '../helpers/print-styled.ts'
import { findMenuItemById, findSearchMatches } from './menu-category.ts'
import { format } from 'node:util'

const DEFAULT_PROMPT = 'Enter ID or keyword: '
const SEARCH_RUN = 'Press Enter to run [%s]: '
const SEARCH_EXIT = 'Esc: reset search | Enter: clear input:'

const MIN_SEARCH_CHARS = 3

interface MenuViewState {
    buffer: string
    inSearch: boolean
    searchResults: MenuSearchResult[]
    promptLabel: string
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

function readLineRaw(categories: readonly MenuCategory[]): Promise<{ menuId: string | null }> {
    return new Promise((resolve) => {
        const state: MenuViewState = {
            buffer: '',
            inSearch: false,
            searchResults: [],
            promptLabel: DEFAULT_PROMPT,
        }
        const wasRaw = Boolean(input.isRaw)

        // Clear the visible screen and move the cursor back to the top-left corner.
        const redrawMenu = () => {
            output.write('\x1b[2J\x1b[H')
            renderMenu(categories, state)
        }

        // Attach keypress decoding, enable raw single-key mode, and resume the input stream.
        const setupInput = () => {
            readline.emitKeypressEvents(input) // decode raw input chunks into 'keypress' events
            input.setRawMode(true)
            input.resume() // unpause stdin so keypress events can flow
        }

        // Remove the keypress listener, restore TTY raw mode, and pause the input stream.
        const cleanupInput = () => {
            input.off('keypress', onKeypress)
            input.setRawMode(wasRaw)
            input.pause() // stop flowing stdin so the event loop can exit cleanly
        }

        const finishWith = (menuId: string | null) => {
            cleanupInput()
            output.write('\n')
            resolve({ menuId })
        }

        const resetSearch = () => {
            state.buffer = ''
            state.promptLabel = DEFAULT_PROMPT
            redrawMenu()
        }

        const syncSearchState = () => {
            if (state.buffer.trim().length >= MIN_SEARCH_CHARS) {
                state.inSearch = true
                state.searchResults = findSearchMatches(categories, state.buffer)
                state.promptLabel =
                    state.searchResults.length === 1 ? format(SEARCH_RUN, state.searchResults[0].item.id) : SEARCH_EXIT
            } else {
                state.inSearch = false
                state.searchResults = []
                state.promptLabel = DEFAULT_PROMPT
            }
            redrawMenu()
        }

        const onKeypress = (str: string, key: readline.Key) => {
            const isPrintableChar = (str: string | undefined, key: readline.Key): boolean => {
                const isControlChar = (ch: string): boolean => {
                    const code = ch.charCodeAt(0)
                    return code < 0x20 || code === 0x7f
                }
                return Boolean(str) && !key.ctrl && !key.meta && !isControlChar(str!)
            }

            switch (true) {
                case key.ctrl && key.name === 'c':
                    finishWith('0')
                    return

                case key.name === 'backspace':
                    state.buffer = state.buffer.slice(0, -1)
                    syncSearchState()
                    break

                case key.name === 'return' || key.name === 'enter':
                    if (state.searchResults.length === 1) {
                        finishWith(state.searchResults[0].item.id)
                        return
                    }
                    resetSearch()
                    break

                case key.name === 'escape':
                    state.searchResults = []
                    resetSearch()
                    break

                case isPrintableChar(str, key):
                    state.buffer = `${state.buffer}${str}`
                    syncSearchState()
                    break
            }
        }

        redrawMenu()
        setupInput()
        input.on('keypress', onKeypress)
    })
}

function waitForAnyKey(prompt = 'Press any key to continue...'): Promise<void> {
    return new Promise((resolve) => {
        const wasRaw = Boolean(input.isRaw)

        const onKeypress = () => {
            input.off('keypress', onKeypress)
            input.setRawMode(wasRaw)
            output.write('\n')
            resolve()
        }

        output.write(`\n${prompt}`)
        readline.emitKeypressEvents(input)
        input.setRawMode(true)
        input.resume()
        input.on('keypress', onKeypress)
    })
}

export async function menu(categories: MenuCategory[]): Promise<void> {
    try {
        while (true) {
            const { menuId } = await readLineRaw(categories)
            // exit
            if (menuId === '0') {
                break
            }
            // check if menu id exit
            const actionItem = findMenuItemById(categories, menuId)
            if (!actionItem) {
                printStyled([AC.red, 'Unknown option: '], [AC.green, menuId])
                continue
            }
            // run menu action
            try {
                printStyled([AC.green, '------------------------------------------------------------'])
                printStyled([AC.green, `Run: ${actionItem.id}) ${actionItem.label}`])
                printStyled([AC.green, '------------------------------------------------------------'])
                await actionItem.run()
                printStyled([AC.green, '------------------------------------------------------------'])
            } catch (err) {
                printStyled([AC.red, `Error running ${actionItem.label}:`], err)
            }
            await waitForAnyKey()
        }
    } finally {
        input.pause()
    }
}
