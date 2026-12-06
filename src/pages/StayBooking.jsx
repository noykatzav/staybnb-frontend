import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useStay } from '../customHooks/useStay'
import { getFilterFromSearchParams, getStayGuestLabel } from '../services/stay/stay-search.service'
import { getNightCount, getStayDateLabel, getHostingDuration } from '../services/stay/util.service'
import { useState } from 'react'
import { addOrder } from '../store/actions/order.actions'
import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'

export function StayBooking() {
    const { stayId } = useParams()
    const [searchParams] = useSearchParams()
    const stay = useStay(stayId)

    const filterBy = getFilterFromSearchParams(searchParams)
    const nightCount = getNightCount(filterBy)
    const backTo = `/stay/${stayId}?${searchParams.toString()}`

    const [activeStep, setActiveStep] = useState(1)
    const [paymentTiming, setPaymentTiming] = useState('now')
    const [paymentMethod, setPaymentMethod] = useState('card')
    const [messageToHost, setMessageToHost] = useState('')
    const [isSavingOrder, setIsSavingOrder] = useState(false)
    const [savedOrder, setSavedOrder] = useState(null)

    if (!stay) return <p>Loading...</p>

    if (
        nightCount <= 0 ||
        filterBy.adults < 1 ||
        filterBy.adults + filterBy.children > stay.capacity
    ) {
        return (
            <section className="stay-booking">
                <p>Please select valid dates and guests before booking.</p>
                <Link to={backTo}>Back to stay</Link>
            </section>
        )
    }

    const totalPrice = stay.price * nightCount
    const hostingDuration = getHostingDuration(stay.host.hostingSince)

    function formatPrice(price) {
        return `₪${price.toLocaleString('en-US', {
            maximumFractionDigits: 2,
        })}`
    }

    async function onConfirmBooking() {
        if (isSavingOrder || savedOrder) return

        const guestCount = filterBy.adults + filterBy.children

        if (
            !Number.isFinite(nightCount) ||
            nightCount <= 0 ||
            filterBy.adults < 1 ||
            guestCount > stay.capacity
        ) {
            showErrorMsg('Please select valid dates and guests')
            return
        }

        const orderToAdd = {
            hostId: stay.host._id,
            stay: {
                _id: stay._id,
                name: stay.name,
                imgUrl: stay.imgUrls[0],
                price: stay.price,
            },
            checkIn: filterBy.checkIn,
            checkOut: filterBy.checkOut,
            guests: {
                adults: filterBy.adults,
                children: filterBy.children,
                infants: filterBy.infants,
                pets: filterBy.pets,
            },
            totalPrice,
            messageToHost: messageToHost.trim(),
            paymentTiming,
            paymentMethod,
        }

        try {
            setIsSavingOrder(true)

            const order = await addOrder(orderToAdd)

            setSavedOrder(order)
            showSuccessMsg('Reservation request sent')
        } catch (err) {
            showErrorMsg(err.message || 'Cannot create order')
        } finally {
            setIsSavingOrder(false)
        }
    }

    return (
        <section className="stay-booking">
            <header className="booking-heading">
                <Link
                    to={backTo}
                    className="booking-back"
                    aria-label="Back to stay"
                >
                    <img src="/icons/arrow-left.svg" alt="" />
                </Link>

                <h1>Request to book</h1>
            </header>

            <div className="booking-layout">
                <div className="booking-steps">
                    <section className={`booking-step${activeStep === 1 ? ' active' : ''}`}>
                        <h2>1. Choose when to pay</h2>

                        {activeStep === 1 && (
                            <div className="booking-step-content">
                                <label className="booking-payment-option">
                                    <span>Pay {formatPrice(totalPrice)} now</span>

                                    <input
                                        type="radio"
                                        name="paymentTiming"
                                        value="now"
                                        checked={paymentTiming === 'now'}
                                        onChange={ev => setPaymentTiming(ev.target.value)}
                                    />
                                </label>

                                <label className="booking-payment-option">
                                    <span>
                                        <span className="booking-payment-label">
                                            Pay {formatPrice(0)} now
                                            <span className="booking-payment-badge">
                                                No interest
                                            </span>
                                        </span>

                                        <span className="booking-payment-note">
                                            Pay {formatPrice(totalPrice)} before your stay.
                                            No extra fees.
                                        </span>
                                    </span>

                                    <input
                                        type="radio"
                                        name="paymentTiming"
                                        value="later"
                                        checked={paymentTiming === 'later'}
                                        onChange={ev => setPaymentTiming(ev.target.value)}
                                    />
                                </label>

                                <div className="booking-step-actions">
                                    <button
                                        type="button"
                                        className="booking-next-button"
                                        onClick={() => setActiveStep(2)}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>

                    <section className={`booking-step${activeStep === 2 ? ' active' : ''}`}>
                        <h2>2. Add a payment method</h2>

                        {activeStep === 2 && (
                            <div className="booking-step-content">
                                <label className="booking-payment-option">
                                    <span>Credit or debit card</span>

                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="card"
                                        checked={paymentMethod === 'card'}
                                        onChange={ev => setPaymentMethod(ev.target.value)}
                                    />
                                </label>

                                {paymentMethod === 'card' && (
                                    <div className="booking-card-fields">
                                        <div className="booking-card-number">
                                            <div className="booking-demo-field">
                                                1234 5678 9101 1121
                                            </div>

                                            <div className="booking-card-details">
                                                <div className="booking-demo-field">
                                                    12/27
                                                </div>

                                                <div className="booking-demo-field">
                                                    123
                                                </div>
                                            </div>
                                        </div>

                                        <div className="booking-demo-field">
                                            12345
                                        </div>

                                        <div className="booking-demo-field">
                                            Israel
                                        </div>
                                    </div>
                                )}

                                <label className="booking-payment-option">
                                    <span>Google Pay</span>

                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="googlePay"
                                        checked={paymentMethod === 'googlePay'}
                                        onChange={ev => setPaymentMethod(ev.target.value)}
                                    />
                                </label>

                                <div className="booking-step-actions">
                                    <button
                                        type="button"
                                        className="booking-next-button"
                                        onClick={() => setActiveStep(3)}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>

                    <section className={`booking-step${activeStep === 3 ? ' active' : ''}`}>
                        <h2>3. Message the host</h2>

                        {activeStep === 3 && (
                            <div className="booking-step-content">
                                <p className="booking-host-intro">
                                    Share why you're traveling, who's coming with you,
                                    and what you love about the space.
                                </p>

                                <div className="booking-host">
                                    <img src={stay.host.imgUrl} alt="" />

                                    <div>
                                        <p>{stay.host.fullname}</p>

                                        {hostingDuration && (
                                            <p className="booking-host-duration">
                                                {hostingDuration}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <textarea
                                    className="booking-host-message"
                                    aria-label="Message to the host"
                                    placeholder={`Hi ${stay.host.fullname}! I'll be visiting...`}
                                    value={messageToHost}
                                    onChange={ev => setMessageToHost(ev.target.value)}
                                    rows={3}
                                />

                                <div className="booking-step-actions">
                                    <button
                                        type="button"
                                        className="booking-next-button"
                                        onClick={() => setActiveStep(4)}
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>

                    {activeStep === 4 && (
                        <button
                            type="button"
                            className="booking-confirm-button"
                            onClick={onConfirmBooking}
                            disabled={isSavingOrder || Boolean(savedOrder)}
                        >
                            Confirm
                        </button>
                    )}
                </div>

                <aside
                    className="booking-summary"
                    aria-label="Reservation summary"
                >
                    <div className="booking-stay">
                        <img src={stay.imgUrls[0]} alt={stay.name} />

                        <div>
                            <h2>{stay.name}</h2>
                            <p>{stay.type} in {stay.loc.city}</p>
                        </div>
                    </div>

                    <div className="booking-summary-section">
                        <h3>Dates</h3>
                        <p>{getStayDateLabel(filterBy)}</p>
                    </div>

                    <div className="booking-summary-section">
                        <h3>Guests</h3>
                        <p>{getStayGuestLabel(filterBy)}</p>
                    </div>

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

                    <div className="booking-total booking-price-row">
                        <span>Total <span className="booking-currency">ILS</span></span>
                        <span>{formatPrice(totalPrice)}</span>
                    </div>
                </aside>
            </div>
        </section>
    )
}