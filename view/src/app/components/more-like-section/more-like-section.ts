import { Component, Input, OnChanges } from '@angular/core';
import { HttpService } from '../../core/services/http.service';
import { RowSection } from '../row-section/row-section';

@Component({
  imports: [RowSection],
  selector: 'app-more-like-section',
  styleUrl: './more-like-section.scss',
  templateUrl: './more-like-section.html',
})
export class MoreLikeSection implements OnChanges {

  @Input()
  public respectiveContentId: number | null = null;

  protected posterGenres: string[] = [];

  protected relatedCollections: number[] = [];

  protected genreMatchedCollections: number[] = [];

  protected recomendationGenresNames: string = '';

  public updateRecomendationTags(recomendations: string[]): void {
    console.log(`${recomendations}`);
    this.recomendationGenresNames = recomendations.join(' and ');
  }

  constructor(private service: HttpService) {}


  ngOnChanges(): void {
    this.posterGenres = [];
    this.relatedCollections = [];
    this.genreMatchedCollections = [];

    if (this.respectiveContentId === null) {
      return;
    }

    const poster = this.service.getPosterById(
      this.respectiveContentId
    );

    if (!poster) {
      return;
    }

    this.posterGenres = [...poster.genre];

    this.relatedCollections = [...poster.collectionIds];

    this.genreMatchedCollections = this.service
      .getCollectionsByPosterId(poster.id)
      .map((collection) => collection.id);
  }
}
