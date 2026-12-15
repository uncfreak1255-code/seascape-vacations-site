(function () {
  'use strict';
  if (!document.body.classList.contains('guest-site')) return;
  var tracking = window.SeascapeConversionTracking;
  // Homepage leave-the-page signup: desktop only, once a week, never after a signup.
  var exitSignup = document.querySelector('[data-home-exit-signup]');
  if (exitSignup && tracking && typeof exitSignup.showModal === 'function' && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var exitKey = 'seascape_email_popup_shown';
    var exitRecentlyShown = function () {
      try {
        var shown = localStorage.getItem(exitKey);
        if (!shown) return false;
        return shown === 'subscribed' || (Date.now() - parseInt(shown, 10)) / 864e5 < 7;
      } catch (error) {
        return true;
      }
    };
    var onPageLeave = function (event) {
      if (event.relatedTarget || event.clientY > 0) return;
      document.removeEventListener('mouseout', onPageLeave);
      if (exitRecentlyShown()) return;
      try { localStorage.setItem(exitKey, String(Date.now())); } catch (error) { return; }
      exitSignup.showModal();
    };
    document.addEventListener('mouseout', onPageLeave);
    exitSignup.querySelector('[data-home-exit-close]').addEventListener('click', function () { exitSignup.close(); });
    exitSignup.addEventListener('click', function (event) { if (event.target === exitSignup) exitSignup.close(); });
  }
  var parseTrip = tracking && tracking.readTripParams;
  var today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(!parseTrip)parseTrip=function(params){
    var result={},a=params.get('arrive'),d=params.get('depart'),g=params.get('guests');
    if(/^\d+$/.test(g))result.guests=g;
    if([a,d].every(v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&isFinite(Date.parse(v)))&&a>=today&&d>a){result.arrive=a;result.depart=d;}
    return result;
  };
  var trip=parseTrip(new URLSearchParams(location.search));
  function rememberTrip(){tracking?.rememberTrip?.(trip);}
  var pageRoot = document.querySelector('[data-property-page]');
  var originalLinks = new Map();
  function preserveSave50Params(url) {
    var params=new URLSearchParams(location.search);
    var campaign=(params.get('utm_campaign')||'').trim().toLowerCase();
    var promo=(params.get('promo')||'').trim().toLowerCase();
    if(!['save50_welcome','guest_social_proof'].includes(campaign)&&promo!=='save50')return url;
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','promo'].forEach(function(key){
      var value=(params.get(key)||'').trim();if(!value&&key==='utm_campaign')value='save50_welcome';
      if(value&&!url.searchParams.get(key))url.searchParams.set(key,value);
    });
    return url;
  }
  document.querySelectorAll('a[href]').forEach(function (link) {
    var rawHref = link.getAttribute('href') || '';
    // Keep same-page jumps out of tracked navigation.
    if (rawHref.charAt(0) === '#') return;
    var url = new URL(rawHref, location.href);
    if (url.origin === location.origin && (link.hasAttribute('data-trip-link') || /^\/(properties|guides|stays|reviews|about-us)?(\/|$)/.test(url.pathname))) originalLinks.set(link, rawHref);
  });
  function label(value) { return new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')); }
  function summary() { return (trip.arrive ? label(trip.arrive)+' – '+label(trip.depart) : 'Flexible dates') + (trip.guests ? ' · '+(trip.guests === '17' ? 'more than 16' : trip.guests)+' guests' : ''); }
  function emit(name, extras) { if (tracking) tracking.trackEvent(name, Object.assign({page_slug:pageRoot ? pageRoot.dataset.propertyPage : 'home',placement:'guest_journey'},extras || {})); }
  // One state sets the word, destination and event of every booking control.
  var badDates='Choose a departure after arrival, or clear both dates to stay flexible.';
  var bookingForm=document.querySelector('form[data-booking-url]');
  var checkoutLink=document.querySelector('[data-property-checkout]');
  var bookingDefault=bookingForm?bookingForm.querySelector('.g-form-status').textContent:'';
  var bookingState='none',tripNotice='',openHomes='',stayRequest=0,stayResult=null;
  var datesOpen='These dates are open. You’ll see the full price on the next screen, before you pay.';
  var groupNeeded='These dates are open. Choose your group size to book them.';
  function withStay(base){
    var url=preserveSave50Params(new URL(base));
    if(trip.arrive){url.searchParams.set('start',trip.arrive);url.searchParams.set('end',trip.depart);}
    if(trip.guests)url.searchParams.set('numberOfGuests',trip.guests);
    return url.toString();
  }
  function tooLarge(max){return 'This home hosts up to '+max+' guests. Compare the collection or ask us about separate homes.';}
  function confirmGroup(){
    return Number(trip.guests)>Number(bookingForm.dataset.confirmAbove);
  }
  var groupHelp='#ask-about-home';
  var intro=document.querySelector(groupHelp+' p'),originalIntro=intro?.textContent;
  var groupMessage='For 9–12 guests, confirm your group size with us before booking. Online checkout stops at 8.';
  function tracked(url,link){return tracking?tracking.buildBookingEngineHandoffUrl(url,link):url;}
  function renderBooking(state,message){
    bookingState=state;
    var open=state==='open',outbound=open||state==='failed',booked=state==='booked';
    var word=open||state==='needs-guests'?'Book these dates':booked?'See open homes':'Check availability';
    var assist=confirmGroup() && (outbound || state==='none');
    if(assist){word='Confirm group';message=groupMessage;}
    var base=bookingForm.dataset.bookingUrl;
    var handoff=withStay(open?base.replace('/listings/','/checkout/'):base);
    var homes=preserveSave50Params(new URL('/properties/',location.origin));
    ['arrive','depart','guests'].forEach(function(key){if(trip[key])homes.searchParams.set(key,trip[key]);});
    openHomes=homes.pathname+homes.search;
    checkoutLink.textContent=word;checkoutLink.dataset.trackLabel=word;
    if(confirmGroup()||state==='oversized'||state==='invalid')checkoutLink.removeAttribute('href');
    else checkoutLink.href=tracked(handoff,checkoutLink);
    document.querySelectorAll('[data-booking-action]').forEach(function(control){
      var link=control.tagName==='A';
      control.textContent=word;
      // Only one booking event per press.
      if(assist||booked||(outbound&&!link))control.removeAttribute('data-track-event');
      else control.dataset.trackEvent=outbound?'property_booking_page_click':'property_check_availability_click';
      if(link)control.href=assist?groupHelp:outbound?tracked(handoff,control):booked?openHomes:'#booking';
    });
    bookingForm.querySelector('.g-form-status').textContent=message;
    bookingForm.dataset.availabilityState=state;
    bookingForm.dataset.notice=tripNotice;
  }
  function setTrip(next){
    ['arrive','depart','guests'].forEach(key=>{delete trip[key];if(next[key])trip[key]=next[key];});
  }
  function saveTripUrl(){
      var current=new URL(location.href);['arrive','depart','checkin','checkout','guests'].forEach(function(key){current.searchParams.delete(key);});Object.keys(trip).forEach(function(key){current.searchParams.set(key,trip[key]);});history.replaceState(history.state,'',current.pathname+current.search+current.hash);
  }
  function showOpen(){renderBooking(trip.guests?'open':'needs-guests',trip.guests?datesOpen:groupNeeded);}
  function syncTrip() {
    var stayCheck=null;
    originalLinks.forEach(function (href, link) {
      var url = preserveSave50Params(new URL(href, location.href));
      ['arrive','depart','checkin','checkout','guests','area'].forEach(function(key){url.searchParams.delete(key);});
      if(trip.compare&&url.searchParams.has('compare')){var comparison=trip.compare.split(',');var currentHome=url.searchParams.get('compare');if(!comparison.includes(currentHome)&&comparison.length<3)comparison.push(currentHome);url.searchParams.set('compare',comparison.join(','));}
      Object.keys(trip).forEach(function (key) { if (key !== 'compare' || !url.searchParams.has('compare')) url.searchParams.set(key,trip[key]); });
      link.href = url.pathname+url.search+url.hash;
    });
    document.querySelectorAll('[data-trip-summary],[data-mobile-trip]').forEach(node=>node.textContent=summary());
    if (checkoutLink && bookingForm) {
      var listing=withStay(bookingForm.dataset.bookingUrl);
      var help=confirmGroup();
      if(intro){
        intro.textContent=help?groupMessage:originalIntro;
        if(help)topic.value='my group size';
      }
      document.querySelectorAll('[data-property-booking-link]').forEach(function(link){
        if(!link.dataset.originalLabel)link.dataset.originalLabel=link.textContent;
        link.textContent=help?'Confirm group size':link.dataset.originalLabel;
        if(help){
          link.href=groupHelp;
          link.removeAttribute('target');
          link.removeAttribute('data-track-event');
        }else{
          link.target='_blank';
          link.dataset.trackEvent='property_booking_page_click';
          link.href=tracked(listing,link);
        }
      });
      var arrive=bookingForm.querySelector('.g-arrive'),depart=bookingForm.querySelector('.g-depart');
      var invalidDates=Boolean(arrive.value)!==Boolean(depart.value)||(arrive.value&&(depart.value<=arrive.value||arrive.value<arrive.min));
      if(Number(trip.guests||0)>Number(bookingForm.dataset.maxGuests)){stayRequest+=1;renderBooking('oversized',tooLarge(bookingForm.dataset.maxGuests));}
      else if(invalidDates){stayRequest+=1;renderBooking('invalid',badDates);}
      else if(trip.arrive&&trip.depart){
        // Visual captures skip the availability request and show these dates as open.
        if(new URLSearchParams(location.search).get('visual-test')==='1'){stayRequest+=1;showOpen();}
        else stayCheck=requestStayCheck();
      }
      else {stayRequest+=1;renderBooking('none',tripNotice||bookingDefault);}
    }
    updateQuestion();
    return stayCheck;
  }
  function stayMessage(home){
    if(home.reason==='minimum-stay'&&home.minimumStay)return 'This home needs '+home.minimumStay+' nights. Choose a longer stay or compare the other homes.';
    if(home.reason==='closed-arrival')return 'Check-in is not available that day. Choose a different arrival.';
    if(home.reason==='closed-departure')return 'Check-out is not available that day. Choose a different departure.';
    return 'These dates are booked. Choose different dates or compare the other homes.';
  }
  function showStay(home){
    // Stay rules keep the guest here.
    var stayRule=home.reason==='closed-arrival'||home.reason==='closed-departure'||(home.reason==='minimum-stay'&&home.minimumStay);
    if(home.bookable)showOpen();
    else renderBooking(stayRule?'restricted':'booked',stayMessage(home));
    return home;
  }
  function requestStayCheck(){
    var request=++stayRequest,dates=trip.arrive+'|'+trip.depart;
    // A changed group size reuses the answer already given for the same dates.
    if(stayResult&&stayResult.dates===dates)return Promise.resolve(showStay(stayResult.home));
    renderBooking('pending','Checking these dates.');
    return fetch('/.netlify/functions/booking-availability?arrive='+encodeURIComponent(trip.arrive)+'&depart='+encodeURIComponent(trip.depart),{headers:{accept:'application/json'}})
      .then(function(response){if(!response.ok)throw new Error('stay check failed');return response.json();})
      .then(function(body){
        if(request!==stayRequest)return null;
        if(!body||body.ok!==true||!Array.isArray(body.homes))throw new Error('stay check failed');
        var home=body.homes.find(function(item){return item.slug===pageRoot.dataset.propertyPage;});
        if(!home||home.reason==='no-calendar')throw new Error('stay check incomplete');
        stayResult={dates:dates,home:home};
        return showStay(home);
      })
      .catch(function(){
        if(request!==stayRequest)return null;
        renderBooking('failed','Availability could not be checked. Confirm it on the booking page.');
        return null;
      });
  }
  function updateQuestion() {
    if(!question||!topic||!pageRoot)return;
    var name=bookingForm.dataset.propertyName;
    var cleanUrl=new URL(location.pathname,location.origin);
    Object.keys(trip).filter(function(key){return ['arrive','depart','guests'].includes(key);}).forEach(function(key){cleanUrl.searchParams.set(key,trip[key]);});
    var body='Hi Seascape,\n\nI’m considering '+name+'.\n'+summary()+'.\n\nCould you help me confirm '+topic.value+'?\n\n'+cleanUrl.toString()+'\n\nMy question:\n';
    question.href='mailto:info@seascape-vacations.com?subject='+encodeURIComponent(name+' — '+topic.value)+'&body='+encodeURIComponent(body);
  }
  document.querySelectorAll('[data-guest-trip-form]').forEach(function(form){
    var arrive=form.querySelector('.g-arrive'),depart=form.querySelector('.g-depart'),guests=form.querySelector('.g-guests'),status=form.querySelector('.g-form-status');
    arrive.min=today;depart.min=today;
    if(form.dataset.confirmAbove)guests.querySelectorAll('option:disabled').forEach(o=>o.disabled=false);
    arrive.value=trip.arrive||'';depart.value=trip.depart||'';
    if(form.dataset.bookingUrl&&Number(trip.guests)>Number(form.dataset.maxGuests)){
      var oversizedOption=document.createElement('option');oversizedOption.value=trip.guests;oversizedOption.textContent=(trip.guests==='17'?'More than 16':trip.guests)+' guests — exceeds this home’s capacity';oversizedOption.disabled=true;guests.appendChild(oversizedOption);
    }
    guests.value=trip.guests||'';
    var raw=new URLSearchParams(location.search);
    if((raw.has('arrive')||raw.has('depart'))&&!trip.arrive){status.textContent='Those dates are incomplete, past or out of order. Choose new dates, or keep both blank.';if(form.dataset.bookingUrl)tripNotice=status.textContent;}
    function clearValidity(){depart.setCustomValidity('');depart.min=arrive.value||today;}
    function datesEdited(){
      clearValidity();
      if(form.dataset.bookingUrl&&(arrive.value!==(trip.arrive||'')||depart.value!==(trip.depart||''))){
        stayRequest+=1;
        renderBooking('invalid',badDates);
      }
    }
    arrive.addEventListener('input',datesEdited);depart.addEventListener('input',datesEdited);
    form.addEventListener('submit',function(event){
      event.preventDefault();clearValidity();
      if(Boolean(arrive.value)!==Boolean(depart.value)||(arrive.value&&depart.value<=arrive.value)){depart.setCustomValidity('Choose a departure after arrival, or clear both dates.');depart.reportValidity();return;}
      if(!form.reportValidity())return;
      var count=Number(guests.value||0),max=Number(form.dataset.maxGuests);
      if(form.dataset.bookingUrl&&count>max){status.textContent=tooLarge(max);form.dataset.availabilityState='oversized';emit('property_group_no_fit',{guest_count:count});return;}
      var pressed=[trip.arrive,trip.depart,trip.guests].join('|');
      setTrip({arrive:arrive.value,depart:depart.value,guests:guests.value});
      rememberTrip();
      if(!form.dataset.bookingUrl){
        var target=preserveSave50Params(new URL(form.action));Object.keys(trip).forEach(function(key){target.searchParams.set(key,trip[key]);});
        emit('homepage_search_submit',{guest_count:count,has_dates:Boolean(arrive.value)});location.assign(target.pathname+target.search+target.hash);return;
      }
      saveTripUrl();
      // Never navigate on an async result.
      if(bookingState==='invalid'||pressed!==[trip.arrive,trip.depart,trip.guests].join('|')){tripNotice='';syncTrip();}
      else if(confirmGroup()&&['open','failed','none'].includes(bookingState)){location.hash=groupHelp;return;}
      else if(bookingState==='open'||bookingState==='failed'){checkoutLink.click();return;}
      else if(bookingState==='booked'){location.assign(openHomes);return;}
      if(bookingState==='none'){form.dataset.availabilityState='none';status.textContent='Choose your arrival and departure dates.';arrive.focus();}
      else if(bookingState==='needs-guests')guests.focus();
      else if(bookingState==='restricted')arrive.focus();
    });
    form.addEventListener('change',function(){
      var next=parseTrip(new URLSearchParams({arrive:arrive.value,depart:depart.value,guests:guests.value}));
      setTrip(next);
      saveTripUrl();
      rememberTrip();
      tripNotice='';
      syncTrip();
    });
  });
  function photoFailed(image){
    if(image.dataset.photoFailed)return;image.dataset.photoFailed='true';
    var notice=document.createElement('div');notice.className='g-photo-unavailable';notice.dataset.propertyPhoto=image.dataset.propertyPhoto;notice.dataset.photoFailed='true';notice.setAttribute('role','img');notice.setAttribute('aria-label',image.alt+' unavailable');notice.textContent='Photo unavailable. View this home’s photos on the booking page.';image.replaceWith(notice);
  }
  document.querySelectorAll('img[data-property-photo]').forEach(function(image){image.addEventListener('error',function(){photoFailed(image);});if(image.getAttribute('src')&&image.complete&&!image.naturalWidth)photoFailed(image);});
  var gallery=document.querySelector('.g-photo-dialog'),openGallery=document.querySelector('[data-open-gallery]');
  if(gallery&&openGallery){openGallery.hidden=false;openGallery.addEventListener('click',function(){gallery.querySelectorAll('[data-gallery-src]').forEach(function(image){if(!image.src)image.src=image.dataset.gallerySrc;});gallery.showModal();});gallery.querySelector('[data-close-gallery]').addEventListener('click',function(){gallery.close();});}
  var sticky=document.querySelector('.g-mobile-booking'),booking=document.getElementById('booking');
  if(sticky&&booking&&'IntersectionObserver' in window){new IntersectionObserver(function(entries){sticky.hidden=entries[0].isIntersecting;},{threshold:.15}).observe(booking);}
  var topic=document.getElementById('question-topic');if(topic)topic.addEventListener('change',updateQuestion);
  var question=document.querySelector('[data-question-email]');if(question)question.addEventListener('click',function(){emit('property_question_prepare',{topic:topic.value});});
  if(!document.querySelector('[data-catalog-version]'))syncTrip();
})();
