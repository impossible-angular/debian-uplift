import { spawn } from 'node:child_process'

export interface PackageInstaller {
    installDeb(debPath: string): Promise<void>
}

export class AptInstaller implements PackageInstaller {
    async installDeb(debPath: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const child = spawn('sudo', ['apt-get', 'install', '-y', debPath], {
                stdio: 'inherit',
            })
            child.on('close', (code) => {
                if (code === 0) {
                    resolve()
                } else {
                    reject(new Error(`apt-get exited with code ${code}`))
                }
            })
            child.on('error', reject)
        })
    }
}
