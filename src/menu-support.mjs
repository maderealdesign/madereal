import {arrow,icon} from './components.mjs';
import {menuWhatsApp} from './menu-funnel.mjs';

// An illustrative exchange, never presented as a real customer's testimonial.
// Keep message text in HTML so it stays crisp, readable and accessible.
export const menuSupport=`<section id="message-dom" class="me-support me-stage me-curve" data-menu-feature="support" data-me-stage aria-labelledby="me-support-title">
 <div class="me-wrap me-split">
  <div class="me-copy"><p class="me-eyebrow">08 / A person to help</p><h2 id="me-support-title">New season?<br>Message Dom.</h2><p>Christmas colours? A fresh look?<br>Tell me what you have in mind.</p><a class="me-pill me-pill-dark me-support-link" href="${menuWhatsApp}" target="_blank" rel="noopener noreferrer">${icon('chat')} WhatsApp Dom ${arrow}</a></div>
  <figure class="me-support-figure">
   <div class="me-support-art"><picture><source media="(max-width:700px)" srcset="/menus-assets/assets/support-seasonal-small.webp"><img src="/menus-assets/assets/support-seasonal.webp" alt="" width="1000" height="1000" loading="lazy" decoding="async"></picture>
    <div class="me-chat" aria-label="Example conversation about a seasonal menu design">
     <div class="me-chat-heading"><span class="me-chat-avatar" aria-hidden="true">D</span><span><strong>Dom · MadeReal</strong><small>Menu design &amp; support</small></span>${icon('chat')}</div>
     <div class="me-chat-messages"><p class="me-chat-received"><span class="sr-only">Example client: </span>Can you update the menu design for Christmas?</p><p class="me-chat-sent"><span class="sr-only">Example reply from Dom: </span>Of course — send over what you have in mind and I’ll take a look.</p></div>
    </div>
   </div>
   <figcaption>Example conversation.</figcaption>
  </figure>
 </div>
</section>`;
