
document.addEventListener('DOMContentLoaded', () => {
 
  const composer      = document.getElementById('composer');
  const taskInput      = document.getElementById('task-input');
  const taskList        = document.getElementById('task-list');
  const ledger           = document.querySelector('.ledger');
  const filtersNav      = document.getElementById('filters');
  const remainingText  = document.getElementById('remaining-text');
  const clearBtn         = document.getElementById('clear-completed');
  const sealProgress   = document.getElementById('seal-progress');
  const sealCount       = document.getElementById('seal-count');
 
  const STORAGE_KEY = 'ledger-todos-v1';
  let tasks = loadTasks();
  let currentFilter = 'all';
 
  /* ---------- storage ---------- */
  function loadTasks(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    }catch(e){
      return [];
    }
  }
  function saveTasks(){
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }catch(e){
      console.warn('Tidak bisa menyimpan ke localStorage:', e);
    }
  }
 
  /* ---------- rendering ---------- */
  function render(){
    taskList.innerHTML = '';
 
    const visible = tasks.filter(t => {
      if(currentFilter === 'active') return !t.completed;
      if(currentFilter === 'completed') return t.completed;
      return true;
    });
 
    visible.forEach(task => taskList.appendChild(buildTaskEl(task)));
 
    ledger.classList.toggle('is-empty', tasks.length === 0);
 
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const remaining = total - done;
 
    remainingText.textContent = total === 0
      ? 'Belum ada tugas'
      : `${remaining} tugas tersisa`;
 
    sealCount.textContent = `${done}/${total}`;
    const pct = total === 0 ? 0 : (done / total) * 100;
    sealProgress.style.strokeDashoffset = 100 - pct;
 
    clearBtn.style.visibility = done > 0 ? 'visible' : 'hidden';
  }
 
  function buildTaskEl(task){
    const li = document.createElement('li');
    li.className = 'task' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;
 
    li.innerHTML = `
      <input type="checkbox" class="task__check" ${task.completed ? 'checked' : ''} aria-label="Tandai selesai">
      <span class="task__text"></span>
      <div class="task__actions">
        <button type="button" class="edit-btn" aria-label="Edit tugas" ${task.completed ? 'disabled' : ''}>
          <i class="fa-solid fa-pen"></i>
        </button>
        <button type="button" class="delete-btn" aria-label="Hapus tugas">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;
    li.querySelector('.task__text').textContent = task.text;
 
    li.querySelector('.task__check').addEventListener('change', (e) => {
      task.completed = e.target.checked;
      saveTasks();
      render();
    });
 
    li.querySelector('.delete-btn').addEventListener('click', () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks();
      render();
    });
 
    li.querySelector('.edit-btn').addEventListener('click', () => {
      if(task.completed) return;
      startEdit(li, task);
    });
 
    return li;
  }
 
  function startEdit(li, task){
    li.classList.add('editing');
    const actions = li.querySelector('.task__actions');
 
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task__edit-input';
    input.value = task.text;
    input.maxLength = 140;
    li.insertBefore(input, actions);
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
 
    const finish = (commit) => {
      const val = input.value.trim();
      if(commit && val){
        task.text = val;
        saveTasks();
      }
      render();
    };
 
    input.addEventListener('keydown', (e) => {
      if(e.key === 'Enter'){ e.preventDefault(); finish(true); }
      if(e.key === 'Escape'){ e.preventDefault(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
  }
 
  /* ---------- adding tasks ---------- */
  function addTask(){
    const text = taskInput.value.trim();
    if(!text) return;
 
    tasks.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      completed: false
    });
 
    taskInput.value = '';
    saveTasks();
    render();
  }
 
  composer.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask();
  });
 
  /* ---------- filters ---------- */
  filtersNav.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter');
    if(!btn) return;
 
    filtersNav.querySelectorAll('.filter').forEach(f => {
      f.classList.remove('active');
      f.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
 
    currentFilter = btn.dataset.filter;
    render();
  });
 
  /* ---------- clear completed ---------- */
  clearBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render();
  });
 
  render();
});
 