const cardsEl = document.getElementById('cards');
const searchEl = document.getElementById('search');
const loadingEl = document.getElementById('loading');

let countries = [];
let debounce = null;

function showLoading(show=true){
    loadingEl.setAttribute('aria-hidden', String(!show));
    loadingEl.style.display = show ? 'flex' : 'none';
}

function escapeHtml(str){
    return String(str).replace(/[&"'<>]/g, tag => ({'&':'&amp;','"':'&quot;','\'':'&#39;','<':'&lt;','>':'&gt;'})[tag]);
}

async function fetchCountries(){
    showLoading(true);
    try{
        const res = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,population,capital,region,area,currencies,languages,timezones');
        if(!res.ok) throw new Error('Network error');
        const data = await res.json();
            countries = data.sort((a,b)=> a.name.common.localeCompare(b.name.common));
            renderCountries(countries.slice(0,8));
    }catch(err){
        console.error('Failed to fetch countries', err);
        cardsEl.innerHTML = `<div class="card"><div class="card-info"><h3 class="card-title">Failed to load countries</h3><p class="card-meta">Please check your connection and try again.</p></div></div>`;
    }finally{
        showLoading(false);
    }
}

function renderCountries(list){
    cardsEl.innerHTML = '';
    if(!list || list.length === 0){
        cardsEl.innerHTML = `<div class="card fade-in"><div class="card-info"><h3 class="card-title">No countries found</h3></div></div>`;
        return;
    }

    list.forEach((c,i)=>{
        const name = c.name && c.name.common ? c.name.common : 'Unknown';
        const flag = c.flags && (c.flags.svg||c.flags.png) ? (c.flags.svg||c.flags.png) : '';
        const population = c.population ? c.population.toLocaleString() : 'N/A';
        const capital = c.capital && c.capital.length ? c.capital[0] : 'N/A';
        const region = c.region || 'N/A';

        const el = document.createElement('article');
        el.className = 'card fade-in';
        el.style.animationDelay = `${i * 60}ms`;
        el.innerHTML = `
            <img class="flag" src="${flag}" alt="Flag of ${escapeHtml(name)}" loading="lazy">
            <div class="card-info">
                <h3 class="card-title">${escapeHtml(name)}</h3>
                <div class="card-meta"><span><strong>Population</strong> ${population}</span><span><strong>Region</strong> ${escapeHtml(region)}</span><span><strong>Capital</strong> ${escapeHtml(capital)}</span></div>
            </div>
        `;

        // selection and open modal when a card is clicked
        el.addEventListener('click', ()=>{
            // remove existing selection
            const prev = document.querySelector('.card.selected');
            if(prev && prev !== el) prev.classList.remove('selected');
            el.classList.add('selected');
            openCountryModal(c);
        });
        el.tabIndex = 0;
        el.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' ') openCountryModal(c); });

        cardsEl.appendChild(el);
    });

}

function filterCountries(q){
    if(!q) return renderCountries(countries.slice(0,8));
    const low = q.trim().toLowerCase();
    const matched = countries.filter(c=> c.name.common.toLowerCase().includes(low));
    renderCountries(matched.slice(0,200));
}

// resultsInfo removed — no showing counter

searchEl.addEventListener('input', (e)=>{
    const q = e.target.value;
    clearTimeout(debounce);
    debounce = setTimeout(()=> filterCountries(q), 160);
});

// theme toggle and globe removed from UI

// init
fetchCountries();

/* Modal: populate from already-loaded country object */
const modalWrap = document.getElementById('country-modal');
const modalOverlay = document.getElementById('modalOverlay');
const modalBody = document.getElementById('modalBody');
const modalCloseBtn = document.getElementById('modalClose');

function openCountryModal(country){
    if(!country) return;
    const flag = country.flags && (country.flags.svg || country.flags.png) ? (country.flags.svg || country.flags.png) : '';
    const common = country.name && country.name.common ? country.name.common : 'Unknown';
    const official = country.name && country.name.official ? country.name.official : '';
    const capital = country.capital ? country.capital.join(', ') : 'N/A';
    const region = country.region || 'N/A';
    const population = country.population ? country.population.toLocaleString() : 'N/A';
    const area = country.area ? `${country.area.toLocaleString()} km²` : 'N/A';
    const currencies = country.currencies ? Object.values(country.currencies).map(x=> x.name + (x.symbol?` (${x.symbol})`:``)).join(', ') : 'N/A';
    const languages = country.languages ? Object.values(country.languages).join(', ') : 'N/A';
    const timezones = country.timezones ? country.timezones.join(', ') : 'N/A';

    modalBody.innerHTML = `
        <div class="country-modal__grid">
            <div>
                <img class="country-modal__flag" src="${flag}" alt="Flag of ${escapeHtml(common)}">
            </div>
            <div>
                <h2 id="modalCountryName" style="margin:0">${escapeHtml(common)}</h2>
                <p class="muted" style="margin-top:6px">${escapeHtml(official)}</p>

                <div style="margin-top:12px">
                    <div class="country-modal__row"><div class="country-modal__label">Capital</div><div class="country-modal__value">${escapeHtml(capital)}</div></div>
                    <div class="country-modal__row"><div class="country-modal__label">Region</div><div class="country-modal__value">${escapeHtml(region)}</div></div>
                    <div class="country-modal__row"><div class="country-modal__label">Population</div><div class="country-modal__value">${escapeHtml(population)}</div></div>
                    <div class="country-modal__row"><div class="country-modal__label">Area</div><div class="country-modal__value">${escapeHtml(area)}</div></div>
                    <div class="country-modal__row"><div class="country-modal__label">Currency</div><div class="country-modal__value">${escapeHtml(currencies)}</div></div>
                    <div class="country-modal__row"><div class="country-modal__label">Languages</div><div class="country-modal__value">${escapeHtml(languages)}</div></div>
                    <div class="country-modal__row"><div class="country-modal__label">Timezone</div><div class="country-modal__value">${escapeHtml(timezones)}</div></div>
                </div>
            </div>
        </div>
    `;

    // show modal with animations
    if(modalWrap){
        modalWrap.hidden = false;
        modalWrap.classList.add('show');
        modalWrap.setAttribute('aria-hidden','false');
        // focus close button for accessibility
        modalCloseBtn && modalCloseBtn.focus();
    }
}

function closeCountryModal(){
    if(!modalWrap) return;
    modalWrap.classList.remove('show');
    modalWrap.setAttribute('aria-hidden','true');
    // wait for transition then hide
    setTimeout(()=>{ if(modalWrap) modalWrap.hidden = true; }, 260);
}

// close handlers
modalCloseBtn && modalCloseBtn.addEventListener('click', closeCountryModal);
modalOverlay && modalOverlay.addEventListener('click', closeCountryModal);
document.addEventListener('keydown', e=>{ if(e.key === 'Escape') closeCountryModal(); });
