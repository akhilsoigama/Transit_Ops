import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class UserTransformer extends BaseTransformer<User> {
  toObject() {
    const data = this.pick(this.resource, [
      'id',
      'fullName',
      'email',
      'mobile',
      'userType',
      'isActive',
      'fleetManagerId',
      'driverId',
      'financialAnalystId',
      'safetyOfficerId',
      'createdAt',
      'updatedAt',
    ])

    let roles: any[] = []
    let permissions: string[] = []

    if (this.resource.$preloaded?.userRoles) {
      roles = this.resource.userRoles.map((role) => ({
        id: role.id,
        name: role.roleName,
        key: role.roleKey,
      }))
      
      permissions = this.resource.userRoles.flatMap((role) =>
        role.permissions ? role.permissions.map((p) => p.permissionKey) : []
      )
    }

    let profile = null
    const userType = this.resource.userType

    if (userType === 'driver' && this.resource.$preloaded?.driver) {
      profile = {
        id: this.resource.driver.id,
        name: this.resource.driver.driverName,
        email: this.resource.driver.driverEmail,
        phone: this.resource.driver.driverPhone,
        licenseNumber: this.resource.driver.driverLicenseNumber,
        licenseExpiryDate: this.resource.driver.driverLicenseExpiryDate,
        address: this.resource.driver.driverAddress,
        city: this.resource.driver.driverCity,
        state: this.resource.driver.driverState,
        country: this.resource.driver.driverCountry,
        role: this.resource.driver.driverRole,
      }
    } else if (userType === 'financial_analyst' && this.resource.$preloaded?.financialAnalyst) {
      profile = {
        id: this.resource.financialAnalyst.id,
        name: this.resource.financialAnalyst.financialAnalistName,
        email: this.resource.financialAnalyst.financialAnalistEmail,
        phone: this.resource.financialAnalyst.financialAnalistPhone,
        address: this.resource.financialAnalyst.financialAnalistAddress,
        city: this.resource.financialAnalyst.financialAnalistCity,
        state: this.resource.financialAnalyst.financialAnalistState,
        country: this.resource.financialAnalyst.financialAnalistCountry,
        role: this.resource.financialAnalyst.financialAnalistRole,
        isActive: this.resource.financialAnalyst.isActive,
      }
    } else if (userType === 'safety_officer' && this.resource.$preloaded?.safetyOfficer) {
      profile = {
        id: this.resource.safetyOfficer.id,
        name: this.resource.safetyOfficer.safetyOfficerName,
        email: this.resource.safetyOfficer.safetyOfficerEmail,
        phone: this.resource.safetyOfficer.safetyOfficerPhone,
        address: this.resource.safetyOfficer.safetyOfficerAddress,
        city: this.resource.safetyOfficer.safetyOfficerCity,
        state: this.resource.safetyOfficer.safetyOfficerState,
        country: this.resource.safetyOfficer.safetyOfficerCountry,
        role: this.resource.safetyOfficer.safetyOfficerRole,
        isActive: this.resource.safetyOfficer.isActive,
      }
    } else if (userType === 'fleet_manager' && this.resource.$preloaded?.fleetManager) {
      profile = {
        id: this.resource.fleetManager.id,
        name: this.resource.fleetManager.fullName,
        email: this.resource.fleetManager.email,
        phone: this.resource.fleetManager.phoneNumber,
        address: this.resource.fleetManager.address,
        city: this.resource.fleetManager.city,
        state: this.resource.fleetManager.state,
        country: this.resource.fleetManager.country,
        role: this.resource.fleetManager.role,
      }
    }

    // Return complete response
    return {
      ...data,
      roles,
      permissions: [...new Set(permissions)],
      profile,
    }
  }
}