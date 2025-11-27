import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject, Observable } from 'rxjs';
import { Product, ProductUpdateEvent } from '../../../shared/models/types';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private product: Product | null = null;
  private readonly productKey = 'selectedProduct';

  private productAdded = new BehaviorSubject<Product | null>(null);
  productAdded$: Observable<Product | null> = this.productAdded.asObservable();

  editProduct = new BehaviorSubject<Product | null>(null);
  editMode = new BehaviorSubject<boolean>(false);
  productUpdated = new Subject<ProductUpdateEvent>();

  constructor() { }

  setProduct(product: Product): void {
    this.product = product;
    localStorage.setItem(this.productKey, JSON.stringify(product));
  }

  getProduct(): Product | null {
    const productFromLocalStorage = localStorage.getItem(this.productKey);
    if (!productFromLocalStorage) {
      return null;
    }

    try {
      return JSON.parse(productFromLocalStorage) as Product;
    } catch (error) {
      console.error('Failed to parse product from localStorage', error);
      return null;
    }
  }

  clearProduct(): void {
    this.product = null;
    localStorage.removeItem(this.productKey);
  }

  emitProduct(data: Product): void {
    this.productAdded.next(data);
  }

  clearEmittedProduct(): void {
    this.productAdded.next(null);
  }

  updateProduct(product: Product, action: 'add' | 'edit' | 'delete' | 'view' = 'edit'): void {
    const updateEvent: ProductUpdateEvent = {
      product,
      action,
      timestamp: new Date()
    };
    this.productUpdated.next(updateEvent);
  }
}
