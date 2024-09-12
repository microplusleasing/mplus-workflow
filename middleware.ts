import { NextRequest, NextResponse } from "next/server";
import { getSession } from "./lib/session";
import {
    DEFAULT_LOGIN_REDIRECT,
    LOGIN_PAGE,
    ORACLE_AUTH_PAGE,
    apiAuthPrefix,
    apiPublicRoutes,
    canceledRoute,
} from "@/routes"

export async function middleware(request: NextRequest) {
    let currentPath = request.nextUrl.pathname;
    let currentPath_iis = currentPath

    let isNoPath_iis = (): boolean => {
        const segments = request.nextUrl.pathname.replace(/\$/, '').split('/')

        // Handle for url replace by iis format '...//path/UUID/' only

        if (segments.length < 3) return false
        return segments[segments.length - 3] === 'pipe' && request.nextUrl.pathname.endsWith('/')
    }

    let isLoginPage_iis = (): boolean => {
        const segments = request.nextUrl.pathname.replace(/\$/, '').split('/')

        if (segments.length < 1) return false
        return `/${segments[segments.length - 1]}` === LOGIN_PAGE
    }

    // Handle check auth api from IIS name pipe paths 
    let isApiAuthPrefix_iis = (): boolean => {
        const segments = request.nextUrl.pathname.replace(/\/$/, '').split('/')
        // api auth path segment must not least than 3 (ref. => '/api/auth') 
        if (segments.length < 3) return false
        return `/${segments[segments.length - 3]}/${segments[segments.length - 2]}` == apiAuthPrefix ? true : false
    }

    // Handle check public api from IIS name pipe paths 
    let isApiPublicRoute_iis = (): boolean => {
        const segments = request.nextUrl.pathname.replace(/\/$/, '').split('/')

        // api public path segment must not least than 2 (ref. => '/api) 
        if (segments.length < 2) return false
        return apiPublicRoutes.includes(`/${segments[segments.length - 2]}/${segments[segments.length - 1]}`)
    }

    // Handle check oracle token page
    let isOracleAuthPage_iis = (): boolean => {
        const segments = request.nextUrl.pathname.replace(/\/$/, '').split('/')

        // oracle token authorized page segments must not least than 3 (ref.format => /pagename/token/redirectpage)
        if (segments.length < 3) return false

        return segments[segments.length - 3] === ORACLE_AUTH_PAGE
    }

    // Handle cancled route for oracle
    let isCancledRoute_iis = (): boolean => {

        const segments = request.nextUrl.pathname.replace(/\$/, '').split('/')
        const isCancled = canceledRoute.every((item) => segments.includes(item))
        console.log(`isCancled : ${isCancled}`)
        return isCancled
    }

    // Handle IIS Named Pipe paths
    function getLastSegment(path: string): string {
        // Remove any trailing slashes and split by '/'
        const segments = path.replace(/\/$/, '').split('/');
        return `/${segments[segments.length - 1]}`  // Return the last segment
    }

    currentPath_iis = getLastSegment(currentPath)

    const redirectUrl = request.nextUrl.clone();
    const session = await getSession();

    const isApiAuthRoute = (currentPath.startsWith(apiAuthPrefix) || isApiAuthPrefix_iis()) ? true : false
    const isApiPublicRoute = (apiPublicRoutes.includes(currentPath) || isApiPublicRoute_iis()) ? true : false
    const isOracleAuthPage = ((currentPath.split('/')[1] === ORACLE_AUTH_PAGE) || isOracleAuthPage_iis()) ? true : false
    const isCancledRoute = ((canceledRoute.includes(currentPath.replace(/\$/, '')) || isCancledRoute_iis())) ? true : false

    // Allow public routes and Oracle authentication page without session
    if (isApiPublicRoute || isOracleAuthPage) {
        return NextResponse.next();
    }

    // Handle missing session: redirect to login page
    if (!session) {
        if (currentPath === '/') {
            // Redirect to login page if session is missing
            redirectUrl.pathname = LOGIN_PAGE;
            return NextResponse.redirect(redirectUrl);
        } else if ((currentPath === LOGIN_PAGE) || isLoginPage_iis()) {
            return NextResponse.next()
        } else if (!isApiAuthRoute) {
            // Allow public access to non-API routes, or redirect to login if protected
            redirectUrl.pathname = LOGIN_PAGE;
            return NextResponse.redirect(redirectUrl);
        } else {
            // For protected API routes, return 403 Forbidden if session is missing
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
        }
    }

    console.log(`currentPath : ${currentPath}`)

    // prevent access to cancled route (rediect to landing page)
    if (session && isCancledRoute) {
        redirectUrl.pathname = DEFAULT_LOGIN_REDIRECT
        return NextResponse.redirect(redirectUrl)
    }

    // If session exists and the user is on the login page, redirect to dashboard
    if (session && (currentPath === LOGIN_PAGE || isLoginPage_iis() )) {
        redirectUrl.pathname = DEFAULT_LOGIN_REDIRECT  // Redirect to dashboard
        return NextResponse.redirect(redirectUrl)
    }

    // If session exists and the user is on the root path, redirect to dashboard
    if (session && (currentPath === '/' || isNoPath_iis())) {
        redirectUrl.pathname = DEFAULT_LOGIN_REDIRECT  // Redirect to dashboard
        return NextResponse.redirect(redirectUrl)
    }

    // Default to allowing the request to proceed
    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
}