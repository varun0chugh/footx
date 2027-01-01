# Writes every HTML page, the sitemap and robots.txt. Run after changing page text or products.js:
#   python3 tools/build.py     (needs Node, which reads products.js so prices live in one place)
import html, json, os, re, subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE='https://footx.in/'
PRODUCTS,CHEST=json.loads(subprocess.check_output(['node','-e',"globalThis.window={};require(process.argv[1]);console.log(JSON.stringify([window.FOOTX_PRODUCTS,window.FOOTX_CHEST]))",os.path.join(ROOT,'assets/js/products.js')]))
LIVE='paymentsLive: true' in open(os.path.join(ROOT,'assets/js/app.js')).read()
# Business details on the Contact page. The phone number is left off at the owner's request: set it here to show it.
OWNER={'name':'Divya Karan','phone':None,'address':'MS Palya, Bengaluru, Karnataka 560097'}
# YouTube totals, read from the channel page on 30 Dec 2026 (23.9K subscribers, 50,244,019 views). Update both here.
SUBSCRIBERS,VIEWS='23.9K','5 Cr+'
SOCIAL=['https://www.youtube.com/@footxindia-f4q','https://www.instagram.com/footxindia07','https://mojapp.in/@footxindian07']
def ld(*items):
    return '<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':list(items)},ensure_ascii=False)+'</script>\n'

HEAD='''<!DOCTYPE html>
<html lang="en" data-mode="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#08080a">
{robots}
<meta property="og:type" content="website">
<meta property="og:site_name" content="FOOTX India">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://footx.in/{path}">
<meta property="og:image" content="https://footx.in/assets/img/{image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico?v=2" sizes="48x48">
<link rel="icon" href="assets/img/favicon.svg?v=2" type="image/svg+xml">
<link rel="icon" href="assets/img/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<script>(function(){{var t=null;try{{t=localStorage.getItem('footx-theme')}}catch(e){{}}if(t===null){{try{{t=JSON.parse(window.name||'{{}}')['footx-theme']}}catch(e){{}}}}document.documentElement.setAttribute('data-mode',t==='light'?'light':'dark')}})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Anton&family=Graduate&family=Michroma&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/style.css">
{extra}</head>
<body data-page="{page}">
<div id="site-header"></div>
<main>
'''
FOOT='''</main>
<div id="site-footer"></div>
<script src="assets/js/products.js"></script>
<script src="assets/js/jersey.js"></script>
<script src="assets/js/app.js"></script>
</body>
</html>
'''
INDEXED=[]
def page(fn,title,desc,pg,body,extra='',index=True,image='share.jpg'):
    path='' if fn=='index.html' else fn[:-5]
    if index: INDEXED.append(path)
    robots='<link rel="canonical" href="'+SITE+path+'">' if index else '<meta name="robots" content="noindex">'
    e=lambda t: html.escape(t,quote=True)
    open(os.path.join(ROOT,fn),'w').write(HEAD.format(title=e(title),desc=e(desc),page=pg,path=path,extra=extra,robots=robots,image=image)+body+FOOT)

def text_page(fn,title,eyebrow,h1,body,desc):
    page(fn,title+' · FOOTX',desc,'',f'''<section class="container page-hero"><span class="label">{eyebrow}</span><h1>{h1}</h1></section>
<section class="container prose">
{body}
</section>
''')

VIDEOS=[('3oLjjyVRNBA','Can You Pass a Football Academy Fitness Test?','10:44','165K'),('AelEekRfjWk','The Only Team That Can Beat Minerva FC in India?','11:15','103K'),
  ('TgA2SV_LNcw','I Watched India\u2019s Most Successful Football Academy','20:51','103K'),('0h7EakBABqM','I Let Amazon & ChatGPT Pick My Football Studs Under ₹1000','6:36','73K')]  # views as of 30 Dec 2026
VIDEO_LIST=''.join(f'''<li><a href="https://www.youtube.com/watch?v={i}" target="_blank" rel="noopener"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="v-t">{html.escape(t)}</span><span class="v-m">{v} views<br>{d}</span></a></li>''' for i,t,d,v in VIDEOS)

# Shown at the bottom of the homepage and the shop page
LAUNCHES='''<section class="section launches" id="upcoming">
  <div class="container">
    <div class="section-head reveal"><h2>Upcoming launches</h2><p>What we are making next.</p><a class="text-link" data-social="instagram" href="#" target="_blank" rel="noopener">Follow on Instagram</a></div>
    <div class="launch-grid">
      <article class="launch reveal"><div class="launch-stage"><img class="l-back" src="assets/img/next-megafx-back.webp" alt="Mega FX jersey, back" width="900" height="1008" loading="lazy"><img class="l-front" src="assets/img/next-megafx-front.webp" alt="Mega FX jersey, front, with an oversized FX crest outlined in gold" width="900" height="1008" loading="lazy"></div>
        <div class="launch-copy"><div><h3>Mega FX</h3><p>Graphite jersey with an oversized FX crest in metallic gold.</p></div><span class="chip">Coming soon</span></div></article>
      <article class="launch reveal"><div class="launch-stage"><img class="l-back" src="assets/img/next-contour-back.webp" alt="Contour hoodie, back, with the FOOTX name" width="900" height="1061" loading="lazy"><img class="l-front" src="assets/img/next-contour-front.webp" alt="Contour hoodie, front, with gold contour lines and the FX crest" width="900" height="1061" loading="lazy"></div>
        <div class="launch-copy"><div><h3>Contour hoodie</h3><p>Black hoodie with silver map lines and a metallic gold ridge.</p></div><span class="chip">Coming soon</span></div></article>
    </div>
  </div>
</section>
'''

page('index.html','FOOTX India | Custom football jerseys with your name and number','Official football jerseys from FOOTX India, the football YouTube channel. Add your name and number. Free delivery across India in 6 to 8 days.','home','''<section class="owner" aria-label="The Elite jersey">
  <div class="ow-photo" role="img" aria-label="The owner of FOOTX seen from behind on a football pitch, wearing the Elite jersey printed with ELITE and number 10"></div>
  <div class="ow-word" aria-hidden="true">FOOTX</div>
  <div class="ow-cut" aria-hidden="true"></div>
  <div class="ow-shade" aria-hidden="true"></div>
  <div class="ow-copy">
    <span class="eyebrow">The Elite</span>
    <h1>Official<br>Jerseys</h1>
    <div class="ow-cta"><a class="btn btn-primary" href="elite-jersey.html">Shop the Elite</a><a class="btn btn-outline" href="shop.html">All jerseys</a></div>
  </div>
</section>

<section class="maker-wrap">
  <form class="container maker" id="maker" autocomplete="off">
    <div class="mk-stage"><div id="mk-view"></div></div>
    <div class="mk-copy">
      <h2>Your name on the back</h2>
      <p class="muted">Pick a jersey, then type a name and number to see them on it.</p>
      <div class="options mk-pick" id="mk-pick" role="group" aria-label="Jersey"></div>
      <div class="mk-fields">
        <label>Name<input class="input" id="mk-name" maxlength="12" placeholder="ELITE" autocapitalize="characters" spellcheck="false"></label>
        <label>Number<input class="input" id="mk-number" maxlength="2" inputmode="numeric" placeholder="10"></label>
      </div>
      <div class="mk-go"><div class="mk-price"><b id="mk-price"></b><span>with name and number</span></div><button class="btn btn-primary" type="submit">Choose your size</button></div>
    </div>
  </form>
</section>

<section class="runway" id="runway" aria-roledescription="carousel" aria-label="FOOTX jerseys">
  <div class="rw-stage" id="rw-stage" tabindex="0" aria-label="Jersey line-up. Use the arrow keys or drag to see the next jersey.">
    <div class="rw-floor" aria-hidden="true"></div>
    <div class="rw-line" id="rw-line"></div>
    <div class="rw-copy"><h2 class="rw-title">The<br>range</h2></div>
    <div class="rw-foot">
      <div class="rw-index"><div class="rw-roll" id="rw-roll"></div><span class="rw-of"></span></div>
      <div class="rw-meta"><div class="rw-name" id="rw-name">Elite</div><div class="rw-price" id="rw-price"></div></div>
      <div class="rw-cta"><a class="btn btn-primary" id="rw-shop" href="elite-jersey.html"><span>Personalise</span></a>
        <div class="rw-arrows"><button class="round" type="button" id="rw-prev" aria-label="Previous jersey">←</button><button class="round" type="button" id="rw-next" aria-label="Next jersey">→</button></div></div>
    </div>
  </div>
  <aside class="rw-rail" id="rw-rail" aria-label="All jerseys"></aside>
</section>

<section class="section">
  <div class="container channel">
    <a class="ch-photo reveal" data-social="youtube" href="#" target="_blank" rel="noopener"><img src="assets/img/pitch-wide.webp" alt="The FOOTX owner laughing on the pitch in the Elite jersey" width="1600" height="1050" loading="lazy"><span><b>'''+SUBSCRIBERS+'''</b>subscribers on YouTube</span></a>
    <div class="ch-list reveal">
      <h2>From the channel</h2>
      <ul>'''+VIDEO_LIST+'''</ul>
      <div class="socials"><a class="btn btn-primary" data-social="youtube" href="#" target="_blank" rel="noopener">Watch on YouTube</a><a class="btn btn-outline" data-social="instagram" href="#" target="_blank" rel="noopener">Instagram</a><a class="btn btn-outline" data-social="moj" href="#" target="_blank" rel="noopener">Moj</a></div>
    </div>
  </div>
</section>

'''+LAUNCHES,ld({'@type':'Organization','@id':SITE+'#org','name':'FOOTX India','alternateName':['FOOTX','FootX'],'url':SITE,'logo':SITE+'assets/img/logo.svg','email':'footxindia26@gmail.com','sameAs':SOCIAL},
  {'@type':'WebSite','@id':SITE+'#site','name':'FOOTX India','alternateName':'FOOTX','url':SITE,'publisher':{'@id':SITE+'#org'}}))

page('shop.html','Shop custom football jerseys | FOOTX India','Football jerseys from FOOTX India: Elite, Pro and Goalkeeper. From ₹'+str(min(p['plain'] for p in PRODUCTS))+', with your name and number if you like. Free delivery in India.','shop','''<section class="container page-hero"><h1>Jerseys</h1></section>
<section class="container" style="padding:1.5rem 0 4rem"><div class="grid-products" id="product-grid"></div></section>
<section class="container"><ul class="promise">
  <li><b>Free delivery</b><span>Anywhere in India, in 6 to 8 days</span></li>
  <li><b>Printed for you</b><span>Your name and number, up to 12 letters and 0 to 99</span></li>
  <li><b>No returns or exchanges</b><span>Every jersey is made to order. Damaged or misprinted ones are replaced free. <a href="exchange.html">See policy</a></span></li>
</ul></section>
'''+LAUNCHES)

def inr(n): return '₹'+format(n,',')
for p in PRODUCTS:
    fn=p['id']+'-jersey.html'; final=p['finalDesign']; name='FOOTX '+p['name']+' Football Jersey'
    imgs=[SITE+x for x in (p.get('render') or {}).values() if isinstance(x,str) and x.endswith(('front.webp','side.webp'))]+[SITE+x['src'] for x in p['photos'][:2]]
    data=''
    if final:  # placeholder designs stay out of Google until the real artwork is in (finalDesign: true)
        data=ld({'@type':'Product','@id':SITE+fn[:-5]+'#product','name':name,'description':p['description'],'image':imgs,'sku':'FOOTX-'+p['id'].upper(),
          'brand':{'@type':'Brand','name':'FOOTX'},'category':'Football jerseys',
          'offers':{'@type':'Offer','url':SITE+fn[:-5],'priceCurrency':'INR','price':p['printed'],'itemCondition':'https://schema.org/NewCondition',
            'availability':'https://schema.org/'+('InStock' if LIVE else 'OutOfStock'),
            'seller':{'@type':'Organization','name':'FOOTX India'},
            'shippingDetails':{'@type':'OfferShippingDetails','shippingRate':{'@type':'MonetaryAmount','value':0,'currency':'INR'},'shippingDestination':{'@type':'DefinedRegion','addressCountry':'IN'},
              'deliveryTime':{'@type':'ShippingDeliveryTime','handlingTime':{'@type':'QuantitativeValue','minValue':3,'maxValue':3,'unitCode':'DAY'},'transitTime':{'@type':'QuantitativeValue','minValue':3,'maxValue':5,'unitCode':'DAY'}}},
            'hasMerchantReturnPolicy':{'@type':'MerchantReturnPolicy','applicableCountry':'IN','returnPolicyCategory':'https://schema.org/MerchantReturnNotPermitted'}}},
          {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Jerseys','item':SITE+'shop'},{'@type':'ListItem','position':2,'name':p['name'],'item':SITE+fn[:-5]}]})
    pic=(p.get('render') or {}).get('front') or p['hero']
    # The text below is what search engines and link previews read; app.js replaces it with the live product page.
    page(fn,name+' | Custom name and number',p['description']+' '+inr(p['printed'])+' printed, '+inr(p['plain'])+' plain, free delivery in India.','shop',
      '<section class="container"><div class="product" id="product" data-id="'+p['id']+'"><div><img src="'+pic+'" alt="'+name+', front" width="1416" height="1724"></div><div><h1>'+p['name']+' Jersey</h1><p>'+html.escape(p['description'])+'</p><p>'+inr(p['printed'])+' with name and number, '+inr(p['plain'])+' plain. Free delivery in India.</p><ul>'+''.join('<li>'+html.escape(d)+'</li>' for d in p['details'])+'</ul></div></div></section>\n',
      data,index=final,image='share-'+p['id']+'.jpg' if final else 'share.jpg')

# Old address, kept so shared links still open.
open(os.path.join(ROOT,'product.html'),'w').write("""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>FOOTX jerseys</title>
<script>(function(){var id=(new URLSearchParams(location.search).get('id')||location.hash.slice(1)).toLowerCase();location.replace(/^(elite|pro|goalkeeper)$/.test(id)?id+'-jersey.html':'shop.html')})();</script>
</head><body><a href="shop.html">Shop FOOTX jerseys</a></body></html>
""")

page('cart.html','Cart · FOOTX','Your FOOTX cart.','cart','''<section class="container page-hero" style="padding-bottom:0"><h1>Cart</h1></section>
<section class="container" id="cart"></section>
''',index=False)

page('about.html','About · FOOTX','FOOTX India is a football YouTube channel: stud and accessory reviews, challenge videos, tournaments and academy visits. Home of the official FOOTX jerseys.','about','''<section class="container page-hero"><span class="label">About</span><h1>FOOTX India</h1><p class="lede">We love football. FOOTX is the YouTube channel where we review studs and football accessories, film football challenges, host tournaments and visit academies.</p></section>
<section class="container about">
  <img class="about-photo" src="assets/img/pitch-wide.webp" alt="The FOOTX owner on the pitch in the Elite jersey" width="1600" height="1050">
  <ul class="about-facts"><li><b>'''+SUBSCRIBERS+'''</b><span>YouTube subscribers</span></li><li><b>'''+VIEWS+'''</b><span>views on YouTube</span></li><li><b>Free</b><span>jersey shipping across India</span></li></ul>
  <h2>What we do</h2>
  <div class="about-grid">
    <div><h3>Boot reviews</h3><p>Studs, boots and football accessories, tested on the pitch before we tell you what we think.</p></div>
    <div><h3>Challenges</h3><p>Fitness tests, skill battles and match challenges against players and teams.</p></div>
    <div><h3>Tournaments</h3><p>We host tournaments and bring players together to compete.</p></div>
    <div><h3>Collaborations</h3><p>We visit academies and make videos with players, creators and football brands.</p></div>
  </div>
  <h2>The jerseys</h2>
  <p class="about-text">The FOOTX jerseys are the ones we wear in our videos. Each is made to order, with your name and number if you want them, and shipped free anywhere in India.</p>
  <div class="ow-cta"><a class="btn btn-primary" href="shop.html">Shop jerseys</a><a class="btn btn-outline" data-social="youtube" href="#" target="_blank" rel="noopener">Watch on YouTube</a></div>
  <p class="muted about-contact">For collaborations and sponsorships, email <a data-email href="#"></a>.</p>
</section>
''')

text_page('contact.html','Contact','Contact','Get in touch','''<p>Questions about an order, a size or a collaboration? Email us and we will reply within 1 to 2 working days.</p>
<table>
<tr><th>Email</th><td><a data-email href="#"></a></td></tr>
<tr><th>Business</th><td>FOOTX India</td></tr>
'''+''.join('<tr><th>'+k+'</th><td>'+html.escape(OWNER[v])+'</td></tr>\n' for k,v in (('Owner','name'),('Phone','phone'),('Address','address')) if OWNER[v])+'''</table>
<p>Please include your order number when writing about an order.</p>''','Contact FOOTX India.')

text_page('shipping.html','Shipping policy','Policies','Shipping policy','''<p><strong>Delivery is free on every order, anywhere in India.</strong></p>
<h2>Delivery time</h2>
<p>Every jersey is made to order. Printing takes about 3 days and courier delivery another 3 to 4 days, so your order arrives in <strong>6 to 8 days</strong> from payment. Remote areas can take a little longer.</p>
<h2>Tracking</h2>
<p>Once your jersey is dispatched, we email you the courier name and tracking number.</p>
<h2>Payment</h2>
<p>We accept prepaid orders only (UPI, debit and credit cards, netbanking). Cash on delivery is not available.</p>
<h2>Wrong address</h2>
<p>Please check your delivery address before paying. Your jersey is printed for you, so an order cannot be cancelled once it is paid. If a parcel is returned because the address was wrong or nobody was available, re-delivery may be charged.</p>''','FOOTX shipping policy: free delivery across India in 6 to 8 days.')

text_page('exchange.html','Returns and exchanges','Policies','Returns &amp; exchanges','''<p><strong>Every FOOTX jersey is made to order. We print it only after you pay, so it cannot be returned, refunded or exchanged.</strong></p>
<p>Please check the size, name and number before you pay. A wrong size, a spelling mistake typed at checkout or a change of mind cannot be exchanged, for printed and plain jerseys alike.</p>
<h2>If something is wrong with your jersey</h2>
<p>If your jersey arrives damaged or defective, is misprinted, or is not the one you ordered, we replace it free and pay the courier both ways. If we cannot replace it, we refund you in full.</p>
<ol><li>Email <a data-email href="#"></a> within <strong>7 days of delivery</strong> with your order number and clear photos of the problem.</li>
<li>We check the photos and arrange the pickup.</li>
<li>We print and send your replacement.</li></ol>
<h2>Cancellations</h2>
<p>Printing starts soon after payment, so an order cannot be cancelled once it is placed.</p>''','FOOTX jerseys are made to order and cannot be returned, refunded or exchanged. Damaged or misprinted jerseys are replaced free.')

text_page('size-guide.html','Size guide','Help','Size guide','''<p>FOOTX jerseys use standard chest sizes. Measure around the fullest part of your chest, keep the tape level, and pick the size that matches.</p>
<table class="chest"><tr><th>Size</th><th>Chest (inches)</th><th>Chest (cm)</th></tr>
'''+''.join(f'<tr><td><strong>{k}</strong></td><td>{v}</td><td>{round(v*2.54)}</td></tr>\n' for k,v in CHEST.items())+'''</table>
<p>Between two sizes? Choose the larger one.</p>
<p><strong>Jerseys are made to order, so a size cannot be exchanged after you pay.</strong> If you are not sure, email <a data-email href="#"></a> before ordering and we will help you choose.</p>''','FOOTX jersey size guide: XS to XXL, chest 34 to 44 inches.')

text_page('privacy.html','Privacy policy','Policies','Privacy policy','''<p>This policy explains what information FOOTX India collects when you order and how we use it.</p>
<h2>What we collect</h2>
<p>Your name, mobile number, email, delivery address, and the name and number you want printed. Payments are processed by our payment partner, Cashfree Payments; we never see or store your card or UPI details.</p>
<h2>How we use it</h2>
<p>Only to print and deliver your order, send order and delivery updates, and replace faulty jerseys. We share your details only with our printing partner and courier for that purpose.</p>
<h2>What we do not do</h2>
<p>We do not sell your data or send marketing messages without your permission.</p>
<h2>Cookies</h2>
<p>The site stores your cart and your dark or light mode choice in your browser. We do not use advertising trackers.</p>
<h2>Contact</h2>
<p>To see or delete your information, email <a data-email href="#"></a>.</p>''','FOOTX privacy policy.')

text_page('terms.html','Terms and conditions','Policies','Terms &amp; conditions','''<p>By ordering from footx.in you agree to these terms. FOOTX India is run by '''+OWNER['name']+''', '''+OWNER['address']+'''.</p>
<h2>Products</h2>
<p>All jerseys are made to order. Colours on screen can differ slightly from the printed jersey. Jersey images are digital renders made from the print design.</p>
<h2>Prices and payment</h2>
<p>Prices are in Indian rupees and include delivery within India. Orders are prepaid only, through Cashfree Payments.</p>
<h2>Personalisation</h2>
<p>We print the name and number exactly as you type them. You confirm the spelling at checkout. We may refuse names that are offensive or infringe someone else's rights, and refund such orders in full.</p>
<h2>Made to order</h2>
<p>Your jersey is printed only after you pay. It cannot be cancelled, returned, refunded or exchanged unless it arrives damaged, defective, misprinted or different from what you ordered.</p>
<h2>Delivery and replacements</h2>
<p>See our <a href="shipping.html">shipping policy</a> and <a href="exchange.html">returns and exchanges policy</a>.</p>
<h2>Contact</h2>
<p>Email <a data-email href="#"></a>. These terms are governed by the laws of India.</p>''','FOOTX terms and conditions.')

page('order.html','Your order · FOOTX','Your FOOTX order.','','<section class="container empty" id="order"></section>\n',index=False)

page('404.html','Page not found · FOOTX','This page does not exist.','','<section class="container empty"><h1>Page not found</h1><p class="muted">That link does not go anywhere.</p><a class="btn btn-primary" href="/shop.html">Shop jerseys</a></section>\n',index=False)
_p=os.path.join(ROOT,'404.html'); _s=open(_p).read().replace('"assets/','"/assets/').replace('<head>','<head>\n<base href="/">'); open(_p,'w').write(_s)

open(os.path.join(ROOT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+SITE+x+'</loc></url>\n' for x in INDEXED)+'</urlset>\n')
open(os.path.join(ROOT,'robots.txt'),'w').write('User-agent: *\nAllow: /\nSitemap: '+SITE+'sitemap.xml\n')
