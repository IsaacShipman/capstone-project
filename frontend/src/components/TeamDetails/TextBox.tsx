export default function TextBox({
    title,
    text,
    gap = 'gap-4',
    fontSize = ' text-sm sm:text-md',
}: {
    title: string;
    text: string;
    gap?: string;
    fontSize?: string;
}) {
    return (
        <div
            className={`flex flex-row items-center ${gap} border-none rounded-lg py-4 px-6 bg-gray-100 dark:bg-[#282b2f] my-2`}
        >
            <h1 className={`${fontSize} text-[#2C3E50] dark:text-neutral-200`}>{title}: </h1>
            <h1 className={`${fontSize} text-[#2C3E50] font-bold dark:text-white`}>{text}</h1>
        </div>
    );
}
