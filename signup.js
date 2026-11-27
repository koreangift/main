(() => {
  const form = document.querySelector('#signup-form');
  const result = document.querySelector('#result');
  const english = document.documentElement.lang === 'en';
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const input of form.querySelectorAll('input:not([type=radio])')) {
      input.value = input.value.trim();
    }
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const labels = english
      ? ['Name', 'Address', 'Phone', 'Email', 'Member type']
      : ['이름', '주소', '연락처', '이메일 주소', '회원 유형'];
    const values = ['full_name', 'address', 'phone', 'email'].map(key => data.get(key));
    values.push(data.get('account_type') === 'maker'
      ? (english ? 'Manufacturer' : '제조자') : (english ? 'Customer' : '일반 고객'));
    const list = result.querySelector('dl');
    list.replaceChildren();
    labels.forEach((label, index) => {
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = values[index];
      list.append(term, description);
    });
    result.hidden = false;
    result.focus();
  });
  form.addEventListener('input', () => { result.hidden = true; });
})();
