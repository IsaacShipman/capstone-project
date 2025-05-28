import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

interface NotFoundProps {
    itemType: string;
    route: string;
}

const NotFound: React.FC<NotFoundProps> = ({ itemType, route }) => {
    const navigate = useNavigate();

    if (route === "/") {
        return (
            <div className="p-6 flex flex-col items-center justify-center h-[80vh]">
                <h1 className="text-2xl font-bold text-gray-600 dark:text-gray-300 mb-4">Data not found</h1>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                    There appears to be an issue with the data source. Please ensure connection to the database is established and the data is available.
                </p>
            </div>
        )
    }

    return (
        <div className="p-6 flex flex-col items-center justify-center h-[80vh]">
            <h1 className="text-2xl font-bold text-gray-600 dark:text-gray-300 mb-4">{itemType} not found</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
                The {itemType} you are looking for does not exist or has been deleted.
            </p>
            <Button
                variant="contained"
                color="primary"
                onClick={() => navigate(route)}
            >
                Go Back
            </Button>
        </div>
    )
}

export default NotFound;