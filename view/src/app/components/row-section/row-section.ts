import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { RelatedSection } from '../../core/model/relatedSection.model';
import { Poster } from '../../core/model/poster.model';
import { HttpService } from '../../core/services/http.service';
import { Collection } from '../../core/model/collection.model';

@Component({
  imports: [RouterLink],
  selector: 'app-row-section',
  styleUrl: './row-section.scss',
  templateUrl: './row-section.html',
})
export class RowSection implements OnChanges {

  @Input()
  public rowLimit: number = -1;

  @Input()
  public collectionId: number | null = null;

  @Input()
  public posterLimit: number = 10;

  @Input()
  public poster_title: string | null = null;

  @Input()
  public type: Poster['type'] | null = null;

  @Input()
  public year: number | null = null;

  @Input()
  public countries: string[] | null = null;

  @Input()
  public genre: string[] | null = null;

  @Input()
  public language: string | null = null;

  @Input()
  public editor_pick: boolean | null = null;

  @Output()
  public collectionNameChange = new EventEmitter<string | null>();

  private selectedRandomCollectionId: number | null = null;

  protected posters: RelatedSection[] = [];

  protected isContentPage = false;

  @Input()
  public defaultCollectionNames: string[] | null = [
    'High-Tension Thrillers',
    'Films That Touch Your Heart',
    'Nordic Series',
    'Organised Crime',
    'Summer Times',
    'Noir Classics',
    'European Cinema',
  ];

  protected rowControls: Record<number, {
      canScrollLeft: boolean;
      canScrollRight: boolean;
    }> = {};

  @HostListener('window:resize')
  protected onWindowResize(): void {
    this.updateRowOpacities();
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.updateRowOpacities();
  }

  protected onMouseEnterCarousel() {
    const viewports =
      this.elementRef.nativeElement.querySelectorAll<HTMLElement>(
        '.row_viewport'
    );

    viewports.forEach((viewport) => {
      const rowId = Number(viewport.dataset['rowId']);

      if (Number.isFinite(rowId)) {
        this.updateRowControls(viewport, rowId);
      }
    });
  }

  protected scrollRow(viewport: HTMLElement, direction: number): void {
    viewport.scrollBy({
      left: direction * viewport.clientWidth * 0.85,
      behavior: 'smooth',
    });
  }

  protected updateRowControls(viewport: HTMLElement, rowId: number): void {
    const maxScrollLeft = viewport.scrollWidth - viewport.clientWidth;

    this.rowControls = {
      ...this.rowControls,
      [rowId]: {
        canScrollLeft: viewport.scrollLeft > 0,
        canScrollRight: viewport.scrollLeft < maxScrollLeft - 1,
      },
    };
  }

  protected updateRowOpacities(): void {
    const rows = Array.from(
      this.elementRef.nativeElement.querySelectorAll<HTMLElement>(
        '.row_block'
      )
    );

    const viewportCenter = window.innerHeight / 2;

    let focusedRow: HTMLElement | null = null;
    let minDistance = Infinity;

    for (const row of rows) {
      const rect = row.getBoundingClientRect();
      const center = (rect.top + rect.bottom) / 2;
      const distance = Math.abs(center - viewportCenter);

      if (distance < minDistance) {
        minDistance = distance;
        focusedRow = row;
      }
    }

    for (const row of rows) {
      row.style.opacity = row === focusedRow ? '1' : '0.40';
    }
  }

  constructor(
    private elementRef: ElementRef<HTMLElement>,
    private service: HttpService,
    private r: Router,
  ) {
    const currentPath = this.r.url.split(/[?#]/)[0];
    this.isContentPage = currentPath === '/content';
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.buildPosters();

    if (changes['collectionId']) {
      const collection = this.collectionId !== null
        ? this.service.getAllCollections().find(
          (item) => item.id === this.collectionId
        )
          : undefined;

          this.collectionNameChange.emit(
            collection?.name ?? null
          );
    }
  }

  private buildPosters(): void {

    const filteredPosters = this.service
    .getAllPosters()
    .filter((poster) => this.matchesPosterFilters(poster));

    const collections = this.service.getAllCollections();

    const filteredPosterIds = new Set(
      filteredPosters.map((poster) => poster.id)
    );

    const postersByCollection = new Map<number, Poster[]>(
      collections.map((collection) => [
        collection.id,
        this.service
        .getPostersByCollectionId(collection.id)
        .filter((poster) => filteredPosterIds.has(poster.id)),
      ])
    );

    const availableCollections = collections.filter(
      (collection) =>
      (postersByCollection.get(collection.id)?.length ?? 0) > 0
    );

    let collectionsToDisplay: Collection[] = [];

    if (this.collectionId !== null) {

      const selectedCollection = collections.find(
        (collection) => collection.id === this.collectionId
      );

      if (selectedCollection) {
        collectionsToDisplay = [selectedCollection];
      }

    } else if (this.defaultCollectionNames?.length) {

      const selectedCollections = this.defaultCollectionNames
      .map((name) =>
           collections.find((collection) => collection.name === name)
          )
          .filter(
            (collection): collection is Collection =>
            collection !== undefined
          );

          const uniqueCollections = [
            ...new Map(
              selectedCollections.map((collection) => [
                collection.id,
                collection,
              ])
            ).values(),
          ];

          collectionsToDisplay = uniqueCollections.filter(
            (collection) =>
            availableCollections.some(
              (available) => available.id === collection.id
            )
          );

    } else {

      let selectedCollection = availableCollections.find(
        (collection) =>
        collection.id === this.selectedRandomCollectionId
      );

      if (!selectedCollection && availableCollections.length > 0) {

        const randomIndex = Math.floor(
          Math.random() * availableCollections.length
        );

        selectedCollection = availableCollections[randomIndex];
      }

      this.selectedRandomCollectionId =
        selectedCollection?.id ?? null;

      if (selectedCollection) {
        collectionsToDisplay = [selectedCollection];
      }
    }

    const limitedCollections =
      this.rowLimit >= 0
        ? collectionsToDisplay.slice(0, this.rowLimit)
        : collectionsToDisplay;

    this.posters = limitedCollections.map((collection) => {

      const collectionPosters =
        postersByCollection.get(collection.id) ?? [];

      return {
        id: collection.id,
        related_head: collection.name,
        related_titles:
          this.posterLimit >= 0
            ? collectionPosters.slice(0, this.posterLimit)
            : collectionPosters,
      };
    });
  }

  private matchesPosterFilters(poster: Poster): boolean {
    const titleFilter = this.poster_title?.trim().toLowerCase();

    const matchesTitle =
      !titleFilter ||
      poster.poster_title.toLowerCase().includes(titleFilter);

    const matchesType =
      this.type === null ||
      this.type === undefined ||
      poster.type === this.type;

    const matchesYear =
      this.year === null ||
      this.year === undefined ||
      poster.year === this.year;

    const matchesCountries =
      !this.countries?.length ||
      this.countries.some((country) =>
        poster.countries.some(
          (posterCountry) =>
            posterCountry.trim().toLowerCase() === country.trim().toLowerCase()
        )
      );

    const matchesGenre =
      !this.genre?.length ||
      this.genre.some((genre) =>
        poster.genre.some(
          (posterGenre) =>
            posterGenre.trim().toLowerCase() === genre.trim().toLowerCase()
        )
      );

    const matchesLanguage =
      this.language === null ||
      this.language === undefined ||
      poster.language.trim().toLowerCase() === this.language.trim().toLowerCase();

    const matchesEditorPick =
      this.editor_pick === null ||
      this.editor_pick === undefined ||
      poster.editor_pick === this.editor_pick;

    return (
      matchesTitle &&
      matchesType &&
      matchesYear &&
      matchesCountries &&
      matchesGenre &&
      matchesLanguage &&
      matchesEditorPick
    );
  }
}
