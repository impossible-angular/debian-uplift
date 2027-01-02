import type { MenuCategory } from './menu-types.ts'
import { findMenuItemById } from './menu-category.ts'

export async function runDirect(menuId: string, menuCategory: () => readonly MenuCategory[]): Promise<void> {
    const category = menuCategory()
    const item = findMenuItemById(category, menuId)
    if (!item) {
        throw new Error(`Menu item not found for id "${menuId}"`)
    }

    await item.run()
}
