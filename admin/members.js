(() => {
  const $ = id => document.getElementById(id);
  let session = 0;
  let token = '', page = 1, total = null, records = [], editing = null, busy = false;
  let filter = {field:'full_name',q:'',type:''};
  const errors = {UNAUTHORIZED:'관리자 접속 키가 올바르지 않습니다.',ADMIN_NOT_CONFIGURED:'서버의 관리자 접속 키 설정이 필요합니다.',DB_NOT_CONFIGURED:'서버의 데이터베이스 연결 설정이 필요합니다.',DUPLICATE_EMAIL:'이미 사용 중인 이메일입니다.',INVALID_INPUT:'입력 내용을 확인해 주세요.',NOT_FOUND:'회원을 찾을 수 없습니다. 목록을 새로고침해 주세요.'};
  function logout(){session++;token='';records=[];editing=null;$('rows').replaceChildren();$('editor').close();$('dashboard').hidden=true;$('logout').hidden=true;$('login').hidden=false;$('access-key').value='';$('message').textContent='';}
  async function api(path, options={}) {
    const response=await fetch('/api/admin-members'+path,{...options,headers:{Authorization:'Bearer '+token,...options.headers},cache:'no-store',signal:AbortSignal.timeout(15000)});
    const body=await response.json().catch(()=>({}));
    if(!response.ok){if(response.status===401)logout();throw Error(errors[body.error]||'요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.');}
    return body;
  }
  function render(){
    $('rows').replaceChildren();
    for(const member of records){
      const row=document.createElement('tr');
      for(const key of ['full_name','email','phone','address','account_type']){
        const cell=document.createElement('td');cell.textContent=key==='account_type'?(member[key]==='maker'?'제조자':'일반 고객'):(member[key]||'—');row.append(cell);
      }
      const cell=document.createElement('td'),button=document.createElement('button');button.type='button';button.textContent='수정';button.setAttribute('aria-label',`${member.full_name} 회원정보 수정`);button.onclick=()=>edit(member);cell.append(button);row.append(cell);$('rows').append(row);
    }
    if(!records.length){const row=document.createElement('tr'),cell=document.createElement('td');cell.colSpan=6;cell.textContent='검색 결과가 없습니다.';row.append(cell);$('rows').append(row);}
    $('summary').textContent=total===null?'회원 목록':`검색된 회원 ${total}명`;
    $('page').textContent=total===null?`${page} 페이지`:`${page} / ${Math.max(1,Math.ceil(total/20))} 페이지`;
    $('prev').disabled=page===1;$('next').disabled=total===null?records.length<20:page*20>=total;
  }
  async function load(){
    if(busy)return;const activeSession=session;busy=true;$('message').textContent='회원 목록을 불러오는 중입니다…';
    document.querySelectorAll('#dashboard button,#login-form button').forEach(b=>b.disabled=true);
    try{
      const body=await api('?'+new URLSearchParams({...filter,page}));
      if(activeSession!==session)return;records=body.members;total=body.total;$('login').hidden=true;$('dashboard').hidden=false;$('logout').hidden=false;$('message').textContent='';render();
    }catch(error){$('rows').replaceChildren();$('message').textContent=error.message;}
    finally{busy=false;document.querySelectorAll('#dashboard button,#login-form button').forEach(b=>b.disabled=false);if(!$('dashboard').hidden){$('prev').disabled=page===1;$('next').disabled=total===null?records.length<20:page*20>=total;}}
  }
  function edit(member){editing=member.id;$('member-id').textContent='회원 ID · '+member.id;for(const key of ['full_name','address','phone','email','account_type'])$('edit-form').elements[key].value=member[key]||'';$('edit-message').textContent='';$('editor').showModal();}
  $('login-form').onsubmit=event=>{event.preventDefault();token=$('access-key').value;$('access-key').value='';page=1;load();};
  $('logout').onclick=logout;
  $('search-form').onsubmit=event=>{event.preventDefault();if(busy)return;filter={field:$('field').value,q:$('query').value.trim(),type:$('type').value};page=1;load();};
  $('refresh').onclick=()=>load();$('prev').onclick=()=>{if(!busy&&page>1){page--;load();}};$('next').onclick=()=>{if(!busy){page++;load();}};
  let saving=false;
  $('cancel').onclick=()=>{if(!saving)$('editor').close();};
  $('editor').addEventListener('cancel',event=>{if(saving)event.preventDefault();});
  $('edit-form').onsubmit=async event=>{
    event.preventDefault();if(saving)return;saving=true;$('save').disabled=true;$('cancel').disabled=true;$('edit-message').textContent='저장 중…';
    const payload={id:editing,...Object.fromEntries(new FormData($('edit-form')))};
    try{await api('',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});$('editor').close();await load();if(!$('dashboard').hidden)$('message').textContent='회원정보를 저장했습니다.';}
    catch(error){if($('editor').open)$('edit-message').textContent=error.message;else $('message').textContent=error.message;}
    finally{saving=false;$('save').disabled=false;$('cancel').disabled=false;}
  };
  window.addEventListener('pagehide',logout);
})();

