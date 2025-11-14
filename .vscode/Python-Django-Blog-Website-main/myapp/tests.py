import json

from django.contrib.auth.models import User
from django.test import TestCase
from django.urls import reverse


class AuthApiTests(TestCase):
    def _post_json(self, url_name, payload, **extra):
        return self.client.post(
            reverse(url_name),
            data=json.dumps(payload),
            content_type="application/json",
            **extra,
        )

    def test_register_login_profile_flow(self):
        register = self._post_json(
            "api_register",
            {"username": "tester", "email": "tester@example.com", "password": "Secret123"},
        )
        self.assertEqual(register.status_code, 201)
        register_data = register.json()
        self.assertTrue(register_data["user"]["is_admin"])

        login = self._post_json(
            "api_login",
            {"username": "tester", "password": "Secret123"},
        )
        self.assertEqual(login.status_code, 200)
        token = login.json().get("access_token")
        self.assertTrue(token)

        profile = self.client.get(
            reverse("api_profile"),
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(profile.status_code, 200)
        self.assertTrue(profile.json()["is_admin"])

        logout = self.client.post(
            reverse("api_logout"),
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(logout.status_code, 200)

        # token should be revoked
        profile_again = self.client.get(
            reverse("api_profile"),
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(profile_again.status_code, 401)

    def test_register_requires_unique_credentials(self):
        User.objects.create_user(username="tester", email="tester@example.com", password="Secret123")
        existing_username = self._post_json(
            "api_register",
            {"username": "tester", "email": "other@example.com", "password": "Secret123"},
        )
        self.assertEqual(existing_username.status_code, 409)
        existing_email = self._post_json(
            "api_register",
            {"username": "newtester", "email": "tester@example.com", "password": "Secret123"},
        )
        self.assertEqual(existing_email.status_code, 409)


class StateApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        User.objects.create_user(username="seed", email="seed@example.com", password="Secret123")

    def test_states_listing_available(self):
        response = self.client.get(reverse("api_states"))
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(any(item["slug"] == "goa" for item in data))

    def test_state_json_structure(self):
        response = self.client.get(reverse("api_state_json", kwargs={"slug": "goa"}))
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["slug"], "goa")
        self.assertTrue(payload["sections"])
        first = payload["sections"][0]
        self.assertIn("html", first)
        self.assertIn("text", first)


class ContactApiTests(TestCase):
    def test_contact_submission_and_listing(self):
        submit = self.client.post(
            reverse("api_contact"),
            data=json.dumps({"name": "Visitor", "message": "Hello from tests!"}),
            content_type="application/json",
        )
        self.assertEqual(submit.status_code, 201)
        listing = self.client.get(reverse("api_contacts"))
        self.assertEqual(listing.status_code, 200)
        contacts = listing.json()["contacts"]
        self.assertGreaterEqual(len(contacts), 1)
        self.assertEqual(contacts[0]["name"], "Visitor")
