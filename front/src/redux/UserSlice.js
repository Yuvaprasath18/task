import { createSlice } from "@reduxjs/toolkit";

const UserSlice = createSlice({
    name:"users",
    initialState:{
        users:[],
        loading:false,
        pagination:{current:1,pageSize:3,total:0},
    },
    reducers: {
    setUsers: (state, action) => {
      state.users = action.payload?.users;
      state.pagination = {
        ...state.pagination,
        current: action.payload.page,
        total: action.payload.total,
      };
    },
    addUsers:(state,action)=>{
        state.users.push(action.payload);
    },

    updateUsers:(state,action)=>{
        state.users=state.users.map((u)=>
            u._id===action.payload._id ? action.payload : u
    );
    },

    deleteUsers:(state,action)=>{
        state.users=state.users.filter((fil)=>
        fil._id!==action.payload
        )
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

}
})



export const { setUsers, addUsers, updateUsers, deleteUsers, setLoading } = UserSlice.actions;
export default UserSlice.reducer;