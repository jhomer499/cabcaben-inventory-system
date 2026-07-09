
const defaultEquipment = [
    { id: "EQ-001", name: "Microscope", category: "Biology", quantity: 2, status: "Available" },
    { id: "EQ-002", name: "Beaker Set", category: "Chemistry", quantity: 4, status: "In Use" },
    { id: "EQ-003", name: "Test Tube Rack", category: "Chemistry", quantity: 1, status: "Available" }
];

const defaultLogs = [
    { id: "#1001", user: "Renz Lopez", role: "Admin", action: "Added New Equipment", target: "Microscope (EQ-004)", time: "Jun 28, 2026, 2:15 PM", status: "Success" },
    { id: "#1002", user: "Maria Santos", role: "Teacher", action: "Kiosk QR Scan Lookup", target: "Beaker Set (EQ-002)", time: "Jun 28, 2026, 11:30 AM", status: "Completed" }
];

function getInventory() {
    const data = localStorage.getItem('cabcaben_inventory');
    if (!data) {
        localStorage.setItem('cabcaben_inventory', JSON.stringify(defaultEquipment));
        return defaultEquipment;
    }
    return JSON.parse(data);
}

function getLogs() {
    const data = localStorage.getItem('cabcaben_logs');
    if (!data) {
        localStorage.setItem('cabcaben_logs', JSON.stringify(defaultLogs));
        return defaultLogs;
    }
    return JSON.parse(data);
}

function saveInventory(array) { localStorage.setItem('cabcaben_inventory', JSON.stringify(array)); }
function saveLogs(array) { localStorage.setItem('cabcaben_logs', JSON.stringify(array)); }



function renderInventoryTable(items) {
    const body = document.getElementById('inventoryTableBody');
    if (!body) return;
    body.innerHTML = '';
    
    if (items.length === 0) {
        body.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 20px; color: #777;">No records match your filters.</td></tr>`;
        return;
    }
    
    items.forEach(item => {
        const row = document.createElement('tr');
        const stClass = item.status.toLowerCase().replace(" ", "-");
        
        
        row.innerHTML = `
            <td>${item.id}</td>
            <td><strong>${item.name}</strong></td>
            <td>${item.category}</td>
            <td>${item.quantity}</td>
            <td><span class="status-badge ${stClass}">${item.status}</span></td>
            <td><button class="link-btn" onclick="window.location.href='equipment-success.html?id=${item.id}'">View</button></td>
            <td><button class="action-btn" onclick="deleteItem('${item.id}')" style="color: #c62828; font-weight: bold;">Delete</button></td>
        `;
        body.appendChild(row);
    });
}

function renderLogsTable(logs) {
    const body = document.getElementById('logTableBody');
    if (!body) return;
    body.innerHTML = '';
    logs.forEach(log => {
        const row = document.createElement('tr');
        const badgeClass = log.status === 'Success' ? 'success-text' : 'complete-text';
        row.innerHTML = `
            <td>${log.id}</td>
            <td>${log.user}</td>
            <td>${log.role}</td>
            <td>${log.action}</td>
            <td>${log.target}</td>
            <td>${log.time}</td>
            <td><span class="status-badge ${badgeClass}">${log.status}</span></td>
        `;
        body.appendChild(row);
    });
}


function filterInventory() {
    const q = document.getElementById('tableSearch').value.toLowerCase();
    const cat = document.getElementById('categoryFilter').value.toLowerCase();
    const stat = document.getElementById('statusFilter').value.toLowerCase();
    
    const res = getInventory().filter(i => {
        const mQ = i.name.toLowerCase().includes(q) || i.id.toLowerCase().includes(q);
        const mC = cat === 'all' || i.category.toLowerCase() === cat;
        const mS = stat === 'all' || i.status.toLowerCase() === stat;
        return mQ && mC && mS;
    });
    renderInventoryTable(res);
}

function filterLogs() {
    const q = document.getElementById('logSearch').value.toLowerCase();
    const res = getLogs().filter(l => l.user.toLowerCase().includes(q) || l.target.toLowerCase().includes(q) || l.action.toLowerCase().includes(q));
    renderLogsTable(res);
}

function deleteItem(id) {
    if (confirm(`Remove asset ${id} permanently?`)) {
        const res = getInventory().filter(i => i.id !== id);
        saveInventory(res);
        renderInventoryTable(res);
    }
}

function autoGenerateNextEquipmentId() {
    const idInput = document.getElementById('eqId');
    if (!idInput) return;

    const inv = getInventory();
    let nextIdNum = 1;

    if (inv.length > 0) {
        const idNumbers = inv.map(item => {
            const match = item.id.match(/\d+/);
            return match ? parseInt(match[0], 10) : 0;
        });
        
        nextIdNum = Math.max(...idNumbers) + 1;
    }


    const generatedId = `EQ-${String(nextIdNum).padStart(3, '0')}`;
    idInput.value = generatedId;
}


document.addEventListener('DOMContentLoaded', () => {
    // Inventory view setup
    if (document.getElementById('inventoryTableBody')) {
        renderInventoryTable(getInventory());
        document.getElementById('tableSearch').addEventListener('input', filterInventory);
        document.getElementById('categoryFilter').addEventListener('change', filterInventory);
        document.getElementById('statusFilter').addEventListener('change', filterInventory);
    }
    
  
    if (document.getElementById('logTableBody')) {
        renderLogsTable(getLogs());
        document.getElementById('logSearch').addEventListener('input', filterLogs);
    }
    
    
    const addForm = document.getElementById('addEquipmentForm');
    if (addForm) {
        
        autoGenerateNextEquipmentId();

        addForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inv = getInventory();
            const idVal = document.getElementById('eqId').value.toUpperCase().trim();
            
          
            if (inv.some(i => i.id === idVal)) { 
                return alert("Critical Error: Equipment ID mismatch. Refresh page to recalculate sequence index."); 
            }
            
            const newItem = {
                id: idVal,
                name: document.getElementById('eqName').value.trim(),
                category: document.getElementById('eqCategory').value,
                quantity: parseInt(document.getElementById('eqQuantity').value) || 1,
                status: "Available"
            };
            
            inv.push(newItem);
            saveInventory(inv);

           
            const logs = getLogs();
            logs.unshift({
                id: `#${logs.length + 1001}`,
                user: "Active Admin",
                role: "Admin",
                action: "Added New Equipment",
                target: `${newItem.name} (${newItem.id})`,
                time: new Date().toLocaleString(),
                status: "Success"
            });
            saveLogs(logs);
            
            window.location.href = 'equipment-success.html';
        });
    }
});