import Link from "next/link";
import type { NewsCategory } from "../../types/database";

interface CategoryNavProps {
  categories: NewsCategory[];
  activeSlug?: string;
}

export function CategoryNav({ categories, activeSlug }: CategoryNavProps) {
  return (
    <nav className="category-nav" aria-label="Article categories">
      <div className="category-nav__inner">
        <Link
          href="/"
          className={`category-pill${!activeSlug ? " category-pill--active" : ""}`}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/news/category/${cat.slug}`}
            className={`category-pill${activeSlug === cat.slug ? " category-pill--active" : ""}`}
          >
            {cat.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
