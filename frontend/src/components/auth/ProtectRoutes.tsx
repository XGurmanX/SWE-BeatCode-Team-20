import { withAuthenticationRequired, type WithAuthenticationRequiredOptions } from "@auth0/auth0-react"
import { Fragment } from "react/jsx-runtime"

function createProtectedRoute<T extends React.ComponentType>(component: T, options?: WithAuthenticationRequiredOptions) {
  const ProtectedComponent = withAuthenticationRequired(component, options)
  return (props: React.ComponentProps<T>) => {
    return <ProtectedComponent {...props} />
  }
}

const ProtectRoutes = createProtectedRoute(Fragment, {
    onRedirecting: () => <div>Redirecting to login...</div>,
})

export { ProtectRoutes }