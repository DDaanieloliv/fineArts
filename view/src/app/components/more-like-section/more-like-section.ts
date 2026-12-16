import { Component, Input, OnChanges } from '@angular/core';
import { HttpService } from '../../core/services/http.service';
import { RowSection } from '../row-section/row-section';
import { Collection } from '../../core/model/collection.model';

@Component({
  imports: [ RowSection ],
  selector: 'app-more-like-section',
  styleUrl: './more-like-section.scss',
  templateUrl: './more-like-section.html',
})
export class MoreLikeSection implements OnChanges {

  @Input()
  public respectiveContentId: number | null = null;

  protected posterGenres: string[] | null = null;

  protected relatedCollections: number[] = [];

  constructor(private service: HttpService){}

  ngOnChanges(): void {

    if (this.respectiveContentId === null) {
      return;
    }

    const poster = this.respectiveContentId;
    const posterEntity = this.service.getPosterById(poster);
    this.relatedCollections = posterEntity?.collectionIds ?? [];
  }

  protected filterRelatedCollections(posterId: number): Collection[] {
    return this.service.getCollectionsByPosterId(posterId);
  }

}
