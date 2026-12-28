import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import type { MenuCategory } from './types.ts';

export async function startMenu(categories: MenuCategory[]): Promise<void> {
    const rl = readline.createInterface({ input, output });

    try {
        while (true) {
            console.log('\n=== debian-uplift ===');
            for (const cat of categories) {
                console.log(`${cat.id}|${cat.label}`);
                for (const item of cat.items) {
                    console.log(`    ${item.id}|${item.label}`);
                }
            }
            console.log('0|Exit');

            const choice = (await rl.question('\nSelect an option: ')).trim();
            if (choice === '0') break;

            const action = categories
                .flatMap((c) => c.items)
                .find((item) => item.id === choice);

            if (!action) {
                console.log(`Unknown option: "${choice}"`);
                continue;
            }

            try {
                await action.run();
            } catch (err) {
                console.error(`Error running ${action.label}:`, err);
            }
        }
    } finally {
        rl.close();
    }
}