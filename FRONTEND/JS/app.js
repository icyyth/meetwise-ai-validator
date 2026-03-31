document.addEventListener('DOMContentLoaded', () => {
    // Khởi tạo mặc định
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 16);
    ['nm-time', 'v-time'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.value = tomorrow;
    });

    // Thêm quy tắc mẫu
    if(window.rules && window.rules.length === 0 && window.templates) {
        window.rules.push({ ...window.templates[0], id: Date.now() });
    }

    // Render ban đầu
    renderDashboard();
    updateSidebarScore();
    if(window.toast) window.toast("Hệ thống MeetWise sẵn sàng", "info");
});

// Điều hướng Sidebar
function navigate(pageId, btn) {
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    const target = document.getElementById('page-' + pageId);
    if(target) target.style.display = 'block';

    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    btn.classList.add('active');

    const titles = { dashboard: 'Dashboard', meetings: 'Quản lý cuộc họp', rules: 'Quy tắc thẩm định', verify: 'Thẩm định AI', log: 'Agent Activity Log' };
    const titleEl = document.getElementById('topbar-title');
    if(titleEl) titleEl.textContent = titles[pageId] || pageId;

    if(pageId === 'meetings') renderMeetings();
    if(pageId === 'rules') renderRules();
    if(pageId === 'log') renderLog();
    if(pageId === 'dashboard') renderDashboard();
}

function switchTab(page, tabId, btn) {
    const parent = document.getElementById(`page-${page}`);
    if(!parent) return;
    
    parent.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');

    const sections = page === 'rules' ? ['rule-list', 'rule-new', 'rule-template'] : ['v-input', 'v-result'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = (id === tabId) ? 'block' : 'none';
    });
}

function renderDashboard() {
    const meetings = window.meetings || [];
    const total = meetings.length;
    const ready = meetings.filter(m => m.status === 'ready').length;
    const pending = meetings.filter(m => m.status === 'pending').length;
    const unsat = meetings.filter(m => m.status === 'unsat').length;
    
    const totalEl = document.getElementById('ds-total');
    const readyEl = document.getElementById('ds-ready');
    const pendingEl = document.getElementById('ds-pending');
    const unsatEl = document.getElementById('ds-unsat');
    const pbReady = document.getElementById('pb-ready');
    const pbPending = document.getElementById('pb-pending');
    const pbUnsat = document.getElementById('pb-unsat');
    
    if(totalEl) totalEl.textContent = total;
    if(readyEl) readyEl.textContent = ready;
    if(pendingEl) pendingEl.textContent = pending;
    if(unsatEl) unsatEl.textContent = unsat;
    
    if(pbReady) pbReady.style.width = total ? (ready / total * 100) + '%' : '0%';
    if(pbPending) pbPending.style.width = total ? (pending / total * 100) + '%' : '0%';
    if(pbUnsat) pbUnsat.style.width = total ? (unsat / total * 100) + '%' : '0%';
    
    // Render danh sách cuộc họp hôm nay
    const today = new Date().toDateString();
    const todayMeetings = meetings.filter(m => new Date(m.time).toDateString() === today);
    const dashList = document.getElementById('dash-meetings-list');
    if(dashList) {
        dashList.innerHTML = todayMeetings.length ? todayMeetings.map(m => `
            <div style="padding:10px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between">
                <span>${m.name}</span>
                ${window.utils?.statusBadge(m.status) || ''}
            </div>
        `).join('') : '<div style="padding:10px; color:var(--text3)">Không có cuộc họp hôm nay</div>';
    }
}

function updateSidebarScore() {
    const meetings = window.meetings || [];
    const readyCount = meetings.filter(m => m.status === 'ready').length;
    const scoreEl = document.getElementById('sidebar-score');
    if(scoreEl) scoreEl.textContent = readyCount;
}

function renderMeetings() {
    const meetings = window.meetings || [];
    const container = document.getElementById('meetings-list');
    if(!container) return;
    
    container.innerHTML = meetings.map(m => `
        <div class="card" style="margin-bottom:12px; cursor:pointer" onclick="showMeetingDetail(${m.id})">
            <div style="display:flex; justify-content:space-between; align-items:center">
                <div>
                    <h4>${m.name}</h4>
                    <small style="color:var(--text3)">${window.utils?.fmtTime(m.time)} | ${m.type}</small>
                </div>
                ${window.utils?.statusBadge(m.status) || ''}
            </div>
        </div>
    `).join('');
}

function filterMeetings() {
    renderMeetings(); // Đơn giản hóa, có thể mở rộng
}

function renderRules() {
    const rules = window.rules || [];
    const container = document.getElementById('rules-list-container');
    if(!container) return;
    
    container.innerHTML = rules.map(r => `
        <div class="card" style="margin-bottom:12px">
            <div style="display:flex; justify-content:space-between">
                <div>
                    <h4>${r.name}</h4>
                    <small>${r.desc}</small>
                </div>
                <button class="btn btn-ghost btn-sm" onclick="deleteRule(${r.id})">Xóa</button>
            </div>
        </div>
    `).join('');
}

function renderLog() {
    const logs = window.agentLog || [];
    const container = document.getElementById('log-container');
    if(!container) return;
    
    container.innerHTML = logs.length ? logs.map(l => `
        <div style="padding:6px 0; border-bottom:1px solid var(--border); font-family:var(--mono)">
            [${l.time || new Date().toLocaleTimeString()}] ${l.msg}
        </div>
    `).join('') : '<div style="color:var(--text3)">Chưa có hoạt động nào</div>';
}

function addLog(entries) {
    if(!window.agentLog) window.agentLog = [];
    entries.forEach(e => {
        window.agentLog.unshift({ ...e, time: new Date().toLocaleTimeString() });
    });
    if(window.agentLog.length > 50) window.agentLog = window.agentLog.slice(0, 50);
}

function showMeetingDetail(id) {
    const meeting = window.meetings?.find(m => m.id === id);
    if(!meeting) return;
    
    const panel = document.getElementById('detail-panel');
    const title = document.getElementById('dp-title');
    const badge = document.getElementById('dp-badge');
    const body = document.getElementById('dp-body');
    
    if(title) title.textContent = meeting.name;
    if(badge) badge.innerHTML = window.utils?.statusBadge(meeting.status) || '';
    if(body) {
        body.innerHTML = `
            <div class="form-group"><label>Thời gian</label><div>${window.utils?.fmtTime(meeting.time)}</div></div>
            <div class="form-group"><label>Loại</label><div>${meeting.type}</div></div>
            <div class="form-group"><label>Thành viên</label><div>${meeting.members?.join(', ') || '—'}</div></div>
            <div class="form-group"><label>Điểm số</label><div style="color:${window.utils?.scoreColor(meeting.score)}">${meeting.score}%</div></div>
        `;
    }
    if(panel) panel.classList.add('open');
}

function closeDetail() {
    const panel = document.getElementById('detail-panel');
    if(panel) panel.classList.remove('open');
}

function openNewMeeting() {
    const modal = document.getElementById('modal-meeting');
    if(modal) modal.classList.add('open');
}

function openImport() {
    window.toast?.("Tính năng đang phát triển", "info");
}

function saveMeeting() {
    const name = document.getElementById('nm-name')?.value;
    if(!name) return window.toast?.("Vui lòng nhập tên", "warn");
    
    const newMeeting = {
        id: Date.now(),
        name: name,
        time: document.getElementById('nm-time')?.value || new Date().toISOString(),
        type: document.getElementById('nm-type')?.value || "Họp thường",
        status: "pending",
        score: 0,
        members: document.getElementById('nm-members')?.value.split(',').map(s => s.trim()) || []
    };
    
    if(!window.meetings) window.meetings = [];
    window.meetings.unshift(newMeeting);
    
    renderDashboard();
    renderMeetings();
    updateSidebarScore();
    
    const modal = document.getElementById('modal-meeting');
    if(modal) modal.classList.remove('open');
    
    window.toast?.("Đã tạo cuộc họp mới", "success");
}

function saveToDashboard() {
    window.toast?.("Đã lưu vào hệ thống", "success");
    renderDashboard();
    resetVerify();
}

function addCondition() {
    window.toast?.("Tính năng đang phát triển", "info");
}

function saveRule() {
    window.toast?.("Đã lưu quy tắc", "success");
    renderRules();
    switchTab('rules', 'rule-list', document.querySelector('#page-rules .tab'));
}

function deleteRule(id) {
    if(window.rules) {
        window.rules = window.rules.filter(r => r.id !== id);
        renderRules();
        window.toast?.("Đã xóa quy tắc", "info");
    }
}

// Gán vào window
window.navigate = navigate;
window.switchTab = switchTab;
window.runVerify = runVerify;
window.pasteData = pasteData;
window.resetVerify = resetVerify;
window.renderDashboard = renderDashboard;
window.renderMeetings = renderMeetings;
window.renderRules = renderRules;
window.renderLog = renderLog;
window.filterMeetings = filterMeetings;
window.updateSidebarScore = updateSidebarScore;
window.showMeetingDetail = showMeetingDetail;
window.closeDetail = closeDetail;
window.openNewMeeting = openNewMeeting;
window.openImport = openImport;
window.saveMeeting = saveMeeting;
window.saveToDashboard = saveToDashboard;
window.addCondition = addCondition;
window.saveRule = saveRule;
window.deleteRule = deleteRule;