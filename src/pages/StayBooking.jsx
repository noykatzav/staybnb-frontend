import { useParams, useSearchParams } from 'react-router-dom'
import { useStay } from '../customHooks/useStay'
import { getFilterFromSearchParams } from '../services/stay/stay-search.service'
import { getNightCount } from '../services/stay/util.service'

export function StayBooking() {
    const { stayId } = useParams()
    const [searchParams] = useSearchParams()
    const stay = useStay(stayId)

    const filterBy = getFilterFromSearchParams(searchParams)
    const nightCount = getNightCount(filterBy)
    const guestCount = filterBy.adults + filterBy.children

    if (!stay) return <p>Loading...</p>

    if (nightCount <= 0 || filterBy.adults < 1) {
        return <p>Please select valid dates and guests before booking.</p>
    }

    return (
        <section className="stay-checkout">
            <h1>Confirm reservation</h1>

            <h2>{stay.name}</h2>
            <p>{filterBy.checkIn} – {filterBy.checkOut}</p>
            <p>{guestCount} {guestCount === 1 ? 'guest' : 'guests'}</p>
            <p>{nightCount} {nightCount === 1 ? 'night' : 'nights'}</p>
            <p>Total: {(stay.price * nightCount).toLocaleString()}</p>
        </section>
    )
}