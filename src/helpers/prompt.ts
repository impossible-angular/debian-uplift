import readline from 'node:readline'
import { stdin as input, stdout as output } from 'node:process'

export function waitForAnyKey(prompt = 'Press any key to continue...'): Promise<void> {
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

export function installYesNo(prompt = 'Proceed with installation? [Y/n]: '): Promise<boolean> {
    return new Promise((resolve) => {
        const wasRaw = Boolean(input.isRaw)

        const onKeypress = (str: string | undefined, key: readline.Key) => {
            switch (true) {
                case key.ctrl && key.name === 'c':
                    return answer(false)
                case key.name === 'escape' || str?.toLowerCase() === 'n':
                    return answer(false)
                case key.name === 'return' || key.name === 'enter' || str?.toLowerCase() === 'y':
                    return answer(true)
            }
        }

        const answer = (answer: boolean) => {
            input.off('keypress', onKeypress)
            input.setRawMode(wasRaw)
            output.write(`${answer ? 'Yes' : 'No'}\n`)
            resolve(answer)
        }

        output.write(`\n${prompt}`)
        readline.emitKeypressEvents(input)
        input.setRawMode(true)
        input.resume()
        input.on('keypress', onKeypress)
    })
}
