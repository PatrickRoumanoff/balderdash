import React from "react"

export function Timer({ countdown, maxTime = 120, messages }: { countdown: number, maxTime?: number, messages?: boolean }) {
    const minutes = Math.floor(countdown / 60);
    const seconds = countdown % 60;
    const timeDisplay = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    const percentage = (countdown / maxTime) * 100;
    
    const getColorClass = () => {
        if (countdown <= 30) return 'bg-red-600';
        if (countdown <= 60) return 'bg-yellow-500';
        return 'bg-green-600';
    };
    
    const getTextColorClass = () => {
        if (countdown <= 30) return 'text-red-600';
        if (countdown <= 60) return 'text-yellow-600';
        return 'text-green-600';
    };
    
    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Time Remaining</span>
                    <span className={`text-lg font-bold ${getTextColorClass()}`}>
                        {timeDisplay}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                        className={`h-2.5 rounded-full transition-all duration-1000 ${getColorClass()}`}
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>
                
                {messages && countdown <= 30 && countdown > 0 && (
                    <p className="text-sm text-red-600 text-center font-medium">
                        ⚠️ Hurry! Time is running out!
                    </p>
                )}
                {messages && countdown === 0 && (
                    <p className="text-sm text-red-600 text-center font-medium">
                        ⏰ Time's up!
                    </p>
                )}
            </div>
        </div>
    );
}
