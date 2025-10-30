import { Component } from '@angular/core';
import { CoreService } from 'src/app/services/core.service';
import { RouterModule } from '@angular/router';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-branding',
  imports: [RouterModule, NgClass],
  template: `
    <a [routerLink]="['/']">
      <img
        src="./assets/images/logos/C_brands.svg"
        [ngClass]="{
          'logo-collapsed': options.sidenavCollapsed,
          'logo-expanded': !options.sidenavCollapsed
        }"
        class="align-middle m-2"
        alt="logo"
      />
    </a>
  `,
  styles: [`
    .logo-expanded {
      height: 40px;
      width: auto;
      max-width: 200px;
    }

    .logo-collapsed {
      height: 40px;
      width: 48px;
      object-fit: contain;
    }

    img {
      transition: all 0.3s ease;
    }
  `]
})
export class BrandingComponent {
  options = this.settings.getOptions();
  constructor(private settings: CoreService) {}
}
