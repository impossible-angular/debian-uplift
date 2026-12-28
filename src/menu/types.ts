export interface MenuAction {
    id: string;
    label: string;
    run: () => Promise<void>;
}

export interface MenuCategory {
    id: string;
    label: string;
    items: MenuAction[];
}