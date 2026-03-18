import { createSlice } from "@reduxjs/toolkit";

const initialState = {
        estimatedDate:  '',
        projectDuration : 0,
        completedCount: 0,
        totalCount: 0,
        progress: 0,
        budgets: 0,
        teams: 0,
        jobEstimatedDate: '',
}
const DateformatterSlice = createSlice({
    name: 'formatter',
    initialState,
    reducers: {
        getEstimatedDate: (state, action)=>{
            const {estimatedDate, projectDuration, analytics, budgets, jobEstimatedDate, jobDuration} = action.payload;
            
            const date = new Date(estimatedDate ? estimatedDate : jobEstimatedDate).toLocaleDateString().split('/');
            let month = +date[0];
            let day = +date[1];
            let year = +date[2];
            month += projectDuration ? projectDuration : jobDuration;
            if(month > 12){
                year += Math.floor((month - 1)/12);
                month = ((month - 1)% 12) + 1;
            }
            const formattedDate = new Date(year, month - 1, day);
            const convertDateToString = formattedDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            })
            if(estimatedDate){
                state.estimatedDate = convertDateToString;
            }
            if(jobEstimatedDate){
                state.jobEstimatedDate = convertDateToString;
            }
            
            if(analytics){
                state.completedCount = analytics?.task_status_counts?.completed;
                state.totalCount = analytics?.total_tasks;
                state.teams = analytics?.team_size
            } 
            
            const {completedCount, totalCount} = state;
            if(completedCount === 0 && totalCount === 0){
                state.progress = 0;
            }else{
                state.progress = Math.floor((completedCount / totalCount) * 100);
            }
            
            if(budgets) state.budgets = budgets;
        }
    }
})

export const {getEstimatedDate} = DateformatterSlice.actions;
export default DateformatterSlice.reducer;

        // "analytics": {
        //     "tasks_completed": 0,
        //     "tasks_on_time": 0,
        //     "tasks_late": 0,
        //     "on_time_rate": 0.0,
        //     "average_cycle_time_hours": 0.0
        // }