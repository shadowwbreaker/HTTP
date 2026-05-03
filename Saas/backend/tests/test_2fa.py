def test_2fa_setup_flow(client):
    # Login first
    login = client.post("/api/auth/login", data={
        "email": "test@test.com",
        "password": "StrongPass123"
    })

    token = login.json()["access_token"]

    headers = {"Authorization": f"Bearer {token}"}

    response = client.post("/api/2fa/setup", headers=headers)

    assert response.status_code == 200
    assert "qr_code" in response.json()
