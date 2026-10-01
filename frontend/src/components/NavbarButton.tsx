type NavBarButtonProps = {
    label: string
    active?: boolean
}

function NavbarButton({ label, active=false}: NavBarButtonProps) {
    return (
        <span
             className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                active
                ? 'bg-primary text-white'
                : 'text-muted hover:bg-border hover:text-text'
            }`}
            >
      {label}
        </span>
    )
}

export default NavbarButton