import {useEffect, useState, useMemo} from 'react';
import type {SubmitEvent} from  'react';

import CardlendarDate from './CalendarDate.jsx';
import ModalSchedule from './ModalSchedule.jsx';
import type {Schedule} from '../types/schedule.ts';

export default function Calendar(){
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth());
    const [dates, setDates] = useState<Date[]>([]);
    const [weeks, setWeeks] = useState(6);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [isYearOpen, setisYearOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [schedules, setSchedules] = useState<Schedule[]>([]);

    const years = Array.from({length : 21},(_,index)=>year - 10 + index);

    const changeYear = (year : number)=>{
        setYear(year);
    };

    const changeMonth = (amount : number)=>{
        const changedMonth = new Date(year, month+amount, 1);
        
        setYear(changedMonth.getFullYear());
        setMonth(changedMonth.getMonth());
    };

    const returnToday = ()=>{
        const today = new Date();
        setSelectedDate(today);

        setYear(today.getFullYear());
        setMonth(today.getMonth());
    };
    
    const isToday = (date : Date)=>{
        const today = new Date();
        return (
            today.getFullYear() === date.getFullYear() &&
            today.getMonth() === date.getMonth() &&
            today.getDate() === date.getDate()
        );
    }

    const handleDateClick = (date : Date)=>{
        const isSelected =
            selectedDate &&
            selectedDate.getFullYear() === date.getFullYear() &&
            selectedDate.getMonth() === date.getMonth() &&
            selectedDate.getDate() === date.getDate();
        
        if(isSelected){
            setIsModalOpen(true);
        }

        setSelectedDate(date);

        setYear(date.getFullYear());
        setMonth(date.getMonth());
    };

    {/* 일정 읽어오기 */}
    const buildScheduleIndex = (schedules : Schedule[])=>{
        const index = new Map();

        for(const schedule of schedules) {
            const start = parseDate(schedule.startDate);
            const end = parseDate(schedule.endDate);

            for(const current = new Date(start) ; current <= end ; current.setDate(current.getDate()+1)){
                const key = formatDate(current);

                if(!index.has(key)){
                    index.set(key,[]);
                }

                index.get(key).push(schedule);
            }
        }

        return index;
    }

    const parseDate = (date : string)=>{
        const [year, month, day] = date.split("-").map(Number);
        return new Date(year,month-1,day);
    }

    const formatDate = (date : Date)=>{
        const year = date.getFullYear();
        const month = String(date.getMonth()+1).padStart(2,"0");
        const day = String(date.getDate()).padStart(2,"0");

        return `${year}-${month}-${day}`; 
    }

    const scheduleIndex = useMemo(
        ()=>buildScheduleIndex(schedules),
        [schedules]
    );

    {/* 일정 모달 */}
    const modalDateKey = selectedDate ? formatDate(selectedDate) : null;
    const dailySchedules = modalDateKey ? scheduleIndex.get(modalDateKey) ?? [] : [] ;

    const handleScheduleSubmit = (e : SubmitEvent<HTMLFormElement>)=>{
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        const id = Date.now();
        const title = formData.get("title");
        const detail = formData.get("detail");
        const startDate = formData.get("startDate");
        const endDate = formData.get("endDate");

        const modalSchedule = {
            id : Number(id),
            title : String(title),
            detail : String(detail),
            startDate : String(startDate),
            endDate : String(endDate),
        };

        setSchedules((prev)=> [...prev, modalSchedule]);
        setIsModalOpen(false);
    }
    
    const deleteSchedule = (scheduleToDelete : Schedule)=>{
        setSchedules((prev : Schedule[])=> prev.filter((schedule)=> schedule !== scheduleToDelete));
    }

    const ModalXbuttonClick = ()=>{
        setIsModalOpen(false);
    }

    {/* 캘린더 세팅 */}
    useEffect(()=>{
        const createCalendar = ({year,month} : {year: number, month: number})=>{
            const firstDayOfWeek = new Date(year,month,1).getDay();// 0 : 일요일, ... , 6 : 토요일
            const lastDayOfMonth = new Date(year,month+1,0).getDate();
        
            const datesArray = [];

            for(let i = 0 ; i < firstDayOfWeek ; i++){ //지난달 마지막 주
                datesArray.push(
                    new Date(year,month,1-firstDayOfWeek+i)
                );
            }

            for(let dayOfMonth = 1 ; dayOfMonth <= lastDayOfMonth ; dayOfMonth++){ // 이번 달
                datesArray.push(
                    new Date(year, month, dayOfMonth)
                );
            }

            for(let i = new Date(year,month,lastDayOfMonth).getDay(),dayOfNextMonth = 1; i < 6 ; i++,dayOfNextMonth++){ //다음달 첫째주
                datesArray.push(
                    new Date(year,month+1,dayOfNextMonth)
                );
            }

            setWeeks(datesArray.length/7);
            setDates(datesArray);
        }
        
        createCalendar({year,month});
        
    },[year,month]);

    return (
        <>
        <div id="container" className="w-full h-full flex flex-col">
            <div id="top" className="relative h-12">
                {/* 연도 표기 및 변경 */}
                <div id="year" className="absolute left-1 items-center">
                    <button 
                        className="flex h-4 items-center gap-2"
                        onClick={()=> setisYearOpen(!isYearOpen)}
                    >
                        <span>{year}년</span>
                        <span>{isYearOpen ? "▲" : "▼"}</span>
                    </button>

                    {isYearOpen && (
                        <div className="absolute left-1 z-10 top-full max-h-48 w-24 overflow-y-auto rounded border bg-white shadow">
                            {years.map((y)=>(
                                <button 
                                    key={y}
                                    className={`block w-full px-3 py-2 text-left hover:bg-gray-100 ${
                                        y === year ? "bg-gray-200" : ""
                                    }`}
                                    onClick={()=>{
                                        changeYear(y);
                                        setisYearOpen(false);
                                    }}
                                >
                                    {y}년
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                
                {/* 월 표기 및 변경 */}
                <div id="month" className="absolute left-1/2 -translate-x-1/2 h-12 flex items-center">
                    <button onClick={() => changeMonth(-1)}>
                        ◀
                    </button>

                    <span className="text-2xl mx-2">{month+1}월</span>

                    <button onClick={() => changeMonth(1)}>
                        ▶
                    </button>
                </div>

                <div id="today" className="absolute right-1 border border-1 rounded-lg bg-gray-100 p-0.5">
                    <button onClick={()=> returnToday()}>
                        오늘
                    </button>
                </div>

            </div>
            {/* 요일 표기 */}
            <div id="weeks" className="grid grid-cols-7 bg-gray-50">
                <div className="text-red-500">일</div>
                <div>월</div>
                <div>화</div>
                <div>수</div>
                <div>목</div>
                <div>금</div>
                <div className="text-blue-500">토</div>
            </div>
            {/* 날짜 표기 및 달력 내용 */}
            <div id="dates" className={`flex-1 grid grid-cols-7 gap-px bg-gray-50 grid-rows-${weeks}`}>
                {dates && 
                    dates.map((date, index) =>{
                        const key = formatDate(date);
                        const dailySchedules = scheduleIndex.get(key) ?? [];

                        return (
                            <CardlendarDate 
                                key={index} 
                                date={date} 
                                month={month} 
                                selectedDate={selectedDate} 
                                onClick={handleDateClick}
                                schedules={dailySchedules}
                                isToday={isToday(date)}
                        />
                        )
                    }
                        
                    )
                }
            </div>
            {/* 일정 모달 */}
            {isModalOpen &&
                <ModalSchedule 
                    date={selectedDate} 
                    schedules={dailySchedules} 
                    handleScheduleSubmit={handleScheduleSubmit}
                    ModalXbuttonClick={ModalXbuttonClick} 
                    onDeleteSchedule={deleteSchedule}   
                />
            }
            
        </div>
        </>
    );
}