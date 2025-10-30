import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DataTableComponent } from '../data-table/data-table.component';
import { DateFilterComponent } from '../filters/date-filter/date-filter.component';
import { DocumentFilterComponent } from '../document-filter/document-filter.component';
import { DocumentActionsComponent } from '../document-actions/document-actions.component';
import {MaterialModule} from "../../../material.module";

@NgModule({
  declarations: [
    // Base components will be added here
  ],
  imports: [
    CommonModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    DataTableComponent,
    DateFilterComponent,
    DocumentFilterComponent,
    DocumentActionsComponent
  ],
  exports: [
    // Components to be exported will be added here
  ]
})
export class DocumentBaseModule { }
