import socialFacebook from '../assets/social-facebook.svg'
import socialInstagram from '../assets/social-instagram.svg'
import socialTwitch from '../assets/social-twitch.svg'
import socialYoutube from '../assets/social-youtube.svg'

const SOCIAL_LINKS = [
  { name: 'Instagram', href: 'https://instagram.com', icon: socialInstagram },
  { name: 'Facebook', href: 'https://facebook.com', icon: socialFacebook },
  { name: 'YouTube', href: 'https://youtube.com', icon: socialYoutube },
  { name: 'Twitch', href: 'https://twitch.tv', icon: socialTwitch },
]

/**
 * Social media icon bar rendered at the bottom of the homepage.
 */
export function FooterSocials() {
  return (
    <footer className="home-footer">
      <nav className="home-footer-icons" aria-label="Social media">
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            className="home-footer-link"
            aria-label={item.name}
          >
            <img src={item.icon} alt={item.name} />
          </a>
        ))}
      </nav>
    </footer>
  )
}
