const socials = [
  { name: "Facebook", href: "https://www.facebook.com/hyprevofb/", icon: "facebook" },
  { name: "Instagram", href: "https://www.instagram.com/hyprEVO/", icon: "instagram" },
  { name: "Twitter", href: "https://twitter.com/hyprevo", icon: "twitter" },
  { name: "YouTube", href: "https://www.youtube.com/channel/UCRS9SseT4i-HjezhEKMX2Sg", icon: "youtube" },
] as const;

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <ul className="footer-social">
        {socials.map((item) => (
          <li key={item.name}>
            <a href={item.href} target="_blank" rel="noopener noreferrer" title={`hyprEVO: ${item.name}`}>
              <SocialIcon name={item.icon} />
              <span className="sr-only">{item.name}</span>
            </a>
          </li>
        ))}
      </ul>
      <p>©{year} hyprEVO, All rights reserved. Always Evolving.</p>
      <img src="/icon.svg" alt="" />
    </footer>
  );
}

function SocialIcon({ name }: { name: (typeof socials)[number]["icon"] }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {name === "facebook" && (
        <path
          className="solid"
          transform="translate(1.2 0.2)"
          d="M14.5 4.5h-2a3.5 3.5 0 0 0-3.5 3.5v2H7v2.8h2V19h2.8v-6.2h2.1l.4-2.8h-2.5V8.2c0-.4.3-.7.7-.7h1.8V4.5z"
        />
      )}
      {name === "instagram" && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <circle cx="12" cy="12" r="3.5" />
          <circle cx="17.2" cy="6.8" r="0.8" className="solid" />
        </>
      )}
      {name === "twitter" && (
        <>
          <path d="M5 5l14 14" />
          <path d="M19 5 5 19" />
        </>
      )}
      {name === "youtube" && (
        <>
          <rect x="3" y="6" width="18" height="12" rx="3" />
          <path className="solid" d="M10 9.5v5l5-2.5z" />
        </>
      )}
    </svg>
  );
}
