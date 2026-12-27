import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {colneOffer} from '../src/storefront/colne-offer.mjs';

const contact='https://wa.me/message/EXAMPLE';
const links={standard:'https://buy.stripe.com/StandardExample',double:'https://buy.stripe.com/DoubleExample'};

test('the local deal and Street View precede the booking steps and nationwide planner',()=>{
  const page=fs.readFileSync(new URL('../dist/billboards/index.html',import.meta.url),'utf8');
  const main=page.split('<main class="billboard-page"')[1].split('</main>')[0];
  const [hero,rest]=main.split('id="pricing"');
  const [deal,lower]=rest.split('id="how"');
  assert.match(hero,/href="#pricing">Skipton Road deal/);
  assert.match(deal,/Skipton Road/);
  assert.match(deal,/<iframe [^>]*WNMPAuA6I4w3COGohmcO5g/);
  assert.match(deal,/name="colne-offer"/);
  assert.match(deal,/href="#nationwide"/);
  assert.match(lower,/id="nationwide"/);
  assert.doesNotMatch(lower,/buy\.stripe\.com|Pay now/);
  assert.doesNotMatch(main,/StandardExample|DoubleExample/);
});

test('the price, hosted link and advert loop all refer to the same frequency',()=>{
  const html=colneOffer(contact,links);
  assert.match(html,/id="bb-standard" checked/);
  assert.match(html,/1 in every 12 adverts/);
  assert.match(html,/1 in every 6 adverts\. One artwork swap included/);
  assert.ok(html.includes(contact));
  for(const [key,price,count] of [['standard',300,1],['double',600,2]]){
    const action=html.split('<div class="bb-action" data-offer="'+key+'">')[1].split('</div>')[0];
    assert.ok(action.includes('href="'+links[key]+'"'));
    assert.ok(action.includes('Pay now, £'+price+' for two weeks'));
    const loop=html.split('<div class="bb-loop" data-loop="'+count+'"')[1].split('</div>')[0];
    assert.equal(loop.match(/<span/g).length,12);
    assert.equal(loop.match(/bb-yours/g).length,count);
  }
});

test('missing links only offer contact and unsafe or reused checkout URLs fail the build',()=>{
  const contactOnly=colneOffer(contact,{});
  assert.doesNotMatch(contactOnly,/Pay now|Stripe/);
  assert.ok(contactOnly.includes(contact));
  for(const double of [links.standard,'https://buy.stripe.com.example/abc','javascript:void(0)']){
    assert.throws(()=>colneOffer(contact,{...links,double}),/distinct Stripe Payment Link/);
  }
});
