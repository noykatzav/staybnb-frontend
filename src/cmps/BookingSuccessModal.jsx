import PropTypes from 'prop-types'
import { Modal } from './Modal'
import { BookingSummary } from './BookingSummary'
import { getNightCount } from '../services/stay/util.service'

export function BookingSuccessModal({ order, onGoToTrips }) {
    return (
        <Modal title="Request sent" onClose={onGoToTrips}>
            <div className="booking-success">
                <p className="booking-success-message">
                    Your reservation request is waiting for the host’s approval.
                </p>

                <BookingSummary
                    stay={order.stay}
                    dateRange={order}
                    guests={order.guests}
                    nightCount={getNightCount(order)}
                    totalPrice={order.totalPrice}
                    compact
                />

                <button
                    type="button"
                    className="booking-trips-button"
                    onClick={onGoToTrips}
                >
                    Go to Trips
                </button>
            </div>
        </Modal>
    )
}

BookingSuccessModal.propTypes = {
    order: PropTypes.object.isRequired,
    onGoToTrips: PropTypes.func.isRequired,
}