import PropTypes from 'prop-types'
import { getStayGuestLabel } from '../services/stay/stay-search.service'

export function BookingSummary({
    stay,
    dateRange,
    guests,
    nightCount,
    totalPrice,
    compact = false,
}) {
    function formatDate(dateKey) {
        return new Date(`${dateKey}T12:00:00`).toLocaleDateString(
            'en-US',
            {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            }
        )
    }

    function formatPrice(price) {
        return `₪${price.toLocaleString('en-US', {
            maximumFractionDigits: 2,
        })}`
    }

    return (
        <div className="booking-summary-content">
            <div className="booking-stay">
                <img src={stay.imgUrl} alt="" />

                <div>
                    <h2>{stay.name}</h2>
                </div>
            </div>

            <div className="booking-summary-section">
                <h3>Dates</h3>
                <p>
                    {formatDate(dateRange.checkIn)}
                    {' – '}
                    {formatDate(dateRange.checkOut)}
                </p>
            </div>

            <div className="booking-summary-section">
                <h3>Guests</h3>
                <p>{getStayGuestLabel(guests)}</p>
            </div>

            {!compact && (
                <div className="booking-summary-section">
                    <h3>Price details</h3>

                    <div className="booking-price-row">
                        <span>
                            {nightCount} {nightCount === 1 ? 'night' : 'nights'}
                            {' × '}
                            {formatPrice(stay.price)}
                        </span>

                        <span>{formatPrice(totalPrice)}</span>
                    </div>
                </div>
            )}

            <div className="booking-total booking-price-row">
                <span>
                    Total <span className="booking-currency">ILS</span>
                </span>

                <span>{formatPrice(totalPrice)}</span>
            </div>
        </div>
    )
}

BookingSummary.propTypes = {
    stay: PropTypes.shape({
        name: PropTypes.string.isRequired,
        imgUrl: PropTypes.string.isRequired,
        price: PropTypes.number.isRequired,
    }).isRequired,
    dateRange: PropTypes.shape({
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
    }).isRequired,
    guests: PropTypes.shape({
        adults: PropTypes.number.isRequired,
        children: PropTypes.number,
        infants: PropTypes.number,
        pets: PropTypes.number,
    }).isRequired,
    nightCount: PropTypes.number.isRequired,
    totalPrice: PropTypes.number.isRequired,
    compact: PropTypes.bool,
}