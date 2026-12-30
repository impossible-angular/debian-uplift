import test from 'node:test'
import assert from 'node:assert/strict'
import { AC, printStyled, type StyledSegment } from './print-styled.ts'

function captureConsoleLog(run: () => void): string[] {
    const messages: string[] = []
    const originalLog = console.log

    console.log = (...args: unknown[]) => {
        const line = String(args[0] ?? '')
        messages.push(line)
    }

    try {
        run()
    } finally {
        console.log = originalLog
    }

    return messages
}

test(`logs plain string: printStyled('text', 'text2')`, () => {
    const output = captureConsoleLog(() => {
        printStyled('text', 'text2')
    })

    assert.deepEqual(output, ['texttext2'])
})

test(`logs single-element: printStyled(['Downloading '])`, () => {
    const output = captureConsoleLog(() => {
        printStyled(['Downloading '])
    })

    assert.deepEqual(output, ['Downloading '])
})

test(`wraps valid color tuple with ANSI escape and reset codes: printStyled([AC.blue, '[1/3] '])`, () => {
    const output = captureConsoleLog(() => {
        printStyled([AC.blue, '[1/3] '])
    })

    assert.deepEqual(output, ['\x1b[34m[1/3] \x1b[0m'])
})

test(`mixes colored tuples, plain strings: printStyled([AC.blue, '[1/3] '], 'Downloading ', [AC.bold, 'dbeaver-ce'], ['...'])`, () => {
    const output = captureConsoleLog(() => {
        printStyled([AC.blue, '[1/3] '], 'Downloading ', [AC.bold, 'dbeaver-ce'], ['...'])
    })

    const expected = '\x1b[34m[1/3] \x1b[0mDownloading \x1b[1mdbeaver-ce\x1b[0m...'
    assert.deepEqual(output, [expected])
})

test(`falls back to concatenating both items when first item is not a valid color at runtime: printStyled(['not-a-color', ' text'])`, () => {
    const invalidSegment: StyledSegment = ['not-a-color', ' text']

    const output = captureConsoleLog(() => {
        printStyled(invalidSegment)
    })

    assert.deepEqual(output, ['not-a-color text'])
})

test('logs an empty string when called with no arguments: printStyled()', () => {
    const output = captureConsoleLog(() => {
        printStyled()
    })

    assert.deepEqual(output, [''])
})

test('formats Error instances using their message', () => {
    const output = captureConsoleLog(() => {
        printStyled([AC.red, 'Error: '], new Error('boom'))
    })

    assert.deepEqual(output, ['\x1b[31mError: \x1b[0mboom'])
})
