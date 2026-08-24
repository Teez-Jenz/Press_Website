import Link from "next/link";
import Image from "next/image";
import type { News } from "../../types/database";
import { FiMessageSquare, FiUser, FiCalendar } from "react-icons/fi";
import { HiFire } from "react-icons/hi";

interface NewsCardProps {
  article: News;
  variant?: "default" | "horizontal" | "compact";
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function NewsCard({ article, variant = "default" }: NewsCardProps) {
  const category = article.news_categories;
  const href = `/news/${article.slug}`;
  const categoryHref = category ? `/news/category/${category.slug}` : "#";

  // Resolve author name from profiles or fallback to legacy text field
  const authorName =
    (article.profiles as any)?.display_name ??
    (article.profiles as any)?.full_name ??
    article.author ??
    null;

  if (variant === "horizontal") {
    return (
      <article className="news-card news-card--horizontal">
        {/* Image wrap — no nested links inside */}
        <div className="news-card__img-wrap news-card__img-wrap--rel">
          <Link href={href} className="news-card__img-link" aria-label={article.title}>
            {article.image_url ? (
              <Image
                src={article.image_url}
                alt={article.title}
                fill
                className="news-card__img"
                sizes="(max-width: 768px) 100vw, 300px"
              />
            ) : (
              <div className="news-card__img-placeholder" />
            )}
          </Link>
          {category && (
            <Link href={categoryHref} className="news-card__badge">
              {category.name}
            </Link>
          )}
        </div>
        <div className="news-card__body">
          <Link href={href} className="news-card__title">{article.title}</Link>
          {article.excerpt && (
            <p className="news-card__excerpt">{article.excerpt}</p>
          )}
          <div className="news-card__meta">
            {authorName && (
              <span className="news-card__meta-item">
                <FiUser size={12} /> {authorName}
              </span>
            )}
            {article.published_at && (
              <span className="news-card__meta-item">
                <FiCalendar size={12} /> {formatDate(article.published_at)}
              </span>
            )}
            <span className="news-card__meta-item">
              <FiMessageSquare size={12} /> {article.comments_count ?? 0}
            </span>
            <span className="news-card__meta-item views">
              <HiFire size={13} /> {article.views ?? 0}
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="news-card news-card--compact">
        <div className="news-card__img-wrap news-card__img-wrap--rel compact">
          <Link href={href} className="news-card__img-link" aria-label={article.title}>
            {article.image_url ? (
              <Image src={article.image_url} alt={article.title} fill className="news-card__img" sizes="80px" />
            ) : (
              <div className="news-card__img-placeholder" />
            )}
          </Link>
        </div>
        <div className="news-card__body">
          {category && <Link href={categoryHref} className="news-card__badge">{category.name}</Link>}
          <Link href={href} className="news-card__title sm">{article.title}</Link>
          <span className="news-card__meta-item">
            <FiCalendar size={11} /> {formatDate(article.published_at)}
          </span>
        </div>
      </article>
    );
  }

  // Default card
  return (
    <article className="news-card">
      {/* Image section — badge is a sibling of the image link, not nested inside it */}
      <div className="news-card__img-wrap news-card__img-wrap--rel">
        <Link href={href} className="news-card__img-link" aria-label={article.title}>
          {article.image_url ? (
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              className="news-card__img"
              sizes="(max-width: 768px) 100vw, 400px"
            />
          ) : (
            <div className="news-card__img-placeholder" />
          )}
        </Link>
        {category && (
          <Link href={categoryHref} className="news-card__badge">
            {category.name}
          </Link>
        )}
      </div>
      <div className="news-card__body">
        <Link href={href} className="news-card__title">{article.title}</Link>
        {article.excerpt && (
          <p className="news-card__excerpt">{article.excerpt}</p>
        )}
        <div className="news-card__meta">
          {authorName && (
            <span className="news-card__meta-item">
              <FiUser size={12} /> {authorName}
            </span>
          )}
          {article.published_at && (
            <span className="news-card__meta-item">
              <FiCalendar size={12} /> {formatDate(article.published_at)}
            </span>
          )}
          <span className="news-card__meta-item">
            <FiMessageSquare size={12} /> {article.comments_count ?? 0}
          </span>
          <span className="news-card__meta-item views">
            <HiFire size={13} /> {article.views ?? 0}
          </span>
        </div>
      </div>
    </article>
  );
}
