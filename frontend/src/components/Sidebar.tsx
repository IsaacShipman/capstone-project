import Navigation from "./Navigation";

interface SidebarProps {
    // Define any props you want to pass to the Sidebar component
}

const Sidebar: React.FC<SidebarProps> = () => {
    return (
        <div className="w-64 bg-[#2C3E50] p-4 flex flex-col">
            <h2 className="text-lg font-bold mb-4 text-white">EVELOCITY RACING</h2>
            <Navigation />
        </div>
    );
}

export default Sidebar;