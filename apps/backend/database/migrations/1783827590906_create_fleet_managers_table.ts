import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'fleet_managers'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('full_name', 100).notNullable().defaultTo('')
      table.string('email', 254).notNullable().defaultTo('')
      table.string('password').notNullable().defaultTo('')
      table.string('phone_number', 15).notNullable().defaultTo('')
      table.string('address', 255).nullable()
      table.string('city', 100).nullable()
      table.string('state', 100).nullable()
      table.string('country', 100).nullable()
      table.string('role', 50).nullable()
      table.timestamp('deleted_at').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
