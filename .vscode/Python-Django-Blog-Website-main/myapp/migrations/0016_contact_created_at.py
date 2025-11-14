from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("myapp", "0015_authtoken"),
    ]

    operations = [
        migrations.AddField(
            model_name="contact",
            name="created_at",
            field=models.DateTimeField(auto_now_add=True, null=True),
        ),
    ]

