import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('full_name').nullable()
      table.string('email', 254).notNullable().unique()
      table.string('password').notNullable()
      table.string('mobile', 15).nullable()
      table.string('user_type', 50).nullable()
      table.boolean('is_active').defaultTo(true)
      table.integer('fleet_manager_id').unsigned().nullable()
      table.integer('driver_id').unsigned().nullable()
      table.integer('financial_analyst_id').unsigned().nullable()
      table.integer('safety_officer_id').unsigned().nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
