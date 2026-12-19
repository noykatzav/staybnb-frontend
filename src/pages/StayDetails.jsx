import { useEffect, useState, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom'
import { showErrorMsg } from '../services/event-bus.service'
import { StayGallery } from '../cmps/StayGallery'
import { StayAmenities } from '../cmps/StayAmenities'
import { StayOrder } from '../cmps/StayOrder'
import { getHostingDuration, getAverageRating, getNightCount } from '../services/stay/util.service'
import { StayHighlights } from '../cmps/StayHighlights'
import { getFilterFromSearchParams } from '../services/stay/stay-search.service'
import { ReviewList } from '../cmps/ReviewList'
import { StayDetailsNav } from '../cmps/StayDetailsNav'
import { ReviewsModal } from '../cmps/ReviewsModal'
import { useStay } from '../customHooks/useStay'
import { useScrollToTop } from '../customHooks/useScrollToTop'
import { StayDetailsMap } from '../cmps/StayDetailsMap'
import { Modal } from '../cmps/Modal'


export function StayDetails() {
    const { stayId } = useParams()
    useScrollToTop(stayId)
    const [searchParams, setSearchParams] = useSearchParams()
    const filterBy = getFilterFromSearchParams(searchParams)
    const navigate = useNavigate()
    const location = useLocation()
    const user = useSelector(storeState => storeState.userModule.user)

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
    const stay = useStay(stayId)
    const hostingDuration = getHostingDuration(stay?.host?.hostingSince)

    const reviews = stay?.reviews || []

    const descriptionParagraphs = (stay?.summary || '')
        .split(/\n\s*\n/)
        .map(paragraph => paragraph.trim())
        .filter(Boolean)

    const reviewCount = reviews.length
    const sortedReviews = [...reviews].sort((a, b) => {
        const dateA = new Date(a.createdAt?.$date ?? a.createdAt).getTime() || 0
        const dateB = new Date(b.createdAt?.$date ?? b.createdAt).getTime() || 0

        return dateB - dateA
    })

    const overviewRef = useRef(null)
    const bookingButtonRef = useRef(null)
    const [isDetailsNavVisible, setIsDetailsNavVisible] = useState(false)
    const [isNavBookingVisible, setIsNavBookingVisible] = useState(false)

    const [isReviewsOpen, setIsReviewsOpen] = useState(false)
    const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)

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
        if (Number(searchParams.get('adults')) >= 1) return

        setSearchParams(currentParams => {
            const nextParams = new URLSearchParams(currentParams)
            nextParams.set('adults', '1')
            return nextParams
        }, { replace: true, preventScrollReset: true })
    }, [searchParams, setSearchParams])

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

    function onUpdateGuests(nextGuests) {
        setSearchParams(currentParams => {
            const nextParams = new URLSearchParams(currentParams)

            for (const field of ['adults', 'children', 'infants', 'pets']) {
                nextParams.set(field, String(nextGuests[field] || 0))
            }

            return nextParams
        }, { replace: true, preventScrollReset: true })
    }

    function onReserve(selectedGuests) {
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

        const bookingParams = new URLSearchParams(searchParams)

        bookingParams.set('checkIn', dateRange.checkIn)
        bookingParams.set('checkOut', dateRange.checkOut)

        for (const field of ['adults', 'children', 'infants', 'pets']) {
            bookingParams.set(field, String(selectedGuests[field] || 0))
        }

        const bookingUrl = `/book/stays/${stayId}?${bookingParams.toString()}`

        if (!user) {
            navigate('/auth/login', {
                state: {
                    backgroundLocation: location,
                    returnTo: bookingUrl,
                },
            })
            return
        }
        navigate(bookingUrl)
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
                                {descriptionParagraphs.slice(0, 2).map((paragraph, index) => (
                                    <p key={index}>
                                        {index === 1 && descriptionParagraphs.length > 2
                                            ? `${paragraph.replace(/[.…]+$/, '')}…`
                                            : paragraph}
                                    </p>
                                ))}

                                {descriptionParagraphs.length > 2 && (
                                    <button
                                        type="button"
                                        className="btn-show-description"
                                        onClick={() => setIsDescriptionOpen(true)}
                                    >
                                        Show more
                                    </button>
                                )}
                            </section>

                            <StayAmenities amenities={stay.amenities} />
                        </div>

                        <StayOrder
                            price={stay.price}
                            dateRange={dateRange}
                            guests={guests}
                            onUpdateDateRange={onUpdateDateRange}
                            onUpdateGuests={onUpdateGuests}
                            onReserve={onReserve}
                            bookingButtonRef={bookingButtonRef}
                            blockedDates={stay.blockedDates || []}
                            avgRating={stay.avgRating}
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

                            <ReviewList reviews={sortedReviews.slice(0, 6)} />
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
                    <StayDetailsMap stay={stay} />
                </div>}
            </section>

            {isReviewsOpen && (
                <ReviewsModal
                    reviews={sortedReviews}
                    avgRate={avgRate}
                    onClose={() => setIsReviewsOpen(false)}
                />
            )}

            {isDescriptionOpen && (
                <Modal onClose={() => setIsDescriptionOpen(false)}>
                    <div className="stay-description-modal">
                        <h2>About this space</h2>

                        {descriptionParagraphs.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    </div>
                </Modal>
            )}
        </>
    )
}
