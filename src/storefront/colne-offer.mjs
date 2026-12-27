// Only these two offers apply to the Skipton Road D48 (Alight 2000204191).
// Campaign estimates never generate payment links.
const checkout = {
  standard: '',
  double: ''
};

const frequencies=[
  {key:'standard',label:'Standard',price:300,interval:12,extra:''},
  {key:'double',label:'Double frequency',price:600,interval:6,extra:'One artwork swap included.'}
];

export function colneOffer(contact,links=checkout) {
  const urls=frequencies.map(item=>links[item.key]).filter(Boolean);
  if(urls.some(url=>!/^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]+$/.test(url))||new Set(urls).size!==urls.length)
    throw Error('Use a distinct Stripe Payment Link for each Colne billboard package.');
  const choices=frequencies.map(({key,label,price,interval,extra},index)=>`
    <input class="bb-radio" type="radio" name="colne-offer" value="${key}" id="bb-${key}"${index===0?' checked':''}>
    <label class="bb-choice" for="bb-${key}">
      <span class="bb-radio-dot" aria-hidden="true"></span>
      <span><strong>${label}</strong><small>1 in every ${interval} adverts. ${extra}</small></span>
      <b>£${price}</b>
    </label>`).join('');
  const actions=frequencies.map(({key,label,price})=>{
    const url=links[key];
    return `
      <div class="bb-action" data-offer="${key}">
        ${url?`<a class="button green bb-pay" href="${url}" aria-label="Pay now, £${price} for two weeks on Skipton Road, ${label}"><span>Pay now</span><span>£${price} <span aria-hidden="true">↗</span></span></a>
        <p>Pay once via Stripe. Dom will be in touch about dates and artwork.</p>`
        :`<a class="button green bb-contact" href="${contact}">Ask Dom about £${price} <span aria-hidden="true">↗</span></a>`}
      </div>`;
  }).join('');
  const previews=frequencies.map(({key,interval},i)=>{
    const frames=Array.from({length:12},(_,j)=>j%interval===0?'<span class="bb-yours">YOUR<br>AD</span>':'<span></span>');
    return `<div class="bb-loop" data-loop="${i+1}" data-offer="${key}" aria-hidden="true">${frames.join('')}</div>`;
  }).join('');
  return `<fieldset class="bb-offers">
    <legend>Choose your frequency</legend>
    ${choices}
    ${urls.length?`<p class="bb-booking-note">Need specific dates? <a href="${contact}">Check with Dom first ↗</a></p>`:''}
    ${actions}
    <details class="bb-preview">
      <summary>See how often your advert appears</summary>
      ${previews}
      <button class="bb-replay" type="button" hidden>Replay the advert loop <span aria-hidden="true">▶</span></button>
    </details>
    <a class="bb-more" href="#nationwide">Planning a UK campaign? Explore the map <span aria-hidden="true">↓</span></a>
  </fieldset>`;
}
