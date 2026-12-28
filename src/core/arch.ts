import os from 'node:os'

export type DebArch = 'linux-x64' | 'linux-arm64' | 'linux-armv7l' | 'linux-ppc64le' | 'linux-s390x'
export type UnameArch = 'x86_64' | 'aarch64' | 'armv7l' | 'ppc64le' | 's390x'

/* example for map
kind: 'map',
map: {
  x86_64: 'amd64',
  aarch64: 'arm64',
  armv7l: 'armhf',
  ppc64le: 'ppc64el',
  s390x: 's390x',
}
*/

export type ArchFormat =
    | { kind: 'deb' }
    | { kind: 'uname' }
    | { kind: 'map'; map: Record<UnameArch, string> }

export type ArchResolver = (format?: ArchFormat) => string

const DEB_ARCH_BY_UNAME: Record<UnameArch, DebArch> = {
    x86_64: 'linux-x64',
    aarch64: 'linux-arm64',
    armv7l: 'linux-armv7l',
    ppc64le: 'linux-ppc64le',
    s390x: 'linux-s390x',
}

export function normalizeHostUnameArch(rawArch: string = os.arch()): UnameArch {
    if (rawArch === 'x64' || rawArch === 'x86_64') {
        return 'x86_64'
    }
    if (rawArch === 'arm64' || rawArch === 'aarch64') {
        return 'aarch64'
    }
    if (rawArch === 'arm' || rawArch === 'armv7l') {
        return 'armv7l'
    }
    if (rawArch === 'ppc64' || rawArch === 'ppc64le') {
        return 'ppc64le'
    }
    if (rawArch === 's390x') {
        return 's390x'
    }
    throw new Error(`Unsupported architecture: ${rawArch}`)
}

export function createArchResolver(rawArch: string = os.arch()): ArchResolver {
    const unameArch = normalizeHostUnameArch(rawArch)

    return (format: ArchFormat = { kind: 'deb' }): string => {
        switch (format.kind) {
            case 'uname': {
                return unameArch
            }
            case 'map': {
                return format.map[unameArch]
            }
            case 'deb': {
                return DEB_ARCH_BY_UNAME[unameArch]
            }
        }
    }
}

export const getHostArch: ArchResolver = createArchResolver()