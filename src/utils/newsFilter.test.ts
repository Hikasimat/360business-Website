import test from 'node:test';
import assert from 'node:assert/strict';
import { NEWS_ARTICLES } from '../data/newsData';
import { WEEKLY_ARTICLES } from '../data/weeklyArticles';
import {
  COUNTRIES,
  FEATURED_COUNTRIES,
  NEWS_CATEGORIES,
  buildEditionHeading,
  countArticlesByCategory,
  filterNewsArticles,
  filterWeeklyArticles,
  formatArticleLocation,
  getCountryByCode,
  getRelatedArticles,
  partitionEditorialTiers,
} from './newsFilter';

test('every featured country and category combination has at least 2 articles', () => {
  for (const country of FEATURED_COUNTRIES) {
    for (const category of NEWS_CATEGORIES) {
      const matched = filterNewsArticles(NEWS_ARTICLES, {
        selectedCountry: country.code,
        selectedCategory: category,
        searchQuery: '',
      });
      assert.ok(
        matched.length >= 2,
        `Expected at least 2 articles for ${country.code} + ${category}, got ${matched.length}`
      );
      for (const article of matched) {
        assert.equal(article.country, country.code);
        assert.equal(article.category, category);
      }
    }
  }
});

test('filtering by country only returns exclusively that country across all categories', () => {
  const uaeOnly = filterNewsArticles(NEWS_ARTICLES, {
    selectedCountry: 'UAE',
    selectedCategory: null,
    searchQuery: '',
  });
  assert.equal(uaeOnly.length, 6);
  assert.ok(uaeOnly.every((a) => a.country === 'UAE'));
});

test('filtering by country AND category strictly intersects both constraints', () => {
  const jpTech = filterNewsArticles(NEWS_ARTICLES, {
    selectedCountry: 'JP',
    selectedCategory: 'Technology',
    searchQuery: '',
  });
  assert.equal(jpTech.length, 2);
  assert.ok(jpTech.every((a) => a.country === 'JP' && a.category === 'Technology'));
});

test('category counts respect the currently selected country', () => {
  const globalCounts = countArticlesByCategory(NEWS_ARTICLES, null);
  assert.equal(globalCounts.Industries, 12);
  assert.equal(globalCounts.Technology, 12);
  assert.equal(globalCounts.Economics, 12);

  const ukCounts = countArticlesByCategory(NEWS_ARTICLES, 'UK');
  assert.equal(ukCounts.Industries, 2);
  assert.equal(ukCounts.Technology, 2);
  assert.equal(ukCounts.Economics, 2);
});

test('partitionEditorialTiers splits lead, secondary, and dispatches with multi-country diversity', () => {
  const { lead, secondary, dispatches } = partitionEditorialTiers(NEWS_ARTICLES);
  assert.ok(lead !== null);
  assert.equal(secondary.length, 6);
  assert.equal(dispatches.length, NEWS_ARTICLES.length - 7);
  assert.ok(!secondary.some((a) => a.id === lead.id));
  assert.ok(!dispatches.some((a) => a.id === lead.id));

  const uniqueSecondaryCountries = new Set(secondary.map((a) => a.country));
  assert.equal(uniqueSecondaryCountries.size, 6);
});

test('buildEditionHeading formats headings accurately for all filter states', () => {
  assert.equal(buildEditionHeading(null, null), 'International Front Page');
  assert.equal(buildEditionHeading('UAE', null), 'United Arab Emirates Edition');
  assert.equal(buildEditionHeading(null, 'Economics'), 'Global Economics');
  assert.equal(buildEditionHeading('UAE', 'Technology'), 'United Arab Emirates — Technology');
});

test('getRelatedArticles excludes current article and prioritizes matching country', () => {
  const current = NEWS_ARTICLES[0];
  const related = getRelatedArticles(NEWS_ARTICLES, current, 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((a) => a.id !== current.id));
  assert.equal(related[0].country, current.country);
});

test('every featured country and category combination has a matching weekly article', () => {
  for (const country of FEATURED_COUNTRIES) {
    for (const category of NEWS_CATEGORIES) {
      const matched = filterWeeklyArticles(WEEKLY_ARTICLES, {
        selectedCountry: country.code,
        selectedCategory: category,
        searchQuery: '',
      });
      assert.ok(
        matched.length >= 1,
        `Expected weekly article for ${country.code} + ${category}, got ${matched.length}`
      );
      assert.ok(matched.every((a) => a.country === country.code && a.category === category));
    }
  }
});

test('global weekly articles interleave distinct countries at the front', () => {
  const globalWeekly = filterWeeklyArticles(WEEKLY_ARTICLES, {
    selectedCountry: null,
    selectedCategory: null,
    searchQuery: '',
  });
  const firstSixCountries = new Set(globalWeekly.slice(0, 6).map((a) => a.country));
  assert.equal(firstSixCountries.size, 6);
});

test('COUNTRIES includes all sovereign countries worldwide with unique codes', () => {
  assert.ok(COUNTRIES.length >= 190, `Expected at least 190 countries, got ${COUNTRIES.length}`);
  const uniqueCodes = new Set(COUNTRIES.map((c) => c.code));
  assert.equal(uniqueCodes.size, COUNTRIES.length);
  assert.equal(getCountryByCode('UAE')?.name, 'United Arab Emirates');
  assert.equal(getCountryByCode('IN')?.name, 'India');
  assert.equal(getCountryByCode('BR')?.name, 'Brazil');
});

test('formatArticleLocation formats city, state, and country cleanly without duplicating equal city/state', () => {
  assert.equal(formatArticleLocation({ country: 'UAE' }), 'United Arab Emirates');
  assert.equal(
    formatArticleLocation({ country: 'UAE', state: 'Dubai', city: 'Dubai' }),
    'Dubai, United Arab Emirates'
  );
  assert.equal(
    formatArticleLocation({ country: 'IN', state: 'Maharashtra', city: 'Mumbai' }),
    'Mumbai, Maharashtra, India'
  );
});

test('filterNewsArticles matches state and city in searchQuery', () => {
  const sample = [
    {
      ...NEWS_ARTICLES[0],
      id: 'loc-test-1',
      country: 'IN',
      state: 'Maharashtra',
      city: 'Mumbai',
    },
  ];
  assert.equal(
    filterNewsArticles(sample, {
      selectedCountry: 'IN',
      selectedCategory: null,
      searchQuery: 'Maharashtra',
    }).length,
    1
  );
  assert.equal(
    filterNewsArticles(sample, {
      selectedCountry: 'IN',
      selectedCategory: null,
      searchQuery: 'Mumbai',
    }).length,
    1
  );
});
