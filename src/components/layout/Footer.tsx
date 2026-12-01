"use client";

import Link from "next/link";
import { storyblokEditable, type SbBlokData } from "@storyblok/react/rsc";

declare global {
  interface Window {
    Cookiebot?: {
      renew: () => void;
    };
  }
}

// Reopen the Cookiebot consent dialog; a no-op when the CMP is not loaded
const openCookiePreferences = (e: React.MouseEvent) => {
  e.preventDefault();
  window.Cookiebot?.renew();
};

// A footer link is editable in Storyblok as a nested blok with label / url /
// openNewTab fields. url accepts a plain string or a Storyblok link field.
type FooterLink = {
  label?: string;
  url?: string | { cached_url?: string; url?: string };
  openNewTab?: boolean;
};

type FooterBlok = SbBlokData & {
  // Rich text fields; layout pre-renders them and passes the HTML via props
  disclaimer?: unknown;
  links?: FooterLink[];
  // Plain string (multi-line text field) or rich text object
  bottomText?: string | unknown;
};

// Magic URL that renders the link as the Cookiebot preferences trigger
const COOKIE_PREFERENCES_URL = "cookie-preferences";

// Also treat a "#" link labelled "Cookie preferences" as the trigger, so the
// link works even when the URL field is left as "#"
const isCookiePreferencesLink = (link: FooterLink): boolean => {
  const url = resolveLinkUrl(link.url);
  if (url === COOKIE_PREFERENCES_URL) return true;
  return (
    url === "#" &&
    /cookie\s*preferences/i.test(link.label?.trim() || "")
  );
};

// Content shown until the "footer" story (or individual fields) exists in
// Storyblok. Mirrors the previously hardcoded footer.
const DEFAULT_DISCLAIMER = (
  <>
    This website is an information resource that is only for Australian residents. This website contains general educational information about eczema and is not intended to promote any prescription medicine. Treatment decisions should be made in consultation with a healthcare professional.<br />
    <strong>For medical emergencies please dial 000 immediately.</strong><br />
    You should report side effects to the Therapeutic Goods Administration (TGA) online at www.tga.gov.au/safety/reporting-problems.
  </>
);

const DEFAULT_BOTTOM_TEXT =
  "PRESCRIPTION-005734. Date of preparation October 2026\nArrotex Pharmaceuticals. 15/17 Chapel St, Cremorne VIC 3121. © 2026. Ph: 1800 195 055. Email: patient.safety@arrotex.com.au";

const DEFAULT_LINKS: FooterLink[] = [
  {
    label: "Contact us",
    url: "https://www.dbghealth.com.au/contact-us",
    openNewTab: true,
  },
  { label: "Terms of use", url: "#" },
  {
    label: "Privacy policy",
    url: "https://www.dbghealth.com.au/privacy-policy",
    openNewTab: true,
  },
  { label: "Cookie preferences", url: COOKIE_PREFERENCES_URL },
];

const resolveLinkUrl = (url: FooterLink["url"]): string => {
  if (typeof url === "string") return url;
  return url?.cached_url || url?.url || "";
};

export default function Footer({
  blok,
  disclaimerHtml,
  bottomTextHtml,
}: {
  blok: FooterBlok | null;
  disclaimerHtml?: string;
  bottomTextHtml?: string;
}) {
  const links = blok?.links?.length ? blok.links : DEFAULT_LINKS;

  return (
    <footer
      {...(blok ? storyblokEditable(blok) : {})}
      className="footer bg-grey pb-4 pt-5"
    >
      <div className="container pt-3">
        <div className="row align-items-center">
          <div className="col-12">
            <div className="footer-bottom-text">
              {disclaimerHtml ? (
                <span
                  dangerouslySetInnerHTML={{ __html: disclaimerHtml }}
                />
              ) : (
                DEFAULT_DISCLAIMER
              )}
            </div>
            <div className="footer-link pt-3">
              {links.map((link, i) => {
                const url = resolveLinkUrl(link.url);
                if (isCookiePreferencesLink(link)) {
                  return (
                    <a key={i} href="#" onClick={openCookiePreferences}>
                      {link.label || "Cookie preferences"}
                    </a>
                  );
                }
                const external = /^https?:\/\//.test(url);
                return (
                  <Link
                    key={i}
                    href={url || "#"}
                    target={link.openNewTab || external ? "_blank" : undefined}
                  >
                    {link.label || url}
                  </Link>
                );
              })}
            </div>
            <div className="footer-bottom-text pt-3">
              {bottomTextHtml ? (
                <span dangerouslySetInnerHTML={{ __html: bottomTextHtml }} />
              ) : typeof blok?.bottomText === "string" && blok.bottomText ? (
                blok.bottomText.split("\n").map((line, i, arr) => (
                  <span key={i}>
                    {line}
                    {i < arr.length - 1 && <br />}
                  </span>
                ))
              ) : (
                DEFAULT_BOTTOM_TEXT
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
