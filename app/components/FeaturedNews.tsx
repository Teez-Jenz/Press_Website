import Link from "next/link";
import Image from "next/image";
import type { News } from "../../types/database";
import { FiMessageSquare, FiUser, FiCalendar } from "react-icons/fi";
import { HiFire } from "react-icons/hi";

interface FeaturedNewsProps {
  article: News;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function FeaturedNews({ article }: FeaturedNewsProps) {
  const category = article.news_categories;
  const href = `/news/${article.slug}`;
  const categoryHref = category ? `/news/category/${category.slug}` : "#";

  return (
    <article className="featured-card">
      <Link href={href} className="featured-card__img-wrap">
        {article.image_url ? (
          <Image
            src={article.image_url}
            alt={article.title}
            fill
            priority
            className="featured-card__img"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div className="featured-card__img-placeholder" />
        )}
      </Link>

      <div className="featured-card__body">
        {category && (
          <Link href={categoryHref} className="featured-card__badge">
            {category.name}
          </Link>
        )}
        <Link href={href} className="featured-card__title">
          {article.title}
        </Link>
        {article.excerpt && (
          <p className="featured-card__excerpt">{article.excerpt}</p>
        )}
        <div className="featured-card__meta">
          {article.author && (
            <span className="featured-card__meta-item">
              <FiUser size={13} /> {article.author}
            </span>
          )}
          {article.published_at && (
            <span className="featured-card__meta-item">
              <FiCalendar size={13} /> {formatDate(article.published_at)}
            </span>
          )}
          <span className="featured-card__meta-item">
            <FiMessageSquare size={13} /> {article.comments_count ?? 0}
          </span>
          <span className="featured-card__meta-item views">
            <HiFire size={14} /> {article.views ?? 0}
          </span>
        </div>
      </div>
    </article>
  );
}
