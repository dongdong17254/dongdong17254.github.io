'use strict';
// 自动记录独立于日记原库，所有时间按 UTC 存储、按浏览器本地日期展示。
const DiaryFocus = (() => {
    const category = 'auto_desktop_v1';
    const validTime = n => Number.isSafeInteger(n) && n > 0 && n <= 253402300799;
    function parse(data) {
        if (data?.version !== 1 || !validTime(data.updated) || !Array.isArray(data.sessions)) {
            throw new Error('无法识别电脑计时文件');
        }
        let previous = 0;
        for (const row of data.sessions) {
            if (!Array.isArray(row) || row.length !== 3) throw new Error('记录格式错误');
            const [start, end, name] = row;
            if (!validTime(start) || !validTime(end) || start < previous || end <= start ||
                typeof name !== 'string' || !name.trim() || name.length > 80) {
                throw new Error('时段重叠或数据无效');
            }
            previous = end;
        }
        return data.sessions;
    }
    // 同日同一软件按相邻间隔分组。中间可以使用其它软件，空档不占时长。
    function groupSessions(ordered) {
        const groups = [], last = new Map();
        for (const rec of ordered) {
            const day = new Date(rec.startAt).toDateString();
            const start = Date.parse(rec.startAt);
            let group = rec.isAuto && last.get(rec.subCategory);
            if (!group || group.day !== day || start < group.end || start - group.end >= 300000) {
                group = {day, items:[], milliseconds:0};
                groups.push(group);
                if (rec.isAuto) last.set(rec.subCategory, group);
            }
            group.end = Date.parse(rec.endAt);
            group.milliseconds += rec.isAuto ? group.end - start : rec.seconds * 1000;
            group.items.push(rec);
        }
        return groups;
    }
    // 手动记录优先。时间区间左闭右开，先扣除手动时段，再按本地午夜拆分。
    function combine(rows, manual) {
        if (!rows.length) return manual;
        const occupied = manual.map(r => {
            const end = Date.parse(r.endAt || r.date);
            const start = r.startAt ? Date.parse(r.startAt) : end - r.seconds * 1000;
            return [start, end];
        }).filter(([a,b]) => a < b).sort((a,b) => a[0] - b[0]);
        const output = manual.slice();
        function append(from, to, label) {
            while (from < to) {
                const d = new Date(from);
                const edge = Math.min(to, new Date(d.getFullYear(), d.getMonth(), d.getDate()+1).getTime());
                const date = d.toISOString();
                output.push({
                    id: 'auto-' + from, isAuto: true, categoryId: category, subCategory: label,
                    startAt: date, date, endAt: new Date(edge).toISOString(), seconds: (edge-from)/1000
                });
                from = edge;
            }
        }
        let idx = 0;
        for (const [begin, finish, label] of rows) {
            let cursor = begin*1000;
            const limit = finish*1000;
            while (idx < occupied.length && occupied[idx][0] < limit) {
                const [left, right] = occupied[idx];
                if (left > cursor) append(cursor, left, label);
                cursor = Math.max(cursor, right);
                if (cursor >= limit) break;
                idx++;
            }
            append(cursor, limit, label);
        }
        // 保留达标组内的每一个原始时段，以便热力图仍能精确定位。
        const keep = new Set();
        for (const group of groupSessions(output.slice(manual.length))) {
            if (group.milliseconds >= 30000) group.items.forEach(item => keep.add(item));
        }
        return output.filter((item,index) => index < manual.length || keep.has(item));
    }

    let rows = [], cache, source, signature, owner, busy = false, started = false, lastCheck = 0;
    function display(manual) {
        if (!rows.length) return manual;
        const key = manual.map(r => [r.startAt,r.endAt,r.date,r.seconds].join('/')).join('|');
        if (!cache || source !== manual || signature !== key) {
            cache = combine(rows, manual);
            source = manual;
            signature = key;
        }
        return cache;
    }
    function show(message, kind) {
        for (const el of document.querySelectorAll('[data-auto-status]')) {
            el.textContent = message;
            el.parentElement.dataset.state = kind;
        }
    }
    function redraw() {
        renderFocusToday();
        refreshFocusSummary(true);
        renderStats();
    }
    function replaceRows(next) {
        rows = next;
        cache = null;
        redraw();
    }
    function accountOf(client) {
        return client.getActiveAccount() || client.getAllAccounts()[0];
    }
    function paint() {
        const today = getDateKey();
        const total = display(db.focusRecords).reduce((sum,r) =>
            sum + (r.isAuto && getDateKey(r.date) === today ? r.seconds : 0), 0);
        const minutes = Math.floor(total/60);
        const amount = minutes === 0 ? Math.floor(total)+' 秒' :
            (minutes >= 60 ? Math.floor(minutes/60)+' 小时 ' : '') + minutes%60 + ' 分钟';
        document.querySelectorAll('[data-auto-time]').forEach(e => e.textContent = '今日 '+amount);
    }
    async function pull() {
        if (!started || busy || document.hidden) return;
        busy = true;
        lastCheck = Date.now();
        let errorText = '请重新连接 Microsoft';
        const buttons = document.querySelectorAll('[data-auto-pull]');
        buttons.forEach(b => b.disabled = true);
        try {
            const client = initMsal();
            const account = accountOf(client);
            const id = account?.homeAccountId;
            if (owner !== id) {
                owner = id;
                if (rows.length) replaceRows([]);
            }
            if (!id) return show('登录 Microsoft 后自动读取', 'off');
            const result = await client.acquireTokenSilent({scopes:ONEDRIVE_SCOPES, account});
            errorText = '更新失败，请检查网络';
            const res = await fetch(buildOneDriveImageContentUrl('diary-focus-v1.json'), {
                headers: {Authorization:'Bearer '+result.accessToken}, cache:'no-store',
                signal:AbortSignal.timeout(20000)
            });
            if (accountOf(client)?.homeAccountId !== id) return;
            if (res.status === 404) {
                if (rows.length) replaceRows([]);
                return show('等待电脑端同步文件', 'off');
            }
            if (!res.ok) return show('读取失败 · '+res.status, 'error');
            errorText = '电脑计时文件格式异常';
            const next = parse(await res.json());
            if (accountOf(client)?.homeAccountId !== id) return;
            errorText = '统计刷新失败';
            replaceRows(next);
            const time = new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
            show(time+' 已读取 · 手动记录优先', 'ok');
        } catch (e) {
            show(errorText, 'error');
            console.error('自动计时读取失败',e.name);
        } finally {
            buttons.forEach(b => b.disabled = false);
            busy = false;
        }
    }
    function start() {
        if (started) return;
        started = true;
        document.querySelectorAll('[data-auto-pull]').forEach(b => b.addEventListener('click',pull));
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && Date.now()-lastCheck >= 10000) pull();
        });
        window.addEventListener('online', pull);
        setInterval(pull, 60000);
        pull();
    }
    return {category, parse, combine, groupSessions, display, start, pull, paint};
})();
if (typeof module !== 'undefined') module.exports = DiaryFocus;
