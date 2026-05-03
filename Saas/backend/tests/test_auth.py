def test_register_and_login(client):
    # Register
    response = client.post("/api/auth/register", json={
        "email": "test@test.com",
        "password": "StrongPass123"
    })

    assert response.status_code in (200, 201)

    # Login
    response = client.post("/api/auth/login", data={
        "email": "test@test.com",
        "password": "StrongPass123"
    })

    assert response.status_code == 200
    assert "access_token" in response.json()
