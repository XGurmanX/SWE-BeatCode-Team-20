import Logo from "./Logo"
import NavbarButton from "./NavbarButton"

const pages = ["Home", "Explore", "Problems", "Account"]

function Navbar () {

    return (
        <div className= "flex justify-between px-4 w-full h-16 py-2 border-4">
            <div className="h-full w-auto">
                <Logo />
            </div>
            <div className="flex justify-between w-auto gap-2">
                {pages.map((page) => (
                <NavbarButton key={page} label={page} active={page === "Home"} />
                ))}
            </div>
        </div>
    )
}

export default Navbar