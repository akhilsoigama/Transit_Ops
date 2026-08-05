// database/seeders/super_admin_seeder.ts
//
// Seeds a Super Admin user directly into the `users` table.
// No sub-table (FleetManager / Driver / etc.) is needed — Super Admin
// is a standalone entry with userType = 'super_admin'.
//
// Run order (roles + permissions must exist first):
//   node ace db:seed --files database/seeders/permission_seeder.ts
//   node ace db:seed --files database/seeders/role_seeder.ts
//   node ace db:seed --files database/seeders/super_admin_seeder.ts
//
// Login credentials after seeding:
//   Email   : admin@transit.com
//   Password: Admin@123
//
// NOTE: Password is passed as PLAIN TEXT here intentionally.
// The User model's @beforeSave hook hashes it automatically — hashing
// it here again would produce a "hash-of-a-hash" and login would fail.

import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Role from '#models/role'

export default class SuperAdminSeeder extends BaseSeeder {
  async run() {
    console.log('🌱 Seeding Super Admin...')

    // ── 1. Create / update the super_admin user in the users table ──────────
    const superAdmin = await User.updateOrCreate(
      { email: 'admin@transit.com' },
      {
        fullName: 'Super Admin',
        email: 'admin@transit.com',
        mobile: '9800000000',
        password: 'Admin@123', // plain text — model hashes it via @beforeSave
        userType: 'super_admin',
        isActive: true,
        // No FK to sub-tables — super_admin lives only in the users table
        fleetManagerId: null,
        driverId: null,
        financialAnalystId: null,
        safetyOfficerId: null,
      }
    )

    console.log(`  ✅ User upserted  →  id: ${superAdmin.id}`)

    // ── 2. Sync the super_admin role ─────────────────────────────────────────
    const superAdminRole = await Role.findBy('roleKey', 'super_admin')

    if (superAdminRole) {
      // sync() with false = keep any other roles already attached
      await superAdmin.related('userRoles').sync([superAdminRole.id], false)
      console.log('  🔗 Role synced    →  super_admin')
    } else {
      console.warn('  ⚠️  Role "super_admin" not found — run RoleSeeder first!')
    }

    console.log('')
    console.log('  ╔══════════════════════════════════════════╗')
    console.log('  ║         Super Admin Login Credentials    ║')
    console.log('  ╠══════════════════════════════════════════╣')
    console.log('  ║  Email    : admin@transit.com            ║')
    console.log('  ║  Password : Admin@123                    ║')
    console.log('  ╚══════════════════════════════════════════╝')
    console.log('')
    console.log('🌱 Done seeding Super Admin.')
  }
}
