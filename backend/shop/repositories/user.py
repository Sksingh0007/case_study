from .. import models
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from ..keycloak_config import user_has_realm_role

def get_user(id: int, db: Session):
    user=db.query(models.User).filter(models.User.id==id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"user with id {id} is not available")
    return user

def get_all_users(db: Session):
    users = db.query(models.User).all()
    result = []
    for user in users:
        tenant = db.query(models.Tenant).filter(
            models.Tenant.user_id == user.id,
            models.Tenant.is_deleted == False
        ).first()
        is_admin = user_has_realm_role(user.keycloak_id, "admin") if user.keycloak_id else False
        result.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "is_admin": is_admin,
            "has_tenant": bool(tenant),
            "tenant_brand": tenant.brand_name if tenant else None
        })
    return result
