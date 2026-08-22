import { useState, useEffect } from 'react';
import { taskService } from '../services';
import { priorityColors } from '../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi';

export default function Calendar() {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = async () => {
    try {
      const { data } = await taskService.getTasks({});
      setTasks(data.tasks);
    } catch (error) {
      toast.error('Failed to load tasks');
    }
  };

  const today = new Date();
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getTasksForDate = (day) => {
    if (!day) return [];
    const dateStr = new Date(year, month, day).toISOString().split('T')[0];
    return tasks.filter((t) => t.dueDate && t.dueDate.split('T')[0] === dateStr);
  };

  const selectedDayTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Calendar</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">View your tasks on a calendar</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 card !p-3 sm:!p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <button onClick={prevMonth} className="btn-ghost p-1.5 sm:p-2"><HiOutlineChevronLeft className="w-5 h-5" /></button>
            <h2 className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-white">{monthNames[month]} {year}</h2>
            <button onClick={nextMonth} className="btn-ghost p-1.5 sm:p-2"><HiOutlineChevronRight className="w-5 h-5" /></button>
          </div>

          {/* Desktop calendar */}
          <div className="hidden sm:grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-center text-xs font-medium text-gray-500 py-2">{d}</div>
            ))}
            {days.map((day, i) => {
              const dayTasks = getTasksForDate(day);
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              const isSelected = day === selectedDate;
              return (
                <button key={i} onClick={() => day && setSelectedDate(day)} disabled={!day}
                  className={`relative p-2 min-h-[70px] lg:min-h-[80px] rounded-lg text-left transition-all ${
                    !day ? '' : isToday ? 'bg-primary-50 dark:bg-primary-900/20 ring-1 ring-primary-500' : isSelected ? 'bg-primary-100 dark:bg-primary-900/30' : 'hover:bg-gray-50 dark:hover:bg-dark-bg'
                  }`}
                >
                  {day && (
                    <>
                      <span className={`text-xs sm:text-sm font-medium ${isToday ? 'text-primary-600 dark:text-primary-400' : 'text-gray-900 dark:text-white'}`}>{day}</span>
                      <div className="mt-1 space-y-0.5">
                        {dayTasks.slice(0, 3).map((task) => (
                          <div key={task._id} className="text-[9px] sm:text-[10px] truncate px-1 py-0.5 rounded bg-gray-100 dark:bg-dark-card">{task.title}</div>
                        ))}
                        {dayTasks.length > 3 && <span className="text-[9px] sm:text-[10px] text-gray-400">+{dayTasks.length - 3} more</span>}
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile calendar - compact grid */}
          <div className="sm:hidden grid grid-cols-7 gap-0.5">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="text-center text-[10px] font-medium text-gray-500 py-1">{d}</div>
            ))}
            {days.map((day, i) => {
              const dayTasks = getTasksForDate(day);
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              const isSelected = day === selectedDate;
              return (
                <button key={i} onClick={() => day && setSelectedDate(day)} disabled={!day}
                  className={`relative p-1 min-h-[36px] rounded text-center transition-all ${
                    !day ? '' : isToday ? 'bg-primary-50 dark:bg-primary-900/20 ring-1 ring-primary-500' : isSelected ? 'bg-primary-100 dark:bg-primary-900/30' : ''
                  }`}
                >
                  {day && (
                    <>
                      <span className={`text-[11px] font-medium ${isToday ? 'text-primary-600' : 'text-gray-900 dark:text-white'}`}>{day}</span>
                      {dayTasks.length > 0 && <div className="w-1 h-1 bg-primary-500 rounded-full mx-auto mt-0.5" />}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white mb-3 sm:mb-4">
            {selectedDate ? `Tasks for ${monthNames[month]} ${selectedDate}` : 'Select a date'}
          </h3>
          {selectedDayTasks.length === 0 ? (
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{selectedDate ? 'No tasks for this date' : 'Click on a date to see tasks'}</p>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {selectedDayTasks.map((task) => (
                <div key={task._id} className="p-2.5 sm:p-3 bg-gray-50 dark:bg-dark-bg rounded-lg">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-gray-900 dark:text-white text-xs sm:text-sm">{task.title}</span>
                    <span className={`text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${priorityColors[task.priority]}`}>{task.priority}</span>
                  </div>
                  {task.project && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: task.project.color }} />
                      <span className="text-[10px] sm:text-xs text-gray-500 truncate">{task.project.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
