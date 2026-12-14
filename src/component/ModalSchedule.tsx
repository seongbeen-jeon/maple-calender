import {useState} from 'react';

import type {SubmitEvent} from  'react';
import type {Schedule} from '../types/schedule.ts';

export default function ModalSchedule({date, schedules,handleScheduleSubmit,ModalXbuttonClick,onDeleteSchedule} : {date : Date, schedules : Schedule[], handleScheduleSubmit : (e : SubmitEvent<HTMLFormElement>) => void, ModalXbuttonClick : () => void, onDeleteSchedule : (schedule : Schedule) => void}){
    const [isInsertScheduleOpen, setIsInsertSchedule] = useState(false);
    const [clickedTitle, setClickedTitle] = useState("");
    const [clickedDetail, setClickedDetail] = useState("");

    const getDefaultDate = (date : Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2,"0");
        const day = String(date.getDate()).padStart(2,"0");

        return`${year}-${month}-${day}`;
    }

    const handleInsertSchedule = ()=>{
        setIsInsertSchedule(!isInsertScheduleOpen);
    }

    const handleDeleteSchedule = (scheduleToDelete : Schedule)=>{
        onDeleteSchedule(scheduleToDelete);
    }

    const onClickSchedule = (schedule : Schedule) => {
        if(isInsertScheduleOpen){ // 이미 스케쥴 클릭으로 열려있다면, 클릭 시 닫기
            setClickedTitle("");
            setClickedDetail("");

            setIsInsertSchedule(false);
        }else{ // 닫혀있다면 열기
            setClickedTitle(schedule.title);
            setClickedDetail(schedule.description ?? "");

            setIsInsertSchedule(true);  
        }
        console.log("click schedule!"); //test code
    }

    const handleSubmit = (e : SubmitEvent<HTMLFormElement>)=>{
        handleScheduleSubmit(e);
        setClickedTitle("");
        setClickedDetail("");
    }

    return(
        <>
        <div id="modalSchedule" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="flex flex-col w-80 h-[25rem] rounded-xl bg-white p-4 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold">일정</h2>

                    <button onClick={()=>ModalXbuttonClick()}>
                        X
                    </button>
                </div>

                {/* 이 날의 일정 보기 */}
                <div className="flex-1 h-min-[8rem] rounded-lg overflow-y-auto">
                    {schedules && (
                        schedules.map((schedule)=>
                            <div 
                                className="
                                    m-2 p-2 h-[3rem] 
                                    flex
                                    justify-between
                                    rounded-lg 
                                    bg-red-50
                                    hover:bg-red-100
                                    cursor-pointer">
                                <div 
                                    className="
                                        flex flex-col items-start justify-center
                                        "
                                    onClick={() => onClickSchedule(schedule)}
                                >
                                    <div className="text-lg font-gray-900">{schedule.title}</div>
                                    <div className="text-xs text-gray-500">{schedule.startDate} - {schedule.endDate}</div>
                                    {/**
                                     * <div className="test-lg font-gray-500">{schedule.startTime} ~ {schedule.endTime}</div>
                                     */}
                                </div>
                                <button id="deleteSchedule"
                                    className="rounded-lg text-red-500 hover:bg-red-200 cursor-pointer"
                                    onClick={(e) => {
                                        handleDeleteSchedule(schedule);
                                    }}
                                >
                                    삭제
                                </button>
                            </div>
                        )
                    )}
                </div>
                
                {/* 일정 추가 */}
                <div className="mt-auto mb-3">
                    {!isInsertScheduleOpen && (
                        <div className="flex justify-end">
                    
                            <span 
                                className="
                                    mx-3 mb-3 p-1 
                                    border-1 border-gray-200 rounded-md
                                    hover:bg-gray-100"
                                onClick={handleInsertSchedule}
                            >
                                추가하기
                            </span>
                        </div>
                    )
                    }
                    {isInsertScheduleOpen && (
                        <form onSubmit={handleSubmit} >
                            <input 
                                className="w-full h-[1.5rem] border border-gray-100 rounded outline-none m-1" 
                                type="text" 
                                placeholder='일정 이름' 
                                name="title" 
                                required
                                value={clickedTitle}
                                onChange={(e) => setClickedTitle(e.target.value)}
                            />

                            <input 
                                className="w-full h-[3rem] border border-gray-100 rounded outline-none m-1" 
                                type="text" 
                                placeholder='일정 내용' 
                                name="detail"
                                value={clickedDetail}
                                onChange={(e) => setClickedDetail(e.target.value)}
                            />
                            <div className="flex justify-between items-center my-2">
                                <span className="mx-2">
                                    시작 날짜
                                </span>
                                
                                <input type="date" name="startDate" defaultValue={getDefaultDate(date)}/>
                            </div>
                            <div className="flex justify-between">
                                <span className="mx-2">
                                    종료 날짜
                                </span>
                                
                                <input type="date" name="endDate" defaultValue={getDefaultDate(date)}/>
                            </div>
                            
                            <div className="flex justify-end">
                                <input type="submit" value={clickedTitle ? "수정" : "추가"}
                                    className="w-[3rem] h-[2rem] bg-blue-400 m-[0.5rem] rounded-lg text-white"
                                />
                            </div>
                        </form>
                    )}
                    
                </div>
            </div>
        </div>
        </>
    );
}