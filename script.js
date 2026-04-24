const taskInput = document.querySelector('#taskInput');
const addBtn = document.querySelector('#addBtn');
const taskList = document.querySelector('#taskList');
const clearAllBtn = document.querySelector('#clearAllBtn');

document.addEventListener('DOMContentLoaded', () => {
    getTasks();
    createSnow();
});

addBtn.addEventListener('click', () => {
    const text = taskInput.value.trim();
    if (text) {
        const taskObj = { id: Date.now(), text: text, completed: false };
        saveLocalTask(taskObj);
        renderTask(taskObj, true); // true means prepend
        taskInput.value = "";
    }
});

taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addBtn.click();
});

function renderTask(taskObj, isNew = false) {
    const li = document.createElement('li');
    li.className = `list-group-item shadow-sm ${taskObj.completed ? 'completed-task' : ''}`;
    li.innerHTML = `
        <span class="task-text">${taskObj.text}</span>
        <div class="actions ms-3 d-flex gap-2">
            <button class="btn btn-sm btn-light text-primary edit-btn">Edit</button>
            <button class="btn btn-sm btn-light text-danger delete-btn">Delete</button>
        </div>
    `;

    const span = li.querySelector('.task-text');
    const editBtn = li.querySelector('.edit-btn');

    // Toggle Complete
    span.addEventListener('click', () => {
        if (li.classList.contains('editing')) return; // Safety check
        
        const isNowDone = li.classList.toggle('completed-task');
        updateTaskStatus(taskObj.id);
        updateCounter();
        
        if(isNowDone) {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.8 },
                colors: ['#10b981', '#3b82f6']
            });
        }
    });

    // Edit Function
    editBtn.addEventListener('click', () => {
        if (!li.classList.contains('editing')) {
            li.classList.add('editing');
            const currentText = span.innerText;
            span.innerHTML = `<input type="text" class="form-control form-control-sm" value="${currentText}">`;
            editBtn.innerText = 'Save';
            span.querySelector('input').focus();
        } else {
            const newText = span.querySelector('input').value;
            updateLocalTask(taskObj.id, newText);
            span.innerText = newText;
            li.classList.remove('editing');
            editBtn.innerText = 'Edit';
        }
    });

    li.querySelector('.delete-btn').addEventListener('click', () => {
        removeLocalTask(taskObj.id);
        li.remove();
        updateCounter();
    });

    if (isNew) taskList.prepend(li);
    else taskList.appendChild(li);
    
    updateCounter();
}

function updateCounter() {
    const activeTasks = Array.from(taskList.children).filter(li => !li.classList.contains('completed-task')).length;
    const totalTasks = taskList.children.length;
    
    document.querySelector('#navCounter').innerText = `${activeTasks} Mission${activeTasks !== 1 ? 's' : ''}`;
    document.querySelector('#taskCountLarge').innerText = activeTasks;
    
    const emptyState = document.querySelector('#emptyState');
    totalTasks === 0 ? emptyState.classList.remove('d-none') : emptyState.classList.add('d-none');
}

// Storage Helpers
function saveLocalTask(t){
    let ts=JSON.parse(localStorage.getItem('tasks'))||[];
    ts.push(t);
    localStorage.setItem('tasks',JSON.stringify(ts));
}
function getTasks(){
    (JSON.parse(localStorage.getItem('tasks'))||[]).forEach(t=>renderTask(t));
}
function removeLocalTask(id){
    let ts=JSON.parse(localStorage.getItem('tasks'));
    localStorage.setItem('tasks',JSON.stringify(ts.filter(t=>t.id!==id)));
}
function updateLocalTask(id,txt){
    let ts=JSON.parse(localStorage.getItem('tasks'));
    let i=ts.findIndex(t=>t.id===id);
    if(i!==-1) ts[i].text=txt;
    localStorage.setItem('tasks',JSON.stringify(ts));
}
function updateTaskStatus(id){
    let ts=JSON.parse(localStorage.getItem('tasks'));
    let i=ts.findIndex(t=>t.id===id);
    if(i!==-1) ts[i].completed=!ts[i].completed;
    localStorage.setItem('tasks',JSON.stringify(ts));
}

function createSnow() {
    const container = document.querySelector('.snow-container');
    for (let i = 0; i < 35; i++) {
        let flake = document.createElement('div');
        flake.className = 'snowflake';
        let size = Math.random() * 5 + 2 + 'px';
        flake.style.width = size;
        flake.style.height = size;
        flake.style.left = Math.random() * 100 + 'vw';
        flake.style.animationDuration = Math.random() * 3 + 4 + 's';
        flake.style.opacity = Math.random() * 0.6;
        container.appendChild(flake);
    }
}

clearAllBtn.addEventListener('click', () => {
    if(confirm("Wipe all missions, SARAH?")) {
        taskList.innerHTML = "";
        localStorage.removeItem('tasks');
        updateCounter();
    }
});
