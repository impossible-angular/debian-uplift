export const AC = {
    reset: 'reset',
    red: 'red',
    green: 'green',
    yellow: 'yellow',
    blue: 'blue',
    magenta: 'magenta',
    cyan: 'cyan',
    gray: 'gray',
    bold: 'bold',
} as const

export type AnsiColor = (typeof AC)[keyof typeof AC]

export type StyledSegment = string | [AnsiColor, string] | [string] | unknown

const ANSI_CODES: Record<AnsiColor, string> = {
    [AC.reset]: '\x1b[0m',
    [AC.red]: '\x1b[31m',
    [AC.green]: '\x1b[32m',
    [AC.yellow]: '\x1b[33m',
    [AC.blue]: '\x1b[34m',
    [AC.magenta]: '\x1b[35m',
    [AC.cyan]: '\x1b[36m',
    [AC.gray]: '\x1b[90m',
    [AC.bold]: '\x1b[1m',
}

const ANSI_COLOR_VALUES: readonly string[] = Object.values(AC)

function isAnsiColor(candidate: string): candidate is AnsiColor {
    const isKnown = ANSI_COLOR_VALUES.includes(candidate)
    return isKnown
}

function stringifyUnknown(value: unknown): string {
    if (value instanceof Error) {
        return value.message
    }
    return String(value)
}

function formatSegment(part: StyledSegment): string {
    if (typeof part === 'string') {
        return part
    }

    if (Array.isArray(part)) {
        const first = part[0]
        const second = part[1]

        if (typeof first !== 'string') {
            return stringifyUnknown(part)
        }

        if (second === undefined) {
            return first
        }

        const secondText = stringifyUnknown(second)
        if (!isAnsiColor(first)) {
            return `${first}${secondText}`
        }

        const startCode = ANSI_CODES[first]
        const resetCode = ANSI_CODES[AC.reset]
        return `${startCode}${secondText}${resetCode}`
    }

    return stringifyUnknown(part)
}

export function printStyled(...parts: StyledSegment[]): void {
    const formattedParts: string[] = []

    for (const part of parts) {
        const formatted = formatSegment(part)
        formattedParts.push(formatted)
    }

    const output = formattedParts.join('')
    console.log(output)
}
