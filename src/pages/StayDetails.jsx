import { useEffect, useState, useRef } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { loadStay } from '../store/actions/stay.actions'
import { StayGallery } from '../cmps/StayGallery'
import { StayAmenities } from '../cmps/StayAmenities'
import { StayOrder } from '../cmps/StayOrder'
import { getHostingDuration, getAverageRating, getNightCount } from '../services/util.service'
import { StayHighlights } from '../cmps/StayHighlights'
import { getFilterFromSearchParams } from '../services/stay/stay-search.service'
import { addOrder } from '../store/actions/order.actions'
import { ReviewList } from '../cmps/ReviewList'
import { StayDetailsNav } from '../cmps/StayDetailsNav'
import { Modal } from '../cmps/Modal'

export function StayDetails() {
    const { stayId } = useParams()
    const [searchParams, setSearchParams] = useSearchParams()
    const filterBy = getFilterFromSearchParams(searchParams)

    const dateRange = {
        checkIn: filterBy.checkIn,
        checkOut: searchParams.get('checkOut') ? filterBy.checkOut : '',
    }

    const guests = {
        adults: filterBy.adults || 1,
        children: filterBy.children,
        infants: filterBy.infants,
        pets: filterBy.pets,
    }
    const search = searchParams.toString()
    const backTo = search ? `/stay?${search}` : '/stay'
    const stay = useSelector(storeState => storeState.stayModule.stay)
    const hostingDuration = getHostingDuration(stay?.host?.hostingSince)

    const reviews = stay?.reviews || []
    const reviewCount = reviews.length
    const [isSavingOrder, setIsSavingOrder] = useState(false)

    const overviewRef = useRef(null)
    const bookingButtonRef = useRef(null)
    const [isDetailsNavVisible, setIsDetailsNavVisible] = useState(false)
    const [isNavBookingVisible, setIsNavBookingVisible] = useState(false)

    const [isReviewsOpen, setIsReviewsOpen] = useState(false)

    const averageRating = getAverageRating(reviews)

    let avgRate = null

    if (averageRating !== null) {
        const formattedRating = Number(averageRating.toFixed(2)).toString()

        avgRate = formattedRating.includes('.')
            ? formattedRating
            : `${formattedRating}.0`
    }

    const nightCount = getNightCount(dateRange)
    const hasDates = nightCount > 0
    const totalPrice = stay ? stay.price * nightCount : 0

    useEffect(() => {
        async function onLoadStay() {
            try {
                await loadStay(stayId)
            } catch (err) {
                showErrorMsg('Cannot load stay')
            }
        }
        onLoadStay()
    }, [stayId])

    useEffect(() => {
        setIsDetailsNavVisible(false)

        if (stay?._id !== stayId || !overviewRef.current) return

        const observer = new IntersectionObserver(([entry]) => {
            setIsDetailsNavVisible(entry.boundingClientRect.bottom <= 81)
        }, {
            rootMargin: '-81px 0px 0px 0px',
            threshold: 0,
        })

        observer.observe(overviewRef.current)

        return () => observer.disconnect()
    }, [stay?._id, stayId])

    useEffect(() => {
        setIsNavBookingVisible(false)

        if (stay?._id !== stayId || !bookingButtonRef.current) return

        const observer = new IntersectionObserver(([entry]) => {
            setIsNavBookingVisible(entry.boundingClientRect.bottom <= 81)
        }, {
            rootMargin: '-81px 0px 0px 0px',
            threshold: 0,
        })

        observer.observe(bookingButtonRef.current)

        return () => observer.disconnect()
    }, [stay?._id, stayId])

    useEffect(() => {
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant',
        })
    }, [stayId])

    function onUpdateDateRange(nextDateRange) {
        setSearchParams(currentParams => {
            const nextParams = new URLSearchParams(currentParams)

            if (nextDateRange.checkIn) {
                nextParams.set('checkIn', nextDateRange.checkIn)
            } else {
                nextParams.delete('checkIn')
            }

            if (nextDateRange.checkOut) {
                nextParams.set('checkOut', nextDateRange.checkOut)
            } else {
                nextParams.delete('checkOut')
            }

            return nextParams
        }, { replace: true, preventScrollReset: true })
    }

    async function onReserve(selectedGuests) {
        if (isSavingOrder) return

        if (!Number.isFinite(nightCount) || nightCount <= 0) {
            showErrorMsg('Please select valid dates')
            return
        }

        if (selectedGuests.adults < 1) {
            showErrorMsg('Please select at least one adult')
            return
        }

        const guestCount = selectedGuests.adults + selectedGuests.children

        if (guestCount > stay.capacity) {
            showErrorMsg(`This stay allows up to ${stay.capacity} guests`)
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
            checkIn: dateRange.checkIn,
            checkOut: dateRange.checkOut,
            guests: { ...selectedGuests },
            totalPrice: stay.price * nightCount,
        }

        try {
            setIsSavingOrder(true)
            await addOrder(orderToAdd)
            showSuccessMsg('Reservation request sent')
        } catch (err) {
            showErrorMsg(err.message || 'Cannot create order')
        } finally {
            setIsSavingOrder(false)
        }
    }

    function onNavBooking() {
        const button = bookingButtonRef.current

        if (!button || button.disabled) return

        if (!hasDates) {
            button.closest('.stay-order')?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            })
        }

        button.click()
    }

    return (
        <>
            {isDetailsNavVisible && stay?._id === stayId && (
                <StayDetailsNav
                    hasReviews={reviewCount > 0}
                    showBooking={isNavBookingVisible}
                    hasDates={hasDates}
                    totalPrice={totalPrice}
                    avgRate={avgRate}
                    reviewCount={reviewCount}
                    isSaving={isSavingOrder}
                    onBooking={onNavBooking}
                />
            )}

            <section className="stay-details">
                {stay?._id === stayId && <div>
                    <header className="stay-details-header" id="stay-photos">
                        <h1>{stay.name}</h1>
                    </header>

                    <StayGallery imgUrls={stay.imgUrls} stayName={stay.name} backTo={backTo} />

                    <div className="stay-details-content">
                        <div className="stay-details-info">
                            <section className="stay-overview" ref={overviewRef}>
                                <h2>
                                    {stay.type} in {stay.loc.city}, {stay.loc.country}
                                </h2>

                                <p>
                                    {stay.capacity} guests
                                    {' · '}
                                    {stay.bedrooms} {stay.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
                                    {' · '}
                                    {stay.beds} {stay.beds === 1 ? 'bed' : 'beds'}
                                    {' · '}
                                    {stay.bathrooms} {stay.bathrooms === 1 ? 'bath' : 'baths'}
                                </p>

                                <p className="stay-rating">
                                    {avgRate !== null && (
                                        <>
                                            <img
                                                className="stay-rating-icon"
                                                src="/icons/star.svg"
                                                alt=""
                                            />

                                            <span>{avgRate}</span>
                                            <span aria-hidden="true">·</span>
                                        </>
                                    )}

                                    <span>
                                        {reviewCount > 0
                                            ? `${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`
                                            : 'No reviews yet'}
                                    </span>
                                </p>
                            </section>

                            <section className="stay-host">
                                <img src={stay.host.imgUrl} alt="" />

                                <div>
                                    <h3>Hosted by {stay.host.fullname}</h3>

                                    {(stay.host.isSuperhost || hostingDuration) && (
                                        <p className="stay-host-meta">
                                            {stay.host.isSuperhost && <span>Superhost</span>}

                                            {stay.host.isSuperhost && hostingDuration && (
                                                <span aria-hidden="true">·</span>
                                            )}

                                            {hostingDuration && <span>{hostingDuration}</span>}
                                        </p>
                                    )}
                                </div>
                            </section>

                            <StayHighlights highlights={stay.highlights} />

                            <section className="stay-description" aria-label="About this space">
                                <p>{stay.summary}</p>
                            </section>

                            <StayAmenities amenities={stay.amenities} />
                        </div>

                        <StayOrder
                            price={stay.price}
                            dateRange={dateRange}
                            guests={guests}
                            onUpdateDateRange={onUpdateDateRange}
                            onReserve={onReserve}
                            isSaving={isSavingOrder}
                            bookingButtonRef={bookingButtonRef}
                        />
                    </div>

                    {reviews.length > 0 && (

                        <section className="stay-reviews" id="stay-reviews" aria-label="Guest reviews">
                            <h2>
                                {avgRate !== null && (
                                    <>
                                        <img src="/icons/star.svg" alt="" />
                                        <span>{avgRate}</span>
                                        <span aria-hidden="true">·</span>
                                    </>
                                )}

                                <span>
                                    {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                                </span>
                            </h2>

                            <ReviewList reviews={reviews.slice(0, 6)} />
                            {reviews.length > 6 && (
                                <button
                                    type="button"
                                    className="btn-show-reviews"
                                    onClick={() => setIsReviewsOpen(true)}
                                >
                                    Show all {reviewCount} reviews
                                </button>
                            )}
                        </section>
                    )}
                </div>}
            </section>

            {isReviewsOpen && (
                <Modal
                    onClose={() => setIsReviewsOpen(false)}
                >
                    <div className="reviews-modal">
                        {avgRate !== null && (
                            <h2 className="reviews-modal-rating">
                                <img src="/icons/star.svg" alt="" />
                                <span>{avgRate}</span>
                            </h2>
                        )}

                        <h3 className="reviews-modal-count">
                            {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                        </h3>

                        <ReviewList reviews={reviews} />
                    </div>
                </Modal>
            )}
        </>
    )
}
