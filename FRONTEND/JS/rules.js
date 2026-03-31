// rules.js - Quản lý Quy tắc (Tạo mới)
function renderRules() {
    const rules = window.rules || [];
    const container = document.getElementById('rules-list-container');
    if(!container) return;
    
    if (rules.length === 0) {
        container.innerHTML = '<div class="card" style="text-align:center; color:var(--text3);">Chưa có quy tắc nào. Hãy tạo quy tắc mới!</div>';
        return;
    }
    
    container.innerHTML = rules.map(rule => `
        <div class="card rule-card" style="margin-bottom:16px; cursor:pointer;" onclick="showRuleDetail(${rule.id})">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div style="flex:1;">
                    <div style="display:flex; align-items:center; gap:10px; margin-bottom:8px; flex-wrap:wrap;">
                        <h3 style="font-size:1rem; color:var(--accent);">📋 ${rule.name}</h3>
                        <span class="badge badge-pending" style="background:rgba(91,127,255,0.1); color:var(--accent);">
                            ${rule.conditions?.length || 0} điều kiện
                        </span>
                    </div>
                    <p style="color:var(--text2); font-size:0.85rem; margin-bottom:12px;">${rule.desc}</p>
                    <div style="display:flex; flex-wrap:wrap; gap:8px;">
                        ${rule.conditions?.map(c => `
                            <span class="rule-tag">
                                ${window.utils?.getConditionIcon ? window.utils.getConditionIcon(c.type) : '📌'} ${c.type}: ${c.target}
                            </span>
                        `).join('') || ''}
                    </div>
                    <div style="margin-top:12px;">
                        <small style="color:var(--text3);">Áp dụng cho: ${rule.applyTo?.join(', ') || 'Tất cả'}</small>
                    </div>
                </div>
                <div>
                    <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation(); deleteRule(${rule.id})" style="padding:4px 10px;">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

function showRuleDetail(id) {
    const rule = window.rules?.find(r => r.id === id);
    if(!rule) return;
    
    const modal = document.getElementById('modal-rule-detail');
    if(!modal) return;
    
    document.getElementById('rule-detail-name').textContent = rule.name;
    document.getElementById('rule-detail-desc').textContent = rule.desc;
    document.getElementById('rule-detail-conditions').innerHTML = rule.conditions?.map((c, i) => `
        <div class="rule-condition" style="display:flex; justify-content:space-between; align-items:center;">
            <div>
                <strong>${i+1}. ${c.type}</strong>
                <div style="font-size:0.8rem; color:var(--text2);">${c.operator} "${c.target}"</div>
            </div>
        </div>
    `).join('') || '<div>Chưa có điều kiện</div>';
    
    document.getElementById('rule-detail-apply').innerHTML = rule.applyTo?.map(t => `<span class="rule-tag">${t}</span>`).join('') || '<span class="rule-tag">Tất cả</span>';
    
    modal.classList.add('open');
}

function closeRuleDetail() {
    const modal = document.getElementById('modal-rule-detail');
    if(modal) modal.classList.remove('open');
}

function openNewRule() {
    document.getElementById('rule-name').value = '';
    document.getElementById('rule-desc').value = '';
    document.getElementById('rule-conditions-container').innerHTML = '';
    
    // Reset apply checkboxes
    const checkboxes = document.querySelectorAll('#rule-apply-container input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    
    addCondition();
    
    const newTab = document.querySelector('#page-rules .tab:nth-child(2)');
    if(newTab && typeof switchTab === 'function') switchTab('rules', 'rule-new', newTab);
}

function addCondition() {
    const container = document.getElementById('rule-conditions-container');
    if(!container) return;
    
    const conditionId = Date.now();
    const conditionHtml = `
        <div class="rule-condition" id="cond-${conditionId}" style="background:var(--bg3); border-radius:8px; padding:12px; margin-bottom:10px;">
            <div style="display:flex; gap:12px; flex-wrap:wrap;">
                <select class="select cond-type" style="width:140px;" data-id="${conditionId}">
                    <option value="Tài liệu Drive">📄 Tài liệu Drive</option>
                    <option value="Phê duyệt">✅ Phê duyệt</option>
                    <option value="Thành viên">👥 Thành viên</option>
                    <option value="Jira Ticket">🎫 Jira Ticket</option>
                    <option value="Thời gian">⏰ Thời gian</option>
                </select>
                <select class="select cond-operator" style="width:130px;" data-id="${conditionId}">
                    <option value="đã tồn tại">đã tồn tại</option>
                    <option value="đã cập nhật">đã cập nhật</option>
                    <option value="đã được duyệt">đã được duyệt</option>
                    <option value="đã xác nhận">đã xác nhận</option>
                    <option value="chưa tồn tại">chưa tồn tại</option>
                </select>
                <input class="input cond-target" style="flex:1; min-width:150px;" placeholder="Tên tài liệu / người..." data-id="${conditionId}">
                <button class="btn btn-ghost btn-sm" onclick="removeCondition(${conditionId})" style="padding:4px 10px;">✕</button>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', conditionHtml);
}

function removeCondition(id) {
    const el = document.getElementById(`cond-${id}`);
    if(el) el.remove();
}

function saveRule() {
    const name = document.getElementById('rule-name')?.value.trim();
    if(!name) return window.toast("Vui lòng nhập tên quy tắc", "warn");
    
    const desc = document.getElementById('rule-desc')?.value.trim();
    if(!desc) return window.toast("Vui lòng nhập mô tả", "warn");
    
    const conditions = [];
    const conditionElements = document.querySelectorAll('#rule-conditions-container .rule-condition');
    conditionElements.forEach(el => {
        const type = el.querySelector('.cond-type')?.value;
        const operator = el.querySelector('.cond-operator')?.value;
        const target = el.querySelector('.cond-target')?.value;
        if(type && operator && target) {
            conditions.push({ type, operator, target });
        }
    });
    
    if(conditions.length === 0) return window.toast("Vui lòng thêm ít nhất 1 điều kiện", "warn");
    
    const applyTo = [];
    document.querySelectorAll('#rule-apply-container input[type="checkbox"]:checked').forEach(cb => {
        applyTo.push(cb.value);
    });
    
    if(applyTo.includes("Tất cả")) {
        applyTo.length = 0;
        applyTo.push("Tất cả");
    }
    
    const newRule = {
        id: Date.now(),
        name: name,
        desc: desc,
        conditions: conditions,
        applyTo: applyTo.length ? applyTo : ["Tất cả"]
    };
    
    if(!window.rules) window.rules = [];
    window.rules.push(newRule);
    
    if(window.addAgentLog) window.addAgentLog(`Đã tạo quy tắc mới: "${name}" với ${conditions.length} điều kiện`, 'success');
    if(window.toast) window.toast("Đã lưu quy tắc", "success");
    
    renderRules();
    
    const listTab = document.querySelector('#page-rules .tab:first-child');
    if(listTab && typeof switchTab === 'function') switchTab('rules', 'rule-list', listTab);
}

function deleteRule(id) {
    const rule = window.rules?.find(r => r.id === id);
    if(confirm(`Xóa quy tắc "${rule?.name}"?`)) {
        window.rules = window.rules.filter(r => r.id !== id);
        if(window.addAgentLog) window.addAgentLog(`Đã xóa quy tắc: "${rule?.name}"`, 'info');
        renderRules();
        if(window.toast) window.toast("Đã xóa quy tắc", "info");
    }
}

function useTemplate(templateName) {
    const templates = window.templates || [];
    const template = templates.find(t => t.name === templateName);
    if(template) {
        document.getElementById('rule-name').value = template.name;
        document.getElementById('rule-desc').value = template.desc;
        if(window.toast) window.toast(`Đã áp dụng mẫu "${templateName}"`, "info");
    }
}

function renderTemplates() {
    const templates = window.templates || [];
    const container = document.getElementById('template-container');
    if(!container) return;
    
    container.innerHTML = templates.map(t => `
        <div class="card template-card" onclick="useTemplate('${t.name}')" style="cursor:pointer;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <h4 style="font-size:0.9rem; color:var(--accent);">📋 ${t.name}</h4>
                <span class="badge badge-pending" style="background:rgba(0,212,180,0.1); color:var(--teal);">${t.conditions || 3} điều kiện</span>
            </div>
            <p style="font-size:0.8rem; color:var(--text2);">${t.desc}</p>
        </div>
    `).join('');
}

// Gán vào window
window.renderRules = renderRules;
window.showRuleDetail = showRuleDetail;
window.closeRuleDetail = closeRuleDetail;
window.openNewRule = openNewRule;
window.addCondition = addCondition;
window.removeCondition = removeCondition;
window.saveRule = saveRule;
window.deleteRule = deleteRule;
window.useTemplate = useTemplate;
window.renderTemplates = renderTemplates;