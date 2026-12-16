import { Component, Input, OnChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Poster } from '../../core/model/poster.model';

@Component({
  imports: [ RouterLink ],
  selector: 'app-content-hero',
  styleUrl: './content-hero.scss',
  templateUrl: './content-hero.html',
})
export class ContentHero implements OnChanges {

  protected genres: string[] = [];

  @Input()
  public contentPoster: Poster | null = null;

  ngOnChanges(): void {
    console.log(`${this.contentPoster?.poster_title}`);
    const propertieGenre = this.contentPoster?.genre;
    if (propertieGenre !== undefined && propertieGenre !== null) {
      this.genres = propertieGenre;
    } else {
      this.genres = [];
    }
  }
}
