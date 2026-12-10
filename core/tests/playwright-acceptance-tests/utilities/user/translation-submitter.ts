// Copyright 2026 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Utility class for translation submitter.
 */

import {Locator, Page} from '@playwright/test';
import {Contributor} from './contributor';

const opportunityItemSelector = '.e2e-test-opportunity-list-item';
const opportunityItemHeadingSelector =
  '.e2e-test-opportunity-list-item-heading';
const opportunitySubHeadingSelector =
  '.e2e-test-opportunity-list-item-subheading';
const opportunityTranslateButtonSelector =
  '.e2e-test-opportunity-list-item-button';
const translateTextModalHeaderContainerSelector =
  '.e2e-test-translate-text-header-container';

const translateButtonClickAttempts = 3;
const translateModalTimeoutMsecs = 15000;

export class TranslationSubmitter extends Contributor {
  /**
   * Checks if the translation opportunity is present in the Translate Text tab.
   * @param {string} chapterName - The name of the chapter.
   * @param {string} storyName - The name of the story.
   * @returns {Promise<Locator | null>} The opportunity locator if found.
   */
  async expectTranslationOpportunityToBePresentInTranslateTextTab(
    chapterName: string,
    storyName: string
  ): Promise<Locator | null> {
    await this.page.waitForSelector(opportunityItemSelector, {
      state: 'visible',
    });

    const items = this.page.locator(opportunityItemSelector);
    const count = await items.count();
    for (let i = 0; i < count; i++) {
      const item = items.nth(i);
      const heading = (
        await item.locator(opportunityItemHeadingSelector).textContent()
      )?.trim();
      const subheading = (
        await item.locator(opportunitySubHeadingSelector).textContent()
      )?.trim();
      if (heading === chapterName && subheading === storyName) {
        return item;
      }
    }
    return null;
  }

  /**
   * Clicks on the translate button in the Translate Text tab.
   * @param {string} chapterName - The name of the chapter.
   * @param {string} storyName - The name of the story.
   */
  async clickOnTranslateButtonInTranslateTextTab(
    chapterName: string,
    storyName: string
  ): Promise<void> {
    for (let attempt = 1; attempt <= translateButtonClickAttempts; attempt++) {
      await this.page.mouse.move(0, 0);

      const opportunityItem =
        await this.expectTranslationOpportunityToBePresentInTranslateTextTab(
          chapterName,
          storyName
        );

      if (!opportunityItem) {
        throw new Error(
          `Opportunity item for chapter ${chapterName} and story ${storyName} not found.`
        );
      }

      const translateButton = opportunityItem.locator(
        opportunityTranslateButtonSelector
      );
      await translateButton.waitFor({state: 'visible'});
      await translateButton.click();

      try {
        await this.page.waitForSelector(
          translateTextModalHeaderContainerSelector,
          {state: 'visible', timeout: translateModalTimeoutMsecs}
        );
        return;
      } catch (error) {
        if (attempt === translateButtonClickAttempts) {
          throw error;
        }
      }
    }
  }
}

export const TranslationSubmitterFactory = (
  page: Page
): TranslationSubmitter => {
  return new TranslationSubmitter(page);
};
