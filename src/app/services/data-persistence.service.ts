import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataPersistenceService {
  private storageKey = 'healthcare_data';

  constructor() {
    this.initializeData();
  }

  private initializeData(): void {
    if (!localStorage.getItem(this.storageKey)) {
      // Load initial data from assets (this would be done via HTTP in real app)
      // For now, we'll initialize with empty structure
      const initialData = {
        patients: [],
        doctors: [],
        appointments: [],
        medicalRecords: [],
        payments: []
      };
      localStorage.setItem(this.storageKey, JSON.stringify(initialData));
    }
  }

  // Generic CRUD operations
  getAll<T>(entity: string): T[] {
    const data = this.getStoredData();
    return data[entity] || [];
  }

  getById<T>(entity: string, id: number): T | undefined {
    const items = this.getAll<T>(entity);
    return items.find((item: any) => item.id === id);
  }

  create<T>(entity: string, item: T): T {
    const items = this.getAll<T>(entity);
    const newItem = { ...item, id: this.generateId(entity) } as any;
    items.push(newItem);
    this.saveEntity(entity, items);
    return newItem;
  }

  update<T>(entity: string, id: number, updates: Partial<T>): T | null {
    const items = this.getAll<T>(entity);
    const index = items.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      this.saveEntity(entity, items);
      return items[index];
    }
    return null;
  }

  delete(entity: string, id: number): boolean {
    const items = this.getAll<any>(entity);
    const index = items.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      items.splice(index, 1);
      this.saveEntity(entity, items);
      return true;
    }
    return false;
  }

  private getStoredData(): any {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : {};
  }

  private saveEntity(entity: string, items: any[]): void {
    const data = this.getStoredData();
    data[entity] = items;
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  private generateId(entity: string): number {
    const items = this.getAll<any>(entity);
    if (items.length === 0) return 1;
    return Math.max(...items.map((item: any) => item.id)) + 1;
  }

  // Load initial data from JSON (called once on app init)
  loadInitialData(data: any): void {
    const currentData = this.getStoredData();
    // Merge with existing data, only add if entity is empty
    const merged = { ...currentData };
    Object.keys(data).forEach(key => {
      if (!merged[key] || merged[key].length === 0) {
        merged[key] = data[key];
      }
    });
    localStorage.setItem(this.storageKey, JSON.stringify(merged));
  }
}

