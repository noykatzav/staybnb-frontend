import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import { loadOrders, updateOrderStatus } from '../store/actions/order.actions'
import { getStayGuestLabel } from '../services/stay/stay-search.service'
import { showErrorMsg } from '../services/event-bus.service'
import { ConfirmBookingModal } from '../cmps/ConfirmBookingModal'

const STATUS_FILTERS = ['all', 'pending', 'approved', 'declined']

const COLUMN_HEADINGS = [
    'Status',
    'Guests',
    'Check-in',
    'Checkout',
    'Booked',
    'Listing',
    'Total payout',
]

export function HostIndex() {
    const user = useSelector(storeState => storeState.userModule.user)
    const orders = useSelector(storeState => storeState.orderModule.orders)

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [isSavingStatus, setIsSavingStatus] = useState(false)
    const [statusFilter, setStatusFilter] = useState('all')
    const [pendingDecision, setPendingDecision] = useState(null)
    const [view, setView] = useState('gallery')
    const isGallery = view === 'gallery'

    const userId = user?._id

    const hostOrders = userId
        ? orders.filter(order => (order.hostId || order.host?._id) === userId)
        : []

    const approvedOrders = hostOrders.filter(order =>
        order.status === 'approved'
    )

    const pendingCount = hostOrders.filter(order =>
        order.status === 'pending'
    ).length

    const approvedTotal = approvedOrders.reduce((sum, order) =>
        sum + order.totalPrice, 0
    )

    const displayedOrders = statusFilter === 'all'
        ? hostOrders
        : hostOrders.filter(order => order.status === statusFilter)

    let content

    if (isLoading) {
        content = (
            <p className="host-empty" role="status">
                Loading reservations...
            </p>
        )
    } else if (error) {
        content = (
            <p className="host-empty" role="alert">
                {error}
            </p>
        )
    } else if (!displayedOrders.length) {
        content = (
            <p className="host-empty">
                No reservations found.
            </p>
        )
    } else {
        content = isGallery
            ? (
                <HostReservationGallery
                    orders={displayedOrders}
                    isSavingStatus={isSavingStatus}
                    onRequestDecision={onRequestDecision}
                    formatDate={formatDate}
                />
            )
            : (
                <HostReservationRows
                    orders={displayedOrders}
                    isSavingStatus={isSavingStatus}
                    onRequestDecision={onRequestDecision}
                    formatDate={formatDate}
                />
            )
    }

    useEffect(() => {
        if (!userId) {
            setIsLoading(false)
            return
        }

        let isCurrent = true

        async function onLoadOrders() {
            setIsLoading(true)
            setError('')

            try {
                await loadOrders({ hostId: userId })
            } catch (err) {
                if (isCurrent) setError('Cannot load reservations')
            } finally {
                if (isCurrent) setIsLoading(false)
            }
        }

        onLoadOrders()

        return () => {
            isCurrent = false
        }
    }, [userId])

    function onRequestDecision(order, status) {
        if (isSavingStatus || order.status !== 'pending') return
        if (!['approved', 'declined'].includes(status)) return

        setPendingDecision({ order, status })
    }

    function onCloseDecision() {
        if (isSavingStatus) return

        setPendingDecision(null)
    }

    async function onConfirmDecision() {
        if (!pendingDecision || isSavingStatus) return

        const { order, status } = pendingDecision

        try {
            setIsSavingStatus(true)
            await updateOrderStatus(order._id, status)
            setPendingDecision(null)
        } catch (err) {
            showErrorMsg(err.message || 'Cannot update reservation status')
        } finally {
            setIsSavingStatus(false)
        }
    }

    function formatDate(value) {
        if (!value) return '—'

        const date = typeof value === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(value)
            ? new Date(`${value}T12:00:00`)
            : new Date(value)

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
    }

    return (
        <section className="host-index">
            {!userId ? (
                <p>
                    <Link to="/auth/login">Log in</Link>
                    {' '}to view your reservations.
                </p>
            ) : (
                <>
                    <section className="host-stats" aria-label="Reservations overview">
                        <article>
                            <img className="stat-icon" src="/icons/coins.png" alt="" />
                            <div className="stat-content">
                                <strong>₪{approvedTotal.toLocaleString('en-US')}</strong>
                                <span>Approved reservations total</span>
                            </div>
                        </article>

                        <article>
                            <img className="stat-icon" src="/icons/calendar-date.svg" alt="" />
                            <div className="stat-content">
                                <strong>{hostOrders.length}</strong>
                                <span>Total reservations</span>
                            </div>
                        </article>

                        <article>
                            <img className="stat-icon" src="/icons/clock.svg" alt="" />
                            <div className="stat-content">
                                <strong>{pendingCount}</strong>
                                <span>Pending requests</span>
                            </div>
                        </article>

                        <article>
                            <img className="stat-icon" src="/icons/check-circle.svg" alt="" />
                            <div className="stat-content">
                                <strong>{approvedOrders.length}</strong>
                                <span>Approved reservations</span>
                            </div>
                        </article>
                    </section>

                    <div className="heading">
                        <h1>Reservations</h1>

                        <div className="view-options" aria-label="Reservation view">
                            <button
                                type="button"
                                className={isGallery ? 'active' : ''}
                                onClick={() => setView('gallery')}
                                aria-pressed={isGallery}
                            >
                                Gallery
                            </button>

                            <button
                                type="button"
                                className={!isGallery ? 'active' : ''}
                                onClick={() => setView('table')}
                                aria-pressed={!isGallery}
                            >
                                Table
                            </button>
                        </div>
                    </div>

                    <div className="host-filters" aria-label="Reservation status">
                        {STATUS_FILTERS.map(status => (
                            <button
                                key={status}
                                type="button"
                                className={statusFilter === status ? 'active' : ''}
                                aria-pressed={statusFilter === status}
                                onClick={() => setStatusFilter(status)}
                            >
                                {status}
                            </button>
                        ))}
                    </div>

                    {content}

                    {pendingDecision && (
                        <ConfirmBookingModal
                            order={pendingDecision.order}
                            status={pendingDecision.status}
                            isSaving={isSavingStatus}
                            onClose={onCloseDecision}
                            onConfirm={onConfirmDecision}
                        />
                    )}
                </>
            )}
        </section>
    )
}

function HostReservationGallery({
    orders,
    isSavingStatus,
    onRequestDecision,
    formatDate
}) {

    return (
        <div className="host-reservation-cards">
            {orders.map(order => (
                <article
                    className="host-reservation-card"
                    key={order._id}
                >
                    <div className="host-reservation-card-image">
                        {order.stay.imgUrl && (
                            <img
                                src={order.stay.imgUrl}
                                alt={order.stay.name}
                            />
                        )}

                        <span
                            className={`host-reservation-card-status ${order.status}`}>
                            <span aria-hidden="true" />
                            {order.status}
                        </span>
                    </div>

                    <div className="host-reservation-card-content">
                        <h2>{order.stay.name}</h2>

                        <div className="host-reservation-card-guest">
                            {order.buyer.imgUrl && (
                                <img
                                    src={order.buyer.imgUrl}
                                    alt=""
                                />
                            )}

                            <div>
                                <strong>
                                    {order.buyer.fullname}
                                </strong>

                                <span>
                                    {getStayGuestLabel(order.guests)}
                                </span>
                            </div>
                        </div>

                        <div className="host-reservation-card-dates">
                            <div>
                                <strong>Check-in</strong>
                                <span>{formatDate(order.checkIn)}</span>
                            </div>

                            <div>
                                <strong>Checkout</strong>
                                <span>{formatDate(order.checkOut)}</span>
                            </div>
                        </div>

                        <div className="host-reservation-card-booked">
                            Booked: {formatDate(order.createdAt)}
                        </div>

                        <div className="host-reservation-card-payout">
                            <strong>Total payout</strong>
                            <strong>
                                ₪{order.totalPrice.toLocaleString('en-US')}
                            </strong>
                        </div>

                        {order.status === 'pending' && (
                            <div className="host-reservation-card-actions">
                                <button
                                    type="button"
                                    className="approve-btn"
                                    disabled={isSavingStatus}
                                    onClick={() =>
                                        onRequestDecision(order, 'approved')
                                    }
                                >
                                    Approve
                                </button>

                                <button
                                    type="button"
                                    className="reject-btn"
                                    disabled={isSavingStatus}
                                    onClick={() =>
                                        onRequestDecision(order, 'declined')
                                    }
                                >
                                    Reject
                                </button>
                            </div>
                        )}
                    </div>
                </article>
            ))}
        </div>
    )
}

function HostReservationRows({
    orders,
    isSavingStatus,
    onRequestDecision,
    formatDate
}) {
    return (
        <div className="host-orders-scroll">
            <div
                className="host-orders-grid"
                role="table"
                aria-label="Reservations"
            >
                <div role="rowgroup">
                    <div
                        className="host-orders-row host-orders-heading"
                        role="row"
                    >
                        {COLUMN_HEADINGS.map(heading => (
                            <div role="columnheader" key={heading}>
                                {heading}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="host-orders-body" role="rowgroup">
                    {orders.map(order => (
                        <div
                            className="host-orders-row"
                            role="row"
                            key={order._id}
                        >
                            <div role="cell">
                                {order.status === 'pending' ? (
                                    <select
                                        className="host-status-select"
                                        aria-label={`Decision for ${order.stay.name}`}
                                        value="pending"
                                        disabled={isSavingStatus}
                                        onChange={ev =>
                                            onRequestDecision(
                                                order,
                                                ev.target.value
                                            )
                                        }
                                    >
                                        <option value="pending" disabled>
                                            Pending
                                        </option>
                                        <option value="approved">
                                            Approve
                                        </option>
                                        <option value="declined">
                                            Decline
                                        </option>
                                    </select>
                                ) : (
                                    <span
                                        className="host-status"
                                        data-status={order.status}
                                    >
                                        {order.status}
                                    </span>
                                )}
                            </div>

                            <div role="cell">
                                <div
                                    className="host-guest"
                                    title={order.buyer.fullname}
                                >
                                    {order.buyer.imgUrl && (
                                        <img
                                            src={order.buyer.imgUrl}
                                            alt=""
                                        />
                                    )}

                                    <span>
                                        {getStayGuestLabel(order.guests)}
                                    </span>
                                </div>
                            </div>

                            <div role="cell">
                                {formatDate(order.checkIn)}
                            </div>

                            <div role="cell">
                                {formatDate(order.checkOut)}
                            </div>

                            <div role="cell">
                                {formatDate(order.createdAt)}
                            </div>

                            <div role="cell">
                                {order.stay.name}
                            </div>

                            <div role="cell">
                                ₪{order.totalPrice.toLocaleString('en-US')}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}