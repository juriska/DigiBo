import { Pipe, PipeTransform } from '@angular/core';
import { FilterableItem } from '../shared/models/types';

@Pipe({ name: 'appFilter' })
export class FilterPipe implements PipeTransform {

  transform<T extends FilterableItem>(items: T[], searchText: string): T[] {
    if (!items || items.length === 0) {
      return [];
    }
    if (!searchText || searchText.trim() === '') {
      return items;
    }

    const searchLower = searchText.toLowerCase();
    return items.filter((item) => {
      return item.displayName.toLowerCase().includes(searchLower);
    });
  }
}
