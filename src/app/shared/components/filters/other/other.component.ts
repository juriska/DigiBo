import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../material.module';
import { FormsModule } from '@angular/forms';
import { FilterManagerService } from '../../../services/filter-manager.service';
import { ENTER, COMMA } from '@angular/cdk/keycodes';

export interface OtherFilterData {
  category: string;
  priority: string;
  status: string;
  assignedTo: string;
  tags: string[];
}

export interface Category {
  value: string;
  label: string;
}

export interface Priority {
  value: string;
  label: string;
}

export interface Status {
  value: string;
  label: string;
}

export interface User {
  value: string;
  label: string;
}

@Component({
  selector: 'app-other',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  templateUrl: './other.component.html',
  styleUrls: ['./other.component.scss']
})
export class OtherComponent {
  private readonly filterManager = inject(FilterManagerService);

  // Signals for reactive state management
  private readonly _category = signal<string>('');
  private readonly _priority = signal<string>('');
  private readonly _status = signal<string>('');
  private readonly _assignedTo = signal<string>('');
  private readonly _tags = signal<string[]>([]);
  private readonly _categories = signal<Category[]>([
    { value: '', label: 'All Categories' },
    { value: 'general', label: 'General' },
    { value: 'technical', label: 'Technical' },
    { value: 'business', label: 'Business' },
    { value: 'support', label: 'Support' }
  ]);
  private readonly _priorities = signal<Priority[]>([
    { value: '', label: 'All Priorities' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' }
  ]);
  private readonly _statuses = signal<Status[]>([
    { value: '', label: 'All Statuses' },
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ]);
  private readonly _users = signal<User[]>([
    { value: '', label: 'All Users' },
    { value: 'user1', label: 'User 1' },
    { value: 'user2', label: 'User 2' },
    { value: 'user3', label: 'User 3' }
  ]);
  private readonly _showLabels = signal<boolean>(true);
  private readonly _compact = signal<boolean>(false);

  // Computed signals
  readonly category = computed(() => this._category());
  readonly priority = computed(() => this._priority());
  readonly status = computed(() => this._status());
  readonly assignedTo = computed(() => this._assignedTo());
  readonly tags = computed(() => this._tags());
  readonly categories = computed(() => this._categories());
  readonly priorities = computed(() => this._priorities());
  readonly statuses = computed(() => this._statuses());
  readonly users = computed(() => this._users());
  readonly showLabels = computed(() => this._showLabels());
  readonly compact = computed(() => this._compact());
  readonly hasActiveFilters = computed(() => !!(this._category() || this._priority() || this._status() || this._assignedTo() || this._tags().length > 0));

  // Input setters for backward compatibility
  @Input() set categoryInput(value: string) {
    this._category.set(value);
  }
  @Input() set priorityInput(value: string) {
    this._priority.set(value);
  }
  @Input() set statusInput(value: string) {
    this._status.set(value);
  }
  @Input() set assignedToInput(value: string) {
    this._assignedTo.set(value);
  }
  @Input() set tagsInput(value: string[]) {
    this._tags.set(value);
  }
  @Input() set categoriesInput(value: Category[]) {
    this._categories.set(value);
  }
  @Input() set prioritiesInput(value: Priority[]) {
    this._priorities.set(value);
  }
  @Input() set statusesInput(value: Status[]) {
    this._statuses.set(value);
  }
  @Input() set usersInput(value: User[]) {
    this._users.set(value);
  }
  @Input() set showLabelsInput(value: boolean) {
    this._showLabels.set(value);
  }
  @Input() set compactInput(value: boolean) {
    this._compact.set(value);
  }

  @Output() categoryChange = new EventEmitter<string>();
  @Output() priorityChange = new EventEmitter<string>();
  @Output() statusChange = new EventEmitter<string>();
  @Output() assignedToChange = new EventEmitter<string>();
  @Output() tagsChange = new EventEmitter<string[]>();
  @Output() filterChange = new EventEmitter<OtherFilterData>();

  onCategoryChange(value: string): void {
    this._category.set(value);
    this.categoryChange.emit(value);
    this.emitFilterChange();
  }

  onPriorityChange(value: string): void {
    this._priority.set(value);
    this.priorityChange.emit(value);
    this.emitFilterChange();
  }

  onStatusChange(value: string): void {
    this._status.set(value);
    this.statusChange.emit(value);
    this.emitFilterChange();
  }

  onAssignedToChange(value: string): void {
    this._assignedTo.set(value);
    this.assignedToChange.emit(value);
    this.emitFilterChange();
  }

  onTagsChange(value: string[]): void {
    this._tags.set(value);
    this.tagsChange.emit(value);
    this.emitFilterChange();
  }

  // Tag management methods
  readonly separatorKeysCodes = [ENTER, COMMA] as const;

  addTag(event: any): void {
    const value = (event.value || '').trim();
    if (value) {
      const currentTags = this._tags();
      if (!currentTags.includes(value)) {
        const newTags = [...currentTags, value];
        this.onTagsChange(newTags);
      }
    }
    event.chipInput!.clear();
  }

  removeTag(tag: string): void {
    const currentTags = this._tags();
    const newTags = currentTags.filter(t => t !== tag);
    this.onTagsChange(newTags);
  }

  private emitFilterChange(): void {
    const filterData: OtherFilterData = {
      category: this._category(),
      priority: this._priority(),
      status: this._status(),
      assignedTo: this._assignedTo(),
      tags: this._tags()
    };

    this.filterChange.emit(filterData);
    this.filterManager.updateFilter('otherFilter', filterData);
  }
}
