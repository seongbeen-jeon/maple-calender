import type {Schedule} from "../types/schedule.ts";

export default function CalendarDate({date,month,selectedDate,onClick,schedules,isToday} : {date : Date, month : number, selectedDate : Date, onClick : (date : Date)=>void, schedules : Schedule[], isToday : boolean}){
    const thisMonth = date.getMonth() === month;

    const thisDayColor = ()=>{
        const day = date.getDay();
        if(day === 0){
            return "text-red-500";
        }else if(day === 6){
            return "text-blue-500";
        }
        return "text-gray-900";

    }
    const isSelected =
        selectedDate &&
        selectedDate.getFullYear() === date.getFullYear() &&
        selectedDate.getMonth() === date.getMonth() &&
        selectedDate.getDate() === date.getDate();

    return(
        <>
        <div className={`w-full h-full bg-white p-1 relative
            ${thisDayColor()} 
            ${isSelected ? "border rounded-lg border-gray-300" : "border border-transparent"}
            `}
            onClick={()=>onClick(date)}
            >
            {/* 날짜 */}
            <div className ={ `${thisMonth ? "opacity-100":"opacity-50"}`}>
                {isToday ? (
                    <span className="bg-black text-white px-1 rounded-lg">{date.getDate()}</span>
                    ) : (
                    date.getDate()
                )}
            </div>
            {/* 일정 표시 영역 */}
            <div className="absolute overflow-hidden line-clamp-1 top-[2rem] bottom-[0.5rem] left-1 right-1 ">
                {schedules && 
                    schedules.map((schedule)=>
                        <div className="truncate bg-red-200 mb-1 rounded-sm px-1">{schedule.title}</div>
                    )
                }
            </div>
            
        </div>
        </>
    )
}