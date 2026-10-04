import Logo from "./Logo"
import NavbarButton from "./NavbarButton"

const pages = [
    { label: "Home", path:"/home"},
    { label: "Explore", path: "/explore"},
    { label: "Problems", path: "/problems"},
    { label: "Account", path: "/account"}

]

function Navbar () {

    return (
        <div className= "flex justify-between px-4 w-full h-16 py-2 border-4 border-border">
            <div className="h-full w-auto">
                <Logo />
            </div>
            <div className="flex justify-between w-auto gap-2">
                {pages.map((page) => (
                <NavbarButton key={page.path} label={page.label} to={page.path}/>
                ))}
            </div>
        </div>
    )
}

export default Navbar