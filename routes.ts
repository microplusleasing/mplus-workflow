/**
* allow Routes
* @type {string[]}
*/
export const apiPublicRoutes = [
    "/api/login",
    "/api/fetchloabyusername",
    "/api/fetchrequestheader",
    "/api/testapi"
]

/**
 * The prefix for API authentication routes
 * Routes that start with this prefix are used for API authentication purpose
 * @type {string}
 */

export const apiAuthPrefix = "/api/auth"

/**
 * Default page
 * @type {string}
 */
export const DEFAULT_LOGIN_REDIRECT = "/dashboard"

/**
 * For authorized with oracle Token
 * @type {string}
 */
export const ORACLE_AUTH_PAGE = "oracle-token-authorize"

/**
 * Redirect page when No session
 * @type {string}
 */
// export const LOGIN_PAGE = "/login"
export const LOGIN_PAGE = "/invalid-session"

/**
 * Oracle Allow token auth
 * Routes that allow to authorized with oracle Token
 * @type {string}
 */
export const oracleAuthRoute = [
    "/oracle-token-authorize"
]

/**
 * Cancled and Deprecate Route
 * Route that deprecate or cancle
 * @type {string}
 */

export const canceledRoute = [
    "cancled"
]