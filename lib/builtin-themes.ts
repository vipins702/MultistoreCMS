import prisma from "@/lib/prisma";
import { getBuiltinTheme } from "@/lib/builtin-theme-configs";

export { BUILTIN_THEMES, getBuiltinTheme, fallbackThemeRecord } from "@/lib/builtin-theme-configs";

/**
 * Themes that ship with the code, so a new store always opens with a working
 * storefront even when the theme was never inserted into the database by SQL.
 *
 * `ensureBuiltinTheme` creates the Theme row on first use (and leaves it alone
 * afterwards, so admin edits to the row are kept).
 */
/** Find a theme row by slug, creating it from the built-in list if needed. */
export async function ensureBuiltinTheme(slug: string) {
    const existing = await prisma.theme.findUnique({ where: { slug } });
    if (existing) return existing;
    const builtin = getBuiltinTheme(slug);
    if (!builtin) return null;
    return prisma.theme.upsert({
        where: { slug },
        update: {},
        create: {
            slug: builtin.slug,
            name: builtin.name,
            description: builtin.description,
            category: builtin.category,
            isPremium: builtin.isPremium,
            configJson: JSON.stringify(builtin.config),
        },
    });
}
