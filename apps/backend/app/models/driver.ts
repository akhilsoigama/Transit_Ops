
import { BaseModel, beforeSave, column, computed, scope } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'

export default class Driver extends BaseModel {
  public static table = 'drivers'

  // ── Scopes ─────────────────────────────────────────────────────────────────

  /** Exclude soft-deleted rows (use on every query that shouldn't see deleted). */
  static withoutDeleted = scope((query) => {
    query.whereNull('deleted_at')
  })

  /** Only active (non-deleted) drivers. */
  static active = scope((query) => {
    query.whereNull('deleted_at')
  })

  /** Full-text search across name, email, and phone. */
  static search = scope((query, term: string) => {
    const like = `%${term}%`
    query.where((sub) => {
      sub
        .whereILike('driver_name', like)
        .orWhereILike('driver_email', like)
        .orWhereILike('driver_phone', like)
    })
  })

  /** Drivers whose license expires on or before today. */
  static expiredLicenses = scope((query) => {
    query.where('driver_license_expiry_date', '<=', DateTime.now().toISODate()!)
  })

  // ── Columns ────────────────────────────────────────────────────────────────

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare driverName: string

  @column()
  declare driverEmail: string

  @column()
  declare driverPhone: string

  @column()
  declare driverLicenseNumber: string

  @column()
  declare driverLicenseExpiryDate: string   
  @column({ serializeAs: null })
  declare driverPassword: string

  @column()
  declare driverRole: 'driver' | string     // 'driver' is always expected; union open for future roles

  @column()
  declare driverAddress: string | null

  @column()
  declare driverCity: string | null

  @column()
  declare driverState: string | null

  @column()
  declare driverCountry: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @column.dateTime()
  declare deletedAt: DateTime | null

  // ── Computed / virtual ─────────────────────────────────────────────────────

  /** True when the license expiry date is in the past. */
  @computed()
  public get isLicenseExpired(): boolean {
    if (!this.driverLicenseExpiryDate) return false
    return DateTime.fromISO(this.driverLicenseExpiryDate) < DateTime.now()
  }

  /** True when the driver has been soft-deleted. */
  @computed()
  public get isDeleted(): boolean {
    return this.deletedAt !== null
  }

  // ── Hooks ──────────────────────────────────────────────────────────────────

  /** Hash password on create/update — only when it has changed. */
  @beforeSave()
  public static async hashPassword(driver: Driver) {
    if (driver.$dirty.driverPassword) {
      driver.driverPassword = await hash.make(driver.driverPassword)
    }
  }

  // ── Instance helpers ───────────────────────────────────────────────────────

  /** Verify a plaintext password against the stored hash. */
  async verifyPassword(password: string): Promise<boolean> {
    return hash.verify(this.driverPassword, password)
  }

  /** Soft-delete: sets deletedAt timestamp without removing the row. */
  async softDelete(): Promise<void> {
    this.deletedAt = DateTime.now()
    await this.save()
  }

  /** Restore a previously soft-deleted driver. */
  async restore(): Promise<void> {
    this.deletedAt = null
    await this.save()
  }
}