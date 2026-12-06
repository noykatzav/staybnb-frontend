import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useMatch, useNavigate } from 'react-router-dom'

import { getFilterFromSearchParams } from '../../services/stay/stay-search.service'

import { StayCategories } from './StayCategories'
import { StayProfile } from './StayProfile'
import { StaySearch } from './StaySearch'
import { StayMobileNav } from './StayMobileNav'

const DESKTOP_QUERY = '(min-width: 750px)'

export function StayHeader() {
    const { pathname, search } = useLocation()
    const navigate = useNavigate()

    const isStayList = !!useMatch('/stay')
    const isStayDetails = !!useMatch('/stay/:stayId')
    const isStayPage = isStayList || isStayDetails

    const [isMobile, setIsMobile] = useState(() =>
        !window.matchMedia(DESKTOP_QUERY).matches
    )
    const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 1)

    const filterBy = useMemo(() =>
        getFilterFromSearchParams(new URLSearchParams(search)),
        [search]
    )

    let variant = 'default'
    if (isStayDetails) variant = 'details'
    else if (isStayList) variant = 'list'

    const isCompact = isStayDetails || (isStayList && !!search) || isScrolled
    const headerClasses = `${variant} ${isCompact ? 'compact' : 'expanded'}${isScrolled ? ' scrolled' : ''}`

    useEffect(() => {
        const mediaQuery = window.matchMedia(DESKTOP_QUERY)

        function onUpdateHeader() {
            const isDesktop = mediaQuery.matches

            setIsMobile(!isDesktop)
            setIsScrolled(window.scrollY > 1)
        }

        onUpdateHeader()

        window.addEventListener('scroll', onUpdateHeader, { passive: true })
        mediaQuery.addEventListener('change', onUpdateHeader)

        return () => {
            window.removeEventListener('scroll', onUpdateHeader)
            mediaQuery.removeEventListener('change', onUpdateHeader)
        }
    }, [pathname])

    function onSearch(searchParams) {
        navigate({
            pathname: '/stay',
            search: searchParams.toString()
        })
    }

    return (
        <>
            <header className={`stay-header full-main ${headerClasses}`}>
                <div className="header-content">
                    <NavLink to="/stay" className="logo" aria-label="Stays homepage">
                        <img src="/icons/airbnb-mark.svg" alt="" />
                        <span>staybnb</span>
                    </NavLink>

                    {isStayPage && (
                        <>
                            <StaySearch
                                key={variant}
                                filterBy={filterBy}
                                onSearch={onSearch}
                                isMobile={isMobile}
                            />
                            <StayCategories isMobile={isMobile} />
                        </>
                    )}

                    <StayProfile />
                </div>

                {isStayList && <StayMobileNav />}
            </header>

            {isStayPage && (
                <div className={`stay-header-expanded full-main ${headerClasses}`} />
            )}
        </>
    )
}
