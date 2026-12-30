import {site,arrow,icon,cta,layout,intro,closing} from './components.mjs';
export const informationPages={};
const add=(path,title,description,body,options={})=>informationPages[path]=layout({path,title,description,body,...options});
add('/about/','About MadeReal · Independent Web Design in Colne','Meet MadeReal, an independent web design business in Colne, Lancashire. Free homepage previews, real client websites and direct access to your designer.',`${intro('A REAL PERSON BEHIND YOUR WEBSITE','Hi, I’m Dom.<br>I make businesses look the part.','MadeReal is my independent web design business, based in Colne. I work with tradespeople, shops and small businesses who want a proper website without the usual runaround.')}<section class="about-statement section wrap"><span class="large-mark" aria-hidden="true">mr<span>↗</span></span><div class="prose"><h2>You should not have to buy a website on a promise.</h2><p>That is why I offer a free homepage preview. You can see the direction, look at it on your phone and decide whether it feels right for your business.</p><p>If you go ahead, you speak directly to the person working on your website. No trying to explain a simple change to someone who has never seen your business before.</p><p>The work is the best introduction. Browse real projects, visit the live websites and decide for yourself.</p><a class="text-link" href="/work/">Take a look at the work ${arrow}</a></div></section><section class="quote-band"><div class="wrap"><p>Based in Colne.<br><strong>Built for real businesses.</strong></p><div><p>9 Market Street<br>Colne, Lancashire · BB8 0HY</p><p>Please message first if you would like to arrange a meeting.</p></div></div></section>${closing()}`,{breadcrumbs:[{name:'About',url:'/about/'}]});
const leadForm=`<form id="start-preview" class="preview-entry" aria-label="Free homepage preview" name="Quick Preview Lead" method="POST" action="/preview-received/" data-netlify="true" netlify-honeypot="website-url" data-lead-form data-whatsapp="${site.whatsappLink}">
  <input type="hidden" name="form-name" value="Quick Preview Lead">
  <input type="hidden" name="Phone_Number">
  <input type="hidden" name="Source_Page" value="/free-preview/">
  <input type="hidden" name="Landing_Page">
  <input type="hidden" name="Referrer">
  <input type="hidden" name="UTM_Source">
  <input type="hidden" name="UTM_Medium">
  <input type="hidden" name="UTM_Campaign"><p class="honeypot" aria-hidden="true"><label>Leave this empty <input name="website-url" tabindex="-1" autocomplete="off"></label></p>
  <h2 class="preview-question">Where should I send your preview?</h2>
  <div class="preview-bar">
    <label for="contact-detail">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
        <g class="preview-mail"><rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/></g>
        <g class="preview-mobile"><rect x="5.5" y="1.5" width="13" height="21" rx="3"/><path d="M10 19.5h4"/></g>
      </svg>
      <input id="contact-detail" name="Contact_Detail" type="text" autocomplete="email" autocapitalize="none" spellcheck="false" required maxlength="180" pattern=".*\\S.*" placeholder=" " aria-describedby="contact-help">
      <span>Email or mobile number</span>
    </label>
    <button class="button" type="submit">Get my free preview ${arrow}</button>
  </div>
  <p id="contact-error" role="alert"></p>
  <p class="form-status" role="status" aria-live="polite"></p>
  <details class="preview-extra">
    <summary>Add business details <span>(optional)</span></summary>
    <div class="preview-fields">
      <label for="business-name">Business name
        <input id="business-name" name="Business_Name" autocomplete="organization" maxlength="180" placeholder="e.g. Colne Coffee">
      </label>
      <label for="business-details">What you do, where you work or a link
        <textarea id="business-details" name="Business_Details" rows="2" maxlength="2000" placeholder="e.g. We’re a café in Colne. Could you show our shop in 3D?"></textarea>
      </label>
    </div>
  </details>
  <p id="contact-help" class="fine">I’ll only use your details to reply about your preview. <a href="/privacy/">Privacy</a></p>
</form>`;
const previewSites = [
  ['Pendle Kitchen','pendle-kitchen','https://pendlekitchen.madereal.uk/'],
  ['OCD Supreme','ocd-supreme','https://ocdsupreme.co.uk/'],
  ['1664 Gas Services','1664-gas-services','https://1664gasservices.co.uk/']
];
add('/free-preview/','Get Your Free Homepage Preview | MadeReal','Get a free homepage design for your business. See it on your phone before you decide. No card, deposit or obligation.',`
<link rel="stylesheet" href="/free-preview.css">
<script src="/free-preview.js" defer></script>
<section class="preview-request" aria-labelledby="free-title">
  <picture class="preview-town" aria-hidden="true">
    <source media="(max-width:760px)" srcset="/assets/home/preview-street-sm.webp">
    <img src="/assets/home/preview-street.webp" width="1672" height="941" alt="" fetchpriority="high">
  </picture>
  <button type="button" class="preview-motion" aria-label="Pause street animation" hidden>
    <svg width="18" height="18" aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
      <path class="pause" d="M5 3h3.5v14H5zm6.5 0H15v14h-3.5z"/>
      <path class="play" d="M5 2.5 17 10 5 17.5Z"/>
    </svg>
  </button>
  <h1 id="free-title"><span>Free<svg aria-hidden="true" viewBox="0 0 280 24" preserveAspectRatio="none"><path d="M6 18Q132 1 274 14" pathLength="1"/></svg></span> preview</h1>
  <p class="preview-promise">See your new homepage before you pay a penny.</p>
  ${leadForm}
  <div class="preview-display">
    ${previewSites.map(([name, image, url])=>`<a href="${url}" target="_blank" rel="noopener" aria-label="Visit ${name} (opens in a new tab)">
      <img src="/assets/home/selected/${image}.jpg" alt="" width="390" height="844"
        srcset="/assets/home/preview-${image}.webp 420w, /assets/home/selected/${image}.jpg 780w"
        sizes="(max-width:760px) min(36vw, 215px), clamp(210px, min(20vw, 34svh), 400px)">
    </a>`).join('')}
  </div>
</section>
<section class="preview-next wrap" aria-labelledby="preview-next-title">
  <div>
    <h2 id="preview-next-title">What happens next?</h2>
    <p>I’m Dom. I’ll get in touch to find out about your business, design your homepage and send you a link to try on your phone.</p>
    <a href="${site.whatsappDraftLink}?text=Hi%20Dom%2C%20I%27d%20like%20a%20free%20homepage%20preview." target="_blank" rel="noopener noreferrer"><img width="48" height="48" src="/assets/home/dom-lonsdale.webp" alt="" loading="lazy"> Message me on WhatsApp ${arrow}</a>
  </div>
  <div>
    <h3>No card. No deposit. No obligation.</h3>
    <p>Only pay if you go ahead. Choose a <a href="/pricing/">£35/month managed website</a> or a <a href="/one-off-websites/">£197 one-off build</a> with hosting separate.</p>
    <p>Like the <a href="/motion/">3D effects</a>? Ask for one in your business details.</p>
  </div>
</section>`,{sticky:false});
add('/contact/','Contact MadeReal · Speak to Your Website Designer','Ask MadeReal about a website, a free homepage preview or Google Business Profile help. Call, email or WhatsApp Dom in Colne, Lancashire.',`${intro('LET’S TALK','A person.<br>Not a ticket number.','Ask a question, talk through an idea or get your free homepage preview started.')}<section class="contact-options wrap"><a href="${site.whatsappLink}" target="_blank" rel="noopener noreferrer">${icon('chat')}<h2>Send a WhatsApp</h2><p>A simple way to say hello.</p>${arrow}</a><a href="tel:${site.phoneLink}">${icon('screen')}<h2>Give me a call</h2><p>${site.phone}</p>${arrow}</a><a href="mailto:${site.email}">${icon('mail')}<h2>Drop me an email</h2><p>${site.email}</p>${arrow}</a></section><section class="section wrap two-column"><div><h2>Want to see<br>your website first?</h2><p>Start with a free homepage preview. No need to have a detailed brief ready.</p>${cta()}</div><div class="address-panel"><p class="eyebrow">BASED IN COLNE</p><h2>9 Market Street</h2><p>Colne, Lancashire<br>BB8 0HY</p><p>Please arrange a meeting before visiting.</p></div></section>`,{breadcrumbs:[{name:'Contact',url:'/contact/'}]});
for(const [path,title,h1,copy,label,href] of [['/preview-received/','Enquiry Received','Thanks for<br>getting in touch.','We’ll use the contact details you sent to talk about your request. Homepage previews are free. Online menus are free for the first month from creation, then £19/month per venue if you subscribe to keep editing. No card upfront or automatic charge.','Explore our work','/work/'],['/payment-return/','Your Website Payment','Let’s check<br>the next step.','Returning here is not proof of payment. Check your Stripe receipt, or contact us and we’ll confirm the status before progressing your website.','Contact Dom','/contact/'],['/checkout/','Finish Your Website Enquiry','Happy with<br>your preview?','Speak to us to confirm your website plan and receive the correct payment link. No payment is needed to request a free homepage preview.','Talk to Dom','/contact/'],['/404/','Page Not Found','Let’s get you<br>somewhere useful.','This page may have moved. Explore our websites, check the monthly plan or speak to us.','Back to the homepage','/']])add(path,title+' | MadeReal',copy,`${intro(title,h1,copy)}<div class="wrap intro-action">${cta(label,href)}</div>`,{noindex:true,sticky:false});
const legal=(title,body)=>`${intro('MADEREAL · UPDATED 15 OCTOBER 2026',title,'Clear information about using this website and working with us.')}<article class="prose legal wrap">${body}${title.startsWith('Your information')?'<h2>Relevant business introductions</h2><p>We may use a public business contact address and information about a business’s existing website or menu to make a relevant MadeReal service introduction where the marketing rules allow it. We record the public source and the reason the introduction is relevant. Where this involves personal information, we assess our legitimate interest against the recipient’s rights and expectations. We do not treat a public email address as consent to marketing.</p><p>Every introduction identifies MadeReal and gives a simple way to decline. Reply to the email or contact maderealdesign@gmail.com to stop further marketing. We retain a minimal do-not-contact record to honour that choice and periodically remove prospect information we no longer need. Requesting a preview or menu setup does not add you to a marketing mailing list.</p><h2>Menu setup requests</h2><p>If you request an online menu, we use your chosen package, menu link or file, design notes and contact details to prepare and discuss the requested service. Supply business menu material only; do not upload passwords, payment details or sensitive personal information. Netlify processes the form and uploaded files for us. A setup request by itself does not create a paid subscription or staff account.</p>':''}</article>`;
add('/privacy/','Privacy Notice | MadeReal','How MadeReal uses website enquiry details, form submissions and technical data, and how to contact us about your information.',legal('Your information.<br>Handled with care.',`<h2>Who looks after your information?</h2><p>MadeReal is operated by Dom Lonsdale, at 9 Market Street, Colne, Lancashire, BB8 0HY. Contact <a href="mailto:${site.email}">${site.email}</a> about personal information.</p><h2>When you contact us</h2><p>We use the contact details, business information and messages you choose to send to respond, prepare a preview and discuss or provide the service you request. Do not send passwords, payment-card details or sensitive personal information through the enquiry form.</p><h2>How the website works</h2><p>Netlify hosts this website and processes form submissions for us. Hosting and form services may process technical information such as an IP address, request logs and spam checks. An enquiry can include the page, referring website and campaign details that led to it so we can understand which routes bring relevant enquiries. We do not place advertising or analytics cookies through this website.</p><h2>Other services you choose to use</h2><p>WhatsApp, email providers and Stripe process information under their own privacy terms when you use those services. Links to client websites lead to separately operated sites. We do not sell your enquiry details or add you to a marketing mailing list just because you request a preview.</p><h2>Why and how long we keep it</h2><p>We use information to take steps at your request before a contract and to deliver agreed services. We also have a legitimate interest in handling enquiries, keeping the website secure and maintaining appropriate business records. We keep information only while needed for those purposes or a legal record-keeping obligation, then remove or anonymise it.</p><h2>Your choices</h2><p>You may ask for access, correction or deletion of your personal information, or object to or request limits on its use where applicable. Contact us first so we can help. You may also complain to the <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">Information Commissioner’s Office</a>.</p>`),{breadcrumbs:[{name:'Privacy',url:'/privacy/'}]});
add('/terms/','Website Plan Terms | MadeReal','The free homepage preview and £35 monthly website plan explained, including approval, cancellation and what happens when a plan ends.',legal('The website plan.<br>Plain and simple.',`<h2>The free homepage preview</h2><p>The preview is a first homepage design to help you decide. Requesting or viewing it does not commit you to a paid plan. We may ask for more information before preparing it. It is not a completed, live website or a guarantee of a particular delivery date.</p><h2>If you choose to go ahead</h2><p>The managed website plan is £35 per month. We confirm the agreed pages, content, functionality, billing arrangements and any additional costs before payment. The plan includes the agreed website build, managed hosting, SSL and direct website support while active.</p><h2>Changes and additional services</h2><p>Tell us what you need changed and we will confirm the work and timing. Larger additions, a full online shop, specialist integrations, domain registration or renewal and business email are not automatically included. Any extra cost is agreed before that work starts.</p><h2>Cancel anytime</h2><p>You may cancel the monthly plan at any time by contacting MadeReal. We confirm the service end date with you. Your website goes offline when the plan ends. If you are moving to another provider, discuss the arrangements before cancellation; a transferable website or continuing hosting is not automatically included in the monthly plan.</p><h2>Your content and approval</h2><p>You remain responsible for the accuracy of the business information you approve and for permission to use supplied photos, logos, reviews and other content. Keep ownership and control of your own domain and Google Business Profile. We need your approval before launch.</p><h2>Search visibility and enquiries</h2><p>We cannot guarantee Google rankings, inclusion in AI answers, traffic, a number of enquiries or business income. We provide the agreed website work, not a guaranteed commercial result.</p><h2>The separate £197 option</h2><p>A one-off website build is available separately. It is not a monthly-plan deposit. Its scope, handover, hosting arrangements and any ongoing third-party costs are confirmed before purchase.</p><h2>The separate online-menu offer</h2><p>MadeReal Menus is 100% completely free for the first month, starting on the day the menu is created. After that, staff can choose a £19/month per venue subscription to continue editing. No card is required upfront and the trial does not charge automatically. If the trial ends without a subscription, the editor asks the owner to subscribe before making further changes. The public menu remains available to customers. An optional £197 full website add-on is separate and agreed before purchase.</p><h2>Questions or a problem?</h2><p>Contact <a href="mailto:${site.email}">${site.email}</a> or <a href="tel:${site.phoneLink}">${site.phone}</a>. These notes do not exclude any rights that cannot lawfully be excluded. The specific written scope and payment details agreed for your project form part of the arrangement.</p>`),{breadcrumbs:[{name:'Website plan terms',url:'/terms/'}]});
