import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { loadOrders } from '../store/actions/order.actions'
import { TripPreview } from '../cmps/TripPreview'
import { useScrollToTop } from '../customHooks/useScrollToTop'

export function Trips() {
    const user = useSelector(storeState => storeState.userModule.user)
    const orders = useSelector(storeState => storeState.orderModule.orders)

    const [view, setView] = useState('upcoming')
    const [isLoading, setIsLoading] = useState(true)
    const [hasError, setHasError] = useState(false)
    const [reloadCount, setReloadCount] = useState(0)

    const userId = user?._id

    useScrollToTop(userId)

    useEffect(() => {
        if (!userId) {
            setIsLoading(false)
            return
        }

        let isCurrent = true

        async function onLoadTrips() {
            setIsLoading(true)
            setHasError(false)

            try {
                await loadOrders({ buyerId: userId })
            } catch (err) {
                if (isCurrent) setHasError(true)
            } finally {
                if (isCurrent) setIsLoading(false)
            }
        }

        onLoadTrips()

        return () => {
            isCurrent = false
        }
    }, [userId, reloadCount])

    const now = new Date()

    const userOrders = orders.filter(order =>
        order.buyer?._id === userId
    )

    const displayedOrders = userOrders
        .filter(order => {
            const checkOut = new Date(`${order.checkOut}T00:00:00`)
            const isUpcoming = checkOut > now

            return view === 'upcoming' ? isUpcoming : !isUpcoming
        })
        .sort((a, b) =>
            view === 'upcoming'
                ? a.checkIn.localeCompare(b.checkIn)
                : b.checkIn.localeCompare(a.checkIn)
        )

    let content

    if (!userId) {
        content = (
            <div className="trips-message">
                <h2>Log in to view your trips</h2>
                <Link to="/auth/login">Log in</Link>
            </div>
        )
    } else if (isLoading) {
        content = <p role="status">Loading your trips...</p>
    } else if (hasError) {
        content = (
            <div className="trips-message">
                <p role="alert">Your trips could not be loaded.</p>

                <button
                    type="button"
                    onClick={() => setReloadCount(count => count + 1)}
                >
                    Try again
                </button>
            </div>
        )

    } else if (!userOrders.length) {
        content = (
            <div className="trips-message trips-empty">
                <img src="/icons/trips-empty.png" alt="" />

                <h2>Map out your next trip</h2>

                <p>
                    After you book a stay, come back here to view
                    your reservation details and status.
                </p>

                <Link to="/stay">Get started</Link>
            </div>
        )

    } else if (!displayedOrders.length) {
        content = (
            <div className="trips-message">
                <h2>
                    {view === 'upcoming'
                        ? 'No upcoming trips'
                        : 'No past trips'}
                </h2>

                <p>
                    {view === 'upcoming'
                        ? 'Time to find your next place to stay.'
                        : 'Your previous stays will appear here.'}
                </p>

                <Link to="/stay">Explore stays</Link>
            </div>
        )
    } else {
        content = (
            <ul className="trips-list">
                {displayedOrders.map(order => (
                    <li key={order._id}>
                        <TripPreview order={order} showStatus={view === 'upcoming'} />
                    </li>
                ))}
            </ul>
        )
    }

    return (
        <section className="trips-page">
            <h1>Trips</h1>

            {userId && userOrders.length > 0 && !isLoading && !hasError && (
                <nav className="trips-tabs" aria-label="Trip dates">
                    <button
                        type="button"
                        className={view === 'upcoming' ? 'active' : ''}
                        aria-pressed={view === 'upcoming'}
                        onClick={() => setView('upcoming')}
                    >
                        Upcoming
                    </button>

                    <button
                        type="button"
                        className={view === 'past' ? 'active' : ''}
                        aria-pressed={view === 'past'}
                        onClick={() => setView('past')}
                    >
                        Past
                    </button>
                </nav>
            )}

            {content}
        </section>
    )
}