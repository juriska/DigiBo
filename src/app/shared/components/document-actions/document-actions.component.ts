import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../material.module';
import { FilterManagerService } from '../../services/filter-manager.service';
import {TablerIconComponent} from "angular-tabler-icons";

export interface DocumentAction {
  id: string;
  label: string;
  icon: string;
  color: 'primary' | 'accent' | 'warn' | '';
  variant: 'raised' | 'stroked' | 'flat';
  disabled?: boolean;
  visible?: boolean;
}

@Component({
  selector: 'app-document-actions',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './document-actions.component.html',
  styleUrls: ['./document-actions.component.scss']
})
export class DocumentActionsComponent {
  private readonly filterManager = inject(FilterManagerService);

  // Signals for reactive state management
  private readonly _actions = signal<DocumentAction[]>([]);
  private readonly _compact = signal<boolean>(false);
  private readonly _showLabels = signal<boolean>(true);

  // Computed signals
  readonly actions = computed(() => this._actions());
  readonly compact = computed(() => this._compact());
  readonly showLabels = computed(() => this._showLabels());
  readonly visibleActions = computed(() =>
    this._actions().filter(action => action.visible !== false)
  );

  // Input setters for configuration
  @Input() set actionsInput(value: DocumentAction[]) {
    this._actions.set(value);
  }
  @Input() set compactInput(value: boolean) {
    this._compact.set(value);
  }
  @Input() set showLabelsInput(value: boolean) {
    this._showLabels.set(value);
  }

  // Output events
  @Output() actionClick = new EventEmitter<DocumentAction>();
  @Output() searchClick = new EventEmitter<void>();
  @Output() clearClick = new EventEmitter<void>();
  @Output() exportClick = new EventEmitter<void>();

  onActionClick(action: DocumentAction): void {
    if (action.disabled) return;

    this.actionClick.emit(action);

    // Emit specific events for common actions
    switch (action.id) {
      case 'search':
        this.searchClick.emit();
        break;
      case 'clear':
        this.clearClick.emit();
        break;
      case 'export':
        this.exportClick.emit();
        break;
    }
  }
}
