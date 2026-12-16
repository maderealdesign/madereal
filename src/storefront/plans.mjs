import {esc, icon, site} from '../components.mjs';

export const plans = [
  {
    id:'essentials', name:'Local SEO', price:19, symbol:'pin',
    link:'https://buy.stripe.com/7sY14m2DX0oWgc483z0ZW0k',
    aim:'Make it easier for local customers to call or ask for a quote.',
    items:['Monthly SEO audit of your website, Google Business Profile and Maps', 'One targeted website refresh to help turn searches into enquiries', 'A report on call taps, directions and enquiries where tracked']
  },
  {
    id:'support', name:'SEO + Support', price:35, symbol:'chat',
    link:'https://buy.stripe.com/14A6oGa6p3B82le83z0ZW0l',
    aim:'Get found for more of the jobs you want, in the areas you cover.',
    items:['Everything in Local SEO', '5 new SEO pages every month for your services and local areas', 'Live support from me on WhatsApp for your website and SEO']
  },
  {
    id:'social', name:'SEO + Social', price:90, symbol:'edit',
    link:'https://buy.stripe.com/dRm14memF4FcbVOgA50ZW0m',
    aim:'Stay in front of customers on Google and social media.',
    items:['Everything in SEO + Support', '16 different posts per channel every month, across all agreed socials', 'Captions and a posting calendar', 'Social performance review and next month’s priorities']
  }
];

const card = ({id, name, price, symbol, aim, items, link}) => {
  return `<article id="${id}" class="plan">
    <div class="plan-title"><h2>${esc(name)}</h2>${icon(symbol)}</div>
    <p class="plan-price"><strong>£${price}</strong> / month</p>
    <p class="plan-aim">${esc(aim)}</p>
    <ul>${items.map(item=>`<li>${icon('check')}${esc(item)}</li>`).join('')}</ul>
    <a class="button" href="${link}">Subscribe for £${price}/month <span aria-hidden="true">→</span></a>
  </article>`;
};

export const seoContent = () => `
<main class="seo-page" id="main">
  <div class="seo-intro">
    <p>Local SEO for small businesses</p>
    <h1>Get found <em>locally.</em></h1>
    <p>More calls and enquiries start with being easy to find. <br>From £19 a month, even if I didn’t build your website.</p>
  </div>
  <section id="plans" aria-label="Monthly SEO plans">
    ${plans.map(card).join('')}
  </section>
  <p class="plan-note">One website per plan. Billed monthly through Stripe. Cancel before your next renewal. <a href="${site.whatsappLink}">Ask me a question</a></p>
  <section class="seo-example">
    <div class="example-copy">
      <p>Inside the £19 plan</p>
      <h2>One less step to a quote.</h2>
      <p>Say a homeowner finds your roof repair page on their phone. The only way to ask for a quote is buried in the menu.</p>
      <p>I’d put the quote button right next to the repair they need. That’s one example of a monthly fix.</p>
      <a class="line" href="#essentials">See the £19 plan <span aria-hidden="true">↑</span></a>
    </div>
    <div class="quote-demo" aria-hidden="true">
      <div class="demo-page">
        <img src="/assets/home/selected/house.webp" width="610" height="520" alt="" loading="lazy">
        <div><strong>Roof repairs</strong><span>Get a quote ${icon('chat')}</span></div>
      </div>
      <svg class="pointer" viewBox="0 0 58 64"><path d="M5 4 53 33 32 37 24 58Z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>
    </div>
  </section>
  <section class="seo-questions">
    <h2>Before you start.</h2>
    <div>
      <details open><summary>What happens after I subscribe?<i></i></summary>
        <p>Enter your website address at checkout. I’ll email you to agree which services and towns matter most and arrange access to your website and Google profile. I’ll need that access to do the work.</p></details>
      <details><summary>What’s in my monthly report?<i></i></summary>
        <p>You’ll see what I changed and, where available, call button taps, Maps direction requests and confirmed enquiries. I count taps separately from confirmed enquiries. A direction request doesn’t prove a visit.</p></details>
      <details><summary>Do I need a MadeReal website?<i></i></summary>
        <p>No. I’ll check I can edit your site and see the relevant Google data first. If you need a <a href="/#website">new website for £197</a>, that’s a separate one-off purchase. SEO is optional.</p></details>
      <details><summary>Can you guarantee more calls?<i></i></summary>
        <p>No one can promise a particular ranking or number of calls. We’ll pick the service and area you want to focus on, then review what people actually do.</p></details>
      <details><summary>How do the social posts work?<i></i></summary>
        <p>We agree your channels and what you want to promote. You get 16 different posts for each channel every month. For example, Facebook and Instagram would mean 32 posts in total. We’ll agree approvals and access before anything goes out.</p></details>
      <details><summary>How do I cancel?<i></i></summary>
        <p><a href="mailto:${site.email}?subject=Cancel%20my%20SEO%20plan">Email me</a> before your next renewal with your website address and the email you used at checkout. Cancelling SEO doesn’t affect your £197 website.</p></details>
      <details><summary>Which plan should I choose?<i></i></summary>
        <p>Start with £19 if your site already explains what you do. Choose £35 for five new pages and live support, or £90 to add social media. <a href="${site.whatsappLink}">Send me your website on WhatsApp</a> if you’re unsure.</p></details>
    </div>
  </section>
</main>`;
