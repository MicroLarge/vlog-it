import bgCharacters from '../assets/bg-characters.svg'
import bgSelfiePhone from '../assets/bg-selfie-phone.svg'
import bgTurtle from '../assets/bg-turtle.svg'
import '../css/BackgroundArt.css'

/**
 * Non-interactive decorative Figma background artwork (turtle, characters, selfie phone).
 */
export function BackgroundArt({ variant = 'page' }) {
  return (
    <div className={`bg-art bg-art--${variant}`} aria-hidden="true">
      <img src={bgTurtle} alt="" className="bg-art-turtle" />
      <img src={bgCharacters} alt="" className="bg-art-characters" />
      <img src={bgSelfiePhone} alt="" className="bg-art-phone" />
    </div>
  )
}
