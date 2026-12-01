const API_BASE_URL = "https://smartvault-week6-deployment.onrender.com";
const DB='svault_updated';let db,selected=[];const $=id=>document.getElementById(id);function msg(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
function openDBForUser(email) {
    const owner = (
        localStorage.getItem('svault_db_email') || email
    ).toLowerCase();

    if (!localStorage.getItem('svault_db_email')) {
        localStorage.setItem('svault_db_email', owner);
    }

    if (db) db.close();

    const dbName = email.toLowerCase() === owner
        ? 'svault_updated'
        : 'svault_user_' + email.toLowerCase();

    return new Promise((ok, no) => {
        const r = indexedDB.open(dbName, 1);

        r.onupgradeneeded = () => {
            const d = r.result;

            if (!d.objectStoreNames.contains('files')) {
                d.createObjectStore('files', {
                    keyPath: 'id',
                    autoIncrement: true
                });
            }

            if (!d.objectStoreNames.contains('links')) {
                d.createObjectStore('links', {
                    keyPath: 'id',
                    autoIncrement: true
                });
            }
        };

        r.onsuccess = () => {
            db = r.result;
            ok();
        };

        r.onerror = () => no(r.error);
    });
}function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore('files',{keyPath:'id',autoIncrement:true});r.result.createObjectStore('links',{keyPath:'id',autoIncrement:true})};r.onsuccess=()=>{db=r.result;ok()};r.onerror=()=>no(r.error||new Error('IndexedDB unavailable'))})}function st(n,m='readonly'){return db.transaction(n,m).objectStore(n)}function all(n){return new Promise(ok=>{let r=st(n).getAll();r.onsuccess=()=>ok(r.result)})}function add(n,o){return new Promise(ok=>{let r=st(n,'readwrite').add(o);r.onsuccess=()=>ok(r.result)})}function put(n,o){return new Promise(ok=>{let r=st(n,'readwrite').put(o);r.onsuccess=()=>ok()})}function get(id){return new Promise(ok=>{let r=st('files').get(+id);r.onsuccess=()=>ok(r.result)})}function del(id){return new Promise(ok=>{let r=st('files','readwrite').delete(+id);r.onsuccess=()=>ok()})}function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function kind(f){return f.type.startsWith('image/')?'Photos':f.type.startsWith('video/')?'Videos':f.type.startsWith('audio/')?'Music':(f.type==='application/pdf'||/document|word|sheet|presentation/.test(f.type))?'Documents':'Other'}function size(n){return n>1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB'}function card(f){let icon=f.type.startsWith('image/')?'â–£':f.type.startsWith('video/')?'â–¶':f.type==='application/pdf'?'PDF':f.type.startsWith('audio/')?'â™«':'â–¤',thumb=f.type.startsWith('image/')?`<img src="${URL.createObjectURL(f.blob)}">`:icon;return `<article class="file"><div class="thumb">${thumb}</div><b>${esc(f.name)}</b><small>${esc(f.category)} Â· ${size(f.size)}</small><div class="actions">${f.deleted?`<button onclick="restore(${f.id})">Restore</button><button class="del" onclick="removeForever(${f.id})">Delete forever</button>`:`<button onclick="preview(${f.id})">Open</button><button onclick="download(${f.id})">Download</button><button onclick="rename(${f.id})">Rename</button><button class="del" onclick="trash(${f.id})">Delete</button>`}</div></article>`}async function render(){let fs=await all('files'),a=fs.filter(x=>!x.deleted),t=fs.filter(x=>x.deleted),m=a.filter(x=>['Photos','Videos'].includes(x.category)||x.type.startsWith('image/')||x.type.startsWith('video/')),d=a.filter(x=>x.category==='Documents');$('count').textContent=a.length;$('mc').textContent=m.length;$('dc').textContent=d.length;$('all').innerHTML=a.slice().reverse().map(card).join('')||'<div class="empty">No files saved yet.</div>';let photos=a.filter(x=>x.type.startsWith('image/'));let videos=a.filter(x=>x.type.startsWith('video/'));$('photolist').innerHTML=photos.slice().reverse().map(card).join('');$('videolist').innerHTML=videos.slice().reverse().map(card).join('');$('photolist').parentElement.querySelector('h3').classList.toggle('hide',photos.length===0);$('photolist').classList.toggle('hide',photos.length===0);$('videolist').previousElementSibling.classList.toggle('hide',videos.length===0);$('videolist').classList.toggle('hide',videos.length===0);$('doclist').innerHTML=d.slice().reverse().map(card).join('')||'<div class="empty">No documents saved.</div>';let mus=a.filter(x=>x.category==='Music'||x.type.startsWith('audio/'));$('musiclist').innerHTML=mus.slice().reverse().map(card).join('')||'<div class="empty">No music saved yet. Upload an audio file to get started.</div>';$('trashlist').innerHTML=t.map(card).join('')||'<div class="empty">Trash is empty.</div>';let ls=await all('links');$('linklist').innerHTML=ls.map(x=>`<div class="link"><b>${esc(x.name)}</b> Â· <a href="${esc(x.url)}" target="_blank">${esc(x.url)}</a> <button onclick="removeLink(${x.id})">Remove</button></div>`).join('')}function go(p){document.querySelectorAll('.page').forEach(x=>x.classList.add('hide'));$(p).classList.remove('hide');document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===p));$('title').textContent=({home:'Everything in one place.',files:'Your saved files.',media:'Your memories, together.',docs:'All your important papers.',apps:'Useful tools, all in one place.',music:'Your saved audio files.',links:'Your favorite websites.',mainapps:'Your favorite apps, one click away.',trash:'Recently deleted files.'})[p];render()}document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));function showUpload(){$('modal').classList.remove('hide');selected=[];$('pick').value='';$('fname').value='';$('picked').textContent='No files selected'}window.showUpload=showUpload;$('upload').onclick=showUpload;function closeModal(){$('modal').classList.add('hide')}window.closeModal=closeModal;$('pick').onchange=e=>{selected=[...e.target.files];$('picked').textContent=selected.map(x=>x.name).join(', ');if(selected.length===1)$('fname').value=selected[0].name.replace(/\.[^.]+$/,'')};async function saveFiles(){if(!selected.length)return msg('Choose a file first.');let name=$('fname').value.trim();if(!name)return msg('Enter a name for the file.');let cat=$('category').value;for(let i=0;i<selected.length;i++){let f=selected[i];await add('files',{name:(selected.length===1?name:`${name} ${i+1}`)+( /\.[a-z0-9]{1,8}$/i.test(name)?'':(f.name.match(/\.[a-z0-9]{1,8}$/i)||[''])[0] ),type:f.type||'',size:f.size,category:cat==='Auto detect'?kind(f):cat,blob:f,deleted:false})}closeModal();go('files');msg('Saved successfully! See it in My Files.')}window.saveFiles=saveFiles;window.preview=async id=>{let f=await get(id),u=URL.createObjectURL(f.blob);$('pname').textContent=f.name;$('pbody').innerHTML=f.type.startsWith('image/')?`<img src="${u}">`:f.type.startsWith('video/')?`<video controls autoplay src="${u}"></video>`:f.type.startsWith('audio/')?`<audio controls autoplay src="${u}" style="width:100%"></audio>`:f.type==='application/pdf'?`<iframe src="${u}" style="height:65vh"></iframe>`:'<p>Preview is not available for this file type. Please download it.</p>'; $('preview').classList.remove('hide')};window.download=async id=>{let f=await get(id),u=URL.createObjectURL(f.blob),a=document.createElement('a');a.href=u;a.download=f.name+( /\.[a-z0-9]{1,8}$/i.test(f.name)?'':((f.blob.name||'').match(/\.[a-z0-9]{1,8}$/i)||[''])[0] );a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)};window.rename=async id=>{let f=await get(id),n=prompt('New file name:',f.name);if(n&&n.trim()){f.name=n.trim();await put('files',f);render()}};window.trash=async id=>{let f=await get(id);f.deleted=true;await put('files',f);render();msg('Moved to Recently Deleted')};window.restore=async id=>{let f=await get(id);f.deleted=false;await put('files',f);render()};window.removeForever=async id=>{if(confirm('Permanently delete this file?')){await del(id);render()}};$('theme').onclick=()=>{document.body.classList.toggle('alt');localStorage.setItem('sv_alt',document.body.classList.contains('alt')?'1':'0')};if(localStorage.getItem('sv_alt')==='1')document.body.classList.add('alt');

async function saveLink() {
    const name = $('lname').value.trim();
    const category = $('lcategory').value;
    const reason = $('lreason').value.trim();

    let url = $('lurl').value.trim();

    if (!name || !category || !reason || !url) {
        return msg('Please fill all link details.');
    }

    // Automatically add https:// if missing
    if (!/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
    }

    // Validate URL
    try {
        const parsedUrl = new URL(url);

        if (!parsedUrl.hostname.includes('.')) {
            return msg('Please enter a valid website URL.');
        }

        url = parsedUrl.href;
    } catch {
        return msg('Please enter a valid website URL.');
    }

    const token = localStorage.getItem('svault_token');

    if (!token) {
        return msg('Please login again.');
    }

    try {
        const response = await fetch(
            API_BASE_URL + '/api/links/add',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({
                    link_name: name,
                    url: url,
                    category: category,
                    reason: reason
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return msg(data.message || 'Could not save link.');
        }

        await add('links', {
            name: name,
            url: url,
            category: category,
            reason: reason,
            backendId: data.id
        });

        $('lname').value = '';
        $('lcategory').value = '';
        $('lreason').value = '';
        $('lurl').value = '';

        await render();

        msg('Link saved successfully!');

    } catch (error) {
        console.error('Save Link Error:', error);
        msg('Backend connection failed.');
    }
}

window.saveLink = saveLink;

window.removeLink = async id => {
    st('links', 'readwrite').delete(+id);
    render();
};

function app(which) {
    $('workspace').classList.remove('hide');
    let title={calc:'Calculator',notes:'Notes',todo:'To-do List',calendar:'Calendar',gallery:'My Gallery',player:'Video Player'};$('appname').textContent=title[which];let b=$('appbody');if(which==='calc'){b.innerHTML='<div class="tool"><input id="expr" placeholder="Example: 25*4+10"><button onclick="calculate()">Calculate</button><h2 id="answer"></h2></div>'}if(which==='notes'){b.innerHTML='<div class="tool"><textarea id="note" placeholder="Write your note..."></textarea><button onclick="localStorage.setItem(\'sv_note\',document.getElementById(\'note\').value);document.getElementById(\'savednote\').textContent=\'Note saved!\'">Save note</button><p id="savednote"></p></div>';document.getElementById('note').value=localStorage.getItem('sv_note')||''}if(which==='todo'){b.innerHTML='<div class="tool"><input id="task" placeholder="Add a task"><button onclick="addTask()">Add</button><div id="tasks"></div></div>';drawTasks()}if(which==='calendar'){let d=new Date();b.innerHTML=`<div class="tool"><h1>${d.toLocaleDateString(undefined,{weekday:'long'})}</h1><h1>${d.getDate()}</h1><h3>${d.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3></div>`}if(which==='gallery'){b.innerHTML='<div id="mini" class="grid"></div>';all('files').then(fs=>{let x=fs.filter(f=>!f.deleted&&f.type.startsWith('image/'));$('mini').innerHTML=x.map(card).join('')||'<div class="empty">Upload photos to see them here.</div>'})}if(which==='player'){b.innerHTML='<div class="mx-player"><div class="mx-screen"><video id="mxVideo" playsinline></video><div id="mxEmpty">â–¶<span>Select a video to start watching</span></div></div><div class="mx-title"><b id="mxTitle">No video selected</b><span id="mxTime">00:00 / 00:00</span></div><div class="mx-controls"><button onclick="mxBack()">â†¶ 10s</button><button id="mxPlay" onclick="mxToggle()">â–¶ Play</button><button onclick="mxForward()">10s â†·</button><input id="mxSeek" type="range" min="0" max="100" value="0" oninput="mxSeekTo(this.value)"><select id="mxSpeed" onchange="mxSetSpeed(this.value)"><option value="1">1Ã—</option><option value="1.25">1.25Ã—</option><option value="1.5">1.5Ã—</option><option value="2">2Ã—</option></select><label class="mx-volume">Vol <input type="range" min="0" max="1" step="0.05" value="1" oninput="mxVolume(this.value)"></label><button onclick="mxMini()">Mini</button><button onclick="mxFull()">â›¶</button></div><div id="mxPlaylist" class="mx-playlist"></div></div>';loadMXVideos()}}let mxUrls=[];async function loadMXVideos(){let fs=await all('files'),vs=fs.filter(f=>!f.deleted&&f.type.startsWith('video/'));$('mxPlaylist').innerHTML=vs.map(f=>`<button class="mx-track" onclick="mxLoad(${f.id})">â–¶ ${esc(f.name)}</button>`).join('')||'<p class="empty">Upload videos first. Your videos will appear here.</p>';if(vs.length)mxLoad(vs[0].id)}window.mxLoad=async id=>{let f=await get(id),v=$('mxVideo');if(!f)return;v.src=URL.createObjectURL(f.blob);v.addEventListener('timeupdate',()=>{if(!v.duration)return;$('mxSeek').value=v.currentTime/v.duration*100;const fmt=n=>{n=Math.floor(n||0);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};$('mxTime').textContent=fmt(v.currentTime)+' / '+fmt(v.duration)});$('mxTitle').textContent=f.name;$('mxEmpty').classList.add('hide');v.play().catch(()=>{});$('mxPlay').textContent='â…¡ Pause'};window.mxToggle=()=>{let v=$('mxVideo');if(!v.src)return msg('Choose a video first.');if(v.paused){v.play();$('mxPlay').textContent='â…¡ Pause'}else{v.pause();$('mxPlay').textContent='â–¶ Play'}};window.mxBack=()=>{$('mxVideo').currentTime=Math.max(0,$('mxVideo').currentTime-10)};window.mxForward=()=>{$('mxVideo').currentTime=Math.min($('mxVideo').duration||0,$('mxVideo').currentTime+10)};window.mxSeekTo=x=>{let v=$('mxVideo');if(v.duration)v.currentTime=v.duration*x/100};window.mxSetSpeed=x=>$('mxVideo').playbackRate=Number(x);window.mxVolume=x=>$('mxVideo').volume=Number(x);window.mxMini=()=>{let v=$('mxVideo');if(v.requestPictureInPicture)v.requestPictureInPicture().catch(()=>msg('Mini-player is not supported in this browser.'));else msg('Mini-player is not supported in this browser.')};window.mxFull=()=>{let v=$('mxVideo');if(v.requestFullscreen)v.requestFullscreen()};function showIntro(){let el=$('introSplash');if(!el)return;el.classList.remove('hide');setTimeout(()=>el.classList.add('hide'),1900)}
window.app=app;window.calculate=()=>{let e=$('expr').value;if(!/^[0-9+\-*\/(). ]+$/.test(e))return $('answer').textContent='Invalid expression';try{$('answer').textContent=Function('"use strict";return ('+e+')')()}catch{$('answer').textContent='Check expression'}};function drawTasks(){let t=JSON.parse(localStorage.getItem('sv_tasks')||'[]');$('tasks').innerHTML=t.map((x,i)=>`<p><label><input type="checkbox" ${x.done?'checked':''} onchange="taskDone(${i},this.checked)"> ${esc(x.text)}</label> <button onclick="taskDel(${i})">Ã—</button></p>`).join('')}window.addTask=()=>{let v=$('task').value.trim();if(v){let t=JSON.parse(localStorage.getItem('sv_tasks')||'[]');t.push({text:v,done:false});localStorage.setItem('sv_tasks',JSON.stringify(t));drawTasks()}};window.taskDone=(i,v)=>{let t=JSON.parse(localStorage.getItem('sv_tasks')||'[]');t[i].done=v;localStorage.setItem('sv_tasks',JSON.stringify(t));drawTasks()};window.taskDel=i=>{let t=JSON.parse(localStorage.getItem('sv_tasks')||'[]');t.splice(i,1);localStorage.setItem('sv_tasks',JSON.stringify(t));drawTasks()};openDB().then(render).catch(()=>msg('Please open in Chrome or Edge.'));

// SmartVault Backend Login
(function () {
    const gate = $('loginGate');
    const form = $('loginForm');
    const nameInput = $('loginName');
    const passInput = $('loginPassword');
    const emailInput = $('loginEmail');

    let mode = 'login';

    const switchBtn = document.createElement('button');
    switchBtn.type = 'button';
    switchBtn.textContent = 'Create Account';
    form.appendChild(switchBtn);

    function updateMode() {
    const registering = mode === 'register';

    nameInput.classList.toggle('hide', !registering);
    emailInput.classList.remove('hide');

    nameInput.required = registering;
    emailInput.required = true;

    $('loginMessage').textContent = registering
        ? 'Create your SmartVault account.'
        : 'Login with your email and password.';

    $('loginSubmit').textContent =
        registering ? 'Register' : 'Login';

    switchBtn.textContent = registering
        ? 'Already have an account? Login'
        : 'New user? Register';
}

    switchBtn.onclick = () => {
        mode = mode === 'login' ? 'register' : 'login';
        updateMode();
    };

    $('togglePassword').onclick = () => {
        passInput.type =
            passInput.type === 'password' ? 'text' : 'password';
    };

    form.onsubmit = async (e) => {
        e.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passInput.value;

        if (!password || (mode === 'register' && !email)) {
            msg('Enter the required details.');
            return;
        }

        if (mode === 'register' && !name) {
            msg('Enter your name.');
            return;
        }

        try {
            $('loginSubmit').disabled = true;

            const endpoint =
                mode === 'register' ? 'register' : 'login';

            const response = await fetch(
                `${API_BASE_URL}/api/auth/${endpoint}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        ...(mode === 'register' ? { name } : {}),
                        email,
                        password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Login failed');
            }

            if (mode === 'register') {
                msg('Account created! Please login.');
                mode = 'login';
                passInput.value = '';
                updateMode();
                return;
            }

            const token =
                result.token ||
                result.accessToken ||
                result.data?.token;

            if (!token) {
                throw new Error('Login token not received.');
            }

            localStorage.setItem('svault_token', token);
            localStorage.setItem('svault_name', name);
            
            if (!localStorage.getItem('svault_db_email')) {
                const oldEmail = localStorage.getItem('svault_email');

                if (oldEmail) {
                    localStorage.setItem(
                    'svault_db_email',
                    oldEmail.toLowerCase()
                  );
                }
            }
            localStorage.setItem('svault_email', email);

            sessionStorage.setItem('svault_unlocked', '1');

            $('who').textContent = name || 'My Space';

            document.body.classList.remove('locked');
            gate.classList.add('hide');

            passInput.value = '';
            showIntro();

            msg('Login successful!');

        } catch (error) {
            msg(error.message);
        } finally {
            $('loginSubmit').disabled = false;
        }
    };

    $('logout').onclick = () => {
        localStorage.removeItem('svault_token');
        sessionStorage.removeItem('svault_unlocked');

        document.body.classList.add('locked');
        gate.classList.remove('hide');

        passInput.value = '';
        updateMode();
    };

    sessionStorage.removeItem('svault_unlocked');

    document.body.classList.add('locked');
    gate.classList.remove('hide');

    updateMode();
})();

// SmartVault Backend File Upload
window.saveFiles = async function () {
    if (!selected.length) {
        return msg('Choose a file first.');
    }

    const name = $('fname').value.trim();

    if (!name) {
        return msg('Enter a name for the file.');
    }

    const token = localStorage.getItem('svault_token');

    if (!token) {
        return msg('Please login first.');
    }

    if (!token) {
        return msg('Please login again.');
    }

    const cat = $('category').value;

    try {
        for (let i = 0; i < selected.length; i++) {
            const file = selected[i];

            const customName =
                selected.length === 1
                    ? name
                    : `${name} ${i + 1}`;

            const extension =
                (file.name.match(/\.[a-z0-9]{1,8}$/i) || [''])[0];

            const finalName =
                /\.[a-z0-9]{1,8}$/i.test(customName)
                    ? customName
                    : customName + extension;

            // Upload file to Backend
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(
                API_BASE_URL + '/api/files/upload',
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Backend upload failed.'
                );
            }

            const fileId =
                result.fileId ||
                result.file?.id ||
                result.id;

            if (!fileId) {
                throw new Error(
                    'Upload response did not contain file ID.'
                );
            }

            // Rename uploaded file with custom name
            const renameResponse = await fetch(
                `${API_BASE_URL}/api/files/${fileId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        file_name: finalName
                    })
                }
            );

            const renameResult = await renameResponse.json();

            if (!renameResponse.ok) {
                throw new Error(
                    renameResult.message ||
                    'File uploaded, but rename failed.'
                );
            }

            // Keep a browser copy for existing SmartVault features
            await add('files', {
                name: finalName,
                type: file.type || '',
                size: file.size,
                category:
                    cat === 'Auto detect'
                        ? kind(file)
                        : cat,
                blob: file,
                deleted: false,
                backendId: fileId
            });
        }

        closeModal();
        go('files');

        msg('File uploaded successfully to SmartVault Backend!');

    } catch (error) {
        console.error('SmartVault upload error:', error);
        msg(error.message || 'File upload failed.');
    }
};

// SmartVault Backend Files - Show in My Files

const smartVaultOriginalRender = render;

async function smartVaultLoadBackendThumbnails(files) {
    const token = localStorage.getItem("svault_token");

    for (const file of files) {
        if (
            !file.type.startsWith("image/") &&
            !file.type.startsWith("video/")
        ) {
            continue;
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/files/download/${file.id}`,
                {
                    headers: {
                        Authorization: "Bearer " + token
                    }
                }
            );

            if (!response.ok) continue;

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            const box = document.querySelector(
                `[data-backend-thumb="${file.id}"]`
            );

            if (!box) continue;

            if (file.type.startsWith("image/")) {
                box.innerHTML = `
                    <img src="${url}"
                         style="width:100%;height:100%;object-fit:cover;">
                `;
            } else {
                box.innerHTML = `
                     <video src="${url}"
                            muted
                            autoplay
                            loop
                            playsinline
                            onloadeddata="this.currentTime=0.1"
                            style="width:100%;height:100%;object-fit:cover;">
                     </video>
               `;
            }
        } catch (error) {
            console.log("Thumbnail error:", error);
        }
    }
}

async function smartVaultLoadBackendFiles() {
    const token = localStorage.getItem("svault_token");

    if (!token) return;

    try {
        const response = await fetch(
            API_BASE_URL + "/api/files/",
            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load files");
        }

        const backendFiles = result.files || [];

        const localFiles = await all("files");

        const localOnlyFiles = localFiles.filter(
            file => !file.deleted && !file.backendId
        );

        const backendItems = backendFiles.map(file => ({
            ...file,
            name: file.file_name,
            type: file.file_type || "",
            category: kind({ type: file.file_type || "" }),
            isBackend: true
        }));

        const combinedFiles = [
            ...backendItems,
            ...localOnlyFiles
        ];

        
        function backendCard(file) {
          const icon = file.type.startsWith("image/")
          ? "ðŸ–¼ï¸"
          : file.type.startsWith("video/")
          ? "ðŸŽ¬"
          : file.type.startsWith("audio/")
          ? "ðŸŽµ"
          : file.type === "application/pdf"
          ? "PDF"
          : "ðŸ“„";

          return `
          <article class="file">
             <div class="thumb" data-backend-thumb="${file.id}">
                  ${icon}
             </div>

              <b>${esc(file.file_name)}</b>

              <small>${esc(file.category)} Â· Backend</small>

              <div class="actions">
                  <button onclick="previewBackendFile(${file.id})">
                     Open
                  </button>

                  <button onclick="downloadBackendFile(${file.id})">
                     Download
                  </button>

                  <button onclick="renameBackendFile(${file.id})">
                     Rename
                  </button>

                  <button class="del" onclick="deleteBackendFile(${file.id})">
                     Delete
                  </button>
              </div>
          </article>
         `;
        }


        function showFiles(list) {
            return list.map(file =>
                file.isBackend
                    ? backendCard(file)
                    : card(file)
            ).join("");
        }

        const photos = combinedFiles.filter(file =>
            file.type.startsWith("image/") ||
            file.category === "Photos"
        );

        const videos = combinedFiles.filter(file =>
            file.type.startsWith("video/") ||
            file.category === "Videos"
        );

        const documents = combinedFiles.filter(
            file => file.category === "Documents"
        );

        const music = combinedFiles.filter(
            file => file.type.startsWith("audio/")
        );

        $("all").innerHTML =
            showFiles(combinedFiles) ||
            "<p>No files found</p>";

        $("photolist").innerHTML =
            photos.map(file =>
                file.isBackend
                    ? backendCard(file)
                    : card(file)
          ).join("") ||
         '<p class="empty">No photos found</p>';
        
        $("videolist").innerHTML =
            videos.map(file =>
                file.isBackend
                    ? backendCard(file)
                    : card(file)
          ).join("") ||
          '<p class="empty">No videos found</p>';

        // Show Photos section
        $("photolist").classList.remove("hide");
        $("photolist").parentElement
            .querySelector("h3")
            .classList.remove("hide");

        // Show Videos section
        $("videolist").classList.remove("hide");
        $("videolist").previousElementSibling
            .classList.remove("hide");

        $("doclist").innerHTML =
            showFiles(documents) ||
            "<p>No documents found</p>";

        $("musiclist").innerHTML =
            showFiles(music) ||
            "<p>No music found</p>";

            // Load Backend Recently Deleted files
const trashResponse = await fetch(
    API_BASE_URL + "/api/files/trash",
    {
        headers: {
            Authorization: "Bearer " + token
        }
    }
);

if (trashResponse.ok) {
    const trashResult = await trashResponse.json();
    const backendTrash = trashResult.files || [];

    const trashCards = backendTrash.map(file => `
        <article class="file">
            <div class="thumb">ðŸ—‘ï¸</div>
            <b>${esc(file.file_name)}</b>
            <small>${esc(file.category || "File")} Â· Backend</small>
            <div class="actions">
                <button onclick="restoreBackendFile(${file.id})">
                    Restore
                </button>
            </div>
        </article>
    `).join("");

    if (trashCards) {
        $("trashlist").innerHTML += trashCards;
    }
}
            smartVaultLoadBackendThumbnails(backendItems);
            

        $("count").textContent = combinedFiles.length;

        if ($("mc")) $("mc").textContent = photos.length;
        if ($("dc")) $("dc").textContent = documents.length;

    } catch (error) {
        console.error("Backend file loading error:", error);
    }
}


// Refresh local files and Backend files together
render = async function () {
    await smartVaultOriginalRender();
    await smartVaultLoadBackendFiles();
};


// Get backend file details
async function smartVaultGetFile(id) {
    const token = localStorage.getItem("svault_token");

    const response = await fetch(
        API_BASE_URL + "/api/files/",
        {
            headers: {
                Authorization: "Bearer " + token
            }
        }
    );

    const result = await response.json();

    return (result.files || []).find(
        file => Number(file.id) === Number(id)
    );
}


// Download Backend file
window.downloadBackendFile = async function (id) {
    const token = localStorage.getItem("svault_token");

    try {
        const file = await smartVaultGetFile(id);

        const response = await fetch(
            `${API_BASE_URL}/api/files/download/${id}`,
            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            msg("Download failed");
            return;
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = file ? file.file_name : "SmartVault_File";
        document.body.appendChild(a);
        a.click();
        a.remove();

        URL.revokeObjectURL(url);

    } catch (error) {
        msg("Download failed");
    }
};


// Rename Backend file
window.renameBackendFile = async function (id) {
    const token = localStorage.getItem("svault_token");

    try {
        const file = await smartVaultGetFile(id);

        if (!file) {
            msg("File not found");
            return;
        }

        const newName = prompt(
            "Enter new file name:",
            file.file_name
        );

        if (!newName || !newName.trim()) return;

        const response = await fetch(
            `${API_BASE_URL}/api/files/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + token
                },
                body: JSON.stringify({
                    file_name: newName.trim()
                })
            }
        );

        if (!response.ok) {
            msg("Rename failed");
            return;
        }

        msg("File renamed successfully");
        await render();

    } catch (error) {
        msg("Rename failed");
    }
};


// Delete Backend file
window.deleteBackendFile = async function (id) {
    const token = localStorage.getItem("svault_token");

    if (!confirm("Are you sure you want to delete this file?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/files/${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Delete API Error:", response.status, errorText);
            msg("Delete failed: " + response.status);
            return;
        }
        

        msg("File deleted successfully");
        await render();

    } catch (error) {
        msg("Delete failed");
    }
};

window.restoreBackendFile = async function (id) {
    const token = localStorage.getItem("svault_token");

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/files/${id}/restore`,
            {
                method: "PATCH",
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            msg("Restore failed");
            return;
        }

        msg("File restored successfully");
        await render();

    } catch (error) {
        msg("Restore failed");
    }
};

window.previewBackendFile = async function (id) {
    const token = localStorage.getItem("svault_token");

    const newTab = window.open("about:blank", "_blank");

    if (!newTab) {
        msg("Please allow popups for SmartVault.");
        return;
    }

    newTab.document.write("Opening your file...");

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/files/preview/${id}`,
            {
                headers: {
                    Authorization: "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            newTab.close();
            msg("Unable to open file.");
            return;
        }

        const originalBlob = await response.blob();

        const file = await smartVaultGetFile(id);
        const fileName = file?.file_name || "file";

        const extension = fileName.split(".").pop().toLowerCase();

        const mimeTypes = {
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            gif: "image/gif",
            webp: "image/webp",
            mp4: "video/mp4",
            webm: "video/webm",
            mov: "video/quicktime",
            mp3: "audio/mpeg",
            wav: "audio/wav",
            pdf: "application/pdf",
            txt: "text/plain"
        };

        const mimeType =
            (originalBlob.type &&
            originalBlob.type !== "application/octet-stream")
               ? originalBlob.type
               : (mimeTypes[extension] || "application/octet-stream");

        const previewBlob = new Blob(
            [originalBlob],
            { type: mimeType }
        );

        const fileUrl = URL.createObjectURL(previewBlob);
        newTab.location.href = fileUrl;

    } catch (error) {
        newTab.close();
        msg("File opening failed.");
    }
};