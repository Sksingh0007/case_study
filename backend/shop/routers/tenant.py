from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, database, oauth2, models
from typing import List, Optional
from ..repositories import tenant
from ..keycloak_config import get_user_roles

router = APIRouter(
    prefix="/tenant",
    tags=['Tenant']
)
get_db=database.get_db

@router.get('/my-tenant', response_model=Optional[schemas.ShowTenant])
def get_my_tenant(
    db: Session=Depends(get_db), 
    current_user: models.User=Depends(oauth2.get_current_user)
):
    """Get current user's tenant profile if they have one"""
    user_tenant = db.query(models.Tenant).filter(
        models.Tenant.user_id == current_user.id,
        models.Tenant.is_deleted == False
    ).first()
    return user_tenant

@router.post('/onboard', status_code=status.HTTP_201_CREATED, response_model=schemas.ShowTenant)
def onboard_tenant(
    request: schemas.TenantCreate, 
    db: Session=Depends(get_db), 
    current_user: models.User=Depends(oauth2.get_current_user)
):
    """Allow users with tenant role to create their own tenant profile"""
    tenant_data = schemas.Tenant(
        brand_name=request.brand_name,
        domain=request.domain,
        user_id=current_user.id
    )
    return tenant.create_tenant(tenant_data, db)

@router.post('', status_code=status.HTTP_201_CREATED, response_model=schemas.ShowTenant)
def create_tenant(request: schemas.Tenant, db: Session=Depends(get_db), admin: models.User=Depends(oauth2.get_admin_user)):
    return tenant.create_tenant(request, db)

@router.get('', response_model=List[schemas.ShowTenant])
def get_all_tenants(db: Session=Depends(get_db), admin: models.User=Depends(oauth2.get_admin_user)):
    return tenant.get_all_tenants(db)

@router.get('/{id}', response_model=schemas.ShowTenant)
def get_tenant(id: int, db: Session=Depends(get_db), current_user: models.User=Depends(oauth2.get_current_user)):
    return tenant.get_tenant(id, db)

@router.delete('/{id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_tenant(id: int, db: Session=Depends(get_db), admin: models.User=Depends(oauth2.get_admin_user)):
    return tenant.delete_tenant(id, db)