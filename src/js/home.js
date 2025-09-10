 const VIEWS = {
            DASHBOARD: 'dashboard',
            TODOS: 'todos',
            MEMBER: 'member',
            PAYMENTS: 'payments'
        };

        const userId = localStorage.getItem('userId') || crypto.randomUUID();
        localStorage.setItem('userId', userId);

        let data = {
            members: JSON.parse(localStorage.getItem('members')) || [],
            payments: JSON.parse(localStorage.getItem('payments')) || [],
            todos: JSON.parse(localStorage.getItem('todos')) || []
        };

        let currentFilter = 'all';

        const viewButtons = document.querySelectorAll('.sidebar-nav button');
        const viewSections = document.querySelectorAll('.view-section');
        const userIdDisplay = document.getElementById('userId-display');
        
        // Member elements
        const membersList = document.getElementById('members-list');
        const memberSearchInput = document.getElementById('memberSearch');
        const addMemberBtn = document.getElementById('add-member-btn');
        const memberModal = document.getElementById('member-modal');
        const memberModalTitle = document.getElementById('member-modal-title');
        const memberForm = document.getElementById('member-form');
        const memberFormInputs = {
            id: document.getElementById('member-id'),
            firstName: document.getElementById('memberFirstName'),
            lastName: document.getElementById('memberLastName'),
            email: document.getElementById('memberEmail')
        };


        // Payments elements
        const paymentsList = document.getElementById('payments-list');
        const addPaymentBtn = document.getElementById('add-payment-btn');
        const paymentModal = document.getElementById('payment-modal');
        const paymentModalTitle = document.getElementById('modal-title');
        const paymentForm = document.getElementById('payment-form');
        const paymentFormInputs = {
            id: document.getElementById('payment-id'),
            name: document.getElementById('paymentName'),
            type: document.getElementById('paymentType'),
            account: document.getElementById('paymentAccount')
        };

        // Todos elements
        const todoForm = document.getElementById('todo-form');
        const todosList = document.getElementById('todos-list');
        const todoModal = document.getElementById('todo-modal');
        const todoEditForm = document.getElementById('todo-edit-form');
        const todoModalTitle = document.getElementById('todo-modal-title');
        const resetButton = document.getElementById('reset-form-btn');
        const filterButtons = document.querySelectorAll('.filter-btn');

        const totalTodosStat = document.getElementById('totalTodos-stat');
        const completedTodosStat = document.getElementById('completedTodos-stat');
        const pendingTodosStat = document.getElementById('pendingTodos-stat');

        // Initial setup and event listeners
        document.addEventListener('DOMContentLoaded', () => {
            userIdDisplay.textContent = userId;
            renderView(VIEWS.DASHBOARD);
            renderMembers();
            renderPayments();
            renderTodos();
            updateDashboardStats();
        });

        viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                viewButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                const view = button.id.replace('-btn', '');
                renderView(view);
            });
        });
        
        // Listen for search input
        memberSearchInput.addEventListener('input', (e) => {
            const query = e.target.value;
            renderMembers(query);
        });
        
        // Todo filtering
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                currentFilter = e.target.dataset.filter;
                filterButtons.forEach(btn => btn.classList.remove('btn-primary'));
                e.target.classList.add('btn-primary');
                renderTodos();
            });
        });

        // Member CRUD
        addMemberBtn.addEventListener('click', () => {
            memberModalTitle.textContent = 'Add New Member';
            memberForm.reset();
            memberFormInputs.id.value = '';
            memberModal.classList.add('active');
        });

        memberForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = memberFormInputs.id.value;
            const newMember = {
                id: id || Date.now().toString(),
                firstName: memberFormInputs.firstName.value,
                lastName: memberFormInputs.lastName.value,
                email: memberFormInputs.email.value
            };

            if (id) {
                const index = data.members.findIndex(m => m.id === id);
                if (index !== -1) {
                    data.members[index] = newMember;
                }
            } else {
                data.members.push(newMember);
            }
            saveData();
            memberModal.classList.remove('active');
            renderMembers();
        });

        document.querySelectorAll('.modal-close-member').forEach(btn => {
            btn.addEventListener('click', () => {
                memberModal.classList.remove('active');
            });
        });

        function renderMembers(searchQuery = '') {
            membersList.innerHTML = '';
            const normalizedQuery = searchQuery.toLowerCase();
            const filteredMembers = data.members.filter(member => {
                const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
                const email = member.email.toLowerCase();
                return fullName.includes(normalizedQuery) || email.includes(normalizedQuery);
            });
            
            if (filteredMembers.length === 0) {
                membersList.innerHTML = '<p class="text-sm text-center text-slate-400">No members found.</p>';
                return;
            }

            filteredMembers.forEach(member => {
                const item = document.createElement('div');
                item.className = 'member-card';
                item.innerHTML = `
                    <h3>${member.firstName} ${member.lastName}</h3>
                    <p>${member.email}</p>
                    <div class="member-card-actions">
                        <button class="btn btn-secondary btn-sm edit-member-btn" data-id="${member.id}">Edit</button>
                        <button class="btn btn-danger btn-sm delete-member-btn" data-id="${member.id}">Delete</button>
                    </div>
                `;
                membersList.appendChild(item);
            });

            membersList.querySelectorAll('.edit-member-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    const memberToEdit = data.members.find(m => m.id === id);
                    if (memberToEdit) {
                        memberModalTitle.textContent = 'Edit Member Profile';
                        memberFormInputs.id.value = memberToEdit.id;
                        memberFormInputs.firstName.value = memberToEdit.firstName;
                        memberFormInputs.lastName.value = memberToEdit.lastName;
                        memberFormInputs.email.value = memberToEdit.email;
                        memberModal.classList.add('active');
                    }
                });
            });

            membersList.querySelectorAll('.delete-member-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    data.members = data.members.filter(m => m.id !== id);
                    saveData();
                    renderMembers();
                });
            });
        }

        // Payments CRUD
        addPaymentBtn.addEventListener('click', () => {
            paymentModalTitle.textContent = 'Add New Payment';
            paymentForm.reset();
            paymentFormInputs.id.value = '';
            paymentModal.classList.add('active');
        });

        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = paymentFormInputs.id.value;
            const newPayment = {
                id: id || Date.now().toString(),
                name: paymentFormInputs.name.value,
                type: paymentFormInputs.type.value,
                account: paymentFormInputs.account.value,
                createdDate: new Date().toLocaleDateString()
            };

            if (id) {
                const index = data.payments.findIndex(p => p.id === id);
                if (index !== -1) {
                    data.payments[index] = newPayment;
                }
            } else {
                data.payments.push(newPayment);
            }
            saveData();
            paymentModal.classList.remove('active');
            renderPayments();
        });
        
        document.querySelectorAll('.modal-close-payment').forEach(btn => {
            btn.addEventListener('click', () => {
                paymentModal.classList.remove('active');
            });
        });

        function renderPayments() {
            paymentsList.innerHTML = '';
            if (data.payments.length === 0) {
                paymentsList.innerHTML = '<p class="text-sm text-center text-slate-400">No payment methods added yet.</p>';
                return;
            }
            data.payments.forEach(payment => {
                const item = document.createElement('div');
                item.className = 'payment-card';
                item.innerHTML = `
                    <div class="payment-card-header">
                        ${payment.name}
                        <div class="payment-card-actions">
                            <button class="btn btn-secondary btn-sm edit-btn" data-id="${payment.id}">Edit</button>
                            <button class="btn btn-danger btn-sm delete-btn" data-id="${payment.id}">Delete</button>
                        </div>
                    </div>
                    <div class="payment-card-details">
                        <p>Type: ${payment.type}</p>
                        <p>Account: ${payment.account}</p>
                        <p>Created: ${payment.createdDate}</p>
                    </div>
                `;
                paymentsList.appendChild(item);
            });
            
            paymentsList.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    const paymentToEdit = data.payments.find(p => p.id === id);
                    if (paymentToEdit) {
                        paymentModalTitle.textContent = 'Edit Payment';
                        paymentFormInputs.id.value = paymentToEdit.id;
                        paymentFormInputs.name.value = paymentToEdit.name;
                        paymentFormInputs.type.value = paymentToEdit.type;
                        paymentFormInputs.account.value = paymentToEdit.account;
                        paymentModal.classList.add('active');
                    }
                });
            });

            paymentsList.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    data.payments = data.payments.filter(p => p.id !== id);
                    saveData();
                    renderPayments();
                });
            });
        }

        // Todos CRUD
        todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newTodo = {
                id: Date.now().toString(),
                subject: document.getElementById('todoSubject').value,
                content: document.getElementById('todoContent').value,
                priority: document.getElementById('todoPriority').value,
                createdDate: new Date().toLocaleDateString(),
                isCompleted: false
            };
            data.todos.push(newTodo);
            saveData();
            todoForm.reset();
            renderTodos();
        });

        // Reset button listener for the todo form
        resetButton.addEventListener('click', () => {
            todoForm.reset();
        });

        todoEditForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('todo-id').value;
            const todoToEdit = data.todos.find(t => t.id === id);
            if (todoToEdit) {
                todoToEdit.subject = document.getElementById('editSubject').value;
                todoToEdit.content = document.getElementById('editContent').value;
                todoToEdit.priority = document.getElementById('editPriority').value;
            }
            saveData();
            todoModal.classList.remove('active');
            renderTodos();
        });

        document.querySelectorAll('.modal-close-todo').forEach(btn => {
            btn.addEventListener('click', () => {
                todoModal.classList.remove('active');
            });
        });

        function renderTodos() {
            todosList.innerHTML = '';
            
            let filteredTodos = [];
            if (currentFilter === 'completed') {
                filteredTodos = data.todos.filter(t => t.isCompleted);
            } else if (currentFilter === 'pending') {
                filteredTodos = data.todos.filter(t => !t.isCompleted);
            } else {
                filteredTodos = data.todos;
            }

            if (filteredTodos.length === 0) {
                todosList.innerHTML = '<p class="text-sm text-center text-slate-400">No todos match this filter.</p>';
                return;
            }

            filteredTodos.forEach(todo => {
                const item = document.createElement('div');
                item.className = `todo-item ${todo.isCompleted ? 'completed' : ''}`;
                item.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 1rem; flex-grow: 1;">
                        <input type="checkbox" class="todo-checkbox" data-id="${todo.id}" ${todo.isCompleted ? 'checked' : ''}>
                        <div class="todo-item-details">
                            <span class="todo-subject">${todo.subject}</span>
                            <span class="todo-content">${todo.content}</span>
                            <div style="display: flex; gap: 0.75rem; align-items: center; margin-top: 0.5rem;">
                                <span class="todo-priority ${todo.priority}">${todo.priority}</span>
                                <span class="text-sm text-slate-500">Created: ${todo.createdDate}</span>
                            </div>
                        </div>
                    </div>
                    <div class="todo-actions">
                        <button class="btn btn-secondary btn-sm edit-todo-btn" data-id="${todo.id}">Edit</button>
                        <button class="btn btn-danger btn-sm delete-todo-btn" data-id="${todo.id}">Delete</button>
                    </div>
                `;
                todosList.appendChild(item);
            });

            todosList.querySelectorAll('.edit-todo-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    const todoToEdit = data.todos.find(t => t.id === id);
                    if (todoToEdit) {
                        document.getElementById('todo-id').value = todoToEdit.id;
                        document.getElementById('editSubject').value = todoToEdit.subject;
                        document.getElementById('editContent').value = todoToEdit.content;
                        document.getElementById('editPriority').value = todoToEdit.priority;
                        todoModal.classList.add('active');
                    }
                });
            });

            todosList.querySelectorAll('.delete-todo-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    data.todos = data.todos.filter(t => t.id !== id);
                    saveData();
                    renderTodos();
                });
            });

            todosList.querySelectorAll('.todo-checkbox').forEach(checkbox => {
                checkbox.addEventListener('change', (e) => {
                    const id = e.target.dataset.id;
                    const todoToUpdate = data.todos.find(t => t.id === id);
                    if (todoToUpdate) {
                        todoToUpdate.isCompleted = e.target.checked;
                        saveData();
                        renderTodos();
                    }
                });
            });
        }

        function updateDashboardStats() {
            const total = data.todos.length;
            const completed = data.todos.filter(t => t.isCompleted).length;
            const pending = total - completed;

            totalTodosStat.textContent = total;
            completedTodosStat.textContent = completed;
            pendingTodosStat.textContent = pending;
        }

        // Helper functions
        function renderView(viewId) {
            viewSections.forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(`${viewId}-view`).classList.add('active');
        }

        function saveData() {
            localStorage.setItem('members', JSON.stringify(data.members));
            localStorage.setItem('payments', JSON.stringify(data.payments));
            localStorage.setItem('todos', JSON.stringify(data.todos));
            updateDashboardStats();
        }

        document.getElementById("logout-btn").addEventListener("click", () => {
            window.location.href = "../../index.html";
        });