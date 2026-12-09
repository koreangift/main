(() => {
  const form=document.querySelector('#signup-form'), result=document.querySelector('#result');
  const en=document.documentElement.lang==='en', button=form.querySelector('button[type=submit]');
  const country = form.elements.country;
  const locale = en ? 'en' : 'ko';
  const localizedCountries = new Intl.DisplayNames([locale], { type: 'region' });
  const englishCountries = new Intl.DisplayNames(['en'], { type: 'region' });
  const regionCodes = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
  const regionNames = regionCodes.map(code => ({
    label: localizedCountries.of(code),
    value: englishCountries.of(code),
  }));
  const collator = new Intl.Collator(locale);
  regionNames.sort((a, b) => collator.compare(a.label, b.label));
  country.append(...regionNames.map(({ label, value }) => new Option(label, value)));
  const customerFields = form.querySelector('#customer-address');
  const manufacturerAddress = form.querySelector('#manufacturer-address');
  const zipLookup = document.querySelector('#zip-lookup');
  const zipButton = document.querySelector('#zip-search');
  const zipStatus = document.querySelector('#zip-status');
  const zipMatches = document.querySelector('#zip-matches');
  const zipOptions = document.querySelector('#zip-options');
  const usStates = new Map([["alabama","AL"],["alaska","AK"],["arizona","AZ"],["arkansas","AR"],["california","CA"],["colorado","CO"],["connecticut","CT"],["delaware","DE"],["district of columbia","DC"],["florida","FL"],["georgia","GA"],["hawaii","HI"],["idaho","ID"],["illinois","IL"],["indiana","IN"],["iowa","IA"],["kansas","KS"],["kentucky","KY"],["louisiana","LA"],["maine","ME"],["maryland","MD"],["massachusetts","MA"],["michigan","MI"],["minnesota","MN"],["mississippi","MS"],["missouri","MO"],["montana","MT"],["nebraska","NE"],["nevada","NV"],["new hampshire","NH"],["new jersey","NJ"],["new mexico","NM"],["new york","NY"],["north carolina","NC"],["north dakota","ND"],["ohio","OH"],["oklahoma","OK"],["oregon","OR"],["pennsylvania","PA"],["rhode island","RI"],["south carolina","SC"],["south dakota","SD"],["tennessee","TN"],["texas","TX"],["utah","UT"],["vermont","VT"],["virginia","VA"],["washington","WA"],["west virginia","WV"],["wisconsin","WI"],["wyoming","WY"]]);
  let lookupRequest = 0;
  function clearZipMatches() {
    lookupRequest++;
    zipButton.disabled = false;
    zipStatus.textContent = '';
    zipMatches.hidden = true;
    zipButton.setAttribute('aria-expanded', 'false');
    zipOptions.replaceChildren();
  }
  for (const field of ['city', 'state_province']) {
    form.elements[field].addEventListener('input', clearZipMatches);
  }
  zipOptions.addEventListener('click', event => {
    const option = event.target.closest('button[data-zip]');
    if (!option) return;
    form.elements.postal_code.value = option.dataset.zip;
    form.elements.postal_code.focus();
    clearZipMatches();
  });
  document.addEventListener('click', event => {
    if (!zipMatches.hidden && !zipMatches.parentElement.contains(event.target)) clearZipMatches();
  });
  zipMatches.parentElement.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || zipMatches.hidden) return;
    event.preventDefault();
    zipButton.focus();
    clearZipMatches();
  });
  zipButton.addEventListener('click', async () => {
    const wasOpen = !zipMatches.hidden;
    clearZipMatches();
    if (wasOpen) return;
    const city = form.elements.city.value.trim();
    const state = form.elements.state_province.value.trim();
    const code = usStates.get(state.toLowerCase()) || state.toUpperCase();
    if (!city || !/^[A-Z]{2}$/.test(code)) {
      zipStatus.textContent = en ? 'Enter a city and state first, for example Boston and MA.' : '먼저 도시와 주를 입력해 주세요. 예: Boston, MA';
      return;
    }
    const request = lookupRequest;
    zipButton.disabled = true;
    zipStatus.textContent = en ? 'Searching…' : '검색 중…';
    try {
      const response = await fetch('https://api.zippopotam.us/us/' + code + '/' + encodeURIComponent(city.toLowerCase()), {
        signal: AbortSignal.timeout(7000),
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok && response.status !== 404) throw new Error('ZIP lookup failed');
      const places = response.ok ? (await response.json()).places : [];
      const codes = [...new Set((places || []).map(place => place['post code']).filter(zip => typeof zip === 'string' && /^[0-9]{5}$/.test(zip)))].sort();
      if (request !== lookupRequest) return;
      if (!codes.length) {
        zipStatus.textContent = en ? 'No ZIP Codes found. Check the city and state or enter your ZIP Code manually.' : '검색 결과가 없어요. 도시와 주를 확인하거나 ZIP Code를 직접 입력해 주세요.';
        return;
      }
      for (const zip of codes) {
        const item = document.createElement('li');
        const option = document.createElement('button');
        option.type = 'button';
        option.dataset.zip = zip;
        option.textContent = zip;
        item.append(option);
        zipOptions.append(item);
      }
      zipMatches.hidden = false;
      zipButton.setAttribute('aria-expanded', 'true');
      zipStatus.textContent = en ? 'Choose the ZIP Code for your street address.' : '배송 주소에 해당하는 ZIP Code를 선택해 주세요.';
    } catch {
      if (request === lookupRequest) zipStatus.textContent = en ? 'ZIP Code search is unavailable. You can still enter it manually.' : '현재 ZIP Code를 검색할 수 없어요. 직접 입력할 수 있어요.';
    } finally {
      if (request === lookupRequest) zipButton.disabled = false;
    }
  });
  function updateAddressFields() {
    const isCustomer = form.elements.account_type.value === 'customer';
    customerFields.hidden = !isCustomer;
    for (const input of customerFields.querySelectorAll('input')) input.disabled = !isCustomer;
    manufacturerAddress.style.display = isCustomer ? 'none' : '';
    form.elements.address.disabled = isCustomer;
    form.elements.address.required = !isCustomer;
    const isUS = isCustomer && /^(united states(?: of america)?|us|usa|미국)$/i.test(form.elements.country.value.trim());
    country.disabled = !isCustomer;
    const state = form.elements.state_province;
    const postal = form.elements.postal_code;
    zipLookup.hidden = zipButton.hidden = !isUS;
    clearZipMatches();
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
  country.addEventListener('change', updateAddressFields);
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
