import { useEffect } from "react";
import {
  BRAND_NAME,
  DEFAULT_OG_IMAGE,
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_KEYWORDS,
  SITE_URL,
} from "../lib/site";

type SeoOptions = {
  title: string;
  description?: string;
  keywords?: string[];
  path?: string;
  image?: string;
  type?: "website" | "article";
  noIndex?: boolean;
};

const ensureMetaTag = (attribute: "name" | "property", key: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  return element;
};

const ensureLinkTag = (rel: string) => {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.rel = rel;
    document.head.appendChild(element);
  }
  return element;
};

const toAbsoluteUrl = (value: string) => {
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return new URL(value.startsWith("/") ? value : `/${value}`, SITE_URL).toString();
};

const usePageSeo = ({
  title,
  description = DEFAULT_SEO_DESCRIPTION,
  keywords = DEFAULT_SEO_KEYWORDS,
  path,
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noIndex = false,
}: SeoOptions) => {
  useEffect(() => {
    const canonicalPath = path ?? `${window.location.pathname}${window.location.search}`;
    const canonicalUrl = toAbsoluteUrl(canonicalPath);
    const imageUrl = toAbsoluteUrl(image);
    const robotsValue = noIndex ? "noindex, nofollow" : "index, follow";

    document.title = title.includes(BRAND_NAME) ? title : `${title} | ${BRAND_NAME}`;
    document.documentElement.lang = "en";

    ensureMetaTag("name", "description").content = description;
    ensureMetaTag("name", "keywords").content = keywords.join(", ");
    ensureMetaTag("name", "robots").content = robotsValue;
    ensureMetaTag("name", "twitter:card").content = "summary_large_image";
    ensureMetaTag("name", "twitter:title").content = document.title;
    ensureMetaTag("name", "twitter:description").content = description;
    ensureMetaTag("name", "twitter:image").content = imageUrl;

    ensureMetaTag("property", "og:title").content = document.title;
    ensureMetaTag("property", "og:description").content = description;
    ensureMetaTag("property", "og:type").content = type;
    ensureMetaTag("property", "og:url").content = canonicalUrl;
    ensureMetaTag("property", "og:image").content = imageUrl;
    ensureMetaTag("property", "og:site_name").content = BRAND_NAME;

    ensureLinkTag("canonical").href = canonicalUrl;
  }, [description, image, keywords, noIndex, path, title, type]);
};

export default usePageSeo;
