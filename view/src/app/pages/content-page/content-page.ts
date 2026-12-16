import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Poster } from '../../core/model/poster.model';
import { HttpService } from '../../core/services/http.service';
import { ContentHero } from '../../components/content-hero/content-hero';
import { ContentEditorial } from '../../components/content-editorial/content-editorial';
import { CastSection } from '../../components/cast-section/cast-section';
import { MoreLikeSection } from '../../components/more-like-section/more-like-section';
import { CollectionGrid } from '../../components/collection-grid/collection-grid';
import { FeaturedIn } from '../../components/featured-in/featured-in';

@Component({
  imports: [ ContentHero, ContentEditorial, CastSection, MoreLikeSection, CollectionGrid, FeaturedIn ],
  selector: 'app-content-page',
  styleUrl: './content-page.scss',
  templateUrl: './content-page.html',
})
export class ContentPage {

  private service: HttpService = inject(HttpService);

  constructor(private r: ActivatedRoute) {}

  protected contentId: number | null = null

  protected contentEntity: Poster | null = null

  ngOnInit(): void {
    this.r.queryParamMap.subscribe((params) => {
      const content = params.get('title');

      const posterId =
        content !== null ? Number(content) : null;

      const entity =
        posterId !== null && Number.isInteger(posterId)
          ? this.service.getPosterById(posterId)
          : undefined;

      this.contentEntity = entity ?? null;
      this.contentId = entity?.id ?? null;
    });
  }
}
