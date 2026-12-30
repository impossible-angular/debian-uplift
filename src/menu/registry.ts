import type { MenuCategory } from './types.ts'
import { installDbeaver } from '../pipelines/dbeaver.ts'

export function buildMenu(): MenuCategory[] {
    return [
        {
            id: '1',
            label: 'Common Apps',
            items: [],
        },
        {
            id: '2',
            label: 'Developing Apps',
            items: [
                {
                    id: '21',
                    label: 'Install db-beaver',
                    run: () => installDbeaver(),
                },
            ],
        },
        {
            id: '3',
            label: 'Media Apps',
            items: [],
        },
    ]
}
