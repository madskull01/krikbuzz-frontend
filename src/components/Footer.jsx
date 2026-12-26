import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="site-footer">
      <Link aria-label="Krikbuzz Live home" className="footer-brand" to="/">Krikbuzz <span>LIVE</span></Link>
      <span>Live cricket, driven by the match data feed.</span>
      <span>© {new Date().getFullYear()} Krikbuzz</span>
    </footer>
  )
}

export default Footer
