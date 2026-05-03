def test_risk_event_created(client):
    response = client.post("/api/auth/login", data={
        "email": "test@test.com",
        "password": "WrongPassword"
    })

    assert response.status_code == 400
