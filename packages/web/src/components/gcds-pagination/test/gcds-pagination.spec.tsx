import { newSpecPage } from '@stencil/core/testing';
import { GcdsPagination } from '../gcds-pagination';

describe('gcds-pagination', () => {
  it('render simple label - English', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="simple"
        previous-href="#previous"
        previous-label="Previous label"
        next-href="#next"
        next-label="Next label"
        lang="en"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination display="simple" lang="en" next-href="#next" next-label="Next label" previous-href="#previous" previous-label="Previous label" role="navigation">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <ul class="gcds-pagination-simple">
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Previous: Previous label" href="#previous" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-left" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                    Previous
                  </div>
                  <span>
                    Previous label
                  </span>
                </a>
              </li>
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Next: Next label" href="#next" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-right" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                    Next
                  </div>
                  <span>
                    Next label
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });

  it('render simple no label - English', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="simple"
        previous-href="#previous"
        next-href="#next"
        lang="en"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination display="simple" lang="en" next-href="#next" previous-href="#previous" role="navigation">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <ul class="gcds-pagination-simple">
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Previous" href="#previous" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-left" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                    Previous
                  </div>
                  <span>
                  </span>
                </a>
              </li>
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Next" href="#next" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-right" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                    Next
                  </div>
                  <span>
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });

  it('render simple label - French', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="simple"
        previous-href="#previous"
        previous-label="Previous label"
        next-href="#next"
        next-label="Next label"
        lang="fr"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination display="simple" lang="fr" next-href="#next" next-label="Next label" previous-href="#previous" previous-label="Previous label" role="navigation">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <ul class="gcds-pagination-simple">
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Précédent : Previous label" href="#previous" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-left" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                  Précédent
                  </div>
                  <span>
                    Previous label
                  </span>
                </a>
              </li>
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Suivant : Next label" href="#next" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-right" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                    Suivant
                  </div>
                  <span>
                    Next label
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });

  it('render simple no label - French', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="simple"
        previous-href="#previous"
        next-href="#next"
        lang="fr"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination display="simple" lang="fr" next-href="#next" previous-href="#previous" role="navigation">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <ul class="gcds-pagination-simple">
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Précédent" href="#previous" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-left" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                    Précédent
                  </div>
                  <span>
                  </span>
                </a>
              </li>
              <li class="gcds-pagination-simple-listitem">
                <a aria-label="Suivant" href="#next" tabindex="0">
                  <gcds-icon margin-right="150" name="chevron-right" size="h6"></gcds-icon>
                  <div class="gcds-pagination-simple-text">
                    Suivant
                  </div>
                  <span>
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });

  it('render list - under 10 items - English', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="list"
        current-page="5"
        total-pages="9"
        label="Search results"
        lang="en"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination aria-label="Search results" current-page="5" display="list" label="Search results" lang="en" role="navigation" total-pages="9">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <div>
              <ul class="gcds-pagination-list">
                <li class="list-btn-prev">
                  <a aria-label="Previous: Page 4 of 9" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Previous</span>
                  </a>
                </li>
                <li>
                  <a aria-label="Page 1 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    1
                  </a>
                </li>
                <li class="collapse-left-1">
                  <a aria-label="Page 2 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    2
                  </a>
                </li>
                <li class="collapse-left-1">
                  <a aria-label="Page 3 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    3
                  </a>
                </li>
                <li>
                  <a aria-label="Page 4 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    4
                  </a>
                </li>
                <li>
                  <a aria-current="page" aria-label="Page 5 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    5
                  </a>
                </li>
                <li>
                  <a aria-label="Page 6 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    6
                  </a>
                </li>
                <li class="collapse-right-1">
                  <a aria-label="Page 7 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    7
                  </a>
                </li>
                <li class="collapse-right-1">
                  <a aria-label="Page 8 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    8
                  </a>
                </li>
                <li>
                  <a aria-label="Page 9 of 9 of Search results" href="javascript:void(0)" tabindex="0">
                    9
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Next: Page 6 of 9" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <span>Next</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
              <ul class="gcds-pagination-list-mobile-prevnext">
                <li class="list-btn-prev">
                  <a aria-label="Previous: Page 4 of 9" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Previous</span>
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Next: Page 6 of 9" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <span>Next</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });

  it('render list - 20 items - English', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="list"
        current-page="10"
        total-pages="20"
        label="Search results"
        lang="en"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination aria-label="Search results" current-page="10" display="list" label="Search results" lang="en" role="navigation" total-pages="20">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <div>
              <ul class="gcds-pagination-list">
                <li class="list-btn-prev">
                  <a aria-label="Previous: Page 9 of 20" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Previous</span>
                  </a>
                </li>
                <li>
                  <a aria-label="Page 1 of 20 of Search results" href="javascript:void(0)" tabindex="0">
                    1
                  </a>
                </li>
                <li aria-hidden="true" class="list-ellipsis-left">
                  <span class="gcds-pagination-list-ellipses">
                    …
                  </span>
                </li>
                <li class="collapse-left-1">
                  <a aria-label="Page 8 of 20 of Search results" href="javascript:void(0)" tabindex="0">
                    8
                  </a>
                </li>
                <li>
                  <a aria-label="Page 9 of 20 of Search results" href="javascript:void(0)" tabindex="0">
                    9
                  </a>
                </li>
                <li>
                  <a aria-current="page" aria-label="Page 10 of 20 of Search results" href="javascript:void(0)" tabindex="0">
                    10
                  </a>
                </li>
                <li>
                  <a aria-label="Page 11 of 20 of Search results" href="javascript:void(0)" tabindex="0">
                    11
                  </a>
                </li>
                <li class="collapse-right-1">
                  <a aria-label="Page 12 of 20 of Search results" href="javascript:void(0)" tabindex="0">
                    12
                  </a>
                </li>
                <li aria-hidden="true" class="list-ellipsis-right">
                  <span class="gcds-pagination-list-ellipses">
                    …
                  </span>
                </li>
                <li>
                  <a aria-label="Page 20 of 20 of Search results" href="javascript:void(0)" tabindex="0">
                    20
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Next: Page 11 of 20" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <span>Next</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
              <ul class="gcds-pagination-list-mobile-prevnext">
                <li class="list-btn-prev">
                  <a aria-label="Previous: Page 9 of 20" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Previous</span>
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Next: Page 11 of 20" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <span>Next</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });

  it('render list - under 10 items - French', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="list"
        current-page="5"
        total-pages="9"
        label="Search results"
        lang="fr"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination aria-label="Search results" current-page="5" display="list" label="Search results" lang="fr" role="navigation" total-pages="9">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <div>
              <ul class="gcds-pagination-list">
                <li class="list-btn-prev">
                  <a aria-label="Précédent : page 4 sur 9" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Précédent</span>
                  </a>
                </li>
                <li>
                  <a aria-label="Page 1 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    1
                  </a>
                </li>
                <li class="collapse-left-1">
                  <a aria-label="Page 2 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    2
                  </a>
                </li>
                <li class="collapse-left-1">
                  <a aria-label="Page 3 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    3
                  </a>
                </li>
                <li>
                  <a aria-label="Page 4 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    4
                  </a>
                </li>
                <li>
                  <a aria-current="page" aria-label="Page 5 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    5
                  </a>
                </li>
                <li>
                  <a aria-label="Page 6 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    6
                  </a>
                </li>
                <li class="collapse-right-1">
                  <a aria-label="Page 7 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    7
                  </a>
                </li>
                <li class="collapse-right-1">
                  <a aria-label="Page 8 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    8
                  </a>
                </li>
                <li>
                  <a aria-label="Page 9 sur 9 des Search results" href="javascript:void(0)" tabindex="0">
                    9
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Suivant : page 6 sur 9" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <span>Suivant</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
              <ul class="gcds-pagination-list-mobile-prevnext">
                <li class="list-btn-prev">
                  <a aria-label="Précédent : page 4 sur 9" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Précédent</span>
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Suivant : page 6 sur 9" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <span>Suivant</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });

  it('render list - 20 items - French', async () => {
    const page = await newSpecPage({
      components: [GcdsPagination],
      html: `
      <gcds-pagination
        display="list"
        current-page="10"
        total-pages="20"
        label="Search results"
        lang="fr"
      ></gcds-pagination>`,
    });
    expect(page.root).toEqualHtml(`
      <gcds-pagination aria-label="Search results" current-page="10" display="list" label="Search results" lang="fr" role="navigation" total-pages="20">
        <mock:shadow-root>
          <div class="gcds-pagination">
            <div>
              <ul class="gcds-pagination-list">
                <li class="list-btn-prev">
                  <a aria-label="Précédent : page 9 sur 20" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Précédent</span>
                  </a>
                </li>
                <li>
                  <a aria-label="Page 1 sur 20 des Search results" href="javascript:void(0)" tabindex="0">
                    1
                  </a>
                </li>
                <li aria-hidden="true" class="list-ellipsis-left">
                  <span class="gcds-pagination-list-ellipses">
                    …
                  </span>
                </li>
                <li class="collapse-left-1">
                  <a aria-label="Page 8 sur 20 des Search results" href="javascript:void(0)" tabindex="0">
                    8
                  </a>
                </li>
                <li>
                  <a aria-label="Page 9 sur 20 des Search results" href="javascript:void(0)" tabindex="0">
                    9
                  </a>
                </li>
                <li>
                  <a aria-current="page" aria-label="Page 10 sur 20 des Search results" href="javascript:void(0)" tabindex="0">
                    10
                  </a>
                </li>
                <li>
                  <a aria-label="Page 11 sur 20 des Search results" href="javascript:void(0)" tabindex="0">
                    11
                  </a>
                </li>
                <li class="collapse-right-1">
                  <a aria-label="Page 12 sur 20 des Search results" href="javascript:void(0)" tabindex="0">
                    12
                  </a>
                </li>
                <li aria-hidden="true" class="list-ellipsis-right">
                  <span class="gcds-pagination-list-ellipses">
                    …
                  </span>
                </li>
                <li>
                  <a aria-label="Page 20 sur 20 des Search results" href="javascript:void(0)" tabindex="0">
                    20
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Suivant : page 11 sur 20" class="gcds-pagination-end-button" href="javascript:void(0)" tabindex="0">
                    <span>Suivant</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
              <ul class="gcds-pagination-list-mobile-prevnext">
                <li class="list-btn-prev">
                  <a aria-label="Précédent : page 9 sur 20" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <gcds-icon margin-right="150" name="chevron-left"></gcds-icon>
                    <span>Précédent</span>
                  </a>
                </li>
                <li class="list-btn-next">
                  <a aria-label="Suivant : page 11 sur 20" class="gcds-pagination-end-button-mobile" href="javascript:void(0)" tabindex="0">
                    <span>Suivant</span>
                    <gcds-icon margin-left="150" name="chevron-right"></gcds-icon>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </mock:shadow-root>
      </gcds-pagination>
    `);
  });
});
