import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { fetchPublishedArticleBySlug, fetchSitemapArticles } from '@/lib/websiteApi';
import { formatArticleLocation, getCountryByCode } from '@/utils/newsFilter';
import { EditorialImage } from '@/components/EditorialImage';
import { BrandWordmark } from '@/components/BrandWordmark';
import { ArticleAnalyticsBeacon } from '@/components/ArticleAnalyticsBeacon';

export const revalidate = 300;
export const dynamicParams = true;

interface ArticlePageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const items = await fetchSitemapArticles();
  return items.slice(0, 50).map((item) => ({ id: item.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await fetchPublishedArticleBySlug(id);

  if (!result?.article) {
    return { title: 'Article Not Found' };
  }

  const { article } = result;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://worldbusiness360.com').replace(/\/+$/, '');
  const canonicalUrl = article.seo?.canonicalUrl || `${siteUrl}/articles/${article.id}`;
  const seoTitle = article.seo?.metaTitle || article.title;
  const seoDescription = article.seo?.metaDescription || article.excerpt;
  const ogImage = article.seo?.ogImageUrl || article.imageUrl;
  const imgAlt = article.seo?.imageAltText || article.imageCaption || article.title;

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: article.seo?.robotsIndex ?? true,
      follow: article.seo?.robotsFollow ?? true,
    },
    openGraph: {
      title: article.seo?.ogTitle || seoTitle,
      description: article.seo?.ogDescription || seoDescription,
      url: canonicalUrl,
      type: 'article',
      publishedTime: article.publishedAt,
      authors: [article.author],
      section: article.category,
      images: ogImage ? [{ url: ogImage, alt: imgAlt }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seo?.ogTitle || seoTitle,
      description: article.seo?.ogDescription || seoDescription,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { id } = await params;
  const result = await fetchPublishedArticleBySlug(id);

  if (!result?.article) {
    notFound();
  }

  const { article, relatedArticles } = result;
  const country = getCountryByCode(article.country);
  const countryName = country ? country.name : article.country;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://worldbusiness360.com').replace(/\/+$/, '');

  const articleJsonLd = article.seo?.jsonLd || {
    '@context': 'https://schema.org',
    '@type': article.seo?.schemaType || 'NewsArticle',
    headline: article.seo?.metaTitle || article.title,
    description: article.seo?.metaDescription || article.excerpt,
    image: article.imageUrl ? [article.imageUrl] : undefined,
    datePublished: article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author,
      jobTitle: article.authorRole,
    },
    publisher: {
      '@type': 'Organization',
      name: '360 Business',
      url: siteUrl,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': article.seo?.canonicalUrl || `${siteUrl}/articles/${article.id}`,
    },
    articleSection: article.category,
  };

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <ArticleAnalyticsBeacon articleSlug={article.id} articleTitle={article.title} />

      <header className="sticky top-0 z-40 bg-[#E52222] border-b border-[#B81616]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="360 Business Home"
            className="inline-flex items-center font-silk font-float-nav text-[1.85rem] leading-none font-medium tracking-wide text-white hover:text-[#0A0A0A] whitespace-nowrap"
          >
            <BrandWordmark size="header" />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 font-silk text-base font-semibold text-[#19130D] bg-[#FCF4DA] border border-[#19130D] rounded-none hover:bg-[#0A0A0A] hover:text-[#FCF4DA] transition-colors whitespace-nowrap"
          >
            <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>Back to Front Page</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <article className="bg-[#FCF4DA] border border-[#19130D] rounded-none px-6 sm:px-10 lg:px-14 py-8 sm:py-12">
          <div className="max-w-2xl mx-auto">
            <div className="flex flex-wrap items-center gap-x-2 text-xs tracking-wide text-[#6D5B45] mb-3">
              <span className="font-semibold text-[#B81616]">{formatArticleLocation(article)}</span>
              <span aria-hidden="true">·</span>
              <span>{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-figures">{article.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-figures">{article.readTimeMinutes} min read</span>
            </div>

            <h1 className="font-silk font-float-hero headline-balance text-3xl sm:text-[2.7rem] leading-[1.1] font-medium text-[#19130D]">
              {article.title}
            </h1>

            <p className="mt-4 silk-italic font-float-silk text-xl sm:text-[1.35rem] leading-snug text-[#4D3F2E]">
              {article.excerpt}
            </p>

            <div className="mt-5 pb-6 border-b border-[#CEB36B] text-sm text-[#4D3F2E]">
              By <span className="font-semibold text-[#19130D]">{article.author}</span>
              <span aria-hidden="true" className="mx-1.5">
                —
              </span>
              <span>{article.authorRole}</span>
            </div>
          </div>

          {article.imageUrl && (
            <figure className="my-8 max-w-3xl mx-auto">
              <div className="border border-[#CEB36B] rounded-none">
                <EditorialImage
                  src={article.imageUrl}
                  alt={article.title}
                  aspectClassName="aspect-[16/9]"
                />
              </div>
              {article.imageCaption && (
                <figcaption className="mt-2.5 text-xs italic text-[#6D5B45]">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          <div className="max-w-2xl mx-auto space-y-5 font-float-prose text-[1.1rem] leading-[1.82] text-[#19130D]">
            {article.body.map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:font-silk first-letter:text-[3.6rem] first-letter:font-medium first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.82] first-letter:text-[#B81616]'
                    : ''
                }
              >
                {paragraph}
              </p>
            ))}

            {article.pullQuote && (
              <blockquote className="my-8 py-6 border-y border-[#CEB36B] text-center">
                <p className="silk-italic font-float-silk text-2xl sm:text-[1.75rem] leading-snug text-[#19130D]">
                  “{article.pullQuote}”
                </p>
              </blockquote>
            )}
          </div>

          {relatedArticles.length > 0 && (
            <section className="mt-10 pt-8 border-t border-[#CEB36B]">
              <h2 className="font-silk text-2xl font-semibold text-[#19130D] mb-5">
                Further Reading
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {relatedArticles.map((related) => {
                  const relCountry = getCountryByCode(related.country)?.name ?? related.country;
                  return (
                    <Link
                      key={related.id}
                      href={`/articles/${related.id}`}
                      className="block text-left p-4 bg-[#F6E5AE] border border-[#CEB36B] rounded-none hover:border-[#19130D] transition-colors"
                    >
                      <div className="text-xs text-[#6D5B45] mb-1.5">
                        <span className="font-semibold text-[#B81616]">{relCountry}</span> ·{' '}
                        {related.category}
                      </div>
                      <p className="font-silk text-lg font-semibold leading-snug text-[#19130D]">
                        {related.title}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </article>
      </main>
    </div>
  );
}
