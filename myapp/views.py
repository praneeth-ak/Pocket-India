import json
import logging
import mimetypes
import re
import secrets
from datetime import timedelta
from pathlib import Path

from django.conf import settings
from django.contrib import messages
from django.contrib.auth import authenticate
from django.contrib.auth.models import User, auth
from django.contrib.staticfiles import finders
from django.http import FileResponse, Http404, HttpResponse, JsonResponse
from django.shortcuts import redirect, render
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import AuthToken, Comment, Contact, Post

logger = logging.getLogger(__name__)

# Create your views here.
POCKET_ROOT = Path(getattr(settings, "POCKET_DIR", Path(settings.BASE_DIR).parent / "Pocket-India")).resolve()
POCKET_ASSETS = POCKET_ROOT / "assets"
POCKET_STATES = Path(settings.BASE_DIR) / "templates" / "states"  # State files are in Django templates
POCKET_DATA = POCKET_ROOT / "data"


def _safe_join(base: Path, *paths: str) -> Path:
    candidate = base.joinpath(*paths).resolve()
    if not str(candidate).startswith(str(base.resolve())):
        raise Http404("Invalid path")
    return candidate


def _read_text(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except FileNotFoundError:
        raise Http404("File not found")


def index(request):
    return render(request,"index.html",{
        'posts':Post.objects.filter(user_id=request.user.id).order_by("id").reverse(),
        'top_posts':Post.objects.all().order_by("-likes"),
        'recent_posts':Post.objects.all().order_by("-id"),
        'user':request.user,
        'media_url':settings.MEDIA_URL
    })


def signup(request):
    if request.method == 'POST':
        username = request.POST['username']
        email = request.POST['email']
        password = request.POST['password']
        password2 = request.POST['password2']
        
        if password == password2:
            if User.objects.filter(username=username).exists():
                messages.info(request,"Username already Exists")
                return redirect('signup')
            if User.objects.filter(email=email).exists():
                messages.info(request,"Email already Exists")
                return redirect('signup')
            else:
                User.objects.create_user(username=username,email=email,password=password)
                messages.success(request, 'Account created successfully! Please login.')
                return redirect('signin')
        else:
            messages.info(request,"Password should match")
            return redirect('signup')
            
    return render(request,"signup.html")

def signin(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request,username=username,password=password)
        if user is not None:
            auth.login(request,user)
            return redirect("index")
        else:
            messages.info(request,'Username or Password is incorrect')
            return redirect("signin")
            
    return render(request,"signin.html")

def logout(request):
    auth.logout(request)
    return redirect('index')

def blog(request):
    return render(request,"blog.html",{
            'posts':Post.objects.filter(user_id=request.user.id).order_by("id").reverse(),
            'top_posts':Post.objects.all().order_by("-likes"),
            'recent_posts':Post.objects.all().order_by("-id"),
            'user':request.user,
            'media_url':settings.MEDIA_URL
        })
    
def create(request):
    if request.method == 'POST':
        try:
            postname = request.POST['postname']
            content = request.POST['content']
            category = request.POST['category']
            image = request.FILES['image']
            Post(postname=postname,content=content,category=category,image=image,user=request.user).save()
        except:
            print("Error")
        return redirect('index')
    else:
        return render(request,"create.html")
    
def profile(request,id):
    
    return render(request,'profile.html',{
        'user':User.objects.get(id=id),
        'posts':Post.objects.all(),
        'media_url':settings.MEDIA_URL,
    })
    
    
def profileedit(request,id):
    if request.method == 'POST':
        firstname = request.POST['firstname']
        lastname = request.POST['lastname']
        email = request.POST['email']
    
        user = User.objects.get(id=id)
        user.first_name = firstname
        user.email = email
        user.last_name = lastname
        user.save()
        return profile(request,id)
    return render(request,"profileedit.html",{
        'user':User.objects.get(id=id),
    })
    
def increaselikes(request,id):
    if request.method == 'POST':
        post = Post.objects.get(id=id)
        post.likes += 1
        post.save() 
    return redirect("index")


def post(request,id):
    post = Post.objects.get(id=id)
    
    return render(request,"post-details.html",{
        "user":request.user,
        'post':Post.objects.get(id=id),
        'recent_posts':Post.objects.all().order_by("-id"),
        'media_url':settings.MEDIA_URL,
        'comments':Comment.objects.filter(post_id = post.id),
        'total_comments': len(Comment.objects.filter(post_id = post.id))
    })
    
def savecomment(request,id):
    post = Post.objects.get(id=id)
    if request.method == 'POST':
        content = request.POST['message']
        Comment(post_id = post.id,user_id = request.user.id, content = content).save()
        return redirect("index")
    
def deletecomment(request,id):
    comment = Comment.objects.get(id=id)
    postid = comment.post.id
    comment.delete()
    return post(request,postid)
    
def editpost(request,id):
    post = Post.objects.get(id=id)
    if request.method == 'POST':
        try:
            postname = request.POST['postname']
            content = request.POST['content']
            category = request.POST['category']
            
            post.postname = postname
            post.content = content
            post.category = category
            post.save()
        except:
            print("Error")
        return profile(request,request.user.id)
    
    return render(request,"postedit.html",{
        'post':post
    })
    
def deletepost(request,id):
    Post.objects.get(id=id).delete()
    return profile(request,request.user.id)


def contact_us(request):
    context={}
    if request.method == 'POST':
        name=request.POST.get('name')    
        email=request.POST.get('email')  
        subject=request.POST.get('subject')  
        message=request.POST.get('message')  

        obj = Contact(name=name,email=email,subject=subject,message=message)
        obj.save()
        context['message']=f"Dear {name}, Thanks for your time!"

    return render(request,"contact.html")


# ---------- API helpers ----------

AUTH_TOKEN_TTL = timedelta(hours=12)


def _cors(response):
    response['Access-Control-Allow-Origin'] = '*'
    response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    response['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS'
    return response


def _json(data, status=200):
    safe = isinstance(data, dict)
    return _cors(JsonResponse(data, status=status, safe=safe))


def _error(message, status=400):
    return _json({'error': message}, status=status)


def _clean_expired_tokens():
    AuthToken.objects.filter(expires_at__lt=timezone.now()).delete()


def _serialize_user(user):
    return {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'is_admin': user.is_staff,
    }


def _create_token(user):
    _clean_expired_tokens()
    AuthToken.objects.filter(user=user).delete()
    token_key = secrets.token_hex(32)
    expires = timezone.now() + AUTH_TOKEN_TTL
    AuthToken.objects.create(user=user, key=token_key, expires_at=expires)
    return token_key, expires


def _get_token(request):
    header = request.META.get('HTTP_AUTHORIZATION', '')
    parts = header.split()
    if len(parts) == 2 and parts[0].lower() == 'bearer':
        return parts[1]
    return None


def _authenticate(request):
    token_key = _get_token(request)
    if not token_key:
        return None
    _clean_expired_tokens()
    try:
        token = AuthToken.objects.select_related('user').get(key=token_key)
    except AuthToken.DoesNotExist:
        logger.warning(f"Token validation failed: token not found")
        return None
    if token.expires_at < timezone.now():
        logger.warning(f"Token validation failed: token expired for user '{token.user.username}'")
        token.delete()
        return None
    return token


def _options_response():
    return _cors(HttpResponse(status=204))


def _extract_title(html: str):
    match = re.search(r"<h1[^>]*>([^<]+)</h1>", html, re.IGNORECASE)
    return match.group(1).strip() if match else None


def _extract_main(html: str):
    match = re.search(r"<main[^>]*>([\s\S]*?)</main>", html, re.IGNORECASE)
    return match.group(1).strip() if match else html


SECTION_RE = re.compile(r"<section[^>]*>([\s\S]*?)</section>", re.IGNORECASE)
HEADING_RE = re.compile(r"<h2[^>]*>([^<]+)</h2>|<h3[^>]*>([^<]+)</h3>", re.IGNORECASE)
IMG_RE = re.compile(
    r"<img[^>]*?(?:srcset=[\"']([^\"']+)[\"'][^>]*|src=[\"']([^\"']+)[\"'])[^>]*>",
    re.IGNORECASE,
)
FIG_RE = re.compile(r"<figure[^>]*>([\s\S]*?)</figure>", re.IGNORECASE)
FIG_IMG_RE = re.compile(r"<img[^>]+src=[\"']([^\"']+)[\"'][^>]*>", re.IGNORECASE)
FIG_CAP_RE = re.compile(r"<figcaption[^>]*>([\s\S]*?)</figcaption>", re.IGNORECASE)
LI_RE = re.compile(r"<li[^>]*>([\s\S]*?)</li>", re.IGNORECASE)
TAG_RE = re.compile(r"<[^>]+>")


def _parse_sections(main_html: str):
    sections = []
    for match in SECTION_RE.finditer(main_html):
        block = match.group(1)
        heading = HEADING_RE.search(block)
        title = None
        if heading:
            title = heading.group(1) or heading.group(2)
            if title:
                title = title.strip()
        imgs = []
        for img_match in IMG_RE.finditer(block):
            srcset = img_match.group(1)
            src = img_match.group(2)
            if srcset:
                first = srcset.split(",")[0].strip().split(" ")[0]
                imgs.append(first)
            elif src:
                imgs.append(src)
        figures = []
        for fig in FIG_RE.finditer(block):
            fig_html = fig.group(1)
            img_match = FIG_IMG_RE.search(fig_html)
            cap_match = FIG_CAP_RE.search(fig_html)
            figures.append(
                {
                    "img": img_match.group(1) if img_match else None,
                    "caption": TAG_RE.sub(" ", cap_match.group(1)).strip()
                    if cap_match
                    else None,
                }
            )
        items = []
        for li in LI_RE.finditer(block):
            text = TAG_RE.sub(" ", li.group(1)).strip()
            if text:
                items.append(text)
        text = TAG_RE.sub(" ", block).replace("\xa0", " ")
        text = re.sub(r"\s+", " ", text).strip()
        sections.append(
            {
                "title": title,
                "html": block.strip(),
                "text": text,
                "images": imgs,
                "figures": figures,
                "list": items,
            }
        )
    return sections


def _serialize_contact(contact: Contact):
    return {
        "id": contact.id,
        "name": contact.name,
        "email": contact.email or None,
        "subject": contact.subject,
        "message": contact.message,
        "ts": contact.created_at.isoformat() if contact.created_at else None,
    }


@csrf_exempt
@require_http_methods(["POST", "OPTIONS"])
def api_register(request):
    if request.method == 'OPTIONS':
        return _options_response()
    try:
        payload = json.loads(request.body or '{}')
    except json.JSONDecodeError:
        return _error('invalid json')

    username = (payload.get('username') or '').strip()
    email = (payload.get('email') or '').strip()
    password = payload.get('password') or ''

    if not username or not email or not password:
        logger.warning(f"Registration failed: missing required fields")
        return _error('username, email, and password are required')
    if len(password) < 6:
        logger.warning(f"Registration failed for {username}: password too short")
        return _error('password must be at least 6 characters')
    if User.objects.filter(username__iexact=username).exists():
        logger.warning(f"Registration failed: username '{username}' already exists")
        return _error('username already exists', status=409)
    if User.objects.filter(email__iexact=email).exists():
        logger.warning(f"Registration failed: email '{email}' already registered")
        return _error('email already registered', status=409)

    is_first_user = User.objects.count() == 0
    user = User.objects.create_user(username=username, email=email, password=password)
    if is_first_user:
        user.is_staff = True
        user.is_superuser = True
        user.save(update_fields=['is_staff', 'is_superuser'])

    return _json({'ok': True, 'user': _serialize_user(user)}, status=201)


@csrf_exempt
@require_http_methods(["POST", "OPTIONS"])
def api_login(request):
    if request.method == 'OPTIONS':
        return _options_response()
    try:
        payload = json.loads(request.body or '{}')
    except json.JSONDecodeError:
        return _error('invalid json')

    username_or_email = (payload.get('username') or '').strip()
    password = payload.get('password') or ''
    if not username_or_email or not password:
        return _error('username and password are required')

    user = authenticate(request, username=username_or_email, password=password)
    if user is None:
        try:
            matched_user = User.objects.get(email__iexact=username_or_email)
        except User.DoesNotExist:
            matched_user = None
        if matched_user:
            user = authenticate(request, username=matched_user.username, password=password)

    if user is None:
        logger.warning(f"Login failed: invalid credentials for '{username_or_email}'")
        return _error('invalid credentials', status=401)

    logger.info(f"User '{user.username}' logged in successfully")
    token_key, expires = _create_token(user)
    data = {
        'access_token': token_key,
        'expires_at': expires.isoformat(),
        'user': _serialize_user(user),
    }
    return _json(data)


@csrf_exempt
@require_http_methods(["POST", "OPTIONS"])
def api_logout(request):
    if request.method == 'OPTIONS':
        return _options_response()
    token = _authenticate(request)
    if token:
        token.delete()
    return _json({'ok': True})


@require_http_methods(["GET", "OPTIONS"])
def api_profile(request):
    if request.method == 'OPTIONS':
        return _options_response()
    token = _authenticate(request)
    if not token:
        return _error('unauthorized', status=401)
    return _json(_serialize_user(token.user))


@require_http_methods(["GET"])
def api_states(request):
    if not POCKET_STATES.exists():
        return _json([])
    rows = []
    for file_path in sorted(POCKET_STATES.glob("*.html")):
        html = _read_text(file_path)
        slug = file_path.stem
        rows.append({"slug": slug, "title": _extract_title(html) or slug})
    return _json(rows)


@require_http_methods(["GET"])
def api_state(request, slug):
    file_path = _safe_join(POCKET_STATES, f"{slug}.html")
    html = _read_text(file_path)
    main = _extract_main(html)
    return _json({"slug": slug, "html": main})


@require_http_methods(["GET"])
def api_state_json(request, slug):
    file_path = _safe_join(POCKET_STATES, f"{slug}.html")
    html = _read_text(file_path)
    main_html = _extract_main(html)
    sections = _parse_sections(main_html)
    return _json(
        {
            "slug": slug,
            "title": _extract_title(html) or slug,
            "sections": sections,
        }
    )


@require_http_methods(["GET"])
def api_images(request, slug):
    dir_path = _safe_join(POCKET_ASSETS / "images", slug)
    if not dir_path.exists() or not dir_path.is_dir():
        return _error("not found", status=404)
    images = sorted(p.name for p in dir_path.iterdir() if p.is_file())
    return _json({"slug": slug, "images": images})


@require_http_methods(["GET"])
def api_attractions(request, slug):
    data_file = _safe_join(POCKET_DATA, "attractions.json")
    try:
        mapping = json.loads(data_file.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        mapping = {}
    items = mapping.get(slug, [])
    enriched = []
    for item in items:
        enriched_item = dict(item)
        lat = item.get("lat")
        lon = item.get("lon")
        if lat and lon:
            enriched_item["osrm_url"] = (
                f"https://map.project-osrm.org/?z=13&center={lat},{lon}&loc={lat},{lon}"
            )
        enriched.append(enriched_item)
    return _json({"slug": slug, "attractions": enriched})


@csrf_exempt
@require_http_methods(["GET", "POST", "OPTIONS"])
def api_contact(request):
    if request.method == "OPTIONS":
        return _options_response()
    if request.method == "GET":
        contacts = Contact.objects.order_by("-created_at")
        return _json({"contacts": [_serialize_contact(c) for c in contacts]})
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return _error("invalid json")
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip()
    message = (payload.get("message") or "").strip()
    if not name or not message:
        return _error("name and message required", status=400)
    subject = (payload.get("subject") or "").strip()
    contact = Contact.objects.create(
        name=name,
        email=email or "",
        subject=subject,
        message=message,
    )
    return _json({"ok": True, "entry": _serialize_contact(contact)}, status=201)


@require_http_methods(["GET"])
def api_contacts(request):
    contacts = Contact.objects.order_by("-created_at")
    return _json({"contacts": [_serialize_contact(c) for c in contacts]})


def serve_pocket_asset(request, path: str):
    located = finders.find(path)
    if located:
        content_type, _ = mimetypes.guess_type(located)
        return FileResponse(Path(located).open("rb"), content_type=content_type)
    file_path = _safe_join(POCKET_ASSETS, path)
    if not file_path.exists() or not file_path.is_file():
        raise Http404("Asset not found")
    content_type, _ = mimetypes.guess_type(str(file_path))
    return FileResponse(file_path.open("rb"), content_type=content_type)


def serve_pocket_state(request, slug: str):
    file_path = _safe_join(POCKET_STATES, f"{slug}.html")
    content = _read_text(file_path)
    return HttpResponse(content, content_type="text/html; charset=utf-8")


def serve_pocket_page(request, page: str):
    file_path = _safe_join(POCKET_ROOT, page)
    content = _read_text(file_path)
    content_type = "text/html; charset=utf-8" if page.endswith(".html") else None
    return HttpResponse(content, content_type=content_type)


def pocket_index_redirect(request):
    return redirect("index")
