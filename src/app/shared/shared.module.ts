import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../material.module';
import { DocumentViewerComponent } from './components/document-viewer/document-viewer.component';
import { DateFilterComponent } from './components/filters/date-filter/date-filter.component';
import { DocumentFilterComponent } from './components/document-filter/document-filter.component';
import { DocumentActionsComponent } from './components/document-actions/document-actions.component';

@NgModule({
  declarations: [
    DocumentViewerComponent,
    DateFilterComponent,
    DocumentFilterComponent,
    DocumentActionsComponent
  ],
  imports: [
    CommonModule,
    MaterialModule
  ],
  exports: [
    DocumentViewerComponent,
    DateFilterComponent,
    DocumentFilterComponent,
    DocumentActionsComponent
  ]
})
export class SharedModule { }
