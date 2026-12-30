# Writes every HTML page, the sitemap and robots.txt. Run after changing page text or products.js:
#   python3 tools/build.py     (needs Node, which reads products.js so prices live in one place)
import html, json, os, re, subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE='https://footx.in/'
PRODUCTS=json.loads(subprocess.check_output(['node','-e',"globalThis.window={};require(process.argv[1]);console.log(JSON.stringify(window.FOOTX_PRODUCTS))",os.path.join(ROOT,'assets/js/products.js')]))
LIVE='paymentsLive: true' in open(os.path.join(ROOT,'assets/js/app.js')).read()
SOCIAL=['https://www.youtube.com/@footxindia-f4q','https://www.instagram.com/footxindia07','https://mojapp.in/@footxindian07']
def ld(*items):
    return '<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':list(items)},ensure_ascii=False)+'</script>\n'

HEAD='''<!DOCTYPE html>
<html lang="en" data-theme="dark">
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
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<script>(function(){{var t=null;try{{t=localStorage.getItem('footx-theme')}}catch(e){{}}if(t===null){{try{{t=JSON.parse(window.name||'{{}}')['footx-theme']}}catch(e){{}}}}document.documentElement.setAttribute('data-theme',t==='light'?'light':'dark')}})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Anton&family=Michroma&family=Oswald:wght@700&display=swap" rel="stylesheet">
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

page('index.html','FOOTX India | Custom football jerseys with your name and number','Official football jerseys from FOOTX India, the football YouTube channel. Add your name and number. Free delivery across India in 6 to 8 days.','home','''<section class="owner" aria-label="The FOOTX owner on the pitch in the Elite jersey">
  <div class="ow-photo" role="img" aria-label="The owner of FOOTX smiling with arms crossed on a football pitch, in the black and gold Elite jersey"></div>
  <div class="ow-word" aria-hidden="true">FOOTX</div>
  <div class="ow-cut" aria-hidden="true"></div>
  <div class="ow-shade" aria-hidden="true"></div>
  <div class="ow-copy">
    <span class="eyebrow">FOOTX India <i></i> Collection 01</span>
    <h1>Official<br>Jerseys</h1>
    <div class="ow-cta"><a class="btn btn-primary" href="elite-jersey.html">Personalise <span class="arr" aria-hidden="true">→</span></a><a class="btn btn-outline" href="shop.html">Shop all</a></div>
  </div>
</section>
<section class="runway" id="runway" aria-roledescription="carousel" aria-label="FOOTX jerseys">
  <div class="rw-stage" id="rw-stage" tabindex="0" aria-label="Jersey line-up. Use the arrow keys or drag to see the next jersey.">
    <div class="rw-floor" aria-hidden="true"></div>
    <div class="rw-line" id="rw-line"></div>
    <div class="rw-copy">
      <span class="eyebrow">[ 01 ] The range</span>
      <h2 class="rw-title">Four<br>kits</h2>
    </div>
    <div class="rw-foot">
      <div class="rw-index"><div class="rw-roll" id="rw-roll"></div><span class="rw-of">/ 04</span></div>
      <div class="rw-meta"><div class="rw-name" id="rw-name">Elite</div><div class="rw-price" id="rw-price"></div></div>
      <div class="rw-cta"><a class="btn btn-primary" id="rw-shop" href="elite-jersey.html">Personalise <span class="arr" aria-hidden="true">→</span></a>
        <div class="rw-arrows"><button class="round" type="button" id="rw-prev" aria-label="Previous jersey">←</button><button class="round" type="button" id="rw-next" aria-label="Next jersey">→</button></div></div>
    </div>
  </div>
  <aside class="rw-rail" id="rw-rail" aria-label="All jerseys"></aside>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><div><span class="eyebrow">[ 02 ] On the pitch</span><h2>The Elite</h2></div><a class="text-link" href="elite-jersey.html">View jersey</a></div>
    <div class="photos">
      <figure class="tall reveal"><img class="for-dark" src="assets/img/pitch-back-dark.webp" alt="Back of the Elite jersey on the pitch, printed with ELITE and number 10" loading="lazy"><img class="for-light" src="assets/img/pitch-back-light.webp" alt="Back of the Elite jersey on the pitch, printed with ELITE and number 10" loading="lazy"></figure>
      <figure class="sq reveal"><img class="for-dark" src="assets/img/pitch-look-dark.webp" alt="The FOOTX owner looking up in the Elite jersey" loading="lazy"><img class="for-light" src="assets/img/pitch-look-light.webp" alt="The FOOTX owner looking up in the Elite jersey" loading="lazy"></figure>
      <figure class="sq reveal"><img class="for-dark" src="assets/img/pitch-front-dark.webp" alt="The FOOTX owner pointing to the FX crest on the Elite jersey" loading="lazy"><img class="for-light" src="assets/img/pitch-front-light.webp" alt="The FOOTX owner pointing to the FX crest on the Elite jersey" loading="lazy"></figure>
      <figure class="wide reveal"><img class="for-dark" src="assets/img/pitch-laugh-dark.webp" alt="The FOOTX owner laughing on the pitch in the Elite jersey" loading="lazy"><img class="for-light" src="assets/img/pitch-laugh-light.webp" alt="The FOOTX owner laughing on the pitch in the Elite jersey" loading="lazy"></figure>
    </div>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="container band reveal">
    <div><span class="eyebrow">[ 03 ] Community</span><div class="big">20K<span>+</span></div><p class="muted">Football challenges, stud reviews and tournaments on YouTube.</p></div>
    <div class="socials">
      <a class="btn btn-primary" data-social="youtube" href="#" target="_blank" rel="noopener">YouTube <span class="arr" aria-hidden="true">↗</span></a>
      <a class="btn btn-outline" data-social="instagram" href="#" target="_blank" rel="noopener">Instagram</a>
      <a class="btn btn-outline" data-social="moj" href="#" target="_blank" rel="noopener">Moj</a>
    </div>
  </div>
</section>
''',ld({'@type':'Organization','@id':SITE+'#org','name':'FOOTX India','alternateName':['FOOTX','FootX'],'url':SITE,'logo':SITE+'assets/img/logo.svg','email':'footxindia26@gmail.com','sameAs':SOCIAL},
  {'@type':'WebSite','@id':SITE+'#site','name':'FOOTX India','alternateName':'FOOTX','url':SITE,'publisher':{'@id':SITE+'#org'}}))

page('shop.html','Shop custom football jerseys | FOOTX India','Football jerseys from FOOTX India: Elite, Pro, Master and Goalkeeper. From ₹700, with your name and number if you like. Free delivery in India.','shop','''<section class="container page-hero"><span class="label">FOOTX India</span><h1>Jerseys</h1></section>
<section class="container" style="padding:1.5rem 0 5rem"><div class="grid-products" id="product-grid"></div></section>
''')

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
      data,index=final,image='share-elite.jpg' if p['id']=='elite' else 'share.jpg')

# Old address, kept so shared links still open.
open(os.path.join(ROOT,'product.html'),'w').write("""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>FOOTX jerseys</title>
<script>(function(){var id=(new URLSearchParams(location.search).get('id')||location.hash.slice(1)).toLowerCase();location.replace(/^(elite|pro|master|goalkeeper)$/.test(id)?id+'-jersey.html':'shop.html')})();</script>
</head><body><a href="shop.html">Shop FOOTX jerseys</a></body></html>
""")

page('cart.html','Cart · FOOTX','Your FOOTX cart.','cart','''<section class="container page-hero" style="padding-bottom:0"><h1>Cart</h1></section>
<section class="container" id="cart"></section>
''',index=False)

text_page('about.html','About','About us','We are FOOTX India','''<p><strong>FOOTX India</strong> is a football YouTube channel with more than 20,000 subscribers. We make football challenge videos, review football boots and studs, collaborate with creators across the game, and host tournaments.</p>
<p>The FOOTX jersey started as the kit we wear in our own videos. Now it is yours too: every jersey is made to order and printed with your name and number, the way a real kit should be.</p>
<h2>What we stand for</h2>
<ul><li><strong>Test your game.</strong> Play harder, try the challenge, and enjoy the ball.</li><li><strong>Made for you.</strong> Every jersey is printed for one person only.</li><li><strong>Simple and fair.</strong> One clear price with free delivery across India.</li></ul>
<h2>Watch and follow</h2>
<p><a data-social="youtube" href="#" target="_blank" rel="noopener">YouTube</a> · <a data-social="instagram" href="#" target="_blank" rel="noopener">Instagram</a> · <a data-social="moj" href="#" target="_blank" rel="noopener">Moj</a></p>''','About FOOTX India, the football YouTube channel behind FOOTX jerseys.')

text_page('contact.html','Contact','Contact','Get in touch','''<p>Questions about an order, sizes or an exchange? Email us and we will reply within 1 to 2 working days.</p>
<table>
<tr><th>Email</th><td><a data-email href="#"></a></td></tr>
<tr><th>Business</th><td>FOOTX India<!-- TODO: owner's legal name --></td></tr>
<tr><th>Phone</th><td><!-- TODO: owner's phone -->To be added</td></tr>
<tr><th>Address</th><td><!-- TODO: owner's address -->To be added</td></tr>
</table>
<p>Please include your order number when writing about an order.</p>''','Contact FOOTX India.')

text_page('shipping.html','Shipping policy','Policies','Shipping policy','''<p><strong>Delivery is free on every order, anywhere in India.</strong></p>
<h2>Delivery time</h2>
<p>Every jersey is made to order. Printing takes about 3 days and courier delivery another 3 to 4 days, so your order arrives in <strong>6 to 8 days</strong> from payment. Remote areas can take a little longer.</p>
<h2>Tracking</h2>
<p>Once your jersey is dispatched, we email you the courier name and tracking number.</p>
<h2>Payment</h2>
<p>We accept prepaid orders only (UPI, debit and credit cards, netbanking). Cash on delivery is not available.</p>
<h2>Wrong address</h2>
<p>Please check your delivery address before paying. If a parcel is returned because the address was wrong or nobody was available, re-delivery may be charged.</p>''','FOOTX shipping policy: free delivery across India in 6 to 8 days.')

text_page('exchange.html','Exchange and refund policy','Policies','Exchange &amp; refund policy','''<p><strong>Every FOOTX jersey is made to order, so we do not accept returns or give refunds.</strong> We offer exchanges as follows.</p>
<table>
<tr><th>Reason</th><th>Exchange</th><th>Cost to you</th></tr>
<tr><td>Defect or printing error by us</td><td>Yes</td><td>Free, we pay the courier both ways</td></tr>
<tr><td>Wrong size, printed jersey</td><td>Yes</td><td>₹500 (a new jersey is printed)</td></tr>
<tr><td>Wrong size, plain jersey</td><td>Yes</td><td>Free</td></tr>
<tr><td>Spelling mistake typed by the buyer</td><td>No</td><td>Not exchangeable</td></tr>
</table>
<h2>How to request an exchange</h2>
<ol><li>Email <a data-email href="#"></a> within <strong>7 days of delivery</strong> with your order number and photos of the jersey.</li>
<li>For a size exchange on a printed jersey, we send you a ₹500 payment link.</li>
<li>We arrange pickup and send your replacement. The jersey must be unworn and unwashed, except for defects.</li></ol>
<h2>Cancellations</h2>
<p>Because printing starts soon after payment, orders cannot be cancelled once placed.</p>''','FOOTX exchange and refund policy.')

text_page('size-guide.html','Size guide','Help','Size guide','''<p>FOOTX jerseys come in <strong>S, M, L, XL and XXL</strong> with a regular sports fit.</p>
<!-- TODO: replace with the vendor's measurements -->
<table><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr>
<tr><td>S</td><td>To be added</td><td>To be added</td></tr>
<tr><td>M</td><td>To be added</td><td>To be added</td></tr>
<tr><td>L</td><td>To be added</td><td>To be added</td></tr>
<tr><td>XL</td><td>To be added</td><td>To be added</td></tr>
<tr><td>XXL</td><td>To be added</td><td>To be added</td></tr></table>
<p>Between two sizes? Choose the larger one. A size exchange on a printed jersey costs ₹500, so please check before ordering.</p>''','FOOTX jersey size guide.')

text_page('privacy.html','Privacy policy','Policies','Privacy policy','''<p>This policy explains what information FOOTX India collects when you order and how we use it.</p>
<h2>What we collect</h2>
<p>Your name, mobile number, email, delivery address, and the name and number you want printed. Payments are processed by our payment partner, Cashfree Payments; we never see or store your card or UPI details.</p>
<h2>How we use it</h2>
<p>Only to print and deliver your order, send order and delivery updates, and handle exchanges. We share your details only with our printing partner and courier for that purpose.</p>
<h2>What we do not do</h2>
<p>We do not sell your data or send marketing messages without your permission.</p>
<h2>Cookies</h2>
<p>The site stores your cart and your dark or light mode choice in your browser. We do not use advertising trackers.</p>
<h2>Contact</h2>
<p>To see or delete your information, email <a data-email href="#"></a>.</p>''','FOOTX privacy policy.')

text_page('terms.html','Terms and conditions','Policies','Terms &amp; conditions','''<p>By ordering from footx.in you agree to these terms.</p>
<h2>Products</h2>
<p>All jerseys are made to order. Colours on screen can differ slightly from the printed jersey. Illustrations show the design; photos show the real product.</p>
<h2>Prices and payment</h2>
<p>Prices are in Indian rupees and include delivery within India. Orders are prepaid only, through Cashfree Payments.</p>
<h2>Personalisation</h2>
<p>We print the name and number exactly as you type them. You confirm the spelling at checkout. We may refuse names that are offensive or infringe someone else's rights, and refund such orders in full.</p>
<h2>Delivery, exchanges and refunds</h2>
<p>See our <a href="shipping.html">shipping policy</a> and <a href="exchange.html">exchange and refund policy</a>.</p>
<h2>Contact</h2>
<p>Email <a data-email href="#"></a>. These terms are governed by the laws of India.</p>''','FOOTX terms and conditions.')

page('404.html','Page not found · FOOTX','This page does not exist.','','<section class="container empty"><h1>Page not found</h1><p class="muted">That link does not go anywhere.</p><a class="btn btn-primary" href="/shop.html">Shop jerseys</a></section>\n',index=False)
_p=os.path.join(ROOT,'404.html'); _s=open(_p).read().replace('"assets/','"/assets/').replace('<head>','<head>\n<base href="/">'); open(_p,'w').write(_s)

open(os.path.join(ROOT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+SITE+x+'</loc></url>\n' for x in INDEXED)+'</urlset>\n')
open(os.path.join(ROOT,'robots.txt'),'w').write('User-agent: *\nAllow: /\nSitemap: '+SITE+'sitemap.xml\n')
