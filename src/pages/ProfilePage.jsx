import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'

import { showErrorMsg, showSuccessMsg } from '../services/event-bus.service'
import { logout } from '../store/actions/user.actions'

export function ProfilePage() {
    const location = useLocation()
    const user = useSelector(storeState => storeState.userModule.user)

    async function onLogout() {
        try {
            await logout()
            showSuccessMsg('Logged out')
        } catch (err) {
            showErrorMsg('Could not log out')
        }
    }

    return (
        <section className="profile-page">
            <h1>Profile</h1>

            {user ? (
                <>
                    <div className="user-info">
                        <img src={user.imgUrl || '/icons/user-circle-mobile.svg'} alt="" />
                        <span>{user.fullname}</span>
                    </div>

                    <nav className="actions" aria-label="Account actions">
                        <Link className="btn-host" to="/hosting/reservations">Switch to hosting</Link>
                        <button className="btn-logout" type="button" onClick={onLogout}>Log out</button>
                    </nav>
                </>
            ) : (
                <>
                    <p>Log in or sign up to manage your account and trips.</p>

                    <nav className="actions" aria-label="Account actions">
                        <Link className="btn-login" to="/auth/login" state={{ backgroundLocation: location }}>Log in</Link>
                        <Link className="btn-signup" to="/auth/signup" state={{ backgroundLocation: location }}>Sign up</Link>
                    </nav>
                </>
            )}
        </section>
    )
}
