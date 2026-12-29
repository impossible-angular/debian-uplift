import type { MenuCategory } from './types.ts'
import type { PipelineDeps } from '../core/pipeline.ts'
import { installDbeaver } from '../pipelines/dbeaver.ts'

export function buildMenu(deps: PipelineDeps): MenuCategory[] {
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
                    run: () => installDbeaver(deps),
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
