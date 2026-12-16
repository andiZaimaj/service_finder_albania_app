import { apiClient } from "./client";

interface ApiCategory {
  id: string;
  name: string;
  slug: string;
}

let categoriesRequest: Promise<ApiCategory[]> | null = null;

function getCategories(): Promise<ApiCategory[]> {
  categoriesRequest ??= apiClient
    .get<ApiCategory[]>("/categories")
    .then((response) => response.data)
    .catch((error) => {
      categoriesRequest = null;
      throw error;
    });
  return categoriesRequest;
}

/**
 * Screens work with category slugs ("plumber"), while the API filters and
 * saves by database id.
 */
export async function getCategoryIds(slugs: string[]): Promise<string[]> {
  const categories = await getCategories();
  return slugs.map((slug) => {
    const category = categories.find((c) => c.slug === slug);
    if (!category) throw new Error(`Unknown category: ${slug}`);
    return category.id;
  });
}
