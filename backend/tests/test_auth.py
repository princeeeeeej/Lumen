import unittest

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

from backend.database import Base, get_db
from backend.routes.auth import router, _attempts


class AuthTests(unittest.TestCase):
    def setUp(self):
        app = FastAPI()
        app.include_router(router)
        engine = create_async_engine("sqlite+aiosqlite://")
        sessions = async_sessionmaker(engine, expire_on_commit=False)

        async def database():
            async with sessions() as session:
                yield session

        async def setup():
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)

        app.dependency_overrides[get_db] = database
        _attempts.clear()
        self.addCleanup(_attempts.clear)
        self.client = self.enterContext(TestClient(app))
        self.client.portal.call(setup)
        self.addCleanup(self.client.portal.call, engine.dispose)

    def test_auth_flow(self):
        account = dict(email="Reader@example.org", password="a long sample passphrase")
        post = self.client.post
        register = "/api/auth/register"
        login = "/api/auth/login"
        self.assertEqual(post(register, json=dict(account, password="short")).status_code, 422)
        self.assertEqual(post(register, json=account).status_code, 200)
        account["email"] = account["email"].lower()
        self.assertEqual(post(register, json=account).status_code, 409)
        self.assertEqual(post(login, json=dict(account, password="wrong")).status_code, 401)
        token = post(login, json=account).json()["access_token"]
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)
        response = self.client.get("/api/auth/me", headers={"Authorization": "Bearer " + token})
        self.assertEqual(response.json()["email"], account["email"])

    def test_throttling(self):
        for _ in range(11):
            response = self.client.post("/api/auth/login", json={})
        self.assertEqual(response.status_code, 429)
