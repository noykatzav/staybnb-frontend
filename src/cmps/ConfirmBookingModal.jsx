import PropTypes from 'prop-types'
import { Modal } from './Modal'

export function ConfirmBookingModal({
    order,
    status,
    isSaving,
    onClose,
    onConfirm,
}) {
    const isApproval = status === 'approved'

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
        <Modal
            title={isApproval ? 'Confirm approval' : 'Confirm rejection'}
            onClose={onClose}
        >
            <div
                className="host-status-confirmation"
                aria-busy={isSaving}
            >
                <p className="confirmation-question">
                    Are you sure you want to{' '}
                    {isApproval ? 'approve' : 'decline'} this booking?
                </p>

                <p className="confirmation-listing">
                    {order.stay.name}
                </p>

                <p className="confirmation-dates">
                    {formatDate(order.checkIn)}
                    {' – '}
                    {formatDate(order.checkOut)}
                </p>

                <div className="confirmation-actions">
                    <button
                        type="button"
                        className="host-confirm-button secondary"
                        disabled={isSaving}
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="host-confirm-button primary"
                        disabled={isSaving}
                        onClick={onConfirm}
                    >
                        {isApproval ? 'Approve booking' : 'Decline booking'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

ConfirmBookingModal.propTypes = {
    order: PropTypes.shape({
        stay: PropTypes.shape({
            name: PropTypes.string.isRequired,
        }).isRequired,
        checkIn: PropTypes.string.isRequired,
        checkOut: PropTypes.string.isRequired,
    }).isRequired,
    status: PropTypes.oneOf(['approved', 'declined']).isRequired,
    isSaving: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onConfirm: PropTypes.func.isRequired,
}