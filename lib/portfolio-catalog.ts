import seed from '@/data/demo-catalog.json';
import type { Product, ProductTone } from '@/data/products';
export const isPortfolio = process.env.NEXT_PUBLIC_PORTFOLIO_DEMO === 'true';
export const demoProducts: Product[] = seed.products.filter(p => p.status === 'ACTIVE').map(p => ({
  id: p.slug, name: p.name, status: 'active', price: p.price, currency: p.currency,
  category: p.category, subcategory: p.subcategory, tone: p.tone as ProductTone,
  colors: p.colors, sizes: p.sizes, inStock: p.inStock, description: p.description,
  fit: p.fit, details: p.features, catalogSource: 'demo-catalog',
  imageUrls: p.images.map(i => ({ colorName: i.color, view: i.view, url: i.url })),
}));
export const demoCollections = seed.collections.map((c, position) => ({ ...c, id: c.slug, position }));
export function demoCollection(slug: string) {
  const canonical = slug === 't-shirts' ? 't-shirts-longsleeves' : slug;
  return { collection: demoCollections.find(c => c.slug === canonical) ?? null,
    products: demoProducts.filter(p => seed.products.find(s => s.slug === p.id)?.collections.includes(canonical)) };
}
