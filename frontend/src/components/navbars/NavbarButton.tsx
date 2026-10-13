import { NavLink } from "react-router"

type NavBarButtonProps = {
    label: string
    to: string
}

function NavbarButton({ label, to}: NavBarButtonProps) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                    ? 'bg-primary text-white'
                    : 'text-muted hover:bg-border hover:text-text'
                }`
            }
            >
            {label}
        </NavLink>
    )
}

export default NavbarButton