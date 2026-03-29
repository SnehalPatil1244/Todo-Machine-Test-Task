const cl = console.log;

const todoForm = document.getElementById('todoForm')
const todoContainer = document.getElementById('todoContainer')
const todocontrol = document.getElementById('todo')
const userIdcontrol = document.getElementById('userId')
const addtodobtn = document.getElementById('addtodobtn')
const updatetodobtn = document.getElementById('updatetodobtn')
const spinner = document.getElementById('spinner')

const BASE_URL = `https://b-20todo-default-rtdb.firebaseio.com`
const TODO_URL = `https://b-20todo-default-rtdb.firebaseio.com/todos.json`

let TodoArr = []
function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}

function toobjArr(obj) {
    for (const key in obj) {
        TodoArr.push({ ...obj[key], id: key })

    }
}

//generic function 
async function MakeApiCall(api_url, method_name, msg_body = null) {
    togglespinner(true)
    msg_body = msg_body ? JSON.stringify(msg_body) : null

    const configobj = {
        method: method_name,
        body: msg_body,
        headers: {
            auth: 'Token From Ls'
        }
    }
    try {
        let res = await fetch(api_url, configobj)
        let data = await res.json()

        if (!res.ok) {
            let err = res.statusText | data.error | 'something went wrong'
            throw new Error(err)
        }
        return data
    }
    catch (err) {
        cl(err)
    }
    finally {
        togglespinner(false)
    }

}

//read

function createtodocards(arr) {
    let result = '';
    for (let i = arr.length - 1; i >= 0; i--) {
        result += ` <div class="col-md-4 mb-3" id="${arr[i].id}">
                                <div class="card h-100">
                                <div class="card-body">
                                <h5 class="card-title">${arr[i].todo}</h5>
                                <p>UserId : ${arr[i].userId}</p>
                                </div>
                                <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                        </div>
                                </div>

                                </div>`
    }

    todoContainer.innerHTML = result;
}

async function fetchtodo() {

    try {
        let data = await MakeApiCall(TODO_URL, "GET")
        toobjArr(data)
        createtodocards(TodoArr)
    }
    catch (err) {
        cl(err)

    }

}
fetchtodo()


//create
 async function ontodosubmit(eve) {
    eve.preventDefault()

    let todo_obj = {
        todo: todocontrol.value,
        completed: false,
        userId: userIdcontrol.value
    }

    try {
        let res = await MakeApiCall(TODO_URL, "POST", todo_obj)

        todoForm.reset()
        let col = document.createElement('div')
        col.className = 'col-md-4 mb-4'
        col.id = res.name
        col.innerHTML = `
         <div class="card h-100">
                                <div class="card-body">
                                <h5 class="card-title">${todo_obj.todo}</h5>
                                <p>UserId : ${todo_obj.userId}</p>
                                </div>
                                <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                        </div>
                                </div>
`
        todoContainer.prepend(col)
        snackbar(`The New todo With Id ${res.name} Is Added Successfully !!`, 'success')
    }
    catch(err){
        cl(err)
    }
}


//edit

 async function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID',EDIT_ID)
    let EDIT_URL = `${BASE_URL}/todos/${EDIT_ID}.json`

    try {
        let res = await MakeApiCall(EDIT_URL,"GET")
        todocontrol.value = res.todo
        userIdcontrol.value = res.userId

        updatetodobtn.classList.remove('d-none')
        addtodobtn.classList.add('d-none')
    }
    catch(err){
        cl(err)
    }
}

//update

 async function ontodoupdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/todos/${UPDATE_ID}.json`
    let UPDATED_OBJ = {
        todo : todocontrol.value,
        userId : userIdcontrol.value
    }
    try {

        let res = await MakeApiCall(UPDATED_URL,"PATCH",UPDATED_OBJ)
        todoForm.reset()

        let col = document.getElementById(UPDATE_ID)
         let h5 = col.querySelector('.card-body h5').innerText = res.todo
         let p = col.querySelector('.card-body p').innerHTML = `UserId : ${res.userId}`

         updatetodobtn.classList.add('d-none')
         addtodobtn.classList.remove('d-none')

         snackbar(`The New post with id ${UPDATE_ID} is Updated Successfully !!! `, 'success')

    }
    catch(err){
        cl(err)
    }
}


async function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id
    
    try {
        let getConfirm = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        })
        if (getConfirm.isConfirmed) {
            let REMOVE_URL = `${BASE_URL}/todos/${REMOVE_ID}.json`
            let res = await MakeApiCall(REMOVE_URL, 'DELETE')
            ele.closest('.col-md-4').remove()
            snackbar(`the post with id ${REMOVE_ID}is removed successfully !!!`, 'success')
        }
    }

    
    catch(err){
        cl(err)
    }
}
todoForm.addEventListener('submit', ontodosubmit)
updatetodobtn.addEventListener('click',ontodoupdate)