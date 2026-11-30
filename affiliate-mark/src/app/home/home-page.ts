import { Component, OnInit } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, tap } from 'rxjs';
import {
  Category,
  Coupon,
  Deal,
  DealType,
  HomePageData,
  Product as CatalogProduct
} from '../models/mock-data.models';
import { Product as DiscoveryProduct } from '../models/product-model';
import { ElectronicsProducts } from '../data/electronics-products';
import { GiftsProducts } from '../data/gift-products';
import { KidsProducts } from '../data/kids-product';
import { otherProducts } from '../data/other-product';
import { MockDataService } from '../services/mock-data.service';
import { buildHomePageData, filterDiscoveryProducts } from './home-page-data';

@Component({
  selector: 'app-home-page',
  standalone: false,
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss'
})
export class HomePageComponent implements OnInit {
  homeData$: Observable<HomePageData | null> = of(null);
  loading = true;
  errorMessage = '';
  searchText = '';
  isDarkMode = false;
  readonly electronicsProducts = ElectronicsProducts;
  readonly kidsProducts = KidsProducts;
  readonly giftsProducts = GiftsProducts;
  readonly otherProducts = otherProducts;
  private readonly failedProductImages = new Set<string>();
  private readonly failedDiscoveryImages = new Set<string>();

  private readonly categoryVisuals: Record<string, string> = {
    'category-electronics': '📱',
    'category-furniture': '🛋️',
    'category-fashion': '👟',
    'category-home-kitchen': '🍳',
    'category-beauty-personal-care': '✨',
    'category-sports-fitness': '🏃',
    'category-books-education': '📖',
    'category-automotive': '🚘'
  };

  constructor(private readonly mockData: MockDataService) {}

  ngOnInit(): void {
    this.loadData();
  }

  get filteredElectronics(): DiscoveryProduct[] {
    return filterDiscoveryProducts(this.electronicsProducts, this.searchText);
  }

  get filteredKids(): DiscoveryProduct[] {
    return filterDiscoveryProducts(this.kidsProducts, this.searchText);
  }

  get filteredGifts(): DiscoveryProduct[] {
    return filterDiscoveryProducts(this.giftsProducts, this.searchText);
  }

  get filteredOthers(): DiscoveryProduct[] {
    return filterDiscoveryProducts(this.otherProducts, this.searchText);
  }

  get discoveryProductCount(): number {
    return this.filteredElectronics.length +
      this.filteredKids.length +
      this.filteredGifts.length +
      this.filteredOthers.length;
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';
    this.homeData$ = this.mockData.getHomePageData().pipe(
      map(([categories, products, deals, coupons]) =>
        this.toHomePageData(categories, products, deals, coupons)
      ),
      tap(() => {
        this.loading = false;
      }),
      catchError((error: unknown) => {
        console.error('Unable to load home page data.', error);
        this.loading = false;
        this.errorMessage = 'We could not load the latest deals and coupons. Please try again.';
        return of(null);
      }),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  updateSearch(event: Event): void {
    this.searchText = (event.target as HTMLInputElement).value;
  }

  clearSearch(): void {
    this.searchText = '';
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
  }

  discoveryImageUnavailable(product: DiscoveryProduct): boolean {
    return this.failedDiscoveryImages.has(this.discoveryProductKey(product));
  }

  discoveryImageFailed(product: DiscoveryProduct): void {
    this.failedDiscoveryImages.add(this.discoveryProductKey(product));
  }

  discoveryVisual(product: DiscoveryProduct): string {
    const badge = product.badge?.toLowerCase() ?? '';
    if (product.category === 'Kids') return '🎨';
    if (product.category === 'Others') return '⌚';
    if (badge.includes('phone')) return '📱';
    if (badge.includes('laptop')) return '💻';
    if (badge.includes('accessor')) return '🖱️';
    return '🎧';
  }

  trackDiscoveryProduct = (_index: number, product: DiscoveryProduct): string => {
    return this.discoveryProductKey(product);
  };

  productVisual(categoryId: string): string {
    return this.categoryVisuals[categoryId] ?? '🛍️';
  }

  productImageUnavailable(productId: string): boolean {
    return this.failedProductImages.has(productId);
  }

  productImageFailed(productId: string): void {
    this.failedProductImages.add(productId);
  }

  imageUrl(path: string): string {
    return `/${path.replace(/^\/+/, '')}`;
  }

  formatDiscount(type: string, value: number): string {
    return type === 'percentage' ? `${value}% off` : `${this.formatPrice(value)} off`;
  }

  formatDealType(type: DealType): string {
    return type.replaceAll('_', ' ');
  }

  formatPrice(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  private discoveryProductKey(product: DiscoveryProduct): string {
    return `${product.category}-${product.id}`;
  }

  private toHomePageData(
    categories: Category[],
    products: CatalogProduct[],
    deals: Deal[],
    coupons: Coupon[]
  ): HomePageData {
    return buildHomePageData(categories, products, deals, coupons);
  }
}
