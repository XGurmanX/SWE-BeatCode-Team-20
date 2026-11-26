import { Auth0Provider, type AppState } from '@auth0/auth0-react'

type Auth0ProviderProps = React.ComponentProps<typeof Auth0Provider>

export default function Auth0ProviderWithRedirectCallback({ children, ...props }: Auth0ProviderProps) {
  const onRedirectCallback = (appState: AppState | undefined) => {
    const returnTo = appState?.returnTo
    if (returnTo?.startsWith('/') && !returnTo.startsWith('//')) {
      window.sessionStorage.setItem('authReturnTo', returnTo)
    }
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
