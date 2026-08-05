import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import {
  BaseModel,
  beforeSave,
  column,
  scope,
  computed,
  belongsTo,
} from '@adonisjs/lucid/orm'
import type {  BelongsTo } from '@adonisjs/lucid/types/relations'
import Role from '#models/role'
const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class FleetManager extends compose(BaseModel, AuthFinder) {

  static softDeletes = scope((query) => {
    query.whereNull('deleted_at')
  })

  static active = scope((query) => {
    query.where('status', 'active').whereNull('deleted_at')
  })

  static byRole = scope((query, role: string) => {
    query.where('role', role)
  })

  static search = scope((query, term: string) => {
    query.where((sub) => {
      sub.whereILike('full_name', `%${term}%`).orWhereILike('email', `%${term}%`)
    })
  })

  // ---------- Columns ----------
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare fullName: string

  @column({
    prepare: (value: string) => value?.toLowerCase().trim(),
  })
  declare email: string

  @column({ serializeAs: null }) // never leak the hash in API responses
  declare password: string

  @column()
  declare phoneNumber: string

  @column()
  declare address: string | null

  @column()
  declare city: string | null

  @column()
  declare state: string | null

  @column()
  declare country: string | null

  @column()
  declare role: string

  @column()
  declare roleId: number | null

  @column()
  declare status: 'active' | 'inactive' | 'suspended'

  @column.dateTime()
  declare lastLoginAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @column.dateTime()
  declare deletedAt: DateTime | null

  // ---------- Relationships ----------
  @belongsTo(() => Role, { foreignKey: 'roleId' })
  declare roleDetails: BelongsTo<typeof Role>

  // @hasMany(() => Vehicles, { foreignKey: 'fleetManagerId' })
  // declare vehicles: HasMany<typeof Vehicles>

  // ---------- Computed / virtual fields ----------
  @computed()
  public get initials() {
    return this.fullName
      ?.split(' ')
      .filter(Boolean)
      .map((part) => part[0]?.toUpperCase())
      .join('')
  }

  @computed()
  public get isDeleted() {
    return this.deletedAt !== null
  }

  // ---------- Token-based auth (Adonis v6) ----------
  static accessTokens = DbAccessTokensProvider.forModel(FleetManager)

  // ---------- Hooks ----------
  @beforeSave()
  public static async normalizeEmail(fleetManager: FleetManager) {
    if (fleetManager.$dirty.email) {
      fleetManager.email = fleetManager.email.toLowerCase().trim()
    }
  }

  // ---------- Instance helpers ----------
  public async softDelete() {
    this.deletedAt = DateTime.now()
    this.status = 'inactive'
    await this.save()
  }

  public async restore() {
    this.deletedAt = null
    this.status = 'active'
    await this.save()
  }

  public async recordLogin() {
    this.lastLoginAt = DateTime.now()
    await this.save()
  }
}