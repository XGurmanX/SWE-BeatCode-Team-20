import { Outlet } from "react-router"
import { withAuthenticationRequired } from "@auth0/auth0-react"

const ProtectRoutes = withAuthenticationRequired(() => <Outlet />, {
  onRedirecting: () => <div>Redirecting to login...</div>,
});

export default ProtectRoutes
