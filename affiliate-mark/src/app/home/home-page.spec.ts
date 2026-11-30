import { Product } from '../models/product-model';
import { filterDiscoveryProducts } from './home-page-data';

describe('filterDiscoveryProducts', () => {
  const products: Product[] = [
    {
      id: 1,
      name: 'JBL wireless headphones',
      description: 'Noise-cancelling sound for travel',
      category: 'Electronics',
      image: '',
      amazonUrl: 'https://example.com',
      badge: 'Audio'
    },
    {
      id: 2,
      name: 'Magnetic drawing pad',
      description: 'Screen-free activity for young children',
      category: 'Kids',
      image: '',
      amazonUrl: 'https://example.com',
      badge: 'Creative'
    }
  ];

  it('returns all products for an empty or whitespace-only search', () => {
    expect(filterDiscoveryProducts(products, '   ')).toBe(products);
  });

  it('matches case-insensitively across product names, descriptions, categories, and badges', () => {
    expect(filterDiscoveryProducts(products, 'jBl')).toEqual([products[0]]);
    expect(filterDiscoveryProducts(products, 'NOISE-CANCELLING')).toEqual([products[0]]);
    expect(filterDiscoveryProducts(products, ' kids ')).toEqual([products[1]]);
    expect(filterDiscoveryProducts(products, 'creative')).toEqual([products[1]]);
  });

  it('returns no products when nothing matches', () => {
    expect(filterDiscoveryProducts(products, 'camera')).toEqual([]);
  });
});
