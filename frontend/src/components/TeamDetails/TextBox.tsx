export default function TextBox({ title, text }: { title: string; text: string }) {
    return (
        <div className="flex flex-row items-center gap-10 border-2 border-[#F3F3F3] rounded-lg text-[#7b7e81] p-6 bg-gray-100 mr-10 my-2">
            <h1 className="text-xl text-[#2C3E50]">{title}:</h1>
            <h1 className="text-xl text-[#2C3E50] font-bold">{text}</h1>
        </div>
    );
}
