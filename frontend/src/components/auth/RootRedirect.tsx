import { useAuth0 } from "@auth0/auth0-react"
import { useNavigate } from "react-router"
import { useEffect, useRef } from "react"

export default function RootRedirect() {
  const { isLoading } = useAuth0()
  const navigate = useNavigate()
  const hasRedirected = useRef(false)

  useEffect(() => {
    if (isLoading || hasRedirected.current) return

    hasRedirected.current = true
    const returnTo = window.sessionStorage.getItem("authReturnTo")
    window.sessionStorage.removeItem("authReturnTo")
    navigate(returnTo || "/home", { replace: true })
  }, [isLoading, navigate])

  return null
}
