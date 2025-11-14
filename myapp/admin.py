from django.contrib import admin
from .models import Post, Comment, Contact, AuthToken

# Register your models here.

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ('postname', 'user', 'category', 'likes', 'time')
    list_filter = ('category', 'time')
    search_fields = ('postname', 'content', 'user__username')
    ordering = ('-time',)

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('user', 'post', 'content', 'time')
    list_filter = ('time',)
    search_fields = ('content', 'user__username', 'post__postname')
    ordering = ('-time',)

@admin.register(Contact)
class ContactAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'subject', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'email', 'subject', 'message')
    ordering = ('-created_at',)
    readonly_fields = ('created_at',)

@admin.register(AuthToken)
class AuthTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'expires_at', 'created_at')
    list_filter = ('expires_at', 'created_at')
    search_fields = ('user__username',)
    ordering = ('-created_at',)
    readonly_fields = ('key', 'created_at')

# Customize admin site
admin.site.site_header = 'Pocket India | Admin Panel'
admin.site.site_title = 'Pocket India | Travel & Blog Platform'
admin.site.index_title = 'Pocket India Site Administration'
