import { Component, ElementRef, HostListener } from '@angular/core';
import { RowSection } from '../../components/row-section/row-section';
import { Hero } from '../../components/hero/hero';
import { HttpService } from '../../core/services/http.service';
import { Collection } from '../../core/model/collection.model';

@Component({
  imports: [ RowSection, Hero ],
  selector: 'app-home-page',
  styleUrl: './home-page.scss',
  templateUrl: './home-page.html',
})
export class HomePage {

  protected collectionId = 0;

  protected collectionName: string | null = null;

  public defaultCollectionNames: string[]  = [
    'High-Tension Thrillers',
    'Films That Touch Your Heart',
    'Nordic Series',
    'Organised Crime',
    'Summer Times',
    'Noir Classics',
    'European Cinema',
  ];

  protected row_section: Collection[] = [];

  protected onCollectionNameChange(name: string | null): void {
    this.collectionName = name;
    console.log(this.collectionName);
  }

  constructor(
    private service: HttpService,
    private element: ElementRef<HTMLElement>,
             ) {
    this.row_section = this.service
    .getAllCollections()
    .filter((collection) =>
            this.defaultCollectionNames.includes(collection.name)
           );
  }


  @HostListener('window:resize')
  protected onWindowResize(): void {
    this.updateRowOpacities();
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.updateRowOpacities();
  }

  protected updateRowOpacities(): void {
    const rows = Array.from(
      this.element.nativeElement.querySelectorAll<HTMLElement>(
        '.row'
      )
    );

    const viewportCenter = window.innerHeight / 2;

    rows.sort((a, b) => {
      const rectA = a.getBoundingClientRect();
      const rectB = b.getBoundingClientRect();

      const centerA = (rectA.top + rectA.bottom) / 2;
      const centerB = (rectB.top + rectB.bottom) / 2;

      const distanceA = Math.abs(centerA - viewportCenter);
      const distanceB = Math.abs(centerB - viewportCenter);

      return distanceA - distanceB;
    });

    for (let index = 0; index < rows.length; index++) {
      const r = rows.at(index);
      if (r) {
       r.style.opacity = index === 0 ? '1' : '0.40';
       const head = r.querySelector<HTMLElement>('.related_head');
       const carousel = r.querySelector<HTMLElement>('app-row-section');
       if (head) head.style.opacity = index === 0 ? '1' : '0.40';
       if (carousel) carousel.style.opacity = index === 0 ? '1' : '0.40';
      }
    }
  }

}
