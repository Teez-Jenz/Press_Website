import Link from "next/link";
import Image from "next/image";
import type { School, NewsCategory } from "../../types/database";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { FiMail, FiPhone, FiMapPin, FiGlobe } from "react-icons/fi";

interface FooterProps {
  school: School | null;
  categories: NewsCategory[];
}

const currentYear = new Date().getFullYear();

export function Footer({ school, categories }: FooterProps) {
  return (
    <footer className="footer">
      <div className="footer__inner">
        {/* Brand column */}
        <div className="footer__col footer__col--brand">
          {school?.logo_url && (
            <Image
              src={school.logo_url}
              alt={school.name}
              width={64}
              height={64}
              className="footer__logo"
            />
          )}
          <h2 className="footer__name">{school?.name ?? "The Press"}</h2>
          {school?.motto && <p className="footer__motto">{school.motto}</p>}
          {school?.description && (
            <p className="footer__desc">{school.description}</p>
          )}

          {/* Social links */}
          <div className="footer__social">
            {school?.facebook && (
              <a href={school.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="footer__social-link">
                <FaFacebookF size={15} />
              </a>
            )}
            {school?.instagram && (
              <a href={school.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="footer__social-link">
                <FaInstagram size={15} />
              </a>
            )}
            {school?.twitter && (
              <a href={school.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="footer__social-link">
                <FaXTwitter size={15} />
              </a>
            )}
            {school?.youtube && (
              <a href={school.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="footer__social-link">
                <FaYoutube size={15} />
              </a>
            )}
          </div>
        </div>

        {/* Categories column */}
        <div className="footer__col">
          <h3 className="footer__col-title">Sections</h3>
          <ul className="footer__links">
            <li><Link href="/" className="footer__link">Home</Link></li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link href={`/news/category/${cat.slug}`} className="footer__link">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact column */}
        <div className="footer__col">
          <h3 className="footer__col-title">Contact</h3>
          <ul className="footer__contact-list">
            {school?.address && (
              <li className="footer__contact-item">
                <FiMapPin size={14} />
                <span>{school.address}</span>
              </li>
            )}
            {school?.phone && (
              <li className="footer__contact-item">
                <FiPhone size={14} />
                <a href={`tel:${school.phone}`} className="footer__link">{school.phone}</a>
              </li>
            )}
            {school?.email && (
              <li className="footer__contact-item">
                <FiMail size={14} />
                <a href={`mailto:${school.email}`} className="footer__link">{school.email}</a>
              </li>
            )}
            {school?.website && (
              <li className="footer__contact-item">
                <FiGlobe size={14} />
                <a href={school.website} target="_blank" rel="noopener noreferrer" className="footer__link">
                  {school.website.replace(/^https?:\/\//, "")}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <p>© {currentYear} {school?.name ?? "The Press"}. All rights reserved.</p>
      </div>
    </footer>
  );
}
