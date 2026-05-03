import httpx
from fastapi import HTTPException, status
from jose import jwt

CLERK_JWKS_URL = "https://api.clerk.com/v1/jwks"


class ClerkAuth:

    def __init__(self):
        self.jwks = None

    async def load_jwks(self):
        if not self.jwks:
            async with httpx.AsyncClient() as client:
                res = await client.get(CLERK_JWKS_URL)
                res.raise_for_status()
                self.jwks = res.json()
        return self.jwks

    async def verify_token(self, token: str):

        jwks = await self.load_jwks()

        try:

            unverified = jwt.get_unverified_header(token)

            for key in jwks["keys"]:
                if key["kid"] == unverified["kid"]:

                    payload = jwt.decode(
                        token,
                        key,
                        algorithms=["RS256"],
                        audience=None,
                        options={"verify_aud": False},
                    )

                    return payload

        except Exception:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token",
            )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed",
        )


clerk_auth = ClerkAuth()