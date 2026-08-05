// app/models/financial_analist.ts
//
// Upgrades applied:
// - serializeAs: null on financialAnalistPassword
// - Nullable typing on optional string/datetime columns
// - financialAnalistRole typed as literal union
// - Added: active scope, search(term) scope
// - Added: softDelete() / restore() instance helpers
// - Added: @computed isDeleted virtual field
// - @beforeSave hash hook kept (auth goes through the users table)

import { BaseModel, beforeSave, column, computed, scope } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'

export default class FinancialAnalyst extends BaseModel {
  public static table = 'financial_analists'

  // ── Scopes ─────────────────────────────────────────────────────────────────

  /** Exclude soft-deleted rows. */
  static active = scope((query) => {
    query.where('is_active', true).whereNull('deleted_at')
  })

  /** Full-text search across name and email. */
  static search = scope((query, term: string) => {
    const like = `%${term}%`
    query.where((sub) => {
      sub
        .whereILike('financial_analist_name', like)
        .orWhereILike('financial_analist_email', like)
    })
  })

  // ── Columns ────────────────────────────────────────────────────────────────

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare financialAnalistName: string

  @column()
  declare financialAnalistEmail: string

  @column()
  declare financialAnalistPhone: string

  @column()
  declare financialAnalistAddress: string | null

  @column()
  declare financialAnalistCity: string | null

  @column()
  declare financialAnalistState: string | null

  @column()
  declare financialAnalistCountry: string | null

  /** Never serialize the password hash in API responses. */
  @column({ serializeAs: null })
  declare financialAnalistPassword: string

  @column()
  declare financialAnalistRole: 'financial_analyst' | string

  @column()
  declare isActive: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @column.dateTime()
  declare deletedAt: DateTime | null

  // ── Computed / virtual ─────────────────────────────────────────────────────

  @computed()
  public get isDeleted(): boolean {
    return this.deletedAt !== null
  }

  // ── Hooks ──────────────────────────────────────────────────────────────────

  @beforeSave()
  public static async hashPassword(analyst: FinancialAnalyst) {
    if (analyst.$dirty.financialAnalistPassword) {
      analyst.financialAnalistPassword = await hash.make(analyst.financialAnalistPassword)
    }
  }

  // ── Instance helpers ───────────────────────────────────────────────────────

  async verifyPassword(password: string): Promise<boolean> {
    return hash.verify(this.financialAnalistPassword, password)
  }

  async softDelete(): Promise<void> {
    this.deletedAt = DateTime.now()
    this.isActive = false
    await this.save()
  }

  async restore(): Promise<void> {
    this.deletedAt = null
    this.isActive = true
    await this.save()
  }
}