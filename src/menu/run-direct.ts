import type { MenuCategory } from './menu-types.ts'
import { findMenuItemById } from './menu-category.ts'

export async function runDirect(packageId: string, menuCategory: () => readonly MenuCategory[]): Promise<void> {
    const category = menuCategory()
    const item = findMenuItemById(category, packageId)
    if (!item) {
        throw new Error(`Menu item not found for id "${packageId}"`)
    }

    await item.run()
}
