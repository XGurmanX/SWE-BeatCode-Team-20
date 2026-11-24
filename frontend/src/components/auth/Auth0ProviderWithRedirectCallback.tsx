import { Auth0Provider, type AppState } from '@auth0/auth0-react'
import { useNavigate } from 'react-router'

type Auth0ProviderProps = React.ComponentProps<typeof Auth0Provider>

export function Auth0ProviderWithRedirectCallback({ children, ...props }: Auth0ProviderProps) {
  const navigate = useNavigate()
  const onRedirectCallback = (appState: AppState | undefined) => {
    navigate((appState && appState.returnTo) || window.location.pathname)
  }
  return (
    <Auth0Provider
      onRedirectCallback={onRedirectCallback}
      {...props}
    >
      {children}
    </Auth0Provider>
  )
}