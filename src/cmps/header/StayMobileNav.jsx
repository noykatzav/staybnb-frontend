import { NavLink } from 'react-router-dom'

export function StayMobileNav() {
    return (
        <nav className="stay-mobile-nav" aria-label="Mobile navigation">
            <NavLink to="/stay" end>
                <span className="icon explore" aria-hidden="true" />
                <span>Explore</span>
            </NavLink>
            <button type="button" disabled aria-label="Wishlists unavailable">
                <span className="icon wishlists" aria-hidden="true" />
                <span>Wishlists</span>
            </button>
            <NavLink to="/trips">
                <span className="icon trips" aria-hidden="true" />
                <span>Trips</span>
            </NavLink>
            <NavLink to="/profile">
                <span className="icon profile" aria-hidden="true" />
                <span>Profile</span>
            </NavLink>
        </nav>
    )
}
