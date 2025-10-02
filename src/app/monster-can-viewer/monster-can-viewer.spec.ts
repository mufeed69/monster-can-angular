import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonsterCanViewerComponent } from './monster-can-viewer';

describe('MonsterCanViewer', () => {
  let component: MonsterCanViewerComponent;
  let fixture: ComponentFixture<MonsterCanViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonsterCanViewerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonsterCanViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
