import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeaturedIn } from './featured-in';

describe('FeaturedIn', () => {
  let component: FeaturedIn;
  let fixture: ComponentFixture<FeaturedIn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeaturedIn],
    }).compileComponents();

    fixture = TestBed.createComponent(FeaturedIn);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
