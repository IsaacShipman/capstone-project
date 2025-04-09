import { useNavigate } from 'react-router-dom';

interface NavButtonProps {
    buttonText: string;
    route: string;
}

const NavButton: React.FC<NavButtonProps> = ({ buttonText, route }) => {
    const navigate = useNavigate();

    return (
        <button
            className="bg-[#34495E] text-sm text-white text-left px-[20%] py-3 rounded hover:bg-[#24395E] transition duration-300 ease-in-out"
            onClick={() => {
                navigate(route);
            }}
        >
            {buttonText}
        </button >
    );
}

export default NavButton;