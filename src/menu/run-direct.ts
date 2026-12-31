import type { MenuCategory, MenuItem } from './menu-types.ts'

function findMenuItemById(categories: readonly MenuCategory[], id: string): MenuItem | undefined {
    for (const category of categories) {
        const match = category.items.find((item) => item.id === id)
        if (match) {
            return match
        }
    }
    return undefined
}

export async function runDirect(packageId: string, menuCategory: () => readonly MenuCategory[]): Promise<void> {
    const item = findMenuItemById(menuCategory(), packageId)
    if (!item) {
        throw new Error(`Menu item not found for id "${packageId}"`)
    }

    await item.run()
}
