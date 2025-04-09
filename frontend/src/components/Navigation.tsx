import NavButton from "./NavButton";

interface NavigationProps {
    //
}

const Navigation: React.FC<NavigationProps> = () => {
    return (
        <nav className="p-4 flex flex-col space-y-2">
            <NavButton buttonText="Dashboard" route="/dashboard" />
            <NavButton buttonText="Teams" route="/teams" />
        </nav>
    );
}

export default Navigation;