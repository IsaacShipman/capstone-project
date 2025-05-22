export default function TextBox({
    title,
    text,
    gap = 'gap-10',
    fontSize = 'text-xl',
}: {
    title: string;
    text: string;
    gap?: string;
    fontSize?: string;
}) {
    return (
        <div
            className={`flex flex-row items-center ${gap} border-2 border-[#F3F3F3] dark:border-none rounded-lg p-6 bg-gray-100 dark:bg-[#282b2f] mr-10 my-2`}
        >
            <h1 className={`${fontSize} text-[#2C3E50] dark:text-neutral-200`}>{title}: </h1>
            <h1 className={`${fontSize} text-[#2C3E50] font-bold dark:text-white`}>{text}</h1>
        </div>
    );
}
