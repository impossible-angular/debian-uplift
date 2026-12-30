import type { MenuCategory } from './menu-types.ts'
import { installDbeaver } from '../pipelines/dbeaver.ts'
import { printStyled } from '../helpers/print-styled.ts'

export function menuCategory(): MenuCategory[] {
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
                    id: '201',
                    label: 'Install DBeaver',
                    run: () => installDbeaver(),
                },
                {
                    id: '202',
                    label: 'Install Test',
                    run: async () => {
                        printStyled('Test')
                    },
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
