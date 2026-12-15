import { Routes, Route, Navigate, useMatch } from 'react-router'

import { AboutUs, AboutTeam, AboutVision } from './pages/AboutUs'
import { StayIndex } from './pages/StayIndex.jsx'
import { Chat } from './pages/Chat.jsx'
import { AdminIndex } from './pages/AdminIndex.jsx'

import { StayDetails } from './pages/StayDetails.jsx'
import { UserDetails } from './pages/UserDetails'

import { StayHeader } from './cmps/header/StayHeader'
import { StayMobileNav } from './cmps/header/StayMobileNav'
import { AppFooter } from './cmps/AppFooter'
import { UserMsg } from './cmps/UserMsg.jsx'
import { LoginSignup, Login, Signup } from './pages/LoginSignup.jsx'
import { HostIndex } from './pages/HostIndex'
import { StayBooking } from './pages/StayBooking'
import { HostListings } from './pages/HostListings'
import { HostListingEdit } from './pages/HostListingEdit'
import { Trips } from './pages/Trips'
import { ProfilePage } from './pages/ProfilePage'


export function RootCmp() {
    const isStayDetails = !!useMatch('/stay/:stayId')

    return (
        <div className="main-container">
            <StayHeader />
            <UserMsg />

            <main className={isStayDetails ? 'details-container full' : ''}>
                <Routes>
                    <Route path="/" element={<Navigate to="/stay" replace />} />
                    <Route path="about" element={<AboutUs />}>
                        <Route path="team" element={<AboutTeam />} />
                        <Route path="vision" element={<AboutVision />} />
                    </Route>
                    <Route path="stay" element={<StayIndex />} />
                    <Route path="stay/:stayId" element={<StayDetails />} />
                    <Route path="book/stays/:stayId" element={<StayBooking />} />
                    <Route path="trips" element={<Trips />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="user/:id" element={<UserDetails />} />
                    <Route path="chat" element={<Chat />} />
                    <Route path="admin" element={<AdminIndex />} />
                    <Route path="/hosting" element={<Navigate to="/hosting/reservations" replace />} />
                    <Route path="/hosting/reservations" element={<HostIndex />} />
                    <Route path="hosting/listings" element={<HostListings />} />
                    <Route path="hosting/listings/:stayId" element={<HostListingEdit />} />
                    <Route path="auth" element={<LoginSignup />}>
                        <Route path="login" element={<Login />} />
                        <Route path="signup" element={<Signup />} />
                    </Route>
                </Routes>
            </main>
            <StayMobileNav />
            <AppFooter />
        </div>
    )
}


