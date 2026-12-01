import heroViewfinder from '../assets/hero-viewfinder.svg'
import logoItHero from '../assets/logo-it-hero.svg'
import { BackgroundArt } from '../components/BackgroundArt'
import { FooterSocials } from '../components/FooterSocials'
import { useApp } from '../context/appContext'
import '../css/HomePage.css'

/**
 * Homepage matching Figma 15:94 (logged out) and 11016:410 (logged in) across all viewports.
 */
export function HomePage() {
  const { isLoggedIn } = useApp()

  return (
    <main className="home-page">
      <section className="home-hero" aria-label="Vlog IT Hero">
        <BackgroundArt variant="home-top" />

        <div className="home-viewfinder">
          <img
            src={heroViewfinder}
            alt=""
            className="home-viewfinder-frame"
            aria-hidden="true"
          />
          <div className="home-hero-center">
            <img
              src={logoItHero}
              alt="Logo Departamentul de IT"
              className="home-hero-logo"
            />
            <h1 className="home-hero-title">VLOGS</h1>
          </div>
        </div>
      </section>

      <section className="home-banner" aria-label="Mesaj de bun venit">
        <p className="home-banner-text">
          {isLoggedIn
            ? 'Ai intrat în cont! Hatz cu vlog'
            : 'Bine ai venit la platforma de vloguri a departamentului de IT!'}
        </p>
      </section>

      <section className="home-lower" aria-label="Comunitate și rețele sociale">
        <BackgroundArt variant="home-bottom" />
        <FooterSocials />
      </section>
    </main>
  )
}
