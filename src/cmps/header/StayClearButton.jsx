import PropTypes from 'prop-types'

export function StayClearButton({ label, onClick }) {
    return (
        <button type="button" className="stay-clear-button" onClick={onClick} aria-label={label}>
            <img src="/icons/close.svg" alt="" />
        </button>
    )
}

StayClearButton.propTypes = {
    label: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
}
