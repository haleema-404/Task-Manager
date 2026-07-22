const REGISTERED_USERS ='registered_users';
// what kinda key is ths REGISTERED_USERS
const ACTIVE_USER = 'active user';

interface UsersModel {
    name: string;
    email: string;
    password: string;
    confirmPass: string;
}
// vv For the new users that will sign up for the first time
const newUsers = (newUser: UsersModel) => {
    // getting veything from the localstorage with the key 'REGISTERED_USERS' : otherwise return empty array
    // catching the data in a string var as ocal storage stores only strings
    const userString = localStorage.getItem(REGISTERED_USERS) || "[]";

    const users = JSON.parse(userString) as UsersModel[]
    // by using the 'as Users' syntax , we tell, typescript that "Do not treat this variable as a mystery (any). 
    // Force it to be treated as the 'Users' type from this point forward."

    // pushing the newuser to the list [array] of the users
    users.push(newUser);

    // now again updating the localStorage with the key REGISTRED_USERS
    localStorage.setItem(REGISTERED_USERS , JSON.stringify(users));
}

// Now to check if the user trying to sign in already exists; passig the email entered
const isUserRegistred = (email: string) :boolean => { //boolean -- the return type
    // getting everything from the storage again 
    const userString = localStorage.getItem(REGISTERED_USERS) || null ;
    if(userString === null ){
        return false; //since no (zero) email is found no need to check futher
    }
    const users = JSON.parse(userString) as UsersModel[]

    const userFound = users.find(x => x.email === email);
    // return userFound !== null;
    return !!userFound;
}

// Now when the user is loggin in and we need to check if the user exists or not;
const getUser = (username: string, password: string) => {
    // 1. get al the users and check if any user exists
    const userString = localStorage.getItem(REGISTERED_USERS) || null
    if( userString === null ){
        return null;
    }

    //2. if user available, parse the JSON string
    const user = JSON.parse(userString) as UsersModel[]
    // 3. find the user who is trying to logged in
    const userFound = user.find(x => x.name === username && x.password === password)
    return userFound;
}


//  ----- TO STORE THE CURRENT OR ACTIVE USER
// updating  the ACtive user key to save the user that is currently logged in
const updateCurrentUser = (user: UsersModel) => {
    localStorage.setItem(ACTIVE_USER, JSON.stringify(user));
};

// 2. getting the details  of the current active user, to display?
const getCurrentUser = () => {
    const currentUser = localStorage.getItem(ACTIVE_USER) || null;
    if( currentUser === null ){
        return null;
    }
    return JSON.parse(currentUser);
}

// 3. When user logs out of the dashboard, the current user should also be removed from the LocalStorage
const deleteCurrentUser = () => {
    localStorage.removeItem(ACTIVE_USER);
}



export {newUsers, isUserRegistred, getUser, updateCurrentUser, getCurrentUser, deleteCurrentUser};