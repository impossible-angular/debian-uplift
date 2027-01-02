export interface MenuItem {
    id: string
    label: string
    description: string
    run: () => Promise<void>
}

export interface MenuCategory {
    id: string
    label: string
    items: MenuItem[]
}

export interface MenuSearchResult {
    categoryLabel: string
    item: MenuItem
}
