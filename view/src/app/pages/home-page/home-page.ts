import { Component } from '@angular/core';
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

  constructor(private service: HttpService) {
    this.row_section = this.service
    .getAllCollections()
    .filter((collection) =>
            this.defaultCollectionNames.includes(collection.name)
           );
  }
}
