import PropTypes from 'prop-types'
import { Modal } from './Modal'
import { ReviewList } from './ReviewList'

export function ReviewsModal({ reviews, avgRate, onClose }) {
    return (
        <Modal onClose={onClose}>
            <div className="reviews-modal">
                {avgRate !== null && (
                    <h2 className="reviews-modal-rating">
                        <img src="/icons/star.svg" alt="" />
                        <span>{avgRate}</span>
                    </h2>
                )}

                <h3 className="reviews-modal-count">
                    {reviews.length}
                    {' '}
                    {reviews.length === 1 ? 'review' : 'reviews'}
                </h3>

                <ReviewList reviews={reviews} />
            </div>
        </Modal>
    )
}

ReviewsModal.propTypes = {
    reviews: PropTypes.array.isRequired,
    avgRate: PropTypes.string,
    onClose: PropTypes.func.isRequired,
}