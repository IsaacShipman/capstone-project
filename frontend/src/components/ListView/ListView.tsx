import List from '@mui/material/List';
import { useTheme } from '@mui/material';

interface ListViewProps<T> {
    items: T[];
    renderItem: (item: T) => React.ReactNode;
}

const ListView = <T,>({
    items,
    renderItem,
}: ListViewProps<T>) => {
    const theme = useTheme();
    const themeMode = theme.palette.mode;

    return (
        <List
            sx={{
                p: 4,
                pl: 2,
                backgroundColor: themeMode === 'dark' ? '#242838' : '#f3f3f3',
                borderRadius: 2,
            }}
        >
            {items.map(renderItem)}
        </List>
    );
};

export default ListView;
