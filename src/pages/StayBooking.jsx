import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useStay } from '../customHooks/useStay'
import { getFilterFromSearchParams } from '../services/stay/stay-search.service'
import { getNightCount, getHostingDuration } from '../services/stay/util.service'
import { useState } from 'react'
import { addOrder } from '../store/actions/order.actions'
import { showErrorMsg } from '../services/event-bus.service'
import { BookingSummary } from '../cmps/BookingSummary'
import { BookingSuccessModal } from '../cmps/BookingSuccessModal'
import { useScrollToTop } from '../customHooks/useScrollToTop'
import { useSelector } from 'react-redux'

export function StayBooking() {
    const { stayId } = useParams()
    useScrollToTop(stayId)
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const stay = useStay(stayId)

    const filterBy = getFilterFromSearchParams(searchParams)
    const nightCount = getNightCount(filterBy)
    const backTo = `/stay/${stayId}?${searchParams.toString()}`

    const [paymentTiming, setPaymentTiming] = useState('now')
    const [paymentMethod, setPaymentMethod] = useState('card')
    const [messageToHost, setMessageToHost] = useState('')
    const [isSavingOrder, setIsSavingOrder] = useState(false)
    const [savedOrder, setSavedOrder] = useState(null)
    const [activeStep, setActiveStep] = useState(1)
    const user = useSelector(storeState => storeState.userModule.user)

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

        if (!user) {
            showErrorMsg('Please log in before booking')
            return
        }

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
        } catch (err) {
            showErrorMsg(
                err.response?.data?.err ||
                err.message ||
                'Cannot create order'
            )
        } finally {
            setIsSavingOrder(false)
        }
    }

    function onGoToTrips() {
        navigate('/trips', { replace: true })
    }

    return (
        <section className="stay-booking">
            <div className="booking-back-anchor">
                <Link
                    to={backTo}
                    className="booking-back"
                    aria-label="Back to stay"
                >
                    <img src="/icons/arrow-left.svg" alt="" />
                </Link>
            </div>

            <header className="booking-heading">
                <h1>Request to book</h1>
            </header>

            <div className="booking-layout">
                <div className="booking-steps">

                    <section className={`booking-step${activeStep === 1 ? ' active' : ''}`}>
                        <div className="booking-step-heading">
                            <div className="booking-step-description">
                                <h2>1. Choose when to pay</h2>

                                {activeStep !== 1 && (
                                    <p className="booking-step-summary">
                                        {paymentTiming === 'now'
                                            ? `Pay ${formatPrice(totalPrice)} now`
                                            : `Pay ${formatPrice(0)} now · ${formatPrice(totalPrice)} will be charged before your stay`}
                                    </p>
                                )}
                            </div>

                            {activeStep !== 1 && (
                                <button
                                    type="button"
                                    className="booking-change-button"
                                    onClick={() => setActiveStep(1)}
                                >
                                    Change
                                </button>
                            )}
                        </div>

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
                                        onClick={() => setActiveStep(null)}
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>

                    <section className={`booking-step${activeStep === 2 ? ' active' : ''}`}>
                        <div className="booking-step-heading">
                            <div className="booking-step-description">
                                <h2>2. Add a payment method</h2>
                                {activeStep !== 2 && (
                                    <p className="booking-step-summary booking-payment-method-label booking-payment-summary">
                                        <img
                                            className={paymentMethod === 'card'
                                                ? 'booking-card-icon'
                                                : undefined}
                                            src={paymentMethod === 'card'
                                                ? '/icons/credit-card.svg'
                                                : '/icons/google-pay.svg'}
                                            alt=""
                                        />

                                        <span>
                                            {paymentMethod === 'card'
                                                ? 'Credit or debit card'
                                                : 'Google Pay'}
                                        </span>
                                    </p>
                                )}
                            </div>

                            {activeStep !== 2 && (
                                <button
                                    type="button"
                                    className="booking-change-button"
                                    onClick={() => setActiveStep(2)}
                                >
                                    Change
                                </button>
                            )}
                        </div>

                        {activeStep === 2 && (
                            <div className="booking-step-content">
                                <label className="booking-payment-option">
                                    <span className="booking-payment-method-label">
                                        <img
                                            className="booking-card-icon"
                                            src="/icons/credit-card.svg"
                                            alt=""
                                        />

                                        <span className="booking-card-label">
                                            <span>Credit or debit card</span>

                                            <span className="booking-card-brands">
                                                <img src="/icons/visa.svg" alt="Visa" />
                                                <img src="/icons/master-card.svg" alt="Mastercard" />
                                                <img
                                                    src="/icons/american-express.svg"
                                                    alt="American Express"
                                                />
                                            </span>
                                        </span>
                                    </span>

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
                                    </div>
                                )}

                                <label className="booking-payment-option">
                                    <span className="booking-payment-method-label">
                                        <img src="/icons/google-pay.svg" alt="" />
                                        <span>Google Pay</span>
                                    </span>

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
                                        onClick={() => setActiveStep(null)}
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>

                    <section className={`booking-step${activeStep === 3 ? ' active' : ''}`}>
                        <div className="booking-step-heading">
                            <div className="booking-step-description">
                                <h2>3. Message the host</h2>

                                {activeStep !== 3 && (
                                    <p className="booking-step-summary booking-message-preview">
                                        {messageToHost.trim() || 'No message added'}
                                    </p>
                                )}
                            </div>

                            {activeStep !== 3 && (
                                <button
                                    type="button"
                                    className="booking-change-button"
                                    onClick={() => setActiveStep(3)}
                                >
                                    Change
                                </button>
                            )}
                        </div>

                        {activeStep === 3 && (
                            <div className="booking-step-content">
                                <p className="booking-host-intro">
                                    Share why you&apos;re traveling, who&apos;s coming with you,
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
                                        onClick={() => setActiveStep(null)}
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>

                    <button
                        type="button"
                        className="booking-confirm-button"
                        onClick={onConfirmBooking}
                        disabled={isSavingOrder || Boolean(savedOrder)}
                    >
                        Confirm
                    </button>

                </div>
                <aside
                    className="booking-summary"
                    aria-label="Reservation summary"
                >
                    <BookingSummary
                        stay={{
                            name: stay.name,
                            imgUrl: stay.imgUrls[0],
                            price: stay.price,
                        }}
                        dateRange={filterBy}
                        guests={filterBy}
                        nightCount={nightCount}
                        totalPrice={totalPrice}
                    />
                </aside>
            </div>

            {savedOrder && (
                <BookingSuccessModal
                    order={savedOrder}
                    onGoToTrips={onGoToTrips}
                />
            )}
        </section>
    )
}
