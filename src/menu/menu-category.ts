import type { MenuCategory, MenuItem, MenuSearchResult } from './menu-types.ts'
import { dbeaverSpec, installDBeaver } from '../pipelines/dbeaver.ts'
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
                    description: dbeaverSpec.description,
                    run: () => installDBeaver(),
                },
                {
                    id: '202',
                    label: 'Install Test',
                    description: 'Install Test Description',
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

export function findMenuItemById(categories: readonly MenuCategory[], id: string): MenuItem | undefined {
    for (const category of categories) {
        const match = category.items.find((item) => item.id === id)
        if (match) {
            return match
        }
    }
    return undefined
}

export function findSearchMatches(categories: readonly MenuCategory[], query: string): MenuSearchResult[] {
    const needle = query.trim().toLowerCase()
    const matches: MenuSearchResult[] = []
    for (const cat of categories) {
        cat.items
            .filter((f) => `${f.id} ${f.label}`.toLowerCase().includes(needle))
            .forEach((item) => {
                matches.push({ categoryLabel: cat.label, item: item })
            })
    }
    return matches
}
