import { useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'

export function StayMobileNav() {
    const user = useSelector(storeState => storeState.userModule.user)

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
            <NavLink to={user ? `/user/${user._id}` : '/auth/login'}>
                <span className="icon profile" aria-hidden="true" />
                <span>{user ? 'Profile' : 'Log in'}</span>
            </NavLink>
        </nav>
    )
}
