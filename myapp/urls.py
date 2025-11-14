from . import views
from django.urls import path

urlpatterns = [
    path("",views.index,name="index"),
    path("blog",views.blog,name="blog"),
    path("signin",views.signin,name="signin"),
    path("signup",views.signup,name="signup"),
    path("logout",views.logout,name="logout"),
    path("create",views.create,name="create"),
    path("increaselikes/<int:id>",views.increaselikes,name='increaselikes'),
    path("profile/<int:id>",views.profile,name='profile'),
    path("profile/edit/<int:id>",views.profileedit,name='profileedit'),
    path("post/<int:id>",views.post,name="post"),
    path("post/comment/<int:id>",views.savecomment,name="savecomment"),
    path("post/comment/delete/<int:id>",views.deletecomment,name="deletecomment"),
    path("post/edit/<int:id>",views.editpost,name="editpost"),
    path("post/delete/<int:id>",views.deletepost,name="deletepost"),
    path("contact",views.contact_us,name="contact"),
    # API endpoints
    path("api/auth/register", views.api_register, name="api_register"),
    path("api/auth/login", views.api_login, name="api_login"),
    path("api/auth/logout", views.api_logout, name="api_logout"),
    path("api/auth/profile", views.api_profile, name="api_profile"),
    path("api/states", views.api_states, name="api_states"),
    path("api/state/<slug:slug>", views.api_state, name="api_state"),
    path("api/state-json/<slug:slug>", views.api_state_json, name="api_state_json"),
    path("api/images/<slug:slug>", views.api_images, name="api_images"),
    path("api/attractions/<slug:slug>", views.api_attractions, name="api_attractions"),
    path("api/contact", views.api_contact, name="api_contact"),
    path("api/contacts", views.api_contacts, name="api_contacts"),
    # Static Pocket India pages/assets
    path("assets/<path:path>", views.serve_pocket_asset, name="pocket_asset"),
    path("index.html", views.pocket_index_redirect, name="pocket_index"),
    path("states/<slug:slug>.html", views.serve_pocket_state, name="pocket_state"),
    path("login.html", views.serve_pocket_page, {"page": "login.html"}, name="pocket_login"),
    path("signup.html", views.serve_pocket_page, {"page": "signup.html"}, name="pocket_signup"),
    path("admin.html", views.serve_pocket_page, {"page": "admin.html"}, name="pocket_admin"),
]
