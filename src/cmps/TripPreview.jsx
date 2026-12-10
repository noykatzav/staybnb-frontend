import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { getStayGuestLabel } from '../services/stay/stay-search.service'

const STATUS_LABELS = {
    pending: 'Pending',
    approved: 'Approved',
    declined: 'Declined',
}

export function TripPreview({ order, showStatus = true }) {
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

    return (
        <Link to={`/stay/${order.stay._id}`} className="trip-preview">
            <div className="trip-image">
                <img src={order.stay.imgUrl} alt="" />

                {showStatus && (
                    <span className={`trip-status ${order.status}`}>
                        <span aria-hidden="true" />
                        {STATUS_LABELS[order.status] || order.status}
                    </span>
                )}
            </div>

            <h2>{order.stay.name}</h2>

            <p>
                {formatDate(order.checkIn)}
                {' – '}
                {formatDate(order.checkOut)}
            </p>

            <p>{getStayGuestLabel(order.guests)}</p>

            <p className="trip-total">
                ₪{order.totalPrice.toLocaleString('en-US', {
                    maximumFractionDigits: 2,
                })} total
            </p>
        </Link>
    )
}

TripPreview.propTypes = {
    order: PropTypes.shape({
        stay: PropTypes.shape({
            _id: PropTypes.string.isRequired,
            name: PropTypes.string.isRequired,
            imgUrl: PropTypes.string.isRequired,
        }).isRequired,
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
        guests: PropTypes.object.isRequired,
        totalPrice: PropTypes.number.isRequired,
        status: PropTypes.string.isRequired,
    }).isRequired,
    showStatus: PropTypes.bool,

}