import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RemitterComponent } from './remitter.component';

describe('RemitterComponent', () => {
  let component: RemitterComponent;
  let fixture: ComponentFixture<RemitterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemitterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RemitterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
