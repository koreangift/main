(() => {
  const form=document.querySelector('#signup-form'), result=document.querySelector('#result');
  const en=document.documentElement.lang==='en', button=form.querySelector('button[type=submit]');
  const customerFields = form.querySelector('#customer-address');
  const manufacturerAddress = form.querySelector('#manufacturer-address');
  function updateAddressFields() {
    const isCustomer = form.elements.account_type.value === 'customer';
    customerFields.hidden = !isCustomer;
    for (const input of customerFields.querySelectorAll('input')) input.disabled = !isCustomer;
    manufacturerAddress.style.display = isCustomer ? 'none' : '';
    form.elements.address.disabled = isCustomer;
    form.elements.address.required = !isCustomer;
    const isUS = isCustomer && /^(united states(?: of america)?|us|usa|미국)$/i.test(form.elements.country.value.trim());
    const state = form.elements.state_province;
    const postal = form.elements.postal_code;
    state.required = postal.required = isUS;
    postal.placeholder = isUS ? '02108' : '';
    if (isUS) postal.pattern = '[0-9]{5}(?:-[0-9]{4})?';
    else postal.removeAttribute('pattern');
    document.querySelector('#shipping-state-label').textContent = en
      ? (isUS ? 'State' : 'State / Province')
      : (isUS ? '주' : '주·도');
    document.querySelector('#shipping-postal-label').textContent = en
      ? (isUS ? 'ZIP Code' : 'Postal code')
      : (isUS ? 'ZIP Code (우편번호)' : '우편번호');
  }
  form.addEventListener('change', event => {
    if (event.target.name === 'account_type') updateAddressFields();
  });
  form.elements.country.addEventListener('input', updateAddressFields);
  updateAddressFields();
  let saving=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault(); if(saving)return;
    for(const input of form.querySelectorAll('input:not([type=radio])'))input.value=input.value.trim();
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const payload=Object.fromEntries(['full_name','address','phone','email','account_type'].map(key=>[key,data.get(key)]));
    if (payload.account_type === 'customer') {
      payload.customer_details = Object.fromEntries(["recipient_name","country","state_province","city","postal_code","address_detail","address_unit"].map(key => [key, data.get(key)]));
    }
    saving=true;button.disabled=true;form.setAttribute('aria-busy','true');result.hidden=true;
    button.textContent=en?'Saving…':'저장 중…';
    let message;
    try {
      const response=await fetch('/api/members',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
      const body=await response.json().catch(()=>({}));
      if(!response.ok || body.ok!==true)throw new Error(body.error==='NOT_CONFIGURED'?'config':'save');
      message=en?'Your member details have been received. Previously registered emails keep their existing details.':'회원정보가 접수되었습니다. 이미 등록된 이메일이면 기존 정보를 유지합니다.';
      form.reset();
      updateAddressFields();
    } catch(error) {
      message=error.message==='config'?(en?'Registration is not configured yet. Please try again later.':'아직 회원정보 저장 설정이 완료되지 않았습니다. 잠시 후 다시 시도해 주세요.'):(en?'Could not confirm registration. Your entries are retained; please try again.':'등록 결과를 확인하지 못했습니다. 입력 내용은 유지되며 다시 시도할 수 있습니다.');
    } finally {saving=false;button.disabled=false;form.removeAttribute('aria-busy');button.textContent=en?'Register':'회원정보 등록';}
    result.querySelector('p').textContent=message;result.querySelector('dl').replaceChildren();result.hidden=false;result.focus();
  });
})();
