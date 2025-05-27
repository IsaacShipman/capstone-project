import { useState } from 'react';

export function useTeamFormModal<T extends Record<string, any>>(initialData: T) {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState<T>(initialData);

    const openModal = (prefillData?: Partial<T>) => {
        setFormData({ ...initialData, ...prefillData });
        setIsOpen(true);
    };

    const closeModal = () => setIsOpen(false);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: ['event_id', 'position', 'lap_time'].includes(name)
                ? Number(value)
                : value,
        }));
    };

    return {
        isOpen,
        openModal,
        closeModal,
        formData,
        setFormData,
        handleInputChange,
    };
}
