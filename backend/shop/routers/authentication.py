from fastapi import APIRouter, Depends, HTTPException, status, Form
from sqlalchemy.orm import Session
from .. import schemas, oauth2, database, models
from ..keycloak_config import keycloak_openid, keycloak_admin, verify_keycloak_token

router = APIRouter(
    tags=["Authentication"]
)

@router.post('/signup', response_model=schemas.Token)
def signup(
    email: str = Form(...),
    password: str = Form(...),
    name: str = Form(...),
    db: Session = Depends(database.get_db)
):
    try:
        # Check if user already exists in database
        existing_user = db.query(models.User).filter(models.User.email == email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email already exists"
            )
        
        # Create user in Keycloak with email as username
        try:
            user_data = {
                "username": email,  # Use email as username in Keycloak
                "email": email,
                "firstName": name.split()[0] if name else "User",
                "lastName": " ".join(name.split()[1:]) if len(name.split()) > 1 else "",
                "enabled": True,
                "credentials": [
                    {
                        "type": "password",
                        "value": password,
                        "temporary": False
                    }
                ]
            }
            
            keycloak_admin.create_user(user_data)
            
            # Get the newly created user to retrieve their keycloak_id
            keycloak_users = keycloak_admin.get_users({"username": email, "exact": True})
            if not keycloak_users:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Failed to retrieve created user from Keycloak"
                )
            
            keycloak_id = keycloak_users[0]["id"]
            
        except Exception as e:
            error_msg = str(e)
            if "already exists" in error_msg.lower() or "user exists" in error_msg.lower():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="User with this email already exists in Keycloak"
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to create user in Keycloak: {error_msg}"
            )
        
        # Create user in local database
        db_user = models.User(
            name=name,
            email=email,
            password="keycloak_managed",
            keycloak_id=keycloak_id
        )
        db.add(db_user)
        db.commit()
        
        # Now authenticate the user to get token
        try:
            token = keycloak_openid.token(email, password)
            access_token = token['access_token']
            
            return {
                "access_token": access_token,
                "token_type": "bearer"
            }
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User created but failed to generate token"
            )
            
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during signup: {str(e)}"
        )

@router.post('/login', response_model=schemas.Token)
def login(
    email: str = Form(...), 
    password: str = Form(...), 
    db: Session = Depends(database.get_db)
):
    try:
        # Use email as username in Keycloak (since we configured it that way)
        token = keycloak_openid.token(email, password)
        access_token = token['access_token']
        token_info = verify_keycloak_token(access_token)
        email_from_token = token_info.get("email")
        if email_from_token:
            user = db.query(models.User).filter(models.User.email == email_from_token).first()
        
            if not user:
                keycloak_id = token_info.get("sub")
                user = models.User(
                    name=token_info.get("name", email_from_token.split("@")[0]),
                    email=email_from_token,
                    password="keycloak_managed", 
                    keycloak_id = keycloak_id
                )
                db.add(user)
                db.commit()
                db.refresh(user)
        
        return {
            "access_token": token['access_token'],
            "token_type": "bearer"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

@router.post('/logout')
def logout(current_user = Depends(oauth2.get_current_user)):
    return {
        "message": "Successfully logged out. Please remove your access token."
    }