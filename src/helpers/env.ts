import fs from 'node:fs/promises'
import process from 'node:process'

export interface ElevationSignals {
    isRoot: boolean
    hasSudoUser: boolean
    hasPamSuSession: boolean
    hasSuAncestor: boolean
}

export async function isRunningUnderSu(): Promise<boolean> {
    const signals = await collectElevationSignals()
    if (!signals.isRoot) {
        return false
    }
    if (signals.hasSudoUser) {
        return false
    }
    if (signals.hasPamSuSession) {
        return true
    }
    return signals.hasSuAncestor
}

async function collectElevationSignals(): Promise<ElevationSignals> {
    const euid = typeof process.geteuid === 'function' ? process.geteuid() : -1
    const isRoot = euid === 0
    const sudoUser = process.env.SUDO_USER
    const hasSudoUser = Boolean(sudoUser)
    const pamType = process.env.PAM_TYPE
    const hasPamSuSession = pamType === 'open_session'
    const hasSuAncestor = await hasSuInAncestry(process.ppid)

    return {
        isRoot,
        hasSudoUser,
        hasPamSuSession,
        hasSuAncestor,
    }
}

async function hasSuInAncestry(startPid: number): Promise<boolean> {
    let currentPid = startPid
    const visited = new Set<number>()

    while (currentPid > 1 && !visited.has(currentPid)) {
        visited.add(currentPid)
        const commPath = `/proc/${currentPid}/comm`
        const comm = await readProcComm(commPath)
        const normalized = comm.trim()
        if (normalized === 'su') {
            return true
        }
        currentPid = await readParentPid(currentPid)
    }

    return false
}

async function readProcComm(commPath: string): Promise<string> {
    try {
        const content = await fs.readFile(commPath, 'utf8')
        return content
    } catch {
        return ''
    }
}

async function readParentPid(pid: number): Promise<number> {
    const statusPath = `/proc/${pid}/status`
    try {
        const content = await fs.readFile(statusPath, 'utf8')
        const match = /^PPid:\s+(\d+)$/m.exec(content)
        if (!match) {
            return 0
        }
        const ppid = Number.parseInt(match[1], 10)
        return Number.isNaN(ppid) ? 0 : ppid
    } catch {
        return 0
    }
}
