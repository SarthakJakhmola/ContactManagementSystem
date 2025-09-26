document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contact-form');
    const contactList = document.getElementById('contact-list');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const formTitle = document.getElementById('form-title');
    const submitBtn = document.getElementById('submit-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const notification = document.getElementById('notification');
    
    let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
    let editingId = null;
    
    function showNotification(message, type) {
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    function saveContacts() {
        localStorage.setItem('contacts', JSON.stringify(contacts));
    }
    
    function renderContacts(contactsToRender = contacts) {
        contactList.innerHTML = '';
        
        if (contactsToRender.length === 0) {
            contactList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-address-book"></i>
                    <h3>No contacts found</h3>
                    <p>Add your first contact using the form on the left</p>
                </div>
            `;
            return;
        }
        
        contactsToRender.forEach(contact => {
            const contactCard = document.createElement('div');
            contactCard.className = 'contact-card';
            contactCard.innerHTML = `
                <h3 class="contact-name">${contact.name}</h3>
                <div class="contact-info">
                    <div><i class="fas fa-phone"></i> ${contact.phone}</div>
                    ${contact.email ? `<div><i class="fas fa-envelope"></i> ${contact.email}</div>` : ''}
                    ${contact.address ? `<div><i class="fas fa-map-marker-alt"></i> ${contact.address}</div>` : ''}
                    ${contact.notes ? `<div><i class="fas fa-sticky-note"></i> ${contact.notes}</div>` : ''}
                </div>
                <div class="contact-actions">
                    <button class="btn btn-edit edit-btn" data-id="${contact.id}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger delete-btn" data-id="${contact.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            contactList.appendChild(contactCard);
        });
        
        attachEventListeners();
    }
    
    function attachEventListeners() {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                deleteContact(id);
            });
        });
        
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                editContact(id);
            });
        });
    }
    
    function addContact(contact) {
        contact.id = Date.now().toString();
        contacts.push(contact);
        saveContacts();
        renderContacts();
        showNotification('Contact added successfully!', 'success');
    }
    
    function updateContact(id, updatedContact) {
        const index = contacts.findIndex(contact => contact.id === id);
        if (index !== -1) {
            contacts[index] = { ...updatedContact, id };
            saveContacts();
            renderContacts();
            showNotification('Contact updated successfully!', 'success');
        }
    }
    
    function deleteContact(id) {
        if (confirm('Are you sure you want to delete this contact?')) {
            contacts = contacts.filter(contact => contact.id !== id);
            saveContacts();
            renderContacts();
            showNotification('Contact deleted successfully!', 'success');
        }
    }
    
    function editContact(id) {
        const contact = contacts.find(contact => contact.id === id);
        if (contact) {
            document.getElementById('name').value = contact.name;
            document.getElementById('phone').value = contact.phone;
            document.getElementById('email').value = contact.email || '';
            document.getElementById('address').value = contact.address || '';
            document.getElementById('notes').value = contact.notes || '';
            
            editingId = id;
            formTitle.textContent = 'Edit Contact';
            submitBtn.textContent = 'Update Contact';
            cancelBtn.classList.remove('hidden');
        }
    }
    
    function cancelEdit() {
        contactForm.reset();
        editingId = null;
        formTitle.textContent = 'Add New Contact';
        submitBtn.textContent = 'Add Contact';
        cancelBtn.classList.add('hidden');
    }
    
    function searchContacts() {
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm.trim() === '') {
            renderContacts();
            return;
        }
        
        const filteredContacts = contacts.filter(contact => 
            contact.name.toLowerCase().includes(searchTerm) ||
            contact.phone.includes(searchTerm) ||
            (contact.email && contact.email.toLowerCase().includes(searchTerm)) ||
            (contact.address && contact.address.toLowerCase().includes(searchTerm)) ||
            (contact.notes && contact.notes.toLowerCase().includes(searchTerm))
        );
        
        renderContacts(filteredContacts);
    }
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        
        if (!name || !phone) {
            showNotification('Name and phone are required fields!', 'error');
            return;
        }
        
        const contact = {
            name: name,
            phone: phone,
            email: document.getElementById('email').value.trim(),
            address: document.getElementById('address').value.trim(),
            notes: document.getElementById('notes').value.trim()
        };
        
        if (editingId) {
            updateContact(editingId, contact);
            cancelEdit();
        } else {
            addContact(contact);
            contactForm.reset();
        }
    });
    
    cancelBtn.addEventListener('click', cancelEdit);
    
    searchBtn.addEventListener('click', searchContacts);
    
    searchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            searchContacts();
        }
    });
    
    searchInput.addEventListener('input', function() {
        if (this.value === '') {
            renderContacts();
        }
    });
    
    function exportContacts() {
        const dataStr = JSON.stringify(contacts, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'contacts.json';
        link.click();
        URL.revokeObjectURL(url);
    }
    
    function importContacts(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedContacts = JSON.parse(e.target.result);
                if (Array.isArray(importedContacts)) {
                    contacts = importedContacts;
                    saveContacts();
                    renderContacts();
                    showNotification('Contacts imported successfully!', 'success');
                } else {
                    showNotification('Invalid file format!', 'error');
                }
            } catch (error) {
                showNotification('Error importing contacts!', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    function addImportExportButtons() {
        const contactsHeader = document.querySelector('.contacts-header');
        const importExportDiv = document.createElement('div');
        importExportDiv.className = 'import-export';
        importExportDiv.innerHTML = `
            <button class="btn btn-success" id="export-btn">
                <i class="fas fa-download"></i> Export
            </button>
            <label for="import-file" class="btn btn-primary">
                <i class="fas fa-upload"></i> Import
            </label>
            <input type="file" id="import-file" accept=".json" style="display: none;">
        `;
        contactsHeader.appendChild(importExportDiv);
        
        document.getElementById('export-btn').addEventListener('click', exportContacts);
        document.getElementById('import-file').addEventListener('change', importContacts);
    }
    
    function init() {
        renderContacts();
        addImportExportButtons();
    }
    
    init();
});